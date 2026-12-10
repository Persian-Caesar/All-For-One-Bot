import {
  ChatInputCommandInteraction,
  Message,
  GuildMember,
  User,
  InteractionReplyOptions,
  MessageReplyOptions,
  MessageFlags
} from "discord.js";

export function isSlash(
  interaction: ChatInputCommandInteraction | Message
): interaction is ChatInputCommandInteraction {
  return "commandName" in interaction;
}

export function getAuthor(
  interaction: ChatInputCommandInteraction | Message
): User {
  return isSlash(interaction) ? interaction.user : interaction.author;
}

export function getMember(
  interaction: ChatInputCommandInteraction | Message
): GuildMember | null {
  return (interaction.member as GuildMember) ?? null;
}

/**
 * Unified reply helper for slash + message commands.
 * Supports ephemeral for slash via flags.
 */
export async function reply(
  interaction: ChatInputCommandInteraction | Message,
  options: (InteractionReplyOptions | MessageReplyOptions) & { ephemeral?: boolean }
) {
  if (isSlash(interaction)) {
    const payload = { ...options } as InteractionReplyOptions;
    if (options.ephemeral) {
      payload.flags = MessageFlags.Ephemeral;
      delete (payload as any).ephemeral;
    }
    if (interaction.deferred || interaction.replied) {
      return interaction.editReply(payload);
    }
    return interaction.reply(payload);
  }

  const msgOptions = { ...options } as MessageReplyOptions;
  delete (msgOptions as any).ephemeral;
  delete (msgOptions as any).flags;
  return interaction.reply(msgOptions);
}

export function parseDuration(input: string): number | null {
  const match = input.trim().match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const value = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000
  };
  return value * (multipliers[unit] ?? 0);
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}
