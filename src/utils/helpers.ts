import {
  ChatInputCommandInteraction,
  Message,
  GuildMember,
  User
} from "discord.js";
import { CommandContext } from "../types";
import { Responder, RespondOptions } from "../infrastructure/respond/Responder";

export function isSlash(ctx: CommandContext): ctx is ChatInputCommandInteraction {
  return "commandName" in ctx;
}

export function isMessage(ctx: CommandContext): ctx is Message {
  return "content" in ctx && !("commandName" in ctx);
}

export function getAuthor(ctx: CommandContext): User {
  return isMessage(ctx) ? ctx.author : ctx.user;
}

export function getMember(ctx: CommandContext): GuildMember | null {
  return (ctx.member as GuildMember) ?? null;
}

/** @deprecated Prefer Responder.from(ctx).send() */
export async function reply(ctx: CommandContext, options: RespondOptions & { ephemeral?: boolean }) {
  return Responder.from(ctx).send(options);
}

export function parseDuration(input: string): number | null {
  const match = input.trim().match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const value = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000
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
