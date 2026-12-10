import {
  ApplicationCommandType,
  EmbedBuilder,
  ChatInputCommandInteraction,
  Message,
  PermissionsBitField,
  PermissionFlagsBits
} from "discord.js";
import { CommandType } from "../../types/interfaces";
import DiscordClient from "../../classes/Client";

const command: CommandType = {
  data: {
    name: "ping",
    description: "Check the bot's latency and API response time.",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]),
    default_bot_permissions: new PermissionsBitField([
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.EmbedLinks
    ]),
    dm_permission: true
  },
  category: "misc",
  aliases: ["latency", "pong"],
  cooldown: 5,
  only_slash: true,
  only_message: true,

  async run(client: DiscordClient, interaction: ChatInputCommandInteraction | Message) {
    const isSlash = "commandName" in interaction;

    const sent = isSlash
      ? await (interaction as ChatInputCommandInteraction).reply({
          content: "Pinging...",
          fetchReply: true
        })
      : await (interaction as Message).reply({ content: "Pinging..." });

    const latency =
      sent.createdTimestamp -
      (isSlash
        ? (interaction as ChatInputCommandInteraction).createdTimestamp
        : (interaction as Message).createdTimestamp);

    const apiLatency = Math.round(client.ws.ping);

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle("Pong!")
      .addFields(
        { name: "Bot Latency", value: `\`${latency}ms\``, inline: true },
        { name: "API Latency", value: `\`${apiLatency}ms\``, inline: true }
      )
      .setTimestamp();

    if (isSlash) {
      await (interaction as ChatInputCommandInteraction).editReply({
        content: null,
        embeds: [embed]
      });
    } else {
      await (sent as Message).edit({ content: null, embeds: [embed] });
    }
  }
};

export default command;
