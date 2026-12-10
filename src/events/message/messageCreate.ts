import { Collection, Message } from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandType } from "../../types";
import error from "../../utils/error";

export default async function messageCreate(client: DiscordClient, message: Message) {
  if (message.author.bot || !message.guild) return;

  // Get custom prefix if set
  let prefix = client.config.prefix;
  if (client.db) {
    const settings = await client.db.get<any>(`guilds.${message.guild.id}`);
    if (settings?.prefix) prefix = settings.prefix;
  }

  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const name = args.shift()?.toLowerCase();
  if (!name) return;

  const command =
    (client.commands.get(name) as CommandType | undefined) ||
    ([...client.commands.values()].find((c) => c.aliases?.includes(name)) as CommandType | undefined);

  if (!command || command.only_message === false) return;

  // Cooldown
  if (!client.cooldowns.has(command.data.name)) {
    client.cooldowns.set(command.data.name, new Collection());
  }
  const timestamps = client.cooldowns.get(command.data.name)!;
  const cd = (command.cooldown ?? 3) * 1000;

  if (timestamps.has(message.author.id)) {
    const exp = timestamps.get(message.author.id)! + cd;
    if (Date.now() < exp) return;
  }
  timestamps.set(message.author.id, Date.now());
  setTimeout(() => timestamps.delete(message.author.id), cd);

  if (command.only_owner && !client.config.owners.includes(message.author.id)) return;

  try {
    await command.run(client, message, args);
  } catch (e) {
    error(e);
  }
}
