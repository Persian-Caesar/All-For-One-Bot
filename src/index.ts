/**
 * BSD 3-Clause License
 * Original by Sobhan-SRZA (mr.sinre) & Persian Caesar
 * Converted to TypeScript + music player completely removed
 */
import "dotenv/config";
import {
  Client,
  Collection,
  Partials,
  GatewayIntentBits
} from "discord.js";
import clc from "cli-color";
import fs from "fs";
import path from "path";
import { BotClient } from "./types";
import config from "./config";
import post from "./utils/post";
import error from "./utils/error";

const client = new Client({
  intents: Object.values(GatewayIntentBits).filter((a) => !isNaN(Number(a))) as number[],
  partials: Object.values(Partials).filter((a) => !isNaN(Number(a))) as number[]
}) as BotClient;

client.config = config;
client.token = config.token;
client.commands = new Collection();
client.cooldowns = new Collection();

const packageData = require("../package.json");

post(
  clc.cyanBright(`Welcome to ${clc.blueBright(packageData.name)}! | Version: ${clc.blueBright(packageData.version)}`) +
    "\n" +
    `Coded By ${clc.yellow(`Sobhan-SRZA`)} & ${clc.yellow(`Persian Caesar`)} With ${clc.redBright("❤️")}` +
    "\n" +
    `Discord: ${clc.blueBright(`Mr.Sinre`)} | ${clc.blueBright(`https://dsc.gg/persian-caesar`)}` +
    "\n" +
    clc.greenBright("TypeScript edition • Music player removed"),
  "W",
  "magentaBright",
  "cyanBright"
);

post(`Logging into the BOT...`, "S", "yellowBright", "greenBright");

// Load handlers (numbered so order is preserved)
const handlersPath = path.join(__dirname, "handlers");
let amount = 0;
if (fs.existsSync(handlersPath)) {
  const files = fs.readdirSync(handlersPath)
    .filter((f) => f.endsWith(".ts") || f.endsWith(".js"))
    .sort();
  for (const file of files) {
    require(path.join(handlersPath, file)).default?.(client) || require(path.join(handlersPath, file))(client);
    amount++;
  }
  post(`${clc.cyanBright(amount)} Handler Is Loaded!!`, "S", "yellowBright", "greenBright");
}

if (client.token) {
  client.login(client.token).catch((e) => {
    post("The Bot Token You Entered Is Incorrect Or INTENTS Are OFF!!", "E", "red", "redBright");
    error(e);
  });
} else {
  post("Please set your bot token in .env or config.ts!!", "E", "red", "redBright");
}

// Anti Crash
process.on("unhandledRejection", (reason) => error(reason));
process.on("rejectionHandled", (promise) => error(promise));
process.on("uncaughtException", (e) => error(e));
process.on("uncaughtExceptionMonitor", (e) => error(e));

export default client;