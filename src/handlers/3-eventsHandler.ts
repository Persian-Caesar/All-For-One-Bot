import fs from "fs";
import path from "path";
import clc from "cli-color";
import { useMainPlayer } from "discord-player";
import { BotClient } from "../types";
import post from "../utils/post";

export default async function eventsHandler(client: BotClient): Promise<void> {
  let amount = 0;
  const eventsPath = path.join(__dirname, "../events");

  if (!fs.existsSync(eventsPath)) {
    post("Events folder not found!", "E");
    return;
  }

  const dirs = fs.readdirSync(eventsPath);

  for (const dir of dirs) {
    const dirPath = path.join(eventsPath, dir);
    if (!fs.statSync(dirPath).isDirectory()) continue;

    const events = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith(".ts") || f.endsWith(".js"));

    for (const file of events) {
      try {
        const eventPath = path.join(dirPath, file);
        delete require.cache[require.resolve(eventPath)];
        const event = require(eventPath).default || require(eventPath);
        const eventName = file.split(".")[0];

        if (dir === "player") {
          const player = useMainPlayer();
          if (player) {
            player.events.on(eventName as any, event.bind(null, client));
          }
          continue;
        }

        client.on(eventName, event.bind(null, client));
        amount++;
      } catch (e) {
        console.error(`Failed to load event ${dir}/${file}:`, e);
      }
    }
  }

  post(`${clc.cyanBright(amount)} Events Is Loaded!!`, "S", "yellowBright", "greenBright");
}
