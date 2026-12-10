import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ChatInputCommandInteraction,
  Message,
  MessageContextMenuCommandInteraction,
  UserContextMenuCommandInteraction,
  PermissionsBitField,
  AutocompleteInteraction,
  PermissionResolvable,
  ButtonInteraction,
  StringSelectMenuInteraction,
  ModalSubmitInteraction
} from "discord.js";
import DiscordClient from "../classes/Client";

export type Language = "en" | "fa";
export type Category = "moderation" | "utility" | "admin" | "context";

/** Any interaction or message the bot can respond to for a command */
export type CommandContext =
  | ChatInputCommandInteraction
  | Message
  | UserContextMenuCommandInteraction
  | MessageContextMenuCommandInteraction;

export type ComponentContext =
  | ButtonInteraction
  | StringSelectMenuInteraction
  | ModalSubmitInteraction;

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
  /** Restrict to guilds (default true for most mod commands) */
  guildOnly?: boolean;
  /** default true */
  only_slash?: boolean;
  /** default true for chat commands */
  only_message?: boolean;
  /** required user permissions (runtime) */
  userPermissions?: PermissionResolvable[];
  /** required bot permissions (runtime) */
  botPermissions?: PermissionResolvable[];
  run: (
    client: DiscordClient,
    context: CommandContext,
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
  disabledEvents?: string[];
  disabledCommands?: string[];
}

export interface EventModule {
  name: string;
  once?: boolean;
  /** if false, event won't be registered */
  enabled?: boolean;
  execute: (client: DiscordClient, ...args: any[]) => Promise<unknown> | unknown;
}

/** Result of a middleware chain */
export interface MiddlewareResult {
  ok: boolean;
  /** i18n key or raw message */
  message?: string;
  silent?: boolean;
}

export type MiddlewareFn = (
  client: DiscordClient,
  context: CommandContext,
  command: CommandType,
  args?: string[]
) => Promise<MiddlewareResult> | MiddlewareResult;
