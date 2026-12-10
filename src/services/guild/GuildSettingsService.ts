import DiscordClient from "../../classes/Client";
import { GuildSettings, Language } from "../../types";
import config from "../../config";

export default class GuildSettingsService {
  constructor(private client: DiscordClient) {}

  private key(guildId: string) {
    return `guilds.${guildId}`;
  }

  async get(guildId: string): Promise<GuildSettings> {
    if (!this.client.db) {
      return { language: config.defaultLanguage };
    }
    const data = await this.client.db.get<GuildSettings>(this.key(guildId));
    return {
      language: data?.language || config.defaultLanguage,
      prefix: data?.prefix,
      logChannel: data?.logChannel,
      muteRole: data?.muteRole,
      disabledEvents: data?.disabledEvents,
      disabledCommands: data?.disabledCommands
    };
  }

  async setLanguage(guildId: string, language: Language): Promise<void> {
    if (!this.client.db) throw new Error("DATABASE_UNAVAILABLE");
    const current = (await this.client.db.get<Record<string, unknown>>(this.key(guildId))) || {};
    current.language = language;
    await this.client.db.set(this.key(guildId), current);
  }

  async setPrefix(guildId: string, prefix: string): Promise<void> {
    if (!this.client.db) throw new Error("DATABASE_UNAVAILABLE");
    const current = (await this.client.db.get<Record<string, unknown>>(this.key(guildId))) || {};
    current.prefix = prefix;
    await this.client.db.set(this.key(guildId), current);
  }
}
