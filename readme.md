# Discord Manager Bot

Professional **bilingual** (English + Persian) Discord server management bot.  
TypeScript • Clean architecture • Predictable startup • Music-free

## Features

### Utility
- `/ping` – Bot & API latency
- `/help` – Command list (follows guild language)
- `/serverinfo` – Server statistics
- `/userinfo` – User information

### Moderation
- `/ban` • `/kick` • `/timeout` • `/clear` • `/lock`

### Admin
- `/language` – Set guild language (`en` / `fa`)

## Language
Each guild stores its own language. Use `/language`.  
Translations live in `src/locales/en.ts` and `src/locales/fa.ts`.

## Quick Start

```bash
cp .env.example .env
# set token=

npm install
npm run dev
```

Production:

```bash
npm run build
npm start
```

## Documentation
- **Foundation audit & standards:** [`docs/FOUNDATION.md`](docs/FOUNDATION.md)

## License
BSD 3-Clause  
Inspired by Persian Caesar / Sobhan-SRZA projects.
