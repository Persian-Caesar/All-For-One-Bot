/**
 * Discord Manager Bot v1.2.0
 * Phase 2: MongoDB data layer (no quick.db)
 */
import "dotenv/config";
import path from "path";
import clc from "cli-color";
import DiscordClient from "./classes/Client";
import { loadCommands, loadEvents } from "./utils/loaders";
import post from "./utils/post";
import error from "./utils/error";

async function main() {
  const client = new DiscordClient();
  const pkg = require("../package.json");

  post(
    clc.cyanBright(`${pkg.name} v${pkg.version}`) +
      "\n" +
      clc.greenBright("MongoDB data layer · bilingual management bot"),
    "W"
  );

  post("Connecting to MongoDB...", "I");
  const dbOk = await client.initDatabase();
  if (!dbOk) {
    post("MongoDB unavailable – settings/cases will degrade gracefully", "W");
  }

  const cmdCount = loadCommands(client, path.join(__dirname, "commands"));
  post(`${clc.cyanBright(cmdCount)} commands loaded`, "S");

  const evCount = loadEvents(client, path.join(__dirname, "events"));
  post(`${clc.cyanBright(evCount)} events loaded`, "S");

  if (!client.token) {
    post("Set token= in .env", "E");
    process.exit(1);
  }

  try {
    await client.login(client.token);
  } catch (e) {
    post("Login failed", "E");
    error(e);
    process.exit(1);
  }

  const shutdown = async (signal: string) => {
    post(`Received ${signal}, shutting down...`, "I");
    await client.shutdown();
    process.exit(0);
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

process.on("unhandledRejection", (r) => error(r));
process.on("uncaughtException", (e) => error(e));

main().catch((e) => {
  error(e);
  process.exit(1);
});
