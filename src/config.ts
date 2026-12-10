import { ActivityType, PresenceStatusData } from "discord.js";

export interface AppConfig {
  token: string;
  prefix: string;
  serverId: string;
  only_one_guild: boolean;
  defaultLanguage: "en" | "fa";
  owners: string[];
  /** Event names listed here are never registered */
  disabledEvents: string[];
  source: {
    database: {
      type: "json" | "mysql" | "mongodb" | "sql";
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

  source: {
    database: {
      type: (process.env.database_type as AppConfig["source"]["database"]["type"]) || "json",
      mongoURL: process.env.database_mongoURL || "",
      mysql: {
        host: process.env.database_msql_host || "",
        user: process.env.database_msql_user || "",
        password: process.env.database_msql_password || "",
        database: process.env.database_msql_database || ""
      }
    }
  },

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
