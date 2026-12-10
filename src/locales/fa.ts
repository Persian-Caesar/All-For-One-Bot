export default {
  // General
  success: "✅ موفقیت‌آمیز",
  error: "❌ خطا",
  noPermission: "شما دسترسی لازم برای استفاده از این دستور را ندارید.",
  botNoPermission: "من دسترسی‌های لازم برای انجام این کار را ندارم.",
  ownerOnly: "این دستور فقط برای صاحبان ربات است.",
  cooldown: "لطفاً **{time}** ثانیه صبر کنید و دوباره تلاش کنید.",
  invalidUser: "لطفاً یک کاربر معتبر وارد کنید.",
  invalidChannel: "لطفاً یک چنل معتبر وارد کنید.",
  invalidRole: "لطفاً یک رول معتبر وارد کنید.",
  notInGuild: "این دستور فقط در سرور قابل استفاده است.",
  somethingWrong: "مشکلی پیش آمد. لطفاً بعداً دوباره تلاش کنید.",

  // Ping
  pingTitle: "🏓 پونگ!",
  botLatency: "تأخیر ربات",
  apiLatency: "تأخیر API",

  // Help
  helpTitle: "📖 منوی راهنما",
  helpDescription: "لیست دستورات موجود.\nاز `/{command}` یا `{prefix}{command}` استفاده کنید",
  helpFooter: "تعداد کل دستورات: {count} • زبان: فارسی",

  // Language
  langSet: "زبان سرور به **فارسی** تغییر کرد.",
  langCurrent: "زبان فعلی سرور: **فارسی**",
  langInvalid: "زبان نامعتبر است. زبان‌های موجود: `en` ، `fa`",

  // Moderation
  banSuccess: "**{user}** بن شد.\nدلیل: {reason}",
  banFail: "بن کردن کاربر ناموفق بود.",
  kickSuccess: "**{user}** کیک شد.\nدلیل: {reason}",
  kickFail: "کیک کردن کاربر ناموفق بود.",
  timeoutSuccess: "**{user}** به مدت **{duration}** تایم‌اوت شد.\nدلیل: {reason}",
  timeoutFail: "تایم‌اوت کردن کاربر ناموفق بود.",
  untimeoutSuccess: "تایم‌اوت **{user}** برداشته شد.",
  warnSuccess: "**{user}** اخطار گرفت.\nدلیل: {reason}\nتعداد کل اخطارها: **{count}**",
  clearSuccess: "**{count}** پیام با موفقیت پاک شد.",
  clearFail: "پاک کردن پیام‌ها ناموفق بود.",
  lockSuccess: "🔒 چنل قفل شد.",
  unlockSuccess: "🔓 قفل چنل باز شد.",
  reasonDefault: "دلیلی وارد نشده",

  // Info
  serverInfoTitle: "اطلاعات سرور",
  userInfoTitle: "اطلاعات کاربر",
  owner: "صاحب سرور",
  members: "اعضا",
  channels: "چنل‌ها",
  roles: "رول‌ها",
  createdAt: "تاریخ ساخت",
  joinedAt: "تاریخ عضویت",
  boostLevel: "سطح بوست",
  verification: "سطح تأیید",

  // Config
  configTitle: "تنظیمات سرور",
  prefixSet: "پیشوند به `{prefix}` تغییر کرد",
  logChannelSet: "چنل لاگ به {channel} تنظیم شد",

  // Categories
  cat_moderation: "مدیریت",
  cat_utility: "ابزارها",
  cat_admin: "ادمین"
} as const;
