import { Guild, GuildMember, User } from "discord.js";
import DiscordClient from "../../classes/Client";
import { CaseType } from "../../models/ModerationCase";

export default class ModerationService {
  constructor(private client: DiscordClient) {}

  private async recordCase(input: {
    guildId: string;
    type: CaseType;
    targetId: string;
    moderatorId: string;
    reason: string;
    durationMs?: number;
    expiresAt?: Date | null;
  }) {
    if (!this.client.isDatabaseReady) return null;
    try {
      const c = await this.client.repos.moderation.createCase(input);
      await this.client.repos.audit.write({
        guildId: input.guildId,
        action: `mod.${input.type}`,
        actorId: input.moderatorId,
        targetId: input.targetId,
        details: { caseId: c.caseId, reason: input.reason }
      });
      return c;
    } catch {
      return null;
    }
  }

  async ban(
    guild: Guild,
    user: User,
    moderatorId: string,
    moderatorTag: string,
    reason: string
  ) {
    try {
      await guild.members.ban(user.id, { reason: `${moderatorTag}: ${reason}` });
      const modCase = await this.recordCase({
        guildId: guild.id,
        type: "ban",
        targetId: user.id,
        moderatorId,
        reason
      });
      return { ok: true as const, caseId: modCase?.caseId };
    } catch (e: any) {
      return { ok: false as const, error: e?.message || "ban_failed" };
    }
  }

  async kick(
    member: GuildMember,
    moderatorId: string,
    moderatorTag: string,
    reason: string
  ) {
    try {
      await member.kick(`${moderatorTag}: ${reason}`);
      const modCase = await this.recordCase({
        guildId: member.guild.id,
        type: "kick",
        targetId: member.id,
        moderatorId,
        reason
      });
      return { ok: true as const, caseId: modCase?.caseId };
    } catch (e: any) {
      return { ok: false as const, error: e?.message || "kick_failed" };
    }
  }

  async timeout(
    member: GuildMember,
    ms: number,
    moderatorId: string,
    moderatorTag: string,
    reason: string
  ) {
    try {
      await member.timeout(ms, `${moderatorTag}: ${reason}`);
      const modCase = await this.recordCase({
        guildId: member.guild.id,
        type: "timeout",
        targetId: member.id,
        moderatorId,
        reason,
        durationMs: ms,
        expiresAt: new Date(Date.now() + ms)
      });
      return { ok: true as const, caseId: modCase?.caseId };
    } catch (e: any) {
      return { ok: false as const, error: e?.message || "timeout_failed" };
    }
  }

  async warn(
    guildId: string,
    userId: string,
    moderatorId: string,
    reason: string
  ) {
    if (!this.client.isDatabaseReady) {
      return { ok: false as const, error: "DATABASE_UNAVAILABLE" };
    }
    const modCase = await this.recordCase({
      guildId,
      type: "warn",
      targetId: userId,
      moderatorId,
      reason
    });
    await this.client.repos.moderation.addWarning({
      guildId,
      userId,
      moderatorId,
      reason,
      caseId: modCase?.caseId
    });
    const count = await this.client.repos.moderation.countActiveWarnings(
      guildId,
      userId
    );
    return { ok: true as const, caseId: modCase?.caseId, count };
  }
}
