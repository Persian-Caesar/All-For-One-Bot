import { ApplicationCommandType, EmbedBuilder } from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { reply } from "../../utils/helpers";

const command: CommandType = {
  data: {
    name: "help",
    description: "Show all commands / نمایش تمام دستورات",
    type: ApplicationCommandType.ChatInput,
    dm_permission: true
  },
  category: "utility",
  aliases: ["h", "commands", "cmds"],
  cooldown: 8,
  only_slash: true,
  only_message: true,

  async run(client, interaction) {
    const lang = await getGuildLanguage(client, interaction.guildId);
    const prefix = client.config.prefix;

    const categories = new Map<string, string[]>();
    for (const [, cmd] of client.commands) {
      const catKey = `cat_${cmd.category}` as const;
      const cat = t(lang, catKey as any) || cmd.category;
      if (!categories.has(cat)) categories.set(cat, []);
      const descParts = cmd.data.description.split(" / ");
      const desc = lang === "fa" && descParts[1] ? descParts[1] : descParts[0];
      categories.get(cat)!.push(`\`/${cmd.data.name}\` – ${desc}`);
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(t(lang, "helpTitle"))
      .setDescription(t(lang, "helpDescription", { prefix }))
      .setThumbnail(client.user?.displayAvatarURL() || null)
      .setFooter({ text: t(lang, "helpFooter", { count: client.commands.size }) })
      .setTimestamp();

    for (const [cat, list] of categories) {
      embed.addFields({ name: cat, value: list.join("\n"), inline: false });
    }

    await reply(interaction, { embeds: [embed] });
  }
};

export default command;
