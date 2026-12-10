import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  EmbedBuilder
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, reply } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "userinfo",
    description: "Show user information / اطلاعات کاربر",
    type: ApplicationCommandType.ChatInput,
    options: [
      {
        name: "user",
        description: "Target user",
        type: ApplicationCommandOptionType.User,
        required: false
      }
    ]
  },
  category: "utility",
  aliases: ["ui", "whois", "user"],
  cooldown: 6,
  only_slash: true,
  only_message: true,

  async run(client, interaction, args) {
    if (!interaction.guild) return;
    const lang = await getGuildLanguage(client, interaction.guild.id);

    const user = isSlash(interaction)
      ? interaction.options.getUser("user") || interaction.user
      : interaction.mentions.users.first() || interaction.author;

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(t(lang, "userInfoTitle"))
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: "Tag", value: user.tag, inline: true },
        { name: "ID", value: user.id, inline: true },
        {
          name: t(lang, "createdAt"),
          value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`,
          inline: true
        }
      )
      .setTimestamp();

    if (member) {
      embed.addFields(
        {
          name: t(lang, "joinedAt"),
          value: member.joinedTimestamp
            ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`
            : "—",
          inline: true
        },
        {
          name: t(lang, "roles"),
          value:
            member.roles.cache
              .filter((r) => r.id !== interaction.guild!.id)
              .map((r) => r.toString())
              .slice(0, 10)
              .join(", ") || "—",
          inline: false
        }
      );
    }

    await reply(interaction, { embeds: [embed] });
  }
};

export default command;
