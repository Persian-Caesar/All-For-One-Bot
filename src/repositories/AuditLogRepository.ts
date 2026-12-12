import { AuditLogModel, IAuditLog } from "../models/AuditLog";

export default class AuditLogRepository {
  async write(input: {
    guildId: string;
    action: string;
    actorId?: string;
    targetId?: string;
    details?: Record<string, unknown>;
  }): Promise<IAuditLog> {
    return AuditLogModel.create(input);
  }

  async list(
    guildId: string,
    options: { action?: string; limit?: number; skip?: number } = {}
  ): Promise<IAuditLog[]> {
    const q: any = { guildId };
    if (options.action) q.action = options.action;
    return AuditLogModel.find(q)
      .sort({ createdAt: -1 })
      .skip(options.skip ?? 0)
      .limit(options.limit ?? 50)
      .exec();
  }
}
