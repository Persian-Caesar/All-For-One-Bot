import { Schema, model, Document } from "mongoose";

export type SuggestionStatus = "pending" | "approved" | "rejected" | "implemented";

export interface ISuggestion extends Document {
  guildId: string;
  messageId?: string;
  authorId: string;
  content: string;
  status: SuggestionStatus;
  upvotes: string[];
  downvotes: string[];
  staffResponse?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SuggestionSchema = new Schema<ISuggestion>(
  {
    guildId: { type: String, required: true, index: true },
    messageId: { type: String, default: null },
    authorId: { type: String, required: true },
    content: { type: String, required: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "implemented"],
      default: "pending",
      index: true
    },
    upvotes: { type: [String], default: [] },
    downvotes: { type: [String], default: [] },
    staffResponse: { type: String, default: null, maxlength: 1000 }
  },
  { timestamps: true }
);

SuggestionSchema.index({ guildId: 1, status: 1, createdAt: -1 });

export const SuggestionModel = model<ISuggestion>("Suggestion", SuggestionSchema);
