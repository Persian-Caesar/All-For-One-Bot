import { Schema, model, Document } from "mongoose";

export type TicketStatus = "open" | "claimed" | "closed";

export interface ITicket extends Document {
  guildId: string;
  channelId: string;
  ownerId: string;
  claimedBy?: string | null;
  status: TicketStatus;
  subject?: string;
  closedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true, unique: true },
    ownerId: { type: String, required: true, index: true },
    claimedBy: { type: String, default: null },
    status: {
      type: String,
      enum: ["open", "claimed", "closed"],
      default: "open",
      index: true
    },
    subject: { type: String, default: null, maxlength: 256 },
    closedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

TicketSchema.index({ guildId: 1, ownerId: 1, status: 1 });

export const TicketModel = model<ITicket>("Ticket", TicketSchema);
