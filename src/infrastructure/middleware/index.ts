import {
  GuildMember,
  Message,
  PermissionsBitField,
  PermissionResolvable,
  ChatInputCommandInteraction
} from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandContext, CommandType, MiddlewareFn, MiddlewareResult } from "../../types";
import { getGuildLanguage, t } from "../../utils/i18n";

function isMessage(ctx: CommandContext): ctx is Message {
  return "content" in ctx && !("commandName" in ctx);
}

function getUserId(ctx: CommandContext): string {
  return isMessage(ctx) ? ctx.author.id : ctx.user.id;
}

function getMember(ctx: CommandContext): GuildMember | null {
  return (ctx.member as GuildMember) ?? null;
}

function resolvePerms(
  input?: PermissionResolvable[] | PermissionsBitField | PermissionResolvable
): PermissionsBitField | null {
  if (!input) return null;
  if (input instanceof PermissionsBitField) return input;
  return new PermissionsBitField(input as PermissionResolvable);
}

export const ownerOnly: MiddlewareFn = async (client, ctx, command) => {
  if (!command.only_owner) return { ok: true };
  if (client.config.owners.includes(getUserId(ctx))) return { ok: true };
  return { ok: false, message: "ownerOnly" };
};

export const guildOnly: MiddlewareFn = async (_c, ctx, command) => {
  if (command.guildOnly === true && !ctx.guild) {
    return { ok: false, message: "notInGuild" };
  }
  return { ok: true };
};

export const userPermissions: MiddlewareFn = async (_c, ctx, command) => {
  const required =
    resolvePerms(command.userPermissions) ||
    resolvePerms(command.data.default_member_permissions as any);
  if (!required || required.bitfield === 0n) return { ok: true };
  const member = getMember(ctx);
  if (!member) return { ok: true };
  if (member.permissions.has(required)) return { ok: true };
  return { ok: false, message: "noPermission" };
};

export const botPermissions: MiddlewareFn = async (_c, ctx, command) => {
  const required = resolvePerms(command.botPermissions);
  if (!required || required.bitfield === 0n) return { ok: true };
  if (!ctx.guild) return { ok: true };
  const me = ctx.guild.members.me;
  if (!me) return { ok: false, message: "botNoPermission" };
  const channel = "channel" in ctx ? ctx.channel : null;
  if (channel && "permissionsFor" in channel && channel.permissionsFor) {
    const perms = channel.permissionsFor(me);
    if (perms && !perms.has(required)) return { ok: false, message: "botNoPermission" };
    return { ok: true };
  }
  if (!me.permissions.has(required)) return { ok: false, message: "botNoPermission" };
  return { ok: true };
};

export const commandEnabled: MiddlewareFn = async (client, ctx, command) => {
  if (!ctx.guild || !client.isDatabaseReady) return { ok: true };
  try {
    const g = await client.repos.guild.findByGuildId(ctx.guild.id);
    if (g?.disabledCommands?.includes(command.data.name)) {
      return { ok: false, message: "noPermission" };
    }
  } catch {
    /* ignore */
  }
  return { ok: true };
};

export const cooldown: MiddlewareFn = async (client, ctx, command) => {
  const cdMs = (command.cooldown ?? 3) * 1000;
  const userId = getUserId(ctx);
  if (!client.cooldowns.has(command.data.name)) {
    client.cooldowns.set(command.data.name, new (require("discord.js").Collection)());
  }
  const timestamps = client.cooldowns.get(command.data.name)!;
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

export const defaultPipeline: MiddlewareFn[] = [
  guildOnly,
  ownerOnly,
  commandEnabled,
  userPermissions,
  botPermissions,
  cooldown
];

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

export async function formatMiddlewareError(
  client: DiscordClient,
  ctx: CommandContext,
  result: MiddlewareResult
): Promise<string> {
  const lang = await getGuildLanguage(client, ctx.guildId ?? ctx.guild?.id);
  if (!result.message) return t(lang, "somethingWrong");
  if (result.message.startsWith("cooldown:")) {
    return t(lang, "cooldown", { time: result.message.split(":")[1] });
  }
  try {
    return t(lang, result.message as any);
  } catch {
    return result.message;
  }
}
