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
    name: "lock",
    description: "Lock or unlock a channel / قفل یا باز کردن چنل",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([PermissionFlagsBits.ManageChannels]),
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
  only_slash: true,
  only_message: true,

  async run(client, interaction, args) {
    if (!interaction.guild || !interaction.channel) return;
    const lang = await getGuildLanguage(client, interaction.guild.id);

    const action = isSlash(interaction)
      ? interaction.options.getString("action", true)
      : (args?.[0] || "lock").toLowerCase();

    const channel = interaction.channel as TextChannel;
    const everyone = interaction.guild.roles.everyone;

    try {
      if (action === "lock") {
        await channel.permissionOverwrites.edit(everyone, { SendMessages: false });
        await reply(interaction, {
          embeds: [
            new EmbedBuilder().setColor(0xed4245).setDescription(t(lang, "lockSuccess"))
          ]
        });
      } else {
        await channel.permissionOverwrites.edit(everyone, { SendMessages: null });
        await reply(interaction, {
          embeds: [
            new EmbedBuilder().setColor(0x57f287).setDescription(t(lang, "unlockSuccess"))
          ]
        });
      }
    } catch {
      await reply(interaction, { content: t(lang, "botNoPermission"), ephemeral: true });
    }
  }
};

export default command;
