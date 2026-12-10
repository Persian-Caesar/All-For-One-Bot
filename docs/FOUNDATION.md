# Phase 0 — Foundation Audit & Stabilization

**Project:** Discord Manager Bot  
**Version audited:** 1.0.0 → 1.0.1 (foundation fixes applied)  
**Scope:** Architecture review, technical risks, development standards, fix checklist

---

## 1. Current Architecture Summary

```
src/
├── index.ts                 # Controlled async startup
├── config.ts                # Typed AppConfig
├── classes/
│   ├── Client.ts            # DiscordClient (no fire-and-forget DB)
│   └── Database.ts          # QuickDB wrapper
├── commands/
│   ├── admin/               # language
│   ├── moderation/          # ban, kick, timeout, clear, lock
│   └── utility/             # ping, help, serverinfo, userinfo
├── events/
│   ├── client/clientReady.ts
│   ├── interaction/interactionCreate.ts
│   └── message/messageCreate.ts
├── locales/                 # en.ts + fa.ts
├── types/                   # CommandType, Language, GuildSettings
└── utils/
    ├── database.ts          # Driver selection + init
    ├── loaders.ts           # Robust command/event loaders
    ├── i18n.ts
    ├── helpers.ts
    ├── post.ts
    └── error.ts
```

### Execution flow (after fix)

1. `dotenv` loads `.env`
2. `new DiscordClient()` — **no** async work in constructor
3. `await client.initDatabase()` — database ready or explicitly degraded
4. `loadCommands()` → Collection populated
5. `loadEvents()` → listeners registered
6. `await client.login(token)`
7. Discord emits `clientReady` → slash registration + status rotation

### Command dual-path

| Path    | Entry               | Name resolution           | Permission                           | Cooldown |
| ------- | ------------------- | ------------------------- | ------------------------------------ | -------- |
| Slash   | `interactionCreate` | `interaction.commandName` | runtime + default_member_permissions | yes      |
| Message | `messageCreate`     | prefix + name/aliases     | runtime member perms                 | yes      |

### i18n

- Per-guild key: `guilds.{guildId}.language` (`en` | `fa`)
- Fallback: `config.defaultLanguage` (`en`)
- API: `getGuildLanguage()`, `t(lang, key, vars)`, `translate()`

---

## 2. Issues Found (Pre-Fix)

### Critical

| ID  | Issue                                                                                                             | Impact                                              | Status                                        |
| --- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------- |
| C1  | Database initialized with fire-and-forget async IIFE inside Client constructor; index could login before DB ready | Language/settings race; intermittent null client.db | **Fixed** — initDatabase() awaited in startup |
| C2  | No single controlled startup pipeline                                                                             | Unpredictable boot order                            | **Fixed** — main() async sequence             |
| C3  | Event file ready.ts vs discord.js v14 clientReady                                                                 | Ready handler might never fire                      | **Fixed** — clientReady.ts + loader alias     |

### High

| ID  | Issue                                                  | Impact                                       | Status                         |
| --- | ------------------------------------------------------ | -------------------------------------------- | ------------------------------ |
| H1  | No runtime member permission check on message commands | Message commands could bypass intended perms | **Fixed**                      |
| H2  | Command/event load failures only console.error         | Silent partial boots                         | **Fixed** — structured loaders |
| H3  | reply() ephemeral handling inconsistent                | Ephemeral unreliable                         | **Fixed** — MessageFlags       |
| H4  | Slash registration errors under-logged                 | Harder debugging                             | **Fixed**                      |

### Medium

| ID  | Issue                                            | Status                 |
| --- | ------------------------------------------------ | ---------------------- |
| M1  | config not fully typed                           | **Fixed** — AppConfig  |
| M2  | Duplicate command names overwrote silently       | **Fixed** — warn       |
| M3  | No explicit handling when DB is null in language | **Fixed**              |
| M4  | min_value/max_value missing on option type       | **Fixed**              |
| M5  | Owners array empty by default                    | Documented (by design) |

### Low / Future

| ID  | Issue                                         | Notes                          |
| --- | --------------------------------------------- | ------------------------------ |
| L1  | No bot-permission preflight before moderation | Catch blocks handle; add later |
| L2  | No rate-limit queue for bulk moderation       | OK for current scale           |
| L3  | No graceful shutdown (SIGINT)                 | Optional                       |
| L4  | Mongo depends on optional quickmongo          | Falls back to JSON             |
| L5  | Global slash deploy slow to propagate         | Use only_one_guild in dev      |

---

## 3. Target Architecture (Stable Baseline)

### Principles

1. Predictable startup — no background init that races login
2. Fail soft on optional infra — DB down => defaults, not crash
3. One command contract — CommandType for slash + message
4. One translation API — never hardcode user-facing strings
5. Loaders isolate failures — one bad file must not block the rest
6. Permissions in two layers — Discord defaults + runtime checks

### Startup contract

```
main()
  → initDatabase()   // await
  → loadCommands()
  → loadEvents()
  → login()
  → (discord) clientReady
       → registerSlash()
       → startStatusRotation()
```

---

## 4. Development Standards

### Naming

| Kind         | Rule               | Example        |
| ------------ | ------------------ | -------------- |
| Command file | matches data.name  | timeout.ts     |
| Event file   | discord event name | clientReady.ts |
| Class        | PascalCase         | DiscordClient  |
| Utility      | camelCase          | i18n.ts        |
| Locale keys  | camelCase          | banSuccess     |

### New command checklist

1. File under commands/{category}/
2. Export default CommandType
3. data.name + bilingual description (EN / FA)
4. category, cooldown, permissions
5. getGuildLanguage + t() for all user strings
6. reply() helper
7. Handle missing guild / invalid input
8. npm run typecheck

### New event checklist

1. Prefer { name, once?, execute } or default function
2. Filename = event name (clientReady for ready)
3. Client as first argument
4. Do not double-register listeners

### Interaction replies

- Prefer reply() from helpers
- Ephemeral: { ephemeral: true } on slash

### Permissions

- Declare default_member_permissions for slash
- Runtime checks in handlers for message commands
- Bot failures → botNoPermission / action fail keys

### Logging

- post(msg, S|E|W|I) for ops
- error(err) for stacks
- No raw console.log in feature code

### i18n

- Add keys to BOTH locales/en.ts and locales/fa.ts
- Use {var} placeholders
- Never ship single-language new strings

### Configuration

- Secrets only in .env
- Defaults / owners in config.ts
- Per-guild overrides: guilds.{id}

---

## 5. Fix Checklist (Phase 0)

- [x] C1 Controlled DB init
- [x] C2 Async main() pipeline
- [x] C3 clientReady naming
- [x] H1 Runtime permission checks
- [x] H2 Robust loaders
- [x] H3 Ephemeral MessageFlags
- [x] H4 Slash registration logging
- [x] M1 Typed AppConfig
- [x] M2 Duplicate command warning
- [x] M3 DB null guard on language
- [x] M4 Option min/max types
- [x] docs/FOUNDATION.md
- [ ] L1 Bot permission preflight (next phase)
- [ ] L3 Graceful shutdown

---

## 6. Completion Criteria

| Criterion                          | Met? |
| ---------------------------------- | ---- |
| Predictable startup order          | Yes  |
| No DB race with login              | Yes  |
| Critical issues fixed + documented | Yes  |
| Development standards written      | Yes  |
| Existing features retained         | Yes  |
| Music excluded                     | Yes  |

---

## 7. Next Phases (out of scope)

1. Logging channel, warn system, mod logs
2. Welcome/goodbye, auto-role
3. Ticket system
4. Automod / anti-raid

All new work must follow §4 standards.
