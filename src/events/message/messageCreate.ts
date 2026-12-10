import { Message, Collection } from "discord.js";
import { BotClient, Command } from "../../types";
import error from "../../utils/error";

export default async function messageCreate(client: BotClient, message: Message) {
  if (message.author.bot || !message.guild) return;

  const prefix = client.config.prefix;
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const cmdName = args.shift()?.toLowerCase();
  if (!cmdName) return;

  const command = client.commands.get(cmdName) as Command | undefined;
  if (!command || !command.only_message) return;

  if (!client.cooldowns.has(command.name)) {
    client.cooldowns.set(command.name, new Collection());
  }
  const now = Date.now();
  const timestamps = client.cooldowns.get(command.name)!;
  const cooldownAmount = (command.cooldown || 3) * 1000;

  if (timestamps.has(message.author.id)) {
    const expiration = timestamps.get(message.author.id)! + cooldownAmount;
    if (now < expiration) return;
  }
  timestamps.set(message.author.id, now);
  setTimeout(() => timestamps.delete(message.author.id), cooldownAmount);

  if (command.only_owner && !client.config.owners.includes(message.author.id)) return;

  try {
    await command.run(client, message, args);
  } catch (e) {
    error(e);
  }
}
