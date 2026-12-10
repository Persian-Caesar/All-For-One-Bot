import { Schema, model, Document } from "mongoose";

export type PremiumTarget = "user" | "guild";

export interface IPremium extends Document {
  targetType: PremiumTarget;
  targetId: string;
  plan: string;
  active: boolean;
  startsAt: Date;
  endsAt?: Date | null;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const PremiumSchema = new Schema<IPremium>(
  {
    targetType: { type: String, enum: ["user", "guild"], required: true },
    targetId: { type: String, required: true },
    plan: { type: String, default: "default" },
    active: { type: Boolean, default: true, index: true },
    startsAt: { type: Date, default: Date.now },
    endsAt: { type: Date, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

PremiumSchema.index({ targetType: 1, targetId: 1 }, { unique: true });
// Optional TTL when endsAt is set – documents expire after endsAt
PremiumSchema.index({ endsAt: 1 }, { expireAfterSeconds: 0, sparse: true });

export const PremiumModel = model<IPremium>("Premium", PremiumSchema);
