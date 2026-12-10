/**
 * Discord Manager Bot
 * Professional bilingual (Persian / English) server management bot
 *
 * Startup order (controlled & predictable):
 * 1. Load env + create client
 * 2. Init database (await)
 * 3. Load commands
 * 4. Load events
 * 5. Login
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
      clc.greenBright("Professional bilingual server management bot") +
      "\n" +
      `Languages: ${clc.yellow("English")} + ${clc.yellow("Persian")}`,
    "W"
  );

  // 1) Database first – no race with login
  post("Initializing database...", "I");
  await client.initDatabase();
  if (!client.isDatabaseReady) {
    post("Continuing without database – language/settings features will use defaults", "W");
  }

  // 2) Commands
  const cmdCount = loadCommands(client, path.join(__dirname, "commands"));
  post(`${clc.cyanBright(cmdCount)} commands loaded`, "S");

  // 3) Events
  const evCount = loadEvents(client, path.join(__dirname, "events"));
  post(`${clc.cyanBright(evCount)} events loaded`, "S");

  // 4) Login
  if (!client.token) {
    post("Please set your bot token in .env (token=...)", "E");
    process.exit(1);
  }

  try {
    await client.login(client.token);
  } catch (e) {
    post("Login failed – check token and privileged intents", "E");
    error(e);
    process.exit(1);
  }
}

// Anti-crash
process.on("unhandledRejection", (reason) => error(reason));
process.on("uncaughtException", (err) => {
  error(err);
  // Do not exit immediately on uncaught in production bots; log and continue
});

main().catch((e) => {
  error(e);
  process.exit(1);
});
