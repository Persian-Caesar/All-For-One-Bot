# Discord Manager Bot

Professional **bilingual** (English + Persian) Discord server management bot.  
Built with TypeScript • Clean architecture • Music-free

## Features

### Utility
- `/ping` – Bot & API latency
- `/help` – Command list (auto language)
- `/serverinfo` – Server statistics
- `/userinfo` – User information

### Moderation
- `/ban` – Ban a member
- `/kick` – Kick a member
- `/timeout` – Timeout (mute) a member
- `/clear` – Bulk delete messages
- `/lock` – Lock / unlock channel

### Admin
- `/language` – Switch server language (`en` / `fa`)

## Language System
Every guild can have its own language.  
Use `/language lang:fa` or `/language lang:en`.  
All responses, embeds and error messages automatically follow the selected language.

## Quick Start

```bash
cp .env.example .env
# Add your bot token

npm install
npm run dev
```

## Structure
```
src/
├── classes/       # DiscordClient, Database
├── commands/
│   ├── moderation/
│   ├── utility/
│   └── admin/
├── events/
├── locales/       # en.ts + fa.ts
├── types/
├── utils/         # i18n, helpers, ...
└── index.ts
```

## License
BSD 3-Clause  
Original concept inspired by Persian Caesar / Sobhan-SRZA projects.
