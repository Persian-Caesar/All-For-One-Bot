# Changelog

## 1.1.0 — Phase 1 Core Architecture

### Added
- infrastructure/middleware – permission & cooldown engine
- infrastructure/respond/Responder
- infrastructure/registry/CommandRegistry
- services/moderation/ModerationService
- services/guild/GuildSettingsService
- docs/ARCHITECTURE.md

### Changed
- Handlers run middleware before commands
- Commands use Responder + services
- Event loader: isolation, disable list, duplicate warnings
- Types for context menus and middleware

### Retained
- Phase 0 controlled startup, i18n, all user commands
