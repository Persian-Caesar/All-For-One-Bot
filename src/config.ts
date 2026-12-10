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
      "All For One Bot",
      "Working in {servers} servers",
      "Serving {members} members"
    ],
    type: [ActivityType.Custom],
    presence: ["online"] as ("online" | "dnd" | "idle" | "offline")[]
  },

  webhook: {
    url: process.env.webhook_url || "",
    username: process.env.webhook_username || "All For One",
    avatar: process.env.webhook_avatar || ""
  },

  owners: [
    "865630940361785345",
    "986314682547716117",
    "866992479328665600"
  ],

  chat_bot: {
    name: "Caesar",
    gender: "Male"
  }
};

export default config;
