import { ApplicationCommandType, EmbedBuilder } from "discord.js";
import { CommandType } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";
import { isSlash } from "../../utils/helpers";
import { Responder } from "../../infrastructure/respond/Responder";

const command: CommandType = {
  data: { name: "ping", description: "Check bot latency / بررسی تأخیر ربات", type: ApplicationCommandType.ChatInput, dm_permission: true },
  category: "utility", aliases: ["latency", "pong"], cooldown: 5, guildOnly: false,
  async run(client, ctx) {
    const lang = await getGuildLanguage(client, ctx.guildId ?? ctx.guild?.id);
    const r = Responder.from(ctx);
    const sent = await r.send({ content: "..." });
    const latency = (sent as any).createdTimestamp - (isSlash(ctx) ? ctx.createdTimestamp : ctx.createdTimestamp);
    const embed = new EmbedBuilder().setColor(0x57f287).setTitle(t(lang, "pingTitle"))
      .addFields(
        { name: t(lang, "botLatency"), value: `\`${latency}ms\``, inline: true },
        { name: t(lang, "apiLatency"), value: `\`${Math.round(client.ws.ping)}ms\``, inline: true }
      ).setTimestamp();
    await r.send({ embeds: [embed], edit: true, content: null });
  }
};
export default command;
