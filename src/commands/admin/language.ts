import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionsBitField,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";
import { CommandType, Language } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash, reply } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "language",
    description: "Set server language / تنظیم زبان سرور",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([
      PermissionFlagsBits.ManageGuild
    ]),
    options: [
      {
        name: "lang",
        description: "en or fa",
        type: ApplicationCommandOptionType.String,
        required: true,
        choices: [
          { name: "English", value: "en" },
          { name: "Persian (فارسی)", value: "fa" }
        ]
      }
    ]
  },
  category: "admin",
  aliases: ["lang", "setlang"],
  cooldown: 10,
  only_slash: true,
  only_message: true,

  async run(client, interaction, args) {
    if (!interaction.guild) return;

    const langChoice = (
      isSlash(interaction)
        ? interaction.options.getString("lang", true)
        : (args?.[0] || "").toLowerCase()
    ) as Language;

    if (!["en", "fa"].includes(langChoice)) {
      const current = await getGuildLanguage(client, interaction.guild.id);
      return reply(interaction, {
        content: t(current, "langInvalid"),
        ephemeral: true
      });
    }

    if (!client.db) {
      const current = await getGuildLanguage(client, interaction.guild.id);
      return reply(interaction, {
        content: t(current, "databaseUnavailable"),
        ephemeral: true
      });
    }

    const key = `guilds.${interaction.guild.id}`;
    const current = (await client.db.get<Record<string, unknown>>(key)) || {};
    current.language = langChoice;
    await client.db.set(key, current);

    await reply(interaction, {
      embeds: [
        new EmbedBuilder()
          .setColor(0x57f287)
          .setDescription(t(langChoice, "langSet"))
      ]
    });
  }
};

export default command;
