import { ActivityType } from "discord.js";
import { BotClient } from "../../types";
import post from "../../utils/post";

export default async function ready(client: BotClient) {
  post(`${client.user?.tag} is online!`, "S", "greenBright", "cyanBright");

  const activities = client.config.status.activity;
  const types = client.config.status.type;
  const presences = client.config.status.presence;

  let i = 0;
  setInterval(() => {
    const activity = activities[i % activities.length]
      .replace("{servers}", String(client.guilds.cache.size))
      .replace("{members}", String(client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)));

    client.user?.setPresence({
      activities: [{ name: activity, type: types[i % types.length] || ActivityType.Custom }],
      status: presences[i % presences.length] || "dnd"
    });
    i++;
  }, 15000);
}
