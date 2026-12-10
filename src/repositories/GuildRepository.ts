import { GuildModel, IGuild, Language } from "../models/Guild";
import config from "../config";

export default class GuildRepository {
  async findByGuildId(guildId: string): Promise<IGuild | null> {
    return GuildModel.findOne({ guildId }).exec();
  }

  async getOrCreate(guildId: string): Promise<IGuild> {
    const existing = await this.findByGuildId(guildId);
    if (existing) return existing;
    return GuildModel.create({
      guildId,
      language: config.defaultLanguage,
      prefix: config.prefix
    });
  }

  async setLanguage(guildId: string, language: Language): Promise<IGuild> {
    return GuildModel.findOneAndUpdate(
      { guildId },
      { $set: { language } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).exec() as Promise<IGuild>;
  }

  async setPrefix(guildId: string, prefix: string): Promise<IGuild> {
    return GuildModel.findOneAndUpdate(
      { guildId },
      { $set: { prefix } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).exec() as Promise<IGuild>;
  }

  async setLogChannel(guildId: string, channelId: string | null): Promise<IGuild> {
    return GuildModel.findOneAndUpdate(
      { guildId },
      { $set: { logChannelId: channelId } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).exec() as Promise<IGuild>;
  }

  async updateModules(
    guildId: string,
    modules: Partial<IGuild["modules"]>
  ): Promise<IGuild | null> {
    const $set: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(modules)) {
      $set[`modules.${k}`] = v;
    }
    return GuildModel.findOneAndUpdate(
      { guildId },
      { $set },
      { new: true }
    ).exec();
  }
}
