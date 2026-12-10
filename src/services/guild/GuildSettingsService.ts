import DiscordClient from "../../classes/Client";
import { Language } from "../../models/Guild";
import config from "../../config";

/**
 * Guild settings via MongoDB GuildRepository.
 * No quick.db dependency.
 */
export default class GuildSettingsService {
  constructor(private client: DiscordClient) {}

  async getLanguage(guildId: string): Promise<Language> {
    if (!this.client.isDatabaseReady) return config.defaultLanguage;
    const g = await this.client.repos.guild.getOrCreate(guildId);
    return g.language || config.defaultLanguage;
  }

  async setLanguage(guildId: string, language: Language): Promise<void> {
    if (!this.client.isDatabaseReady) throw new Error("DATABASE_UNAVAILABLE");
    await this.client.repos.guild.setLanguage(guildId, language);
  }

  async getPrefix(guildId: string): Promise<string> {
    if (!this.client.isDatabaseReady) return config.prefix;
    const g = await this.client.repos.guild.getOrCreate(guildId);
    return g.prefix || config.prefix;
  }

  async setPrefix(guildId: string, prefix: string): Promise<void> {
    if (!this.client.isDatabaseReady) throw new Error("DATABASE_UNAVAILABLE");
    await this.client.repos.guild.setPrefix(guildId, prefix);
  }

  async isCommandDisabled(guildId: string, commandName: string): Promise<boolean> {
    if (!this.client.isDatabaseReady) return false;
    const g = await this.client.repos.guild.findByGuildId(guildId);
    return Boolean(g?.disabledCommands?.includes(commandName));
  }
}
