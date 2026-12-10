/**
 * All For One Bot – Professional TypeScript Edition
 * Music player completely removed.
 * Original authors: Sobhan-SRZA (mr.sinre) & Persian Caesar
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import clc from "cli-color";
import DiscordClient from "./classes/Client";
import post from "./utils/post";
import error from "./utils/error";
import { PackageJson } from "./types/interfaces";

const client = new DiscordClient();
const packageData: PackageJson = require("../package.json");

post(
  clc.cyanBright(`Welcome to ${clc.blueBright(packageData.name)} v${packageData.version}`) +
  "\n" +
  `Coded by ${clc.yellow("Sobhan-SRZA")} & ${clc.yellow("Persian Caesar")} with ${clc.redBright("❤️")}` +
  "\n" +
  clc.greenBright("Professional TypeScript edition • Music player removed"),
  "W"
);

// ====================== Load Commands ======================
const commandsPath = path.join(__dirname, "commands");
let commandCount = 0;

function loadCommands(dir: string) {
  if (!fs.existsSync(dir)) return;
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      loadCommands(full);
    } else if (item.endsWith(".ts") || item.endsWith(".js")) {
      try {
        delete require.cache[require.resolve(full)];
        const mod = require(full);
        const command = mod.default || mod;

        if (command?.data?.name) {
          client.commands.set(command.data.name, command);
          commandCount++;
        }
      } catch (e) {
        console.error(`Failed to load command ${full}:`, e);
      }
    }
  }
}

loadCommands(commandsPath);
post(`${clc.cyanBright(commandCount)} commands loaded`, "S");

// ====================== Load Events ======================
const eventsPath = path.join(__dirname, "events");
let eventCount = 0;

function loadEvents(dir: string) {
  if (!fs.existsSync(dir)) return;
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      loadEvents(full);
    } else if (item.endsWith(".ts") || item.endsWith(".js")) {
      try {
        delete require.cache[require.resolve(full)];
        const mod = require(full);
        const event = mod.default || mod;
        const eventName = item.split(".")[0];

        if (typeof event === "function") {
          client.on(eventName, event.bind(null, client));
          eventCount++;
        }
      } catch (e) {
        console.error(`Failed to load event ${full}:`, e);
      }
    }
  }
}

loadEvents(eventsPath);
post(`${clc.cyanBright(eventCount)} events loaded`, "S");

// ====================== Login ======================
if (client.token) {
  client.login(client.token).catch((e) => {
    post("Invalid bot token or missing intents!", "E");
    error(e);
  });
} else {
  post("Please set your bot token in the .env file!", "E");
}

// Anti-crash
process.on("unhandledRejection", (reason) => error(reason));
process.on("uncaughtException", (e) => error(e));
process.on("uncaughtExceptionMonitor", (e) => error(e));
