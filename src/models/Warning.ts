import { Schema, model, Document } from "mongoose";

export interface IWarning extends Document {
  guildId: string;
  userId: string;
  moderatorId: string;
  reason: string;
  caseId?: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WarningSchema = new Schema<IWarning>(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    moderatorId: { type: String, required: true },
    reason: { type: String, default: "No reason provided", maxlength: 1024 },
    caseId: { type: Number, default: null },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

WarningSchema.index({ guildId: 1, userId: 1, active: 1 });

export const WarningModel = model<IWarning>("Warning", WarningSchema);
