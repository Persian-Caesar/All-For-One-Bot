import { ApplicationCommandType, EmbedBuilder, Message } from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, reply } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "ping",
    description: "Check bot latency / بررسی تأخیر ربات",
    type: ApplicationCommandType.ChatInput,
    dm_permission: true
  },
  category: "utility",
  aliases: ["latency", "pong"],
  cooldown: 5,
  only_slash: true,
  only_message: true,

  async run(client, interaction) {
    const lang = await getGuildLanguage(client, interaction.guildId);
    const sent = await reply(interaction, { content: "..." });

    const createdTimestamp = sent instanceof Message ? sent.createdTimestamp : sent.interaction.createdTimestamp;

    const latency = createdTimestamp - (isSlash(interaction) ? interaction.createdTimestamp : interaction.createdTimestamp);
    const api = Math.round(client.ws.ping);

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle(t(lang, "pingTitle"))
      .addFields(
        { name: t(lang, "botLatency"), value: `\`${latency}ms\``, inline: true },
        { name: t(lang, "apiLatency"), value: `\`${api}ms\``, inline: true }
      )
      .setTimestamp();

    if (isSlash(interaction)) {
      await interaction.editReply({ content: null, embeds: [embed] });
    } else {
      await (sent as any).edit({ content: null, embeds: [embed] });
    }
  }
};

export default command;
