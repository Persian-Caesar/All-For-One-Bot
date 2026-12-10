# All For One Bot (Professional TypeScript Edition)

Clean, modern rewrite of the original All-For-One Discord bot.

- Fully typed TypeScript
- Class-based architecture (`DiscordClient`, `Database`)
- Music player **completely removed**
- English language only
- Currently ships with **ping** and **help** only (ready for more commands)

## Quick Start

```bash
cp .env.example .env
# put your bot token in .env

npm install
npm run dev          # nodemon + tsx (recommended for development)
```

Production:

```bash
npm run build
npm start
```

## Structure

```
src/
├── classes/          # DiscordClient, Database
├── commands/         # misc/ping, misc/help  (add more here)
├── events/           # client/ready, interaction, message
├── types/            # interfaces + types
├── utils/            # database, post, error, ...
├── config.ts
└── index.ts
```

## Adding new commands

Follow the pattern of `src/commands/misc/ping.ts` or `help.ts`.

## License

BSD 3-Clause  
Original authors: Sobhan-SRZA (mr.sinre) & Persian Caesar  
Please credit "Persian Caesar" when using this code.
