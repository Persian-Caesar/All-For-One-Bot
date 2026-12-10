import {
  EmbedBuilder,
  ApplicationCommandType,
  ChatInputCommandInteraction
} from "discord.js";
import { BotClient, Command } from "../../types";

const command: Command = {
  name: "ping",
  description: "Check the bot latency.",
  category: "misc",
  type: ApplicationCommandType.ChatInput,
  cooldown: 5,
  user_permissions: ["SendMessages"],
  bot_permissions: ["SendMessages", "EmbedLinks"],
  dm_permissions: true,
  only_owner: false,
  only_admin: false,
  only_slash: true,
  only_message: false,

  async run(client: BotClient, interaction: ChatInputCommandInteraction) {
    const sent = await interaction.reply({ content: "Pinging...", fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const apiLatency = Math.round(client.ws.ping);

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("🏓 Pong!")
      .addFields(
        { name: "Bot Latency", value: `\`${latency}ms\``, inline: true },
        { name: "API Latency", value: `\`${apiLatency}ms\``, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ content: null, embeds: [embed] });
  }
};

export default command;
