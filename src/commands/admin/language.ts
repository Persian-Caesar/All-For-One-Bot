import {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";
import { CommandType, Language } from "../../types";
import { t } from "../../utils/i18n";
import { isSlash } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";
import GuildSettingsService from "../../services/guild/GuildSettingsService";

const command: CommandType = {
  data: {
    name: "language",
    description: "Set server language / تنظیم زبان سرور",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: PermissionFlagsBits.ManageGuild,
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
  guildOnly: true,
  userPermissions: [PermissionFlagsBits.ManageGuild],

  async run(client, ctx, args) {
    if (!ctx.guild) return;
    const responder = Responder.from(ctx);

    const langChoice = (
      isSlash(ctx) ? ctx.options.getString("lang", true) : (args?.[0] || "").toLowerCase()
    ) as Language;

    if (!["en", "fa"].includes(langChoice)) {
      return responder.error(t("en", "langInvalid"));
    }

    const service = new GuildSettingsService(client);
    try {
      await service.setLanguage(ctx.guild.id, langChoice);
    } catch {
      return responder.error(t(langChoice, "databaseUnavailable"));
    }

    await responder.send({
      embeds: [new EmbedBuilder().setColor(0x57f287).setDescription(t(langChoice, "langSet"))]
    });
  }
};

export default command;
