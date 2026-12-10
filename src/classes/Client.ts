import {
  Client,
  ClientOptions,
  Collection,
  GatewayIntentBits,
  Partials
} from "discord.js";
import { CommandType } from "../types";
import Database from "./Database";
import config, { AppConfig } from "../config";

/**
 * Extended Discord client.
 * Database is NOT initialized in the constructor.
 * Call `client.initDatabase()` during controlled startup before login.
 */
export default class DiscordClient extends Client {
  commands: Collection<string, CommandType> = new Collection();
  cooldowns: Collection<string, Collection<string, number>> = new Collection();
  config: AppConfig = config;
  db: Database | null = null;
  ready: boolean = false;

  constructor(options?: ClientOptions) {
    super(
      options ?? {
        intents: [
          GatewayIntentBits.Guilds,
          GatewayIntentBits.GuildMembers,
          GatewayIntentBits.GuildMessages,
          GatewayIntentBits.GuildModeration,
          GatewayIntentBits.MessageContent,
          GatewayIntentBits.GuildWebhooks
        ],
        partials: [
          Partials.Channel,
          Partials.GuildMember,
          Partials.Message,
          Partials.User
        ],
        allowedMentions: {
          repliedUser: true,
          parse: ["users", "roles"]
        }
      }
    );

    this.token = this.config.token;
  }

  /** Controlled database initialization – must be awaited before login */
  async initDatabase(): Promise<void> {
    const loadDB = (await import("../utils/database")).default;
    const instance = await loadDB();
    if (instance) {
      this.db = new Database(instance);
    }
  }

  /** Returns true only when database layer is usable */
  get isDatabaseReady(): boolean {
    return this.db !== null;
  }
}
