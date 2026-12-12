import { Message } from "discord.js";
import DiscordClient from "../../classes/Client";
import { runMiddleware, formatMiddlewareError } from "../../infrastructure/middleware";
import { Responder } from "../../infrastructure/respond/Responder";
import error from "../../utils/error";

export default async function messageCreate(client: DiscordClient, message: Message) {
  if (message.author.bot || !message.guild) return;

  let prefix = client.config.prefix;
  if (client.isDatabaseReady) {
    try {
      const g = await client.repos.guild.getOrCreate(message.guild.id);
      if (g.prefix) prefix = g.prefix;
    } catch { /* default */ }
  }

  if (!message.content.startsWith(prefix)) return;
  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const name = args.shift()?.toLowerCase();
  if (!name) return;

  const command = client.registry.resolve(name);
  if (!command || command.only_message === false) return;

  const mw = await runMiddleware(client, message, command, args);
  if (!mw.ok) {
    if (mw.silent) return;
    const text = await formatMiddlewareError(client, message, mw);
    await Responder.from(message).send({ content: text }).catch(() => {});
    return;
  }

  try {
    await command.run(client, message, args);
  } catch (e) {
    error(e);
  }
}
