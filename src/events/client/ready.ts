import { ActivityType, REST, Routes } from "discord.js";
import { BotClient } from "../../types";
import post from "../../utils/post";

export default async function ready(client: BotClient) {
  post(`${client.user?.tag} is online!`, "S");

  // Register slash commands
  try {
    const rest = new REST({ version: "10" }).setToken(client.token);
    const commands = client.commands
      .filter((c) => c.only_slash)
      .map((c) => ({
        name: c.name,
        description: c.description,
        options: c.options || [],
        type: c.type || 1,
        dm_permission: c.dm_permissions ?? false
      }));

    if (client.config.only_one_guild && client.config.serverId) {
      await rest.put(Routes.applicationGuildCommands(client.user!.id, client.config.serverId), { body: commands });
      post(`Registered ${commands.length} guild slash commands`, "S");
    } else {
      await rest.put(Routes.applicationCommands(client.user!.id), { body: commands });
      post(`Registered ${commands.length} global slash commands`, "S");
    }
  } catch (e) {
    post("Failed to register slash commands", "E");
    console.error(e);
  }

  // Status rotation
  const activities = client.config.status.activity;
  const types = client.config.status.type;
  const presences = client.config.status.presence;
  let i = 0;
  setInterval(() => {
    const activity = activities[i % activities.length]
      .replace("{servers}", String(client.guilds.cache.size))
      .replace("{members}", String(client.guilds.cache.reduce((a, g) => a + (g.memberCount || 0), 0)));
    client.user?.setPresence({
      activities: [{ name: activity, type: types[i % types.length] || ActivityType.Custom }],
      status: presences[i % presences.length] || "dnd"
    });
    i++;
  }, 15000);
}
