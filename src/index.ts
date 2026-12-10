/**
 * Discord Manager Bot v1.1 — Modular core architecture
 *
 * Startup:
 * 1. Create client
 * 2. await initDatabase()
 * 3. loadCommands → registry
 * 4. loadEvents
 * 5. login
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
      clc.greenBright("Modular bilingual server management bot") +
      "\n" +
      `Languages: ${clc.yellow("English")} + ${clc.yellow("Persian")}`,
    "W"
  );

  post("Initializing database...", "I");
  await client.initDatabase();
  if (!client.isDatabaseReady) {
    post("Continuing without database – settings use defaults", "W");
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
    post("Login failed – check token / intents", "E");
    error(e);
    process.exit(1);
  }
}

process.on("unhandledRejection", (r) => error(r));
process.on("uncaughtException", (e) => error(e));

main().catch((e) => {
  error(e);
  process.exit(1);
});
