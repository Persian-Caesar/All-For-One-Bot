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
import { isSlash, reply, getAuthor, parseDuration, formatDuration } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "timeout",
    description: "Timeout a member / تایم‌اوت کردن عضو",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([PermissionFlagsBits.ModerateMembers]),
    options: [
      { name: "user", description: "User", type: ApplicationCommandOptionType.User, required: true },
      { name: "duration", description: "e.g. 10m, 1h, 1d", type: ApplicationCommandOptionType.String, required: true },
      { name: "reason", description: "Reason", type: ApplicationCommandOptionType.String, required: false }
    ]
  },
  category: "moderation",
  aliases: ["mute", "tm"],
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

    const durationStr = isSlash(interaction)
      ? interaction.options.getString("duration", true)
      : args?.[1] || "10m";

    const ms = parseDuration(durationStr);
    if (!ms || ms < 5000 || ms > 28 * 86_400_000) {
      return reply(interaction, {
        content: "Invalid duration (5s – 28d). Example: `10m`, `1h`, `1d`",
        ephemeral: true
      });
    }

    const reason = isSlash(interaction)
      ? interaction.options.getString("reason") || t(lang, "reasonDefault")
      : args?.slice(2).join(" ") || t(lang, "reasonDefault");

    try {
      await member.timeout(ms, `${getAuthor(interaction).tag}: ${reason}`);
      await reply(interaction, {
        embeds: [
          new EmbedBuilder()
            .setColor(0xfaa61a)
            .setDescription(
              t(lang, "timeoutSuccess", {
                user: member.user.tag,
                duration: formatDuration(ms),
                reason
              })
            )
        ]
      });
    } catch {
      await reply(interaction, { content: t(lang, "timeoutFail"), ephemeral: true });
    }
  }
};

export default command;
