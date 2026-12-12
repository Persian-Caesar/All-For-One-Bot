import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ChatInputCommandInteraction,
  Message,
  MessageContextMenuCommandInteraction,
  UserContextMenuCommandInteraction,
  PermissionsBitField,
  AutocompleteInteraction,
  PermissionResolvable
} from "discord.js";
import DiscordClient from "../classes/Client";

export type Language = "en" | "fa";
export type Category = "moderation" | "utility" | "admin" | "context";

export type CommandContext =
  | ChatInputCommandInteraction
  | Message
  | UserContextMenuCommandInteraction
  | MessageContextMenuCommandInteraction;

export interface CommandOption {
  name: string;
  description: string;
  type: ApplicationCommandOptionType;
  required?: boolean;
  choices?: { name: string; value: string | number }[];
  options?: CommandOption[];
  channel_types?: number[];
  autocomplete?: boolean;
  min_value?: number;
  max_value?: number;
}

export interface CommandMeta {
  name: string;
  description: string;
  type?: ApplicationCommandType;
  default_member_permissions?: PermissionsBitField | PermissionResolvable;
  dm_permission?: boolean;
  nsfw?: boolean;
  options?: CommandOption[];
}

export interface CommandType {
  data: CommandMeta;
  category: Category;
  aliases?: string[];
  cooldown?: number;
  only_owner?: boolean;
  guildOnly?: boolean;
  only_slash?: boolean;
  only_message?: boolean;
  userPermissions?: PermissionResolvable[];
  botPermissions?: PermissionResolvable[];
  run: (client: DiscordClient, context: CommandContext, args?: string[]) => Promise<unknown>;
  autocomplete?: (client: DiscordClient, interaction: AutocompleteInteraction) => Promise<unknown>;
}

export interface EventModule {
  name: string;
  once?: boolean;
  enabled?: boolean;
  execute: (client: DiscordClient, ...args: any[]) => Promise<unknown> | unknown;
}

export interface MiddlewareResult {
  ok: boolean;
  message?: string;
  silent?: boolean;
}

export type MiddlewareFn = (
  client: DiscordClient,
  context: CommandContext,
  command: CommandType,
  args?: string[]
) => Promise<MiddlewareResult> | MiddlewareResult;
