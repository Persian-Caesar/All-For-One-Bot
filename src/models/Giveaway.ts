import { Schema, model, Document } from "mongoose";

export interface IGiveaway extends Document {
  guildId: string;
  channelId: string;
  messageId: string;
  hostId: string;
  prize: string;
  winnerCount: number;
  endsAt: Date;
  ended: boolean;
  participants: string[];
  winners: string[];
  createdAt: Date;
  updatedAt: Date;
}

const GiveawaySchema = new Schema<IGiveaway>(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true },
    messageId: { type: String, required: true, unique: true },
    hostId: { type: String, required: true },
    prize: { type: String, required: true, maxlength: 256 },
    winnerCount: { type: Number, default: 1, min: 1 },
    endsAt: { type: Date, required: true, index: true },
    ended: { type: Boolean, default: false, index: true },
    participants: { type: [String], default: [] },
    winners: { type: [String], default: [] }
  },
  { timestamps: true }
);

GiveawaySchema.index({ guildId: 1, ended: 1, endsAt: 1 });

export const GiveawayModel = model<IGiveaway>("Giveaway", GiveawaySchema);
