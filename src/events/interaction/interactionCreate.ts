import {
  Interaction,
  MessageFlags,
  ApplicationCommandType
} from "discord.js";
import DiscordClient from "../../classes/Client";
import {
  runMiddleware,
  formatMiddlewareError
} from "../../infrastructure/middleware";
import { Responder } from "../../infrastructure/respond/Responder";
import { getGuildLanguage, t } from "../../utils/i18n";
import error from "../../utils/error";

export default async function interactionCreate(
  client: DiscordClient,
  interaction: Interaction
) {
  // Autocomplete
  if (interaction.isAutocomplete()) {
    const command = client.registry.get(interaction.commandName);
    if (command?.autocomplete) {
      try {
        await command.autocomplete(client, interaction);
      } catch (e) {
        error(e);
      }
    }
    return;
  }

  // Chat input + context menus
  if (
    !interaction.isChatInputCommand() &&
    !interaction.isUserContextMenuCommand() &&
    !interaction.isMessageContextMenuCommand()
  ) {
    return;
  }

  const command = client.registry.get(interaction.commandName);
  if (!command) return;

  const mw = await runMiddleware(client, interaction, command);
  if (!mw.ok) {
    if (mw.silent) return;
    const text = await formatMiddlewareError(client, interaction, mw);
    await interaction
      .reply({ content: text, flags: MessageFlags.Ephemeral })
      .catch(() => {});
    return;
  }

  try {
    await command.run(client, interaction);
  } catch (e) {
    error(e);
    const lang = await getGuildLanguage(client, interaction.guildId);
    const responder = Responder.from(interaction);
    await responder
      .error(t(lang, "somethingWrong"), true)
      .catch(() => {});
  }
}
