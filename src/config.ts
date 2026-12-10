import { ActivityType } from "discord.js";
import { Config } from "./types";

const config: Config = {
  token: process.env.token || "",
  prefix: process.env.prefix || "!",
  serverId: process.env.server_id || "",
  only_one_guild: false,
  source: {
    database: {
      type: (process.env.database_type as any) || "json",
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
      "Build by Sobhan-SRZA (mr.sinre)",
      "Working in {servers} Servers",
      "Work for {members} Members"
    ],
    type: [ActivityType.Custom],
    presence: ["dnd"]
  },
  webhook: {
    url: process.env.webhook_url || "",
    username: process.env.webhook_username || "Pc Bot",
    avatar: process.env.webhook_avatar || "https://cdn.discordapp.com/avatars/1182394110473150554/f971b4db65d5b6b031106371f70fe2ce.png"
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
