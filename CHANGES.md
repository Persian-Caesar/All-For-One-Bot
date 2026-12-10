# Changelog

## 1.0.1 — Phase 0 Foundation

### Critical fixes
- Controlled startup: database fully initialized before login
- Removed fire-and-forget DB init from Client constructor
- Event naming aligned with discord.js v14 (clientReady)
- Runtime permission checks for slash and message commands
- Robust command/event loaders with isolated failures

### Improvements
- Typed AppConfig
- Safer reply() helper (MessageFlags ephemeral)
- Database-null guards for settings commands
- Foundation audit document (docs/FOUNDATION.md)
- Development standards for commands, events, i18n, logging

### Retained
- Full bilingual system
- All moderation and utility commands
- Prefix + slash dual support
