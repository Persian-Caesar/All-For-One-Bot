import fs from "fs";
import path from "path";
import DiscordClient from "../classes/Client";
import { CommandType, EventModule } from "../types";
import post from "./post";
import error from "./error";

export function loadCommands(client: DiscordClient, dir: string): number {
  if (!fs.existsSync(dir)) {
    post(`Commands directory not found: ${dir}`, "W");
    return 0;
  }

  let count = 0;

  const walk = (current: string) => {
    for (const item of fs.readdirSync(current)) {
      const full = path.join(current, item);
      if (fs.statSync(full).isDirectory()) {
        walk(full);
        continue;
      }
      if (!item.endsWith(".ts") && !item.endsWith(".js")) continue;

      try {
        delete require.cache[require.resolve(full)];
        const mod = require(full);
        const cmd: CommandType = mod.default || mod;
        if (!cmd?.data?.name) {
          post(`Skipped invalid command (missing data.name): ${full}`, "W");
          continue;
        }
        client.registry.register(cmd);
        // mirror on client.commands for backward compatibility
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
  if (!fs.existsSync(dir)) {
    post(`Events directory not found: ${dir}`, "W");
    return 0;
  }

  let count = 0;
  const registered = new Set<string>();

  const walk = (current: string) => {
    for (const item of fs.readdirSync(current)) {
      const full = path.join(current, item);
      if (fs.statSync(full).isDirectory()) {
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
        let enabled = true;
        let handler: (...args: any[]) => any;

        if (typeof exported === "function") {
          eventName = path.basename(item, path.extname(item));
          if (eventName === "ready") eventName = "clientReady";
          handler = exported.bind(null, client);
        } else if (exported && typeof exported.execute === "function") {
          const ev = exported as EventModule;
          eventName = ev.name;
          once = Boolean(ev.once);
          enabled = ev.enabled !== false;
          handler = ev.execute.bind(null, client);
        } else {
          post(`Skipped invalid event file: ${full}`, "W");
          continue;
        }

        if (!enabled || client.config.disabledEvents.includes(eventName)) {
          post(`Event disabled by config: ${eventName}`, "I");
          continue;
        }

        const key = `${once ? "once" : "on"}:${eventName}:${full}`;
        if (registered.has(`${once ? "once" : "on"}:${eventName}`)) {
          post(`Duplicate listener for ${eventName} from ${full}`, "W");
        }
        registered.add(`${once ? "once" : "on"}:${eventName}`);

        const wrapped = async (...args: any[]) => {
          try {
            await handler(...args);
          } catch (e) {
            post(`Error in event ${eventName}`, "E");
            error(e);
          }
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
