import { ChatInputCommandInteraction, Interaction, Collection } from "discord.js";
import { BotClient, Command } from "../../types";
import error from "../../utils/error";

export default async function interactionCreate(client: BotClient, interaction: Interaction) {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName) as Command | undefined;
  if (!command) return;

  if (!client.cooldowns.has(command.name)) {
    client.cooldowns.set(command.name, new Collection());
  }
  const now = Date.now();
  const timestamps = client.cooldowns.get(command.name)!;
  const cooldownAmount = (command.cooldown || 3) * 1000;

  if (timestamps.has(interaction.user.id)) {
    const expiration = timestamps.get(interaction.user.id)! + cooldownAmount;
    if (now < expiration) {
      const timeLeft = (expiration - now) / 1000;
      return interaction.reply({
        content: `Please wait ${timeLeft.toFixed(1)}s before reusing \`${command.name}\`.`,
        ephemeral: true
      }).catch(() => {});
    }
  }
  timestamps.set(interaction.user.id, now);
  setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

  if (command.only_owner && !client.config.owners.includes(interaction.user.id)) {
    return interaction.reply({ content: "Owner only command.", ephemeral: true }).catch(() => {});
  }

  try {
    await command.run(client, interaction as ChatInputCommandInteraction);
  } catch (e) {
    error(e);
    const payload = { content: "There was an error while executing this command!", ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(payload).catch(() => {});
    } else {
      await interaction.reply(payload).catch(() => {});
    }
  }
}
