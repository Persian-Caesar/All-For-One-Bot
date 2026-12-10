import {
  Collection,
  Interaction,
  InteractionReplyOptions,
  MessageFlags,
  PermissionsBitField
} from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandType } from "../../types";
import { t, getGuildLanguage } from "../../utils/i18n";
import error from "../../utils/error";

export default async function interactionCreate(
  client: DiscordClient,
  interaction: Interaction
) {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName) as
    | CommandType
    | undefined;
  if (!command) return;

  const lang = await getGuildLanguage(client, interaction.guildId);

  // Cooldown
  if (!client.cooldowns.has(command.data.name)) {
    client.cooldowns.set(command.data.name, new Collection());
  }
  const timestamps = client.cooldowns.get(command.data.name)!;
  const cdMs = (command.cooldown ?? 3) * 1000;

  if (timestamps.has(interaction.user.id)) {
    const expires = timestamps.get(interaction.user.id)! + cdMs;
    if (Date.now() < expires) {
      const left = ((expires - Date.now()) / 1000).toFixed(1);
      return interaction
        .reply({
          content: t(lang, "cooldown", { time: left }),
          flags: MessageFlags.Ephemeral
        })
        .catch(() => {});
    }
  }
  timestamps.set(interaction.user.id, Date.now());
  setTimeout(() => timestamps.delete(interaction.user.id), cdMs);

  // Owner-only
  if (
    command.only_owner &&
    !client.config.owners.includes(interaction.user.id)
  ) {
    return interaction
      .reply({
        content: t(lang, "ownerOnly"),
        flags: MessageFlags.Ephemeral
      })
      .catch(() => {});
  }

  // Member permission check (runtime)
  if (
    command.data.default_member_permissions &&
    interaction.member &&
    "permissions" in interaction.member
  ) {
    const memberPerms = interaction.member.permissions as PermissionsBitField;
    if (!memberPerms.has(command.data.default_member_permissions)) {
      return interaction
        .reply({
          content: t(lang, "noPermission"),
          flags: MessageFlags.Ephemeral
        })
        .catch(() => {});
    }
  }

  try {
    await command.run(client, interaction);
  } catch (e) {
    error(e);
    const payload: InteractionReplyOptions = {
      content: t(lang, "somethingWrong"),
      flags: MessageFlags.Ephemeral
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(payload).catch(() => {});
    } else {
      await interaction.reply(payload).catch(() => {});
    }
  }
}
