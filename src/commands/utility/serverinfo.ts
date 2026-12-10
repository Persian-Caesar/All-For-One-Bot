import { ApplicationCommandType, EmbedBuilder, ChannelType } from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { reply } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "serverinfo",
    description: "Show server information / اطلاعات سرور",
    type: ApplicationCommandType.ChatInput
  },
  category: "utility",
  aliases: ["si", "server", "guild"],
  cooldown: 8,
  only_slash: true,
  only_message: true,

  async run(client, interaction) {
    if (!interaction.guild) return;
    const lang = await getGuildLanguage(client, interaction.guild.id);
    const g = interaction.guild;

    const text = g.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
    const voice = g.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(t(lang, "serverInfoTitle"))
      .setThumbnail(g.iconURL({ size: 256 }) || null)
      .addFields(
        { name: t(lang, "owner"), value: `<@${g.ownerId}>`, inline: true },
        { name: t(lang, "members"), value: `${g.memberCount}`, inline: true },
        { name: t(lang, "boostLevel"), value: `${g.premiumTier}`, inline: true },
        { name: t(lang, "channels"), value: `💬 ${text} | 🔊 ${voice}`, inline: true },
        { name: t(lang, "roles"), value: `${g.roles.cache.size}`, inline: true },
        {
          name: t(lang, "createdAt"),
          value: `<t:${Math.floor(g.createdTimestamp / 1000)}:R>`,
          inline: true
        }
      )
      .setFooter({ text: `ID: ${g.id}` })
      .setTimestamp();

    await reply(interaction, { embeds: [embed] });
  }
};

export default command;
