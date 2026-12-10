import {
  Client,
  Collection,
  ChatInputCommandInteraction,
  Message,
  PermissionResolvable,
  ApplicationCommandType,
  ApplicationCommandOptionData,
  AutocompleteInteraction,
  ButtonInteraction,
  StringSelectMenuInteraction,
  ModalSubmitInteraction
} from "discord.js";
import { Player } from "discord-player";

export interface BotClient extends Client {
  config: Config;
  token: string;
  commands: Collection<string, Command>;
  cooldowns: Collection<string, Collection<string, number>>;
  db: any; // quick.db or other
  player?: Player;
}

export interface Config {
  token: string;
  prefix: string;
  serverId: string;
  only_one_guild: boolean;
  source: {
    database: {
      type: "mysql" | "sql" | "mongodb" | "json" | "";
      mongoURL: string;
      mysql: {
        host: string;
        user: string;
        password: string;
        database: string;
      };
    };
  };
  status: {
    activity: string[];
    type: any[];
    presence: ("online" | "dnd" | "idle" | "offline")[];
  };
  webhook: {
    url: string;
    username: string;
    avatar: string;
  };
  owners: string[];
  chat_bot: {
    name: string;
    gender: "Male" | "Female" | string;
  };
}

export interface Command {
  name: string;
  description: string;
  category: string;
  type?: ApplicationCommandType;
  cooldown?: number;
  user_permissions?: PermissionResolvable[];
  bot_permissions?: PermissionResolvable[];
  dm_permissions?: boolean;
  only_owner?: boolean;
  only_admin?: boolean;
  only_slash?: boolean;
  only_message?: boolean;
  options?: ApplicationCommandOptionData[];
  run: (
    client: BotClient,
    interaction: ChatInputCommandInteraction | Message,
    args?: string[]
  ) => Promise<any> | any;
  autocomplete?: (client: BotClient, interaction: AutocompleteInteraction) => Promise<any>;
}

export interface Event {
  name: string;
  once?: boolean;
  run: (client: BotClient, ...args: any[]) => Promise<any> | any;
}
