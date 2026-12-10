import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionsBitField,
  PermissionFlagsBits,
  EmbedBuilder,
  GuildMember
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, reply, getAuthor } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "kick",
    description: "Kick a member / کیک کردن عضو",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([PermissionFlagsBits.KickMembers]),
    options: [
      { name: "user", description: "User to kick", type: ApplicationCommandOptionType.User, required: true },
      { name: "reason", description: "Reason", type: ApplicationCommandOptionType.String, required: false }
    ]
  },
  category: "moderation",
  aliases: ["kickuser"],
  cooldown: 5,
  only_slash: true,
  only_message: true,

  async run(client, interaction, args) {
    if (!interaction.guild) return;
    const lang = await getGuildLanguage(client, interaction.guild.id);

    const member = (
      isSlash(interaction)
        ? interaction.options.getMember("user")
        : interaction.mentions.members?.first()
    ) as GuildMember | null;

    if (!member) {
      return reply(interaction, { content: t(lang, "invalidUser"), ephemeral: true });
    }

    const reason = isSlash(interaction)
      ? interaction.options.getString("reason") || t(lang, "reasonDefault")
      : args?.slice(1).join(" ") || t(lang, "reasonDefault");

    try {
      await member.kick(`${getAuthor(interaction).tag}: ${reason}`);
      await reply(interaction, {
        embeds: [
          new EmbedBuilder()
            .setColor(0xfaa61a)
            .setDescription(t(lang, "kickSuccess", { user: member.user.tag, reason }))
        ]
      });
    } catch {
      await reply(interaction, { content: t(lang, "kickFail"), ephemeral: true });
    }
  }
};

export default command;
