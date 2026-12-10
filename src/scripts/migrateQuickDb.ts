/**
 * Optional one-shot migration from quick.db JSON export to MongoDB.
 *
 * Usage:
 *   1. Ensure mongo_uri is set in .env
 *   2. Place quickdb export at ./quickdb-export.json
 *      Shape expected (flexible):
 *      { "guilds": { "<guildId>": { "language": "fa", "prefix": "!" } } }
 *   3. npm run migrate:quickdb
 *
 * Does NOT require quick.db package at runtime.
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { connectMongo, disconnectMongo } from "../infrastructure/database/mongo";
import { GuildModel } from "../models/Guild";
import post from "../utils/post";

async function main() {
  const file = path.resolve(process.cwd(), "quickdb-export.json");
  if (!fs.existsSync(file)) {
    post(`File not found: ${file}`, "E");
    post("Export your old quick.db data to quickdb-export.json first", "I");
    process.exit(1);
  }

  const ok = await connectMongo();
  if (!ok) {
    post("MongoDB connection required for migration", "E");
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const guilds = raw.guilds || raw;

  let migrated = 0;
  let skipped = 0;

  for (const [guildId, data] of Object.entries(guilds as Record<string, any>)) {
    if (!guildId || typeof data !== "object") {
      skipped++;
      continue;
    }
    try {
      await GuildModel.findOneAndUpdate(
        { guildId },
        {
          $set: {
            language: data.language === "fa" ? "fa" : "en",
            prefix: typeof data.prefix === "string" ? data.prefix : "!",
            logChannelId: data.logChannel || data.logChannelId || null,
            muteRoleId: data.muteRole || data.muteRoleId || null
          }
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
      migrated++;
    } catch {
      skipped++;
    }
  }

  post(`Migration done. Migrated=${migrated} skipped=${skipped}`, "S");
  await disconnectMongo();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
