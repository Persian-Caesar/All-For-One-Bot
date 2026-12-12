import { Schema, model, Document } from "mongoose";

export type CaseType =
  | "ban"
  | "unban"
  | "kick"
  | "timeout"
  | "untimeout"
  | "warn"
  | "mute"
  | "softban"
  | "other";

export type CaseStatus = "active" | "expired" | "revoked";

export interface IModerationCase extends Document {
  guildId: string;
  caseId: number;
  type: CaseType;
  status: CaseStatus;
  targetId: string;
  moderatorId: string;
  reason: string;
  durationMs?: number;
  expiresAt?: Date | null;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const ModerationCaseSchema = new Schema<IModerationCase>(
  {
    guildId: { type: String, required: true, index: true },
    caseId: { type: Number, required: true },
    type: {
      type: String,
      enum: ["ban", "unban", "kick", "timeout", "untimeout", "warn", "mute", "softban", "other"],
      required: true
    },
    status: {
      type: String,
      enum: ["active", "expired", "revoked"],
      default: "active",
      index: true
    },
    targetId: { type: String, required: true, index: true },
    moderatorId: { type: String, required: true },
    reason: { type: String, default: "No reason provided", maxlength: 1024 },
    durationMs: { type: Number, default: null },
    expiresAt: { type: Date, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

// One case number per guild
ModerationCaseSchema.index({ guildId: 1, caseId: 1 }, { unique: true });
// Look up active cases for a user in a guild
ModerationCaseSchema.index({ guildId: 1, targetId: 1, status: 1 });
// TTL-style cleanup can be scheduled; expiresAt index helps queries
ModerationCaseSchema.index({ expiresAt: 1 }, { sparse: true });

export const ModerationCaseModel = model<IModerationCase>(
  "ModerationCase",
  ModerationCaseSchema
);
