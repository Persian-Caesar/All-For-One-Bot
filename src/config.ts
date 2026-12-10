import { ActivityType, PresenceStatusData } from "discord.js";

export interface AppConfig {
  token: string;
  prefix: string;
  serverId: string;
  only_one_guild: boolean;
  defaultLanguage: "en" | "fa";
  owners: string[];
  disabledEvents: string[];
  mongoUri: string;
  nodeEnv: "development" | "production" | string;
  status: {
    activity: string[];
    type: ActivityType[];
    presence: PresenceStatusData[];
  };
  webhook: {
    url: string;
    username: string;
    avatar: string;
  };
}

const config: AppConfig = {
  token: process.env.token || "",
  prefix: process.env.prefix || "!",
  serverId: process.env.server_id || "",
  only_one_guild: false,
  defaultLanguage: "en",
  owners: [],
  disabledEvents: [],
  mongoUri: process.env.mongo_uri || process.env.MONGO_URI || "",
  nodeEnv: process.env.node_env || process.env.NODE_ENV || "development",

  status: {
    activity: [
      "Managing servers",
      "Watching {servers} servers",
      "Helping {members} members",
      "/help | !help"
    ],
    type: [
      ActivityType.Watching,
      ActivityType.Watching,
      ActivityType.Watching,
      ActivityType.Listening
    ],
    presence: ["online"]
  },

  webhook: {
    url: process.env.webhook_url || "",
    username: process.env.webhook_username || "Manager Bot",
    avatar: process.env.webhook_avatar || ""
  }
};

export default config;
