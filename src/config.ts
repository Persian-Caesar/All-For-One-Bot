import { ActivityType } from "discord.js";

const config = {
  token: process.env.token || "",
  prefix: process.env.prefix || "!",
  serverId: process.env.server_id || "",
  only_one_guild: false,

  source: {
    database: {
      type: (process.env.database_type as "json" | "mysql" | "mongodb" | "sql") || "json",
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
    type: [ActivityType.Watching, ActivityType.Watching, ActivityType.Watching, ActivityType.Listening],
    presence: ["online"] as const
  },

  webhook: {
    url: process.env.webhook_url || "",
    username: process.env.webhook_username || "Manager Bot",
    avatar: process.env.webhook_avatar || ""
  },

  owners: [] as string[], // Add your Discord user IDs here

  defaultLanguage: "en" as const
};

export default config;
