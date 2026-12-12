import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChatInputCommandInteraction,
  ComponentType,
  EmbedBuilder,
  InteractionEditReplyOptions,
  InteractionReplyOptions,
  Message,
  MessageFlags,
  MessageReplyOptions
} from "discord.js";
import { CommandContext } from "../../types";

function isMessage(ctx: CommandContext): ctx is Message {
  return "content" in ctx && !("commandName" in ctx);
}

function isInteraction(ctx: CommandContext): ctx is ChatInputCommandInteraction {
  return "commandName" in ctx || "commandType" in ctx;
}

export interface RespondOptions {
  content?: string | null;
  embeds?: EmbedBuilder[];
  components?: ActionRowBuilder<any>[];
  ephemeral?: boolean;
  edit?: boolean;
}

export class Responder {
  constructor(private ctx: CommandContext) {}
  static from(ctx: CommandContext) {
    return new Responder(ctx);
  }

  async defer(ephemeral = false) {
    if (!isInteraction(this.ctx)) return;
    if (this.ctx.deferred || this.ctx.replied) return;
    await this.ctx.deferReply(ephemeral ? { flags: MessageFlags.Ephemeral } : {});
  }

  async send(options: RespondOptions) {
    if (isMessage(this.ctx)) {
      const payload: MessageReplyOptions = {
        content: options.content ?? undefined,
        embeds: options.embeds,
        components: options.components
      };
      return this.ctx.reply(payload);
    }
    const interaction = this.ctx as ChatInputCommandInteraction;
    const payload: InteractionReplyOptions = {
      content: options.content ?? undefined,
      embeds: options.embeds,
      components: options.components
    };
    if (options.ephemeral) payload.flags = MessageFlags.Ephemeral;
    if (options.edit || interaction.deferred || interaction.replied) {
      return interaction.editReply(payload as InteractionEditReplyOptions);
    }
    return interaction.reply(payload);
  }

  async error(content: string, ephemeral = true) {
    return this.send({
      embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(content)],
      ephemeral
    });
  }

  async success(content: string, ephemeral = false) {
    return this.send({
      embeds: [new EmbedBuilder().setColor(0x57f287).setDescription(content)],
      ephemeral
    });
  }

  async embed(embed: EmbedBuilder, ephemeral = false) {
    return this.send({ embeds: [embed], ephemeral });
  }
}

export const Embeds = {
  success: (d: string) => new EmbedBuilder().setColor(0x57f287).setDescription(d),
  error: (d: string) => new EmbedBuilder().setColor(0xed4245).setDescription(d),
  info: (d: string) => new EmbedBuilder().setColor(0x5865f2).setDescription(d),
  warn: (d: string) => new EmbedBuilder().setColor(0xfaa61a).setDescription(d)
};
