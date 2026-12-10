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
  MessageCreateOptions,
  MessageFlags,
  MessageReplyOptions,
  ModalBuilder
} from "discord.js";
import { CommandContext } from "../../types";

function isMessage(ctx: CommandContext): ctx is Message {
  return "content" in ctx && !("commandName" in ctx);
}

function isRepliableInteraction(
  ctx: CommandContext
): ctx is ChatInputCommandInteraction {
  return "commandName" in ctx || "commandType" in ctx;
}

export interface RespondOptions {
  content?: string;
  embeds?: EmbedBuilder[];
  components?: ActionRowBuilder<any>[];
  ephemeral?: boolean;
  /** force edit if already replied/deferred */
  edit?: boolean;
}

/**
 * Unified response layer for commands (slash, message, context menus).
 */
export class Responder {
  constructor(private ctx: CommandContext) {}

  static from(ctx: CommandContext) {
    return new Responder(ctx);
  }

  async defer(ephemeral = false): Promise<void> {
    if (!isRepliableInteraction(this.ctx)) return;
    if (this.ctx.deferred || this.ctx.replied) return;
    await this.ctx.deferReply(
      ephemeral ? { flags: MessageFlags.Ephemeral } : {}
    );
  }

  async send(options: RespondOptions) {
    if (isMessage(this.ctx)) {
      const payload: MessageReplyOptions = {
        content: options.content,
        embeds: options.embeds,
        components: options.components
      };
      return this.ctx.reply(payload);
    }

    const interaction = this.ctx as ChatInputCommandInteraction;
    const payload: InteractionReplyOptions = {
      content: options.content,
      embeds: options.embeds,
      components: options.components
    };
    if (options.ephemeral) {
      payload.flags = MessageFlags.Ephemeral;
    }

    if (options.edit || interaction.deferred || interaction.replied) {
      return interaction.editReply(payload as InteractionEditReplyOptions);
    }
    return interaction.reply(payload);
  }

  async error(content: string, ephemeral = true) {
    return this.send({
      content,
      ephemeral,
      embeds: [
        new EmbedBuilder().setColor(0xed4245).setDescription(content)
      ]
    });
  }

  async success(content: string, ephemeral = false) {
    return this.send({
      content,
      ephemeral,
      embeds: [
        new EmbedBuilder().setColor(0x57f287).setDescription(content)
      ]
    });
  }

  async embed(embed: EmbedBuilder, ephemeral = false) {
    return this.send({ embeds: [embed], ephemeral });
  }

  /**
   * Simple yes/no confirmation. Returns true if confirmed.
   * Only works reliably with interaction-based contexts.
   */
  async confirm(
    prompt: string,
    timeoutMs = 60_000
  ): Promise<boolean> {
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId("confirm:yes")
        .setLabel("Yes")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId("confirm:no")
        .setLabel("No")
        .setStyle(ButtonStyle.Secondary)
    );

    const msg = await this.send({
      embeds: [new EmbedBuilder().setColor(0xfaa61a).setDescription(prompt)],
      components: [row],
      ephemeral: true
    });

    if (!isRepliableInteraction(this.ctx)) {
      // Message path: collect from channel message
      const message = msg as Message;
      try {
        const btn = await message.awaitMessageComponent({
          componentType: ComponentType.Button,
          time: timeoutMs,
          filter: (i) => i.user.id === this.ctx.member?.user?.id || (this.ctx as Message).author?.id === i.user.id
        });
        await btn.deferUpdate().catch(() => {});
        return btn.customId === "confirm:yes";
      } catch {
        return false;
      }
    }

    try {
      const btn = await (this.ctx as ChatInputCommandInteraction).channel?.awaitMessageComponent({
        componentType: ComponentType.Button,
        time: timeoutMs,
        filter: (i) =>
          i.user.id === (this.ctx as ChatInputCommandInteraction).user.id &&
          (i.customId === "confirm:yes" || i.customId === "confirm:no")
      });
      if (!btn) return false;
      await btn.deferUpdate().catch(() => {});
      return btn.customId === "confirm:yes";
    } catch {
      return false;
    }
  }
}

/** Shared embed factory */
export const Embeds = {
  success(description: string) {
    return new EmbedBuilder().setColor(0x57f287).setDescription(description);
  },
  error(description: string) {
    return new EmbedBuilder().setColor(0xed4245).setDescription(description);
  },
  info(description: string) {
    return new EmbedBuilder().setColor(0x5865f2).setDescription(description);
  },
  warn(description: string) {
    return new EmbedBuilder().setColor(0xfaa61a).setDescription(description);
  }
};
