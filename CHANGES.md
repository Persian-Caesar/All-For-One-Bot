# Full Rewrite – Professional Bilingual Manager Bot

## What changed
- Complete rewrite from scratch
- Professional class-based TypeScript architecture
- Full bilingual support (English + Persian) with per-guild language setting
- Clean i18n system (`locales/en.ts` + `locales/fa.ts`)
- Focused on **server management** features
- Music player completely removed (never included)
- Modern development workflow (nodemon + tsx)

## Commands included
- Utility: ping, help, serverinfo, userinfo
- Moderation: ban, kick, timeout, clear, lock
- Admin: language

## Ready for expansion
You can easily add more commands following the existing pattern.
Just use `t(lang, "key")` for any user-facing string.
