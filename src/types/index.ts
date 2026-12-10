import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ChatInputCommandInteraction,
  Message,
  PermissionsBitField,
  AutocompleteInteraction
} from "discord.js";
import DiscordClient from "../classes/Client";

export type Language = "en" | "fa";
export type Category = "moderation" | "utility" | "admin";

export interface CommandOption {
  name: string;
  description: string;
  type: ApplicationCommandOptionType;
  required?: boolean;
  choices?: { name: string; value: string }[];
  options?: CommandOption[];
  channel_types?: number[];
  autocomplete?: boolean;
  min_value?: number;
  max_value?: number;
}

export interface CommandType {
  data: {
    name: string;
    description: string;
    type?: ApplicationCommandType;
    default_member_permissions?: PermissionsBitField;
    dm_permission?: boolean;
    options?: CommandOption[];
  };
  category: Category;
  aliases?: string[];
  cooldown?: number;
  only_owner?: boolean;
  /** default true */
  only_slash?: boolean;
  /** default true */
  only_message?: boolean;
  run: (
    client: DiscordClient,
    interaction: ChatInputCommandInteraction | Message,
    args?: string[]
  ) => Promise<unknown>;
  autocomplete?: (
    client: DiscordClient,
    interaction: AutocompleteInteraction
  ) => Promise<unknown>;
}

export interface GuildSettings {
  language: Language;
  prefix?: string;
  logChannel?: string;
  muteRole?: string;
}

export interface EventModule {
  name: string;
  once?: boolean;
  execute: (client: DiscordClient, ...args: any[]) => Promise<unknown> | unknown;
}
