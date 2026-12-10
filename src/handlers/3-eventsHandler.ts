import fs from "fs";
import path from "path";
import clc from "cli-color";
import { BotClient } from "../types";
import post from "../utils/post";

export default async function eventsHandler(client: BotClient): Promise<void> {
  let amount = 0;
  const eventsPath = path.join(__dirname, "../events");
  if (!fs.existsSync(eventsPath)) {
    post("Events folder not found", "E");
    return;
  }

  const dirs = fs.readdirSync(eventsPath);
  for (const dir of dirs) {
    const dirPath = path.join(eventsPath, dir);
    if (!fs.statSync(dirPath).isDirectory()) continue;

    const events = fs.readdirSync(dirPath).filter((f) => f.endsWith(".ts") || f.endsWith(".js"));
    for (const file of events) {
      try {
        const eventPath = path.join(dirPath, file);
        delete require.cache[require.resolve(eventPath)];
        const mod = require(eventPath);
        const event = mod.default || mod;
        const eventName = file.split(".")[0];
        client.on(eventName, event.bind(null, client));
        amount++;
      } catch (e) {
        console.error(`Failed to load event ${dir}/${file}:`, e);
      }
    }
  }
  post(`${clc.cyanBright(amount)} Events loaded`, "S");
}
