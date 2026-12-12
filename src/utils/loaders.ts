import fs from "fs";
import path from "path";
import DiscordClient from "../classes/Client";
import { CommandType, EventModule } from "../types";
import post from "./post";
import error from "./error";

export function loadCommands(client: DiscordClient, dir: string): number {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  const walk = (current: string) => {
    for (const item of fs.readdirSync(current)) {
      const full = path.join(current, item);
      if (fs.statSync(full).isDirectory()) { walk(full); continue; }
      if (!item.endsWith(".ts") && !item.endsWith(".js")) continue;
      try {
        delete require.cache[require.resolve(full)];
        const mod = require(full);
        const cmd: CommandType = mod.default || mod;
        if (!cmd?.data?.name) continue;
        client.registry.register(cmd);
        client.commands.set(cmd.data.name, cmd);
        count++;
      } catch (e) {
        post(`Failed to load command: ${full}`, "E");
        error(e);
      }
    }
  };
  walk(dir);
  return count;
}

export function loadEvents(client: DiscordClient, dir: string): number {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  const registered = new Set<string>();
  const walk = (current: string) => {
    for (const item of fs.readdirSync(current)) {
      const full = path.join(current, item);
      if (fs.statSync(full).isDirectory()) { walk(full); continue; }
      if (!item.endsWith(".ts") && !item.endsWith(".js")) continue;
      try {
        delete require.cache[require.resolve(full)];
        const mod = require(full);
        const exported = mod.default || mod;
        let eventName: string;
        let once = false;
        let enabled = true;
        let handler: (...a: any[]) => any;

        if (typeof exported === "function") {
          eventName = path.basename(item, path.extname(item));
          if (eventName === "ready") eventName = "clientReady";
          handler = exported.bind(null, client);
        } else if (exported?.execute) {
          eventName = exported.name;
          once = Boolean(exported.once);
          enabled = exported.enabled !== false;
          handler = exported.execute.bind(null, client);
        } else continue;

        if (!enabled || client.config.disabledEvents.includes(eventName)) continue;
        if (registered.has(`${once}:${eventName}`)) {
          post(`Duplicate listener for ${eventName}`, "W");
        }
        registered.add(`${once}:${eventName}`);

        const wrapped = async (...args: any[]) => {
          try { await handler(...args); }
          catch (e) { post(`Error in event ${eventName}`, "E"); error(e); }
        };
        if (once) client.once(eventName, wrapped);
        else client.on(eventName, wrapped);
        count++;
      } catch (e) {
        post(`Failed to load event: ${full}`, "E");
        error(e);
      }
    }
  };
  walk(dir);
  return count;
}
