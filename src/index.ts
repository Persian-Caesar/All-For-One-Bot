/**
 * Discord Manager Bot
 * Professional bilingual (Persian / English) server management bot
 * TypeScript • Music-free • Clean architecture
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import clc from "cli-color";
import DiscordClient from "./classes/Client";
import post from "./utils/post";
import error from "./utils/error";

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

// ========== Load Commands ==========
function loadCommands(dir: string) {
  if (!fs.existsSync(dir)) return;
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      loadCommands(full);
    } else if (item.endsWith(".ts") || item.endsWith(".js")) {
      try {
        delete require.cache[require.resolve(full)];
        const cmd = require(full).default || require(full);
        if (cmd?.data?.name) {
          client.commands.set(cmd.data.name, cmd);
        }
      } catch (e) {
        console.error(`Failed loading command ${full}`, e);
      }
    }
  }
}

loadCommands(path.join(__dirname, "commands"));
post(`${clc.cyanBright(client.commands.size)} commands loaded`, "S");

// ========== Load Events ==========
function loadEvents(dir: string) {
  if (!fs.existsSync(dir)) return;
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      loadEvents(full);
    } else if (item.endsWith(".ts") || item.endsWith(".js")) {
      try {
        delete require.cache[require.resolve(full)];
        const event = require(full).default || require(full);
        const name = item.split(".")[0];
        if (typeof event === "function") {
          client.on(name, event.bind(null, client));
        }
      } catch (e) {
        console.error(`Failed loading event ${full}`, e);
      }
    }
  }
}

loadEvents(path.join(__dirname, "events"));
post(`Events loaded`, "S");

// ========== Login ==========
if (!client.token) {
  post("Please set your bot token in .env", "E");
  process.exit(1);
}

client.login(client.token).catch((e) => {
  post("Login failed – check token and intents", "E");
  error(e);
});

// Anti-crash
process.on("unhandledRejection", (r) => error(r));
process.on("uncaughtException", (e) => error(e));
