import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, getAuthor } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";
import ModerationService from "../../services/moderation/ModerationService";

const command: CommandType = {
  data: {
    name: "ban",
    description: "Ban a member / بن کردن عضو",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: PermissionFlagsBits.BanMembers,
    options: [
      { name: "user", description: "User to ban", type: ApplicationCommandOptionType.User, required: true },
      { name: "reason", description: "Reason", type: ApplicationCommandOptionType.String, required: false }
    ]
  },
  category: "moderation",
  aliases: ["banuser"],
  cooldown: 5,
  guildOnly: true,
  userPermissions: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],

  async run(client, ctx, args) {
    if (!ctx.guild) return;
    const lang = await getGuildLanguage(client, ctx.guild.id);
    const responder = Responder.from(ctx);

    const user = isSlash(ctx)
      ? ctx.options.getUser("user", true)
      : ctx.mentions.users.first() ||
        (await client.users.fetch(args?.[0] || "").catch(() => null));

    if (!user) return responder.error(t(lang, "invalidUser"));

    const reason = isSlash(ctx)
      ? ctx.options.getString("reason") || t(lang, "reasonDefault")
      : args?.slice(1).join(" ") || t(lang, "reasonDefault");

    const service = new ModerationService(client);
    const result = await service.ban(ctx.guild, user, getAuthor(ctx).tag, reason);

    if (!result.ok) return responder.error(t(lang, "banFail"));

    await responder.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0xed4245)
          .setDescription(t(lang, "banSuccess", { user: user.tag, reason }))
      ]
    });
  }
};

export default command;
