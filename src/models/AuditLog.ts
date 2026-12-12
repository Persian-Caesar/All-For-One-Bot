import { Schema, model, Document } from "mongoose";

export interface IAuditLog extends Document {
  guildId: string;
  action: string;
  actorId?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    guildId: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    actorId: { type: String, default: null },
    targetId: { type: String, default: null },
    details: { type: Schema.Types.Mixed, default: {} }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

AuditLogSchema.index({ guildId: 1, createdAt: -1 });
// Retain logs ~180 days then auto-delete
AuditLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 180 * 24 * 60 * 60 }
);

export const AuditLogModel = model<IAuditLog>("AuditLog", AuditLogSchema);
