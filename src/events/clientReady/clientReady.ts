import {
  ActivityType,
  PresenceStatusData,
  REST,
  Routes,
} from "discord.js";
import DiscordClient from "../../classes/Client";
import post from "../../functions/post";

export default async (client: DiscordClient) => {
  post(`${client.user?.tag} is online!`, "S");

  // Register slash commands
  try {
    const rest = new REST({ version: "10" }).setToken(client.token!);
    const commands = client.commands
      .filter((c) => c.only_slash)
      .map((c) => ({
        name: c.data.name,
        description: c.data.description,
        options: c.data.options || [],
        type: c.data.type || 1,
        dm_permission: c.data.dm_permission ?? false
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
      status: presences[i % presences.length] as PresenceStatusData || "dnd"
    });
    i++;
  }, 15000);
};
/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */