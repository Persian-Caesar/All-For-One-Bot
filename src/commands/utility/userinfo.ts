import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  EmbedBuilder
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";

const command: CommandType = {
  data: {
    name: "userinfo",
    description: "Show user information / اطلاعات کاربر",
    type: ApplicationCommandType.ChatInput,
    options: [
      { name: "user", description: "Target user", type: ApplicationCommandOptionType.User, required: false }
    ]
  },
  category: "utility",
  aliases: ["ui", "whois", "user"],
  cooldown: 6,
  guildOnly: true,

  async run(client, ctx, args) {
    if (!ctx.guild) return;
    const lang = await getGuildLanguage(client, ctx.guild.id);

    const user = isSlash(ctx)
      ? ctx.options.getUser("user") || ctx.user
      : ctx.mentions.users.first() || ctx.author;

    const member = await ctx.guild.members.fetch(user.id).catch(() => null);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(t(lang, "userInfoTitle"))
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: "Tag", value: user.tag, inline: true },
        { name: "ID", value: user.id, inline: true },
        { name: t(lang, "createdAt"), value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true }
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
              .filter((r) => r.id !== ctx.guild!.id)
              .map((r) => r.toString())
              .slice(0, 10)
              .join(", ") || "—",
          inline: false
        }
      );
    }

    await Responder.from(ctx).embed(embed);
  }
};

export default command;
