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
import CommandRegistry from "../infrastructure/registry/CommandRegistry";

export default class DiscordClient extends Client {
  commands: Collection<string, CommandType> = new Collection();
  cooldowns: Collection<string, Collection<string, number>> = new Collection();
  config: AppConfig = config;
  db: Database | null = null;
  ready = false;
  registry = new CommandRegistry();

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

  async initDatabase(): Promise<void> {
    const loadDB = (await import("../utils/database")).default;
    const instance = await loadDB();
    if (instance) this.db = new Database(instance);
  }

  get isDatabaseReady(): boolean {
    return this.db !== null;
  }
}
