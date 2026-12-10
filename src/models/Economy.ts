import { Schema, model, Document } from "mongoose";

export interface IEconomy extends Document {
  guildId: string;
  userId: string;
  wallet: number;
  bank: number;
  lastDaily?: Date | null;
  lastWeekly?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const EconomySchema = new Schema<IEconomy>(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    wallet: { type: Number, default: 0, min: 0 },
    bank: { type: Number, default: 0, min: 0 },
    lastDaily: { type: Date, default: null },
    lastWeekly: { type: Date, default: null }
  },
  { timestamps: true }
);

EconomySchema.index({ guildId: 1, userId: 1 }, { unique: true });
EconomySchema.index({ guildId: 1, wallet: -1 });

export const EconomyModel = model<IEconomy>("Economy", EconomySchema);
