import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ChannelType,
  ChatInputCommandInteraction,
  Message,
  PermissionsBitField
} from "discord.js";
import { Categories, CommandOptions } from "./types";
import DiscordClient from "../classes/Client";

export interface CommandOption {
  name: string;
  description: string;
  type: ApplicationCommandOptionType;
  channel_types?: ChannelType[];
  required?: boolean;
  options?: CommandOptions;
  autocomplete?: boolean;
  choices?: Array<{ name: string; value: string }>;
  default_member_permissions?: PermissionsBitField;
  default_bot_permissions?: PermissionsBitField;
}

export interface CommandType {
  data: {
    id?: string;
    name: string;
    description: string;
    type?: ApplicationCommandType;
    default_member_permissions?: PermissionsBitField;
    default_bot_permissions?: PermissionsBitField;
    dm_permission?: boolean;
    nsfw?: boolean;
    options?: CommandOptions;
  };
  category: Categories;
  aliases?: string[];
  usage?: string;
  cooldown?: number;
  only_owner?: boolean;
  only_slash?: boolean;
  only_message?: boolean;
  run: (
    client: DiscordClient,
    interaction: ChatInputCommandInteraction | Message,
    args?: string[]
  ) => Promise<any>;
}

export interface PackageJson {
  name: string;
  version: string;
}
