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
    name: "lock",
    description: "Lock or unlock a channel / قفل یا باز کردن چنل",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: PermissionFlagsBits.ManageChannels,
    options: [
      {
        name: "action",
        description: "lock or unlock",
        type: ApplicationCommandOptionType.String,
        required: true,
        choices: [
          { name: "Lock", value: "lock" },
          { name: "Unlock", value: "unlock" }
        ]
      }
    ]
  },
  category: "moderation",
  aliases: ["unlock"],
  cooldown: 5,
  guildOnly: true,
  userPermissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],

  async run(client, ctx, args) {
    if (!ctx.guild || !ctx.channel) return;
    const lang = await getGuildLanguage(client, ctx.guild.id);
    const responder = Responder.from(ctx);

    const action = isSlash(ctx)
      ? ctx.options.getString("action", true)
      : (args?.[0] || "lock").toLowerCase();

    const channel = ctx.channel as TextChannel;
    const everyone = ctx.guild.roles.everyone;

    try {
      if (action === "lock") {
        await channel.permissionOverwrites.edit(everyone, { SendMessages: false });
        await responder.send({
          embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(t(lang, "lockSuccess"))]
        });
      } else {
        await channel.permissionOverwrites.edit(everyone, { SendMessages: null });
        await responder.send({
          embeds: [new EmbedBuilder().setColor(0x57f287).setDescription(t(lang, "unlockSuccess"))]
        });
      }
    } catch {
      await responder.error(t(lang, "botNoPermission"));
    }
  }
};

export default command;
