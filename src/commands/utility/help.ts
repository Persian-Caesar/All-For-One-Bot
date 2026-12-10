import { ApplicationCommandType, EmbedBuilder } from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { Responder } from "../../infrastructure/respond/Responder";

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
  guildOnly: false,

  async run(client, ctx) {
    const lang = await getGuildLanguage(client, ctx.guildId ?? ctx.guild?.id);
    const prefix = client.config.prefix;
    const categories = new Map<string, string[]>();

    for (const [, cmd] of client.registry.commands) {
      const cat = t(lang, `cat_${cmd.category}` as any) || cmd.category;
      if (!categories.has(cat)) categories.set(cat, []);
      const parts = cmd.data.description.split(" / ");
      const desc = lang === "fa" && parts[1] ? parts[1] : parts[0];
      categories.get(cat)!.push(`\`/${cmd.data.name}\` – ${desc}`);
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(t(lang, "helpTitle"))
      .setDescription(t(lang, "helpDescription", { prefix }))
      .setThumbnail(client.user?.displayAvatarURL() || null)
      .setFooter({ text: t(lang, "helpFooter", { count: client.registry.commands.size }) })
      .setTimestamp();

    for (const [cat, list] of categories) {
      embed.addFields({ name: cat, value: list.join("\n"), inline: false });
    }

    await Responder.from(ctx).embed(embed);
  }
};

export default command;
