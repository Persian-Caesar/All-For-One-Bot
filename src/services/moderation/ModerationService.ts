import { Guild, GuildMember, User } from "discord.js";
import DiscordClient from "../../classes/Client";

/**
 * Business logic for moderation actions.
 * Commands should call this service instead of embedding API calls only.
 */
export default class ModerationService {
  constructor(private client: DiscordClient) {}

  async ban(
    guild: Guild,
    user: User,
    moderatorTag: string,
    reason: string
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      await guild.members.ban(user.id, {
        reason: `${moderatorTag}: ${reason}`
      });
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e?.message || "ban_failed" };
    }
  }

  async kick(
    member: GuildMember,
    moderatorTag: string,
    reason: string
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      await member.kick(`${moderatorTag}: ${reason}`);
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e?.message || "kick_failed" };
    }
  }

  async timeout(
    member: GuildMember,
    ms: number,
    moderatorTag: string,
    reason: string
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      await member.timeout(ms, `${moderatorTag}: ${reason}`);
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e?.message || "timeout_failed" };
    }
  }
}
