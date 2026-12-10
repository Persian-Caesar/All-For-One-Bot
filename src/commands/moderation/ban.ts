import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionsBitField,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, reply, getAuthor } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "ban",
    description: "Ban a member / بن کردن عضو",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([PermissionFlagsBits.BanMembers]),
    options: [
      { name: "user", description: "User to ban", type: ApplicationCommandOptionType.User, required: true },
      { name: "reason", description: "Reason", type: ApplicationCommandOptionType.String, required: false }
    ]
  },
  category: "moderation",
  aliases: ["banuser"],
  cooldown: 5,
  only_slash: true,
  only_message: true,

  async run(client, interaction, args) {
    if (!interaction.guild) return;
    const lang = await getGuildLanguage(client, interaction.guild.id);

    const user = isSlash(interaction)
      ? interaction.options.getUser("user", true)
      : interaction.mentions.users.first() ||
        (await client.users.fetch(args?.[0] || "").catch(() => null));

    if (!user) {
      return reply(interaction, { content: t(lang, "invalidUser"), ephemeral: true });
    }

    const reason = isSlash(interaction)
      ? interaction.options.getString("reason") || t(lang, "reasonDefault")
      : args?.slice(1).join(" ") || t(lang, "reasonDefault");

    try {
      await interaction.guild.members.ban(user.id, {
        reason: `${getAuthor(interaction).tag}: ${reason}`
      });
      await reply(interaction, {
        embeds: [
          new EmbedBuilder()
            .setColor(0xed4245)
            .setDescription(t(lang, "banSuccess", { user: user.tag, reason }))
        ]
      });
    } catch {
      await reply(interaction, { content: t(lang, "banFail"), ephemeral: true });
    }
  }
};

export default command;
