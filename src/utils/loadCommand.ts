import fs from "fs";
import path from "path";
import { Collection } from "discord.js";
import { Command } from "../types";

/**
 * Recursively load command files from directory
 */
export default function loadCommand(
  dir: string,
  type: "only_slash" | "only_message",
  collection: Collection<string, Command>
): void {
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      loadCommand(fullPath, type, collection);
    } else if (file.endsWith(".ts") || file.endsWith(".js")) {
      try {
        // Clear cache for hot reload in dev
        delete require.cache[require.resolve(fullPath)];
        const command: Command = require(fullPath).default || require(fullPath);

        if (command && command.name && command[type]) {
          collection.set(command.name, command);
        }
      } catch (e) {
        console.error(`Failed to load command ${fullPath}:`, e);
      }
    }
  }
}
