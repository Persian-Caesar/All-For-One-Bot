import {
  ChatInputCommandInteraction,
  Collection,
  Interaction,
  MessageFlags
} from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandType } from "../../types/interfaces";
import error from "../../utils/error";

export default async function interactionCreate(
  client: DiscordClient,
  interaction: Interaction
) {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName) as CommandType | undefined;
  if (!command) return;

  // Cooldown
  if (!client.cooldowns.has(command.data.name)) {
    client.cooldowns.set(command.data.name, new Collection());
  }

  const now = Date.now();
  const timestamps = client.cooldowns.get(command.data.name)!;
  const cooldownAmount = (command.cooldown ?? 3) * 1000;

  if (timestamps.has(interaction.user.id)) {
    const expiration = timestamps.get(interaction.user.id)! + cooldownAmount;
    if (now < expiration) {
      const timeLeft = ((expiration - now) / 1000).toFixed(1);
      return interaction.reply({
        content: `Please wait **${timeLeft}s** before using \`/${command.data.name}\` again.`,
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
    }
  }

  timestamps.set(interaction.user.id, now);
  setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

  // Owner only
  if (command.only_owner && !client.config.owners.includes(interaction.user.id)) {
    return interaction.reply({
      content: "This command is restricted to bot owners.",
      flags: MessageFlags.Ephemeral
    }).catch(() => {});
  }

  try {
    await command.run(client, interaction as ChatInputCommandInteraction);
  } catch (e) {
    error(e);
    const payload = {
      content: "An unexpected error occurred while executing this command.",
      flags: MessageFlags.Ephemeral
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(payload).catch(() => {});
    } else {
      await interaction.reply(payload).catch(() => {});
    }
  }
}
