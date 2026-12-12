# Phase 2 — MongoDB Data Layer

**Version:** 1.2.0

## Goals
- Replace quick.db for core persistence
- Mongoose lifecycle (connect / reconnect / health / shutdown)
- Schema validation + indexes (unique, compound, TTL)
- Multi-guild isolation via guildId
- Repository pattern
- Optional migration from quick.db JSON export

## Connection
- Env: mongo_uri
- Module: src/infrastructure/database/mongo.ts
- Startup: await client.initDatabase() before login
- Shutdown: SIGINT/SIGTERM → client.shutdown()

## Models
Guild, User, ModerationCase, Warning, Ticket, Giveaway, Suggestion, Level, Economy, Premium, AuditLog

## Repositories
GuildRepository, ModerationRepository, UserRepository, AuditLogRepository

## Migration
```bash
# quickdb-export.json in project root
npm run migrate:quickdb
```

## Criteria
- No quick.db in runtime: Yes
- Storage via repos: Yes
- Multi-guild isolation: Yes
