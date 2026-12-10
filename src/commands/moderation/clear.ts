import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionsBitField,
  PermissionFlagsBits,
  EmbedBuilder,
  TextChannel
} from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, reply } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "clear",
    description: "Delete messages / پاک کردن پیام‌ها",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([PermissionFlagsBits.ManageMessages]),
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
  only_slash: true,
  only_message: true,

  async run(client, interaction, args) {
    if (!interaction.guild || !interaction.channel) return;
    const lang = await getGuildLanguage(client, interaction.guild.id);

    let amount = isSlash(interaction)
      ? interaction.options.getInteger("amount", true)
      : parseInt(args?.[0] || "10", 10);

    if (isNaN(amount) || amount < 1) amount = 10;
    if (amount > 100) amount = 100;

    try {
      const channel = interaction.channel as TextChannel;
      const deleted = await channel.bulkDelete(amount, true);

      await reply(interaction, {
        embeds: [
          new EmbedBuilder()
            .setColor(0x57f287)
            .setDescription(t(lang, "clearSuccess", { count: deleted.size }))
        ],
        ephemeral: true
      });
    } catch {
      await reply(interaction, { content: t(lang, "clearFail"), ephemeral: true });
    }
  }
};

export default command;
