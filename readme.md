# All For One Bot (TypeScript)

Converted from the original JavaScript All-For-One Bot by Sobhan-SRZA / Persian Caesar.

**Music player completely removed.** All other features restored/ported.

## Features kept
- Economy system (mine, profile, register, upgrade, work, rob, transfer, top...)
- Admin tools (clear, lock, post, setup for welcome / ticket / stats / auto-reaction / only-media...)
- Fun commands & mini-games
- Ticket system
- Auto-thread, auto-reaction, only-media channels
- Chat-bot
- NSFW commands (structure ready)
- Owner commands
- Database support (JSON / MySQL / Mongo)
- Status rotation, cooldowns, anti-crash

## Removed
- Entire music player (discord-player, Youtubei, all music commands & player events)
- Related heavy dependencies (ffmpeg-static, mediaplex, prism-media, youtube-ext, etc.)

## Folder structure (cleaned & normalized)
```
src/
├── index.ts
├── config.ts
├── types/
├── commands/          # admin | economy | fun | misc | nsfw | owner
├── events/            # client | guild | interaction | message | ticket | stats
├── handlers/
├── utils/
├── functions/
└── storage/
```

## Development
```bash
cp .env.example .env   # put your token
npm install
npm run dev            # nodemon + tsx (hot reload)
```

Production:
```bash
npm run build
npm start
```

## License
BSD 3-Clause – Original authors: Sobhan-SRZA (mr.sinre) & Persian Caesar.
Please mention "Persian Caesar" when using this code.
