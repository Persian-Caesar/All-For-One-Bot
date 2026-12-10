# All For One Bot (TypeScript)

Converted version of the original All-For-One Discord Bot by Sobhan-SRZA / Persian Caesar.

## Features
- Slash commands + message commands support
- Economy system
- Music player (discord-player + youtubei)
- Fun games (tictactoe, rps, 8ball, ...)
- Admin tools (clear, lock, post, setup for welcome/ticket/stats/auto-reaction...)
- Ticket system
- Auto thread / auto reaction / only-media channels
- Chat bot
- NSFW commands (original storage kept)
- And more...

## Folder Structure (cleaned)
```
src/
├── index.ts              # Entry point
├── config.ts             # Bot configuration
├── types/                # TypeScript interfaces
├── commands/             # Commands by category (lowercase)
│   ├── admin/
│   ├── economy/
│   ├── fun/
│   ├── misc/
│   ├── music/
│   ├── nsfw/
│   └── owner/
├── events/               # Events organized by domain
│   ├── client/
│   ├── guild/
│   ├── interaction/
│   ├── message/
│   ├── player/
│   ├── ticket/
│   └── stats/
├── handlers/             # Loaders (database, commands, events)
├── utils/                # Shared utilities (post, error, loadCommand...)
├── functions/            # Complex helpers / generators
└── storage/              # JSON data (economy levels, emotes, nsfw lists, ...)
```

## Setup & Development

1. Copy `.env.example` to `.env` and fill your bot token + settings.
2. Install dependencies:
   ```bash
   npm install
   ```
3. **Development (recommended)** – auto restart with nodemon + tsx:
   ```bash
   npm run dev
   ```
   or
   ```bash
   npm run dev:tsx
   ```
4. Production build:
   ```bash
   npm run build
   npm start
   ```

## Notes on conversion
- All folder names normalized to lowercase.
- Full type safety for Client, Commands and Events.
- Original Persian messages and features preserved where converted.
- Many original command files still need full porting (structure is ready – just follow the pattern of `src/commands/misc/ping.ts`).
- Database uses quick.db (JSON by default). MySQL / Mongo drivers supported.
- Music uses discord-player v7 + Youtubei extractor.

## License
BSD 3-Clause – original authors: Sobhan-SRZA (mr.sinre) & Persian Caesar.

Please mention "Persian Caesar" when using this code.
