import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  EmbedBuilder,
  TextChannel
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";

const command: CommandType = {
  data: {
    name: "clear",
    description: "Delete messages / پاک کردن پیام‌ها",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: PermissionFlagsBits.ManageMessages,
    options: [
      {
        name: "amount",
        description: "1-100",
        type: ApplicationCommandOptionType.Integer,
        required: true,
        min_value: 1,
        max_value: 100
      }
    ]
  },
  category: "moderation",
  aliases: ["purge", "clean"],
  cooldown: 5,
  guildOnly: true,
  userPermissions: [PermissionFlagsBits.ManageMessages],
  botPermissions: [PermissionFlagsBits.ManageMessages],

  async run(client, ctx, args) {
    if (!ctx.guild || !ctx.channel) return;
    const lang = await getGuildLanguage(client, ctx.guild.id);
    const responder = Responder.from(ctx);

    let amount = isSlash(ctx)
      ? ctx.options.getInteger("amount", true)
      : parseInt(args?.[0] || "10", 10);
    if (isNaN(amount) || amount < 1) amount = 10;
    if (amount > 100) amount = 100;

    try {
      const channel = ctx.channel as TextChannel;
      const deleted = await channel.bulkDelete(amount, true);
      await responder.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0x57f287)
            .setDescription(t(lang, "clearSuccess", { count: deleted.size }))
        ],
        ephemeral: true
      });
    } catch {
      await responder.error(t(lang, "clearFail"));
    }
  }
};

export default command;
