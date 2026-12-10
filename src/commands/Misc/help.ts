import {
  ApplicationCommandType,
  EmbedBuilder,
  ChatInputCommandInteraction,
  Message,
  PermissionsBitField,
  PermissionFlagsBits
} from "discord.js";
import { CommandType } from "../../types/interfaces";
import DiscordClient from "../../classes/Client";

const command: CommandType = {
  data: {
    name: "help",
    description: "Display the list of available commands.",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]),
    default_bot_permissions: new PermissionsBitField([
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.EmbedLinks
    ]),
    dm_permission: true
  },
  category: "misc",
  aliases: ["commands", "h", "cmds"],
  cooldown: 8,
  only_slash: true,
  only_message: true,

  async run(client: DiscordClient, interaction: ChatInputCommandInteraction | Message) {
    const isSlash = "commandName" in interaction;

    const categories = new Map<string, string[]>();

    for (const [, cmd] of client.commands) {
      const cat = cmd.category || "misc";
      if (!categories.has(cat)) categories.set(cat, []);
      categories.get(cat)!.push(`\`/${cmd.data.name}\` – ${cmd.data.description}`);
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle("All For One Bot – Help")
      .setDescription(
        "Here are the currently available commands.\nMore commands will be added soon."
      )
      .setThumbnail(client.user?.displayAvatarURL({ forceStatic: true }) || null)
      .setFooter({
        text: `Total commands: ${client.commands.size} • Prefix: ${client.config.prefix}`
      })
      .setTimestamp();

    for (const [category, list] of categories) {
      embed.addFields({
        name: category.charAt(0).toUpperCase() + category.slice(1),
        value: list.join("\n") || "No commands",
        inline: false
      });
    }

    if (isSlash) {
      await (interaction as ChatInputCommandInteraction).reply({ embeds: [embed] });
    } else {
      await (interaction as Message).reply({ embeds: [embed] });
    }
  }
};

export default command;
