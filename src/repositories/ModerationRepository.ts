import {
  ModerationCaseModel,
  IModerationCase,
  CaseType,
  CaseStatus
} from "../models/ModerationCase";
import { WarningModel, IWarning } from "../models/Warning";

export default class ModerationRepository {
  /** Next monotonic case id per guild (atomic-ish via max+1; for high concurrency use counters collection) */
  async nextCaseId(guildId: string): Promise<number> {
    const last = await ModerationCaseModel.findOne({ guildId })
      .sort({ caseId: -1 })
      .select("caseId")
      .lean()
      .exec();
    return (last?.caseId ?? 0) + 1;
  }

  async createCase(input: {
    guildId: string;
    type: CaseType;
    targetId: string;
    moderatorId: string;
    reason: string;
    durationMs?: number;
    expiresAt?: Date | null;
    status?: CaseStatus;
    metadata?: Record<string, unknown>;
  }): Promise<IModerationCase> {
    const caseId = await this.nextCaseId(input.guildId);
    return ModerationCaseModel.create({
      ...input,
      caseId,
      status: input.status ?? "active"
    });
  }

  async getCase(guildId: string, caseId: number): Promise<IModerationCase | null> {
    return ModerationCaseModel.findOne({ guildId, caseId }).exec();
  }

  async listCasesForUser(
    guildId: string,
    targetId: string,
    limit = 20,
    skip = 0
  ): Promise<IModerationCase[]> {
    return ModerationCaseModel.find({ guildId, targetId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async addWarning(input: {
    guildId: string;
    userId: string;
    moderatorId: string;
    reason: string;
    caseId?: number;
  }): Promise<IWarning> {
    return WarningModel.create({ ...input, active: true });
  }

  async countActiveWarnings(guildId: string, userId: string): Promise<number> {
    return WarningModel.countDocuments({ guildId, userId, active: true }).exec();
  }

  async listWarnings(
    guildId: string,
    userId: string,
    activeOnly = true
  ): Promise<IWarning[]> {
    const q: any = { guildId, userId };
    if (activeOnly) q.active = true;
    return WarningModel.find(q).sort({ createdAt: -1 }).exec();
  }

  async clearWarnings(guildId: string, userId: string): Promise<number> {
    const res = await WarningModel.updateMany(
      { guildId, userId, active: true },
      { $set: { active: false } }
    ).exec();
    return res.modifiedCount;
  }
}
