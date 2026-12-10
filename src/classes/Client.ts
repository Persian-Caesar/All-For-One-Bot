import {
  Client,
  ClientOptions,
  Collection,
  GatewayIntentBits,
  Partials
} from "discord.js";
import { CommandType } from "../types";
import Database from "./Database";
import config from "../config";

export default class DiscordClient extends Client {
  commands: Collection<string, CommandType> = new Collection();
  cooldowns: Collection<string, Collection<string, number>> = new Collection();
  config = config;
  db: Database | null = null;

  constructor(options?: ClientOptions) {
    super(
      options || {
        intents: [
          GatewayIntentBits.Guilds,
          GatewayIntentBits.GuildMembers,
          GatewayIntentBits.GuildMessages,
          GatewayIntentBits.GuildModeration,
          GatewayIntentBits.MessageContent,
          GatewayIntentBits.GuildWebhooks
        ],
        partials: [Partials.Channel, Partials.GuildMember, Partials.Message, Partials.User],
        allowedMentions: { repliedUser: true, parse: ["users", "roles"] }
      }
    );

    this.token = this.config.token;

    // Async database init
    (async () => {
      try {
        const loadDB = (await import("../utils/database")).default;
        const instance = await loadDB();
        if (instance) this.db = new Database(instance);
      } catch (e) {
        console.error("[DB] Init failed:", e);
      }
    })();
  }
}
