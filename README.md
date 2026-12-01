# Telegram Group Guard Bot

> A Telegram bot that protects groups: it blocks links from non-admins and deletes them automatically, welcomes new members, and has a warning system (/warn as a reply) that mutes a member for 24 hours at 3 warnings (configurable). It also has /mute, /unmute, /rules and /setrules, and every feature can be switched on or off from the group itself (/antilink and /welcome). Built with grammY.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/telegram-guard-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/telegram_guard_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Telegram` `Bot` `JavaScript` `Node.js` `grammY` `Moderation` `Anti-Link` `Warn` `Welcome`

## 🚀 Setup
1. From Telegram, talk to @BotFather, send /newbot and copy the token
2. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
3. Copy `.env.example` to `.env` and put the token in `BOT_TOKEN`
4. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
5. Start it with the {{Run command}}
6. Add the bot to your group and make it an admin with «Delete messages» and «Ban/restrict users»
7. Optional: edit `MAX_WARNS` (default 3) and `MUTE_HOURS` (default 24) in `.env`
8. For admins: `/warn`, `/unwarn`, `/mute` and `/unmute` as a reply to the member's message, plus `/antilink on|off`, `/welcome on|off` and `/setrules` to save the rules
9. For everyone: `/rules` shows the rules and `/warns` shows your warnings

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. من تلجرام كلم @BotFather واكتب /newbot، وانسخ التوكن
2. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
3. انسخ ملف `.env.example` إلى `.env` وضع التوكن في `BOT_TOKEN`
4. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
5. شغّل المشروع عن طريق {{أمر التشغيل}}
6. أضف البوت للقروب واجعله مشرفاً بصلاحيتي «حذف الرسائل» و«حظر/تقييد الأعضاء»
7. اختياري: عدّل `MAX_WARNS` (الافتراضي 3) و`MUTE_HOURS` (الافتراضي 24) في ملف `.env`
8. للمشرفين: `/warn` و`/unwarn` و`/mute` و`/unmute` بالرد على رسالة العضو، و`/antilink on|off` و`/welcome on|off` و`/setrules` لحفظ القوانين
9. للجميع: `/rules` لعرض القوانين و`/warns` لعرض تحذيراتك

## 📝 بالعربي

**بوت حماية قروب تلجرام**

بوت تلجرام لحماية القروبات: يمنع الروابط من غير المشرفين ويحذف الرسالة تلقائياً، ويرحّب بالأعضاء الجدد، ونظام تحذيرات (/warn بالرد على الرسالة) وعند 3 تحذيرات يكتم العضو 24 ساعة (قابلة للتعديل). فيه /mute و/unmute و/rules و/setrules، وكل ميزة تتفعل وتتوقف من القروب نفسه (/antilink و/welcome). مكتوب بمكتبة grammY.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/telegram-guard-bot/releases)
