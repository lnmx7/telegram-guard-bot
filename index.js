"use strict";
/* بوت حماية قروب تلجرام — grammY
   ترحيب بالأعضاء الجدد · منع الروابط من غير المشرفين · تحذيرات (3 تحذيرات = كتم) · قوانين القروب
   لازم البوت يكون مشرف بالقروب مع صلاحيتي «حذف الرسائل» و«حظر/تقييد الأعضاء». */
const fs = require("fs"), path = require("path");
try { for (const l of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); } } catch {}
const { Bot } = require("grammy");

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) { console.error("ضع BOT_TOKEN في ملف .env (انسخ .env.example إلى .env)"); process.exit(1); }
const MAX_WARNS = Math.max(1, parseInt(process.env.MAX_WARNS, 10) || 3);
const MUTE_HOURS = Math.max(1, parseInt(process.env.MUTE_HOURS, 10) || 24);

const DB = path.join(__dirname, "data.json");
let db = { chats: {} };
try { db = JSON.parse(fs.readFileSync(DB, "utf8")); } catch {}
if (!db.chats) db.chats = {};
const save = () => { const t = DB + ".tmp"; fs.writeFileSync(t, JSON.stringify(db)); fs.renameSync(t, DB); };
const C = id => db.chats[id] || (db.chats[id] = { antilink: true, welcome: true, rules: "", warns: {} });

const esc = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const who = u => `<a href="tg://user?id=${u.id}">${esc([u.first_name, u.last_name].filter(Boolean).join(" ") || u.username || u.id)}</a>`;
const FULL = { can_send_messages: true, can_send_audios: true, can_send_documents: true, can_send_photos: true, can_send_videos: true, can_send_video_notes: true, can_send_voice_notes: true, can_send_polls: true, can_send_other_messages: true, can_add_web_page_previews: true, can_invite_users: true };

const bot = new Bot(TOKEN);
const isGroup = ctx => ctx.chat && (ctx.chat.type === "group" || ctx.chat.type === "supergroup");
async function isAdmin(ctx, uid) {
  try { const m = await ctx.api.getChatMember(ctx.chat.id, uid); return m.status === "administrator" || m.status === "creator"; } catch { return false; }
}
/* للأوامر الإدارية: يرجّع true لو المرسل مشرف، وإلا يرد برسالة */
async function adminOnly(ctx) {
  if (!isGroup(ctx)) { await ctx.reply("هذا الأمر يشتغل داخل القروبات فقط."); return false; }
  if (ctx.msg.sender_chat || (await isAdmin(ctx, ctx.from.id))) return true; /* المشرف المجهول (anonymous admin) يُعتبر مشرف */
  await ctx.reply("❌ هذا الأمر للمشرفين فقط.");
  return false;
}
/* يجيب العضو المستهدف من الرد على رسالته */
function target(ctx) { const r = ctx.msg.reply_to_message; return r && r.from && !r.from.is_bot ? r.from : null; }
const tmp = (ctx, text, ms = 8000) => ctx.reply(text, { parse_mode: "HTML" }).then(m => setTimeout(() => ctx.api.deleteMessage(m.chat.id, m.message_id).catch(() => {}), ms)).catch(() => {});

/* ---------- منع الروابط ---------- */
const hasLink = m => {
  const ents = [...(m.entities || []), ...(m.caption_entities || [])];
  return ents.some(e => e.type === "url" || e.type === "text_link") || /(https?:\/\/|t\.me\/|www\.)/i.test(m.text || m.caption || "");
};
bot.on("message", async (ctx, next) => {
  const m = ctx.msg;
  if (!isGroup(ctx) || !ctx.from || ctx.from.is_bot || m.sender_chat || m.new_chat_members || m.left_chat_member) return next();
  if (C(ctx.chat.id).antilink && hasLink(m) && !(await isAdmin(ctx, ctx.from.id))) {
    await ctx.deleteMessage().catch(() => {});
    return void tmp(ctx, `🚫 ${who(ctx.from)} ممنوع إرسال الروابط في هذا القروب.`);
  }
  return next();
});

/* ---------- الترحيب ---------- */
bot.on("message:new_chat_members", async ctx => {
  const c = C(ctx.chat.id); if (!c.welcome) return;
  const names = ctx.msg.new_chat_members.filter(u => !u.is_bot).map(who).join("، "); if (!names) return;
  await ctx.reply(`👋 أهلاً ${names} في <b>${esc(ctx.chat.title)}</b>!${c.rules ? "\n📜 اكتب /rules لقراءة القوانين." : ""}`, { parse_mode: "HTML" }).catch(() => {});
});

/* ---------- التحذيرات والكتم ---------- */
bot.command("warn", async ctx => {
  if (!(await adminOnly(ctx))) return;
  const t = target(ctx); if (!t) return ctx.reply("ردّ على رسالة العضو بالأمر /warn [السبب]");
  if (await isAdmin(ctx, t.id)) return ctx.reply("❌ ما أقدر أحذّر مشرف.");
  const c = C(ctx.chat.id), n = (c.warns[t.id] || 0) + 1, why = ctx.match.trim().slice(0, 200);
  if (n >= MAX_WARNS) {
    delete c.warns[t.id]; save();
    try {
      await ctx.api.restrictChatMember(ctx.chat.id, t.id, { can_send_messages: false }, { until_date: Math.floor(Date.now() / 1000) + MUTE_HOURS * 3600 });
      return ctx.reply(`🔇 ${who(t)} وصل ${MAX_WARNS} تحذيرات وتم كتمه ${MUTE_HOURS} ساعة.`, { parse_mode: "HTML" });
    } catch { return ctx.reply("⚠️ وصل الحد الأقصى للتحذيرات لكن ما قدرت أكتمه. تأكد إن البوت مشرف وعنده صلاحية تقييد الأعضاء."); }
  }
  c.warns[t.id] = n; save();
  return ctx.reply(`⚠️ تحذير لـ ${who(t)} (${n}/${MAX_WARNS})${why ? "\nالسبب: " + esc(why) : ""}`, { parse_mode: "HTML" });
});
bot.command("unwarn", async ctx => {
  if (!(await adminOnly(ctx))) return;
  const t = target(ctx); if (!t) return ctx.reply("ردّ على رسالة العضو بالأمر /unwarn");
  const c = C(ctx.chat.id), n = Math.max(0, (c.warns[t.id] || 0) - 1);
  if (n) c.warns[t.id] = n; else delete c.warns[t.id];
  save(); return ctx.reply(`✅ تم تخفيف تحذير ${who(t)} (${n}/${MAX_WARNS})`, { parse_mode: "HTML" });
});
bot.command("warns", async ctx => {
  if (!isGroup(ctx)) return;
  const t = target(ctx) || ctx.from, n = C(ctx.chat.id).warns[t.id] || 0;
  return ctx.reply(`${who(t)} عنده ${n}/${MAX_WARNS} تحذيرات.`, { parse_mode: "HTML" });
});
bot.command("mute", async ctx => {
  if (!(await adminOnly(ctx))) return;
  const t = target(ctx); if (!t) return ctx.reply("ردّ على رسالة العضو بالأمر /mute [دقائق] (الافتراضي 60)");
  if (await isAdmin(ctx, t.id)) return ctx.reply("❌ ما أقدر أكتم مشرف.");
  const min = Math.min(Math.max(parseInt(ctx.match, 10) || 60, 1), 60 * 24 * 30);
  try {
    await ctx.api.restrictChatMember(ctx.chat.id, t.id, { can_send_messages: false }, { until_date: Math.floor(Date.now() / 1000) + min * 60 });
    return ctx.reply(`🔇 تم كتم ${who(t)} لمدة ${min} دقيقة.`, { parse_mode: "HTML" });
  } catch { return ctx.reply("⚠️ ما قدرت أكتمه. تأكد إن البوت مشرف وعنده صلاحية تقييد الأعضاء."); }
});
bot.command("unmute", async ctx => {
  if (!(await adminOnly(ctx))) return;
  const t = target(ctx); if (!t) return ctx.reply("ردّ على رسالة العضو بالأمر /unmute");
  try { await ctx.api.restrictChatMember(ctx.chat.id, t.id, FULL); return ctx.reply(`🔊 تم رفع الكتم عن ${who(t)}.`, { parse_mode: "HTML" }); }
  catch { return ctx.reply("⚠️ ما قدرت أرفع الكتم."); }
});

/* ---------- الإعدادات ---------- */
const toggle = (name, key, label) => bot.command(name, async ctx => {
  if (!(await adminOnly(ctx))) return;
  const v = ctx.match.trim().toLowerCase(), c = C(ctx.chat.id);
  if (v !== "on" && v !== "off") return ctx.reply(`${label}: ${c[key] ? "مفعّل ✅" : "متوقف ⛔"}\nللتغيير: /${name} on أو /${name} off`);
  c[key] = v === "on"; save(); return ctx.reply(`${label}: ${c[key] ? "تم التفعيل ✅" : "تم الإيقاف ⛔"}`);
});
toggle("antilink", "antilink", "منع الروابط");
toggle("welcome", "welcome", "رسالة الترحيب");
bot.command("setrules", async ctx => {
  if (!(await adminOnly(ctx))) return;
  const t = ctx.match.trim().slice(0, 3000); if (!t) return ctx.reply("اكتب القوانين بعد الأمر: /setrules نص القوانين");
  if (esc(t).length > 3500) return ctx.reply("❌ القوانين طويلة، اختصرها شوي.");
  C(ctx.chat.id).rules = t; save(); return ctx.reply("✅ تم حفظ القوانين.");
});
bot.command("rules", ctx => {
  if (!isGroup(ctx)) return;
  const r = C(ctx.chat.id).rules; return ctx.reply(r ? "📜 <b>قوانين القروب</b>\n\n" + esc(r) : "ما في قوانين محفوظة بعد. المشرف يضيفها بـ /setrules", { parse_mode: "HTML" });
});

bot.command(["start", "help"], ctx => ctx.reply(
  "🛡️ <b>بوت حماية القروب</b>\n\nأضفني للقروب واجعلني مشرفاً (حذف الرسائل + تقييد الأعضاء).\n\n<b>للمشرفين:</b>\n/warn [سبب] — تحذير (بالرد)\n/unwarn — تخفيف تحذير\n/mute [دقائق] · /unmute — كتم/رفع الكتم\n/antilink on|off — منع الروابط\n/welcome on|off — الترحيب\n/setrules نص — حفظ القوانين\n\n<b>للجميع:</b>\n/rules — القوانين\n/warns — تحذيراتك",
  { parse_mode: "HTML" }));

bot.catch(e => console.error("bot error:", e.message));
bot.start({ drop_pending_updates: true, allowed_updates: ["message"], onStart: i => console.log(`✅ @${i.username} شغّال`) });
