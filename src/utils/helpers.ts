import {
  ChatInputCommandInteraction,
  Message,
  GuildMember,
  User,
  TextChannel
} from "discord.js";

export function isSlash(interaction: ChatInputCommandInteraction | Message): interaction is ChatInputCommandInteraction {
  return "commandName" in interaction;
}

export function getAuthor(interaction: ChatInputCommandInteraction | Message): User {
  return isSlash(interaction) ? interaction.user : interaction.author;
}

export function getMember(interaction: ChatInputCommandInteraction | Message): GuildMember | null {
  return interaction.member as GuildMember | null;
}

export async function reply(
  interaction: ChatInputCommandInteraction | Message,
  options: any
) {
  if (isSlash(interaction)) {
    if (interaction.deferred || interaction.replied) {
      return interaction.editReply(options);
    }
    return interaction.reply(options);
  }
  return interaction.reply(options);
}

export function parseDuration(input: string): number | null {
  const match = input.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * (multipliers[unit] || 0);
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
