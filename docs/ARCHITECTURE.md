# Phase 1 — Core Architecture

**Version:** 1.1.0  
**Depends on:** Phase 0 foundation (controlled startup, i18n, typed config)

## Goals achieved

1. Command system – metadata-driven (slash, prefix, aliases, cooldowns, permissions, guild-only, owner-only, autocomplete, context-menu-ready types).
2. Event system – auto-load, once/on, error isolation, config disable, duplicate warnings.
3. Service layer – business logic outside commands (ModerationService, GuildSettingsService).
4. Middleware / permission engine – guild → owner → disabled command → user perms → bot perms → cooldown.
5. Standard response layer – Responder (defer, send, error, success, embed, confirm) + Embeds.

## Layout

```
src/
├── commands/
├── events/
├── services/moderation|guild|logging
├── repositories/   (reserved)
├── models/         (reserved)
├── infrastructure/middleware|respond|registry
├── locales/ types/ utils/ classes/
```

## Adding a command (no core edits)

1. File under commands/{category}/
2. Export CommandType with data + run
3. Non-trivial logic → services/
4. Responder + t() for output
5. Declare userPermissions / botPermissions / guildOnly

## Middleware pipeline

guildOnly → ownerOnly → commandEnabled → userPermissions → botPermissions → cooldown

## Response API

```ts
const r = Responder.from(ctx);
await r.defer(true);
await r.send({ content, embeds, ephemeral, edit });
await r.error("...");
await r.success("...");
await r.confirm("Are you sure?");
```

## Completion criteria

| Criterion | Status |
|-----------|--------|
| New command without editing core | Yes |
| New event without editing core | Yes |
| Shared permission/cooldown | Yes |
| Shared reply UX | Yes |
| Service separation | Yes |
| Phase 0 retained | Yes |
