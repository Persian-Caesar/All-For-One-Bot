import { Schema, model, Document } from "mongoose";

export type Language = "en" | "fa";

export interface IGuildModules {
  moderation: boolean;
  automod: boolean;
  logging: boolean;
  welcome: boolean;
  leveling: boolean;
  economy: boolean;
  tickets: boolean;
}

export interface IGuild extends Document {
  guildId: string;
  language: Language;
  prefix: string;
  timezone?: string;
  embedColor?: string;
  logChannelId?: string;
  muteRoleId?: string;
  modules: IGuildModules;
  disabledCommands: string[];
  disabledEvents: string[];
  createdAt: Date;
  updatedAt: Date;
}

const GuildSchema = new Schema<IGuild>(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    language: { type: String, enum: ["en", "fa"], default: "en" },
    prefix: { type: String, default: "!" },
    timezone: { type: String, default: "UTC" },
    embedColor: { type: String, default: "#5865F2" },
    logChannelId: { type: String, default: null },
    muteRoleId: { type: String, default: null },
    modules: {
      moderation: { type: Boolean, default: true },
      automod: { type: Boolean, default: false },
      logging: { type: Boolean, default: false },
      welcome: { type: Boolean, default: false },
      leveling: { type: Boolean, default: false },
      economy: { type: Boolean, default: false },
      tickets: { type: Boolean, default: false }
    },
    disabledCommands: { type: [String], default: [] },
    disabledEvents: { type: [String], default: [] }
  },
  { timestamps: true }
);

export const GuildModel = model<IGuild>("Guild", GuildSchema);
