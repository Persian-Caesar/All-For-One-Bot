import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  EmbedBuilder,
  GuildMember
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, getAuthor } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";
import ModerationService from "../../services/moderation/ModerationService";

const command: CommandType = {
  data: {
    name: "kick",
    description: "Kick a member / کیک کردن عضو",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: PermissionFlagsBits.KickMembers,
    options: [
      { name: "user", description: "User to kick", type: ApplicationCommandOptionType.User, required: true },
      { name: "reason", description: "Reason", type: ApplicationCommandOptionType.String, required: false }
    ]
  },
  category: "moderation",
  aliases: ["kickuser"],
  cooldown: 5,
  guildOnly: true,
  userPermissions: [PermissionFlagsBits.KickMembers],
  botPermissions: [PermissionFlagsBits.KickMembers],

  async run(client, ctx, args) {
    if (!ctx.guild) return;
    const lang = await getGuildLanguage(client, ctx.guild.id);
    const responder = Responder.from(ctx);

    const member = (
      isSlash(ctx) ? ctx.options.getMember("user") : ctx.mentions.members?.first()
    ) as GuildMember | null;

    if (!member) return responder.error(t(lang, "invalidUser"));

    const reason = isSlash(ctx)
      ? ctx.options.getString("reason") || t(lang, "reasonDefault")
      : args?.slice(1).join(" ") || t(lang, "reasonDefault");

    const service = new ModerationService(client);
    const result = await service.kick(member, getAuthor(ctx).tag, reason);
    if (!result.ok) return responder.error(t(lang, "kickFail"));

    await responder.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0xfaa61a)
          .setDescription(t(lang, "kickSuccess", { user: member.user.tag, reason }))
      ]
    });
  }
};

export default command;
