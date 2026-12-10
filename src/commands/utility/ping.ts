import { ApplicationCommandType, EmbedBuilder } from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";

const command: CommandType = {
  data: {
    name: "ping",
    description: "Check bot latency / بررسی تأخیر ربات",
    type: ApplicationCommandType.ChatInput,
    dm_permission: true
  },
  category: "utility",
  aliases: ["latency", "pong"],
  cooldown: 5,
  guildOnly: false,

  async run(client, ctx) {
    const lang = await getGuildLanguage(client, ctx.guildId ?? ctx.guild?.id);
    const responder = Responder.from(ctx);
    const sent = await responder.send({ content: "..." });

    const start = isSlash(ctx) ? ctx.createdTimestamp : ctx.createdTimestamp;
    const latency = (sent as any).createdTimestamp - start;
    const api = Math.round(client.ws.ping);

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle(t(lang, "pingTitle"))
      .addFields(
        { name: t(lang, "botLatency"), value: `\`${latency}ms\``, inline: true },
        { name: t(lang, "apiLatency"), value: `\`${api}ms\``, inline: true }
      )
      .setTimestamp();

    await responder.send({ embeds: [embed], edit: true, content: null as any });
  }
};

export default command;
