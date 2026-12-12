import { Schema, model, Document } from "mongoose";

export interface ILevel extends Document {
  guildId: string;
  userId: string;
  xp: number;
  level: number;
  totalXp: number;
  createdAt: Date;
  updatedAt: Date;
}

const LevelSchema = new Schema<ILevel>(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 0, min: 0 },
    totalXp: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

LevelSchema.index({ guildId: 1, userId: 1 }, { unique: true });
LevelSchema.index({ guildId: 1, totalXp: -1 }); // leaderboard

export const LevelModel = model<ILevel>("Level", LevelSchema);
