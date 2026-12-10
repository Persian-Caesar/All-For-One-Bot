import { ActivityType, REST, Routes } from "discord.js";
import DiscordClient from "../../classes/Client";
import post from "../../utils/post";
import error from "../../utils/error";

/**
 * Fired once when the client becomes ready.
 * Registers slash commands and starts status rotation.
 */
export default async function clientReady(client: DiscordClient) {
  client.ready = true;
  post(`${client.user?.tag} is online`, "S");

  // Register slash commands
  try {
    const rest = new REST({ version: "10" }).setToken(client.token!);

    const body = [...client.commands.values()]
      .filter((c) => c.only_slash !== false)
      .map((c) => ({
        name: c.data.name,
        description: c.data.description,
        options: c.data.options || [],
        type: c.data.type || 1,
        dm_permission: c.data.dm_permission ?? false,
        default_member_permissions:
          c.data.default_member_permissions?.bitfield?.toString() ?? null
      }));

    if (client.config.only_one_guild && client.config.serverId) {
      await rest.put(
        Routes.applicationGuildCommands(client.user!.id, client.config.serverId),
        { body }
      );
      post(`Registered ${body.length} guild slash commands`, "S");
    } else {
      await rest.put(Routes.applicationCommands(client.user!.id), { body });
      post(`Registered ${body.length} global slash commands`, "S");
    }
  } catch (e) {
    post("Slash command registration failed", "E");
    error(e);
  }

  // Status rotation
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
      activities: [
        {
          name: text,
          type: type[i % type.length] || ActivityType.Watching
        }
      ],
      status: presence[i % presence.length] || "online"
    });
    i++;
  };

  update();
  setInterval(update, 25_000);
}
