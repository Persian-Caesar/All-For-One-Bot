import { Collection, Message, PermissionsBitField } from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandType } from "../../types";
import error from "../../utils/error";

export default async function messageCreate(
  client: DiscordClient,
  message: Message
) {
  if (message.author.bot || !message.guild) return;

  // Resolve prefix (guild override > global)
  let prefix = client.config.prefix;
  if (client.db) {
    try {
      const settings = await client.db.get<{ prefix?: string }>(
        `guilds.${message.guild.id}`
      );
      if (settings?.prefix) prefix = settings.prefix;
    } catch {
      /* use default */
    }
  }

  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const name = args.shift()?.toLowerCase();
  if (!name) return;

  const command =
    (client.commands.get(name) as CommandType | undefined) ||
    ([...client.commands.values()].find((c) =>
      c.aliases?.includes(name)
    ) as CommandType | undefined);

  if (!command || command.only_message === false) return;

  // Cooldown
  if (!client.cooldowns.has(command.data.name)) {
    client.cooldowns.set(command.data.name, new Collection());
  }
  const timestamps = client.cooldowns.get(command.data.name)!;
  const cdMs = (command.cooldown ?? 3) * 1000;

  if (timestamps.has(message.author.id)) {
    const expires = timestamps.get(message.author.id)! + cdMs;
    if (Date.now() < expires) return;
  }
  timestamps.set(message.author.id, Date.now());
  setTimeout(() => timestamps.delete(message.author.id), cdMs);

  if (
    command.only_owner &&
    !client.config.owners.includes(message.author.id)
  ) {
    return;
  }

  // Member permission check
  if (
    command.data.default_member_permissions &&
    message.member &&
    !message.member.permissions.has(command.data.default_member_permissions)
  ) {
    return;
  }

  try {
    await command.run(client, message, args);
  } catch (e) {
    error(e);
  }
}
