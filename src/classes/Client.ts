import {
  Client,
  ClientOptions,
  Collection,
  GatewayIntentBits,
  Partials
} from "discord.js";
import { CommandType } from "../types/interfaces";
import Database from "./Database";
import config from "../config";

export default class DiscordClient extends Client {
  commands: Collection<string, CommandType>;
  cooldowns: Collection<string, Collection<string, number>>;
  config: typeof config;
  db: Database | null;

  constructor(options?: ClientOptions) {
    if (!options) {
      options = {
        intents: [
          GatewayIntentBits.Guilds,
          GatewayIntentBits.GuildMembers,
          GatewayIntentBits.GuildMessages,
          GatewayIntentBits.GuildModeration,
          GatewayIntentBits.GuildWebhooks,
          GatewayIntentBits.MessageContent
        ],
        partials: [
          Partials.Channel,
          Partials.GuildMember,
          Partials.Message,
          Partials.User
        ],
        allowedMentions: {
          repliedUser: true
        }
      };
    }

    super(options);
    this.commands = new Collection();
    this.cooldowns = new Collection();
    this.config = config;
    this.token = this.config.token;
    this.db = null;

    // Load database asynchronously
    (async () => {
      try {
        const databaseFile = await import("../utils/database");
        const loadDB = databaseFile.default || databaseFile;
        const dbInstance = await loadDB();
        if (dbInstance) {
          this.db = new Database(dbInstance);
        }
      } catch (e) {
        console.error("Failed to initialize database:", e);
      }
    })();
  }
}
