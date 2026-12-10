import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  EmbedBuilder,
  GuildMember
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, getAuthor, parseDuration, formatDuration } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";
import ModerationService from "../../services/moderation/ModerationService";

const command: CommandType = {
  data: {
    name: "timeout",
    description: "Timeout a member / تایم‌اوت کردن عضو",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: PermissionFlagsBits.ModerateMembers,
    options: [
      { name: "user", description: "User", type: ApplicationCommandOptionType.User, required: true },
      { name: "duration", description: "e.g. 10m, 1h, 1d", type: ApplicationCommandOptionType.String, required: true },
      { name: "reason", description: "Reason", type: ApplicationCommandOptionType.String, required: false }
    ]
  },
  category: "moderation",
  aliases: ["mute", "tm"],
  cooldown: 5,
  guildOnly: true,
  userPermissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],

  async run(client, ctx, args) {
    if (!ctx.guild) return;
    const lang = await getGuildLanguage(client, ctx.guild.id);
    const responder = Responder.from(ctx);

    const member = (
      isSlash(ctx) ? ctx.options.getMember("user") : ctx.mentions.members?.first()
    ) as GuildMember | null;
    if (!member) return responder.error(t(lang, "invalidUser"));

    const durationStr = isSlash(ctx)
      ? ctx.options.getString("duration", true)
      : args?.[1] || "10m";

    const ms = parseDuration(durationStr);
    if (!ms || ms < 5000 || ms > 28 * 86_400_000) {
      return responder.error("Invalid duration (5s – 28d). Example: `10m`, `1h`, `1d`");
    }

    const reason = isSlash(ctx)
      ? ctx.options.getString("reason") || t(lang, "reasonDefault")
      : args?.slice(2).join(" ") || t(lang, "reasonDefault");

    const service = new ModerationService(client);
    const result = await service.timeout(member, ms, getAuthor(ctx).tag, reason);
    if (!result.ok) return responder.error(t(lang, "timeoutFail"));

    await responder.send({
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
  }
};

export default command;
