import {
  Client,
  ClientOptions,
  Collection,
  GatewayIntentBits,
  Partials
} from "discord.js";
import { CommandType } from "../types";
import config, { AppConfig } from "../config";
import CommandRegistry from "../infrastructure/registry/CommandRegistry";
import { connectMongo, isDbReady, disconnectMongo } from "../infrastructure/database/mongo";
import {
  GuildRepository,
  ModerationRepository,
  UserRepository,
  AuditLogRepository
} from "../repositories";

export default class DiscordClient extends Client {
  commands: Collection<string, CommandType> = new Collection();
  cooldowns: Collection<string, Collection<string, number>> = new Collection();
  config: AppConfig = config;
  ready = false;
  registry = new CommandRegistry();

  /** Data layer */
  repos = {
    guild: new GuildRepository(),
    moderation: new ModerationRepository(),
    user: new UserRepository(),
    audit: new AuditLogRepository()
  };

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

  async initDatabase(): Promise<boolean> {
    return connectMongo();
  }

  get isDatabaseReady(): boolean {
    return isDbReady();
  }

  async shutdown(): Promise<void> {
    await disconnectMongo();
    this.destroy();
  }
}
