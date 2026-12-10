import fs from "fs";
import path from "path";
import DiscordClient from "../classes/Client";
import { CommandType, EventModule } from "../types";
import post from "./post";
import error from "./error";

/**
 * Recursively load command modules.
 * Each file must default-export a CommandType with data.name.
 */
export function loadCommands(client: DiscordClient, dir: string): number {
  if (!fs.existsSync(dir)) {
    post(`Commands directory not found: ${dir}`, "W");
    return 0;
  }

  let count = 0;

  const walk = (current: string) => {
    for (const item of fs.readdirSync(current)) {
      const full = path.join(current, item);
      const stat = fs.statSync(full);

      if (stat.isDirectory()) {
        walk(full);
        continue;
      }

      if (!item.endsWith(".ts") && !item.endsWith(".js")) continue;

      try {
        delete require.cache[require.resolve(full)];
        const mod = require(full);
        const cmd: CommandType = mod.default || mod;

        if (!cmd?.data?.name) {
          post(`Skipped invalid command file (missing data.name): ${full}`, "W");
          continue;
        }

        if (client.commands.has(cmd.data.name)) {
          post(`Duplicate command name "${cmd.data.name}" – overwriting`, "W");
        }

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

/**
 * Recursively load event modules.
 * Preferred export shape: { name, once?, execute }
 * Fallback: default export function + filename as event name.
 */
export function loadEvents(client: DiscordClient, dir: string): number {
  if (!fs.existsSync(dir)) {
    post(`Events directory not found: ${dir}`, "W");
    return 0;
  }

  let count = 0;

  const walk = (current: string) => {
    for (const item of fs.readdirSync(current)) {
      const full = path.join(current, item);
      const stat = fs.statSync(full);

      if (stat.isDirectory()) {
        walk(full);
        continue;
      }

      if (!item.endsWith(".ts") && !item.endsWith(".js")) continue;

      try {
        delete require.cache[require.resolve(full)];
        const mod = require(full);
        const exported = mod.default || mod;

        let eventName: string;
        let once = false;
        let handler: (...args: any[]) => any;

        if (typeof exported === "function") {
          // legacy: filename = event name
          eventName = path.basename(item, path.extname(item));
          // discord.js v14 uses clientReady
          if (eventName === "ready") eventName = "clientReady";
          handler = exported.bind(null, client);
        } else if (exported && typeof exported.execute === "function") {
          const ev = exported as EventModule;
          eventName = ev.name;
          once = Boolean(ev.once);
          handler = ev.execute.bind(null, client);
        } else {
          post(`Skipped invalid event file: ${full}`, "W");
          continue;
        }

        if (once) {
          client.once(eventName, handler);
        } else {
          client.on(eventName, handler);
        }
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
