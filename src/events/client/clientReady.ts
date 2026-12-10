import { ActivityType } from "discord.js";
import DiscordClient from "../../classes/Client";
import post from "../../utils/post";

export default async function clientReady(client: DiscordClient) {
  client.ready = true;
  post(`${client.user?.tag} is online`, "S");

  await client.registry.deploy(client);

  let i = 0;
  const { activity, type, presence } = client.config.status;

  const update = () => {
    if (!client.user) return;
    const text = activity[i % activity.length]
      .replace("{servers}", String(client.guilds.cache.size))
      .replace(
        "{members}",
        String(client.guilds.cache.reduce((a, g) => a + (g.memberCount || 0), 0))
      );
    client.user.setPresence({
      activities: [{ name: text, type: type[i % type.length] || ActivityType.Watching }],
      status: presence[i % presence.length] || "online"
    });
    i++;
  };

  update();
  setInterval(update, 25_000);
}
