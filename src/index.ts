/**
 * @license
 * BSD 3-Clause License
 * Copyright (c) 2024, the respective contributors, as shown by Persian Caesar and Sobhan.SRZA (mr.sinre)
 * Converted to TypeScript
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
import { Player } from "discord-player";
import { YoutubeiExtractor, generateOauthTokens } from "discord-player-youtubei";
import { DefaultExtractors } from "@discord-player/extractor";
import { BotClient } from "./types";
import config from "./config";
import post from "./utils/post";
import error from "./utils/error";

const client = new Client({
  intents: Object.values(GatewayIntentBits).filter((a) => !isNaN(Number(a))) as number[],
  partials: Object.values(Partials).filter((a) => !isNaN(Number(a))) as number[]
}) as BotClient;

const player = new Player(client);

(async () => {
  try {
    await player.extractors.loadMulti(DefaultExtractors);
    await player.extractors.register(YoutubeiExtractor, {
      authentication: await generateOauthTokens()
    });
  } catch (e) {
    console.error("Player extractors load error:", e);
  }
})();

client.config = config;
client.token = config.token;
client.commands = new Collection();
client.cooldowns = new Collection();
client.player = player;

// Load Handlers
const handlersPath = path.join(__dirname, "handlers");
let amount = 0;

const packageData = require("../package.json");

post(
  clc.cyanBright(`Welcome to ${clc.blueBright(packageData.name)}! | Version: ${clc.blueBright(packageData.version)}`) +
    "\n" +
    `Coded By ${clc.yellow(`Sobhan-SRZA`)} & ${clc.yellow(`Persian Caesar`)} With ${clc.redBright("❤️")}` +
    "\n" +
    `Discord: ${clc.blueBright(`Mr.Sinre`)} | ${clc.blueBright(`mr.sinre`)} | ${clc.blueBright(`https://dsc.gg/persian-caesar`)}` +
    "\n" +
    clc.greenBright("Running in TypeScript mode"),
  "W",
  "magentaBright",
  "cyanBright"
);

post(`Logging into the BOT...`, "S", "yellowBright", "greenBright");

if (fs.existsSync(handlersPath)) {
  const handle = fs.readdirSync(handlersPath).filter((file) => file.endsWith(".ts") || file.endsWith(".js"));
  for (const file of handle) {
    require(path.join(handlersPath, file))(client);
    amount += 1;
  }
  post(`${clc.cyanBright(amount)} Handler Is Loaded!!`, "S", "yellowBright", "greenBright");
} else {
  post("Handlers folder not found!", "E", "red", "redBright");
}

// Login
if (client.token) {
  client.login(client.token).catch((e) => {
    post(
      "The Bot Token You Entered Into Your Project Is Incorrect Or Your Bot's INTENTS Are OFF!!",
      "E",
      "red",
      "redBright"
    );
    error(e);
  });
} else {
  post(
    "Please Write Your Bot Token Opposite The Token In The .env File Or config.ts In Your Project!!",
    "E",
    "red",
    "redBright"
  );
}

// Anti Crash
process.on("unhandledRejection", (reason) => error(reason));
process.on("rejectionHandled", (promise) => error(promise));
process.on("uncaughtException", (e) => error(e));
process.on("uncaughtExceptionMonitor", (e) => error(e));
