import {
  ChatInputCommandInteraction,
  GuildMember,
  Message,
  PermissionsBitField,
  PermissionResolvable
} from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandContext, CommandType, MiddlewareFn, MiddlewareResult } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";

function isMessage(ctx: CommandContext): ctx is Message {
  return "content" in ctx && !("commandName" in ctx);
}

function isChatInput(ctx: CommandContext): ctx is ChatInputCommandInteraction {
  return "commandName" in ctx && "options" in ctx;
}

function getUserId(ctx: CommandContext): string {
  if (isMessage(ctx)) return ctx.author.id;
  return ctx.user.id;
}

function getMember(ctx: CommandContext): GuildMember | null {
  return (ctx.member as GuildMember) ?? null;
}

function resolvePerms(input?: PermissionResolvable[] | PermissionsBitField | PermissionResolvable): PermissionsBitField | null {
  if (!input) return null;
  if (input instanceof PermissionsBitField) return input;
  return new PermissionsBitField(input as PermissionResolvable);
}

/** Owner-only gate */
export const ownerOnly: MiddlewareFn = async (client, ctx, command) => {
  if (!command.only_owner) return { ok: true };
  if (client.config.owners.includes(getUserId(ctx))) return { ok: true };
  return { ok: false, message: "ownerOnly" };
};

/** Guild-only gate */
export const guildOnly: MiddlewareFn = async (_client, ctx, command) => {
  if (command.guildOnly === false) return { ok: true };
  if (ctx.guild) return { ok: true };
  // If guildOnly not set, only enforce when command looks moderation-related
  if (command.guildOnly === true) {
    return { ok: false, message: "notInGuild" };
  }
  return { ok: true };
};

/** User permission gate */
export const userPermissions: MiddlewareFn = async (_client, ctx, command) => {
  const required =
    resolvePerms(command.userPermissions) ||
    resolvePerms(command.data.default_member_permissions as any);

  if (!required || required.bitfield === 0n) return { ok: true };

  const member = getMember(ctx);
  if (!member) return { ok: true }; // DM or missing member

  if (member.permissions.has(required)) return { ok: true };
  return { ok: false, message: "noPermission" };
};

/** Bot permission gate in the current channel/guild */
export const botPermissions: MiddlewareFn = async (client, ctx, command) => {
  const required = resolvePerms(command.botPermissions);
  if (!required || required.bitfield === 0n) return { ok: true };
  if (!ctx.guild) return { ok: true };

  const me = ctx.guild.members.me;
  if (!me) return { ok: false, message: "botNoPermission" };

  // Prefer channel overwrites when available
  const channel = "channel" in ctx ? ctx.channel : null;
  if (channel && "permissionsFor" in channel && channel.permissionsFor) {
    const perms = channel.permissionsFor(me);
    if (perms && !perms.has(required)) {
      return { ok: false, message: "botNoPermission" };
    }
    return { ok: true };
  }

  if (!me.permissions.has(required)) {
    return { ok: false, message: "botNoPermission" };
  }
  return { ok: true };
};

/** Per-guild disabled commands */
export const commandEnabled: MiddlewareFn = async (client, ctx, command) => {
  if (!ctx.guild || !client.db) return { ok: true };
  try {
    const settings = await client.db.get<{ disabledCommands?: string[] }>(
      `guilds.${ctx.guild.id}`
    );
    if (settings?.disabledCommands?.includes(command.data.name)) {
      return { ok: false, message: "noPermission", silent: false };
    }
  } catch {
    /* ignore */
  }
  return { ok: true };
};

/** Cooldown gate – returns remaining seconds in message vars via special format */
export const cooldown: MiddlewareFn = async (client, ctx, command) => {
  const cdSec = command.cooldown ?? 3;
  const cdMs = cdSec * 1000;
  const userId = getUserId(ctx);

  if (!client.cooldowns.has(command.data.name)) {
    client.cooldowns.set(command.data.name, new Map() as any);
  }

  const timestamps = client.cooldowns.get(command.data.name)!;
  // Collection API
  if (timestamps.has(userId)) {
    const expires = (timestamps.get(userId) as number) + cdMs;
    if (Date.now() < expires) {
      const left = ((expires - Date.now()) / 1000).toFixed(1);
      return { ok: false, message: `cooldown:${left}` };
    }
  }

  timestamps.set(userId, Date.now());
  setTimeout(() => timestamps.delete(userId), cdMs);
  return { ok: true };
};

/** Default middleware pipeline order */
export const defaultPipeline: MiddlewareFn[] = [
  guildOnly,
  ownerOnly,
  commandEnabled,
  userPermissions,
  botPermissions,
  cooldown
];

/**
 * Run middleware pipeline. Stops on first failure.
 */
export async function runMiddleware(
  client: DiscordClient,
  ctx: CommandContext,
  command: CommandType,
  args?: string[],
  pipeline: MiddlewareFn[] = defaultPipeline
): Promise<MiddlewareResult> {
  for (const mw of pipeline) {
    const result = await mw(client, ctx, command, args);
    if (!result.ok) return result;
  }
  return { ok: true };
}

/**
 * Translate middleware failure into user-facing text.
 */
export async function formatMiddlewareError(
  client: DiscordClient,
  ctx: CommandContext,
  result: MiddlewareResult
): Promise<string> {
  const lang = await getGuildLanguage(client, ctx.guildId ?? ctx.guild?.id);

  if (!result.message) return t(lang, "somethingWrong");

  if (result.message.startsWith("cooldown:")) {
    const time = result.message.split(":")[1];
    return t(lang, "cooldown", { time });
  }

  // Treat as locale key when possible
  try {
    return t(lang, result.message as any);
  } catch {
    return result.message;
  }
}
