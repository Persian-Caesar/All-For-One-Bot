import { Collection, REST, Routes, ApplicationCommandType } from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandType } from "../../types";
import post from "../../utils/post";
import error from "../../utils/error";

/**
 * Holds commands and builds Discord API payloads for registration.
 */
export default class CommandRegistry {
  readonly commands = new Collection<string, CommandType>();

  register(command: CommandType): void {
    if (this.commands.has(command.data.name)) {
      post(`Duplicate command "${command.data.name}" – overwriting`, "W");
    }
    this.commands.set(command.data.name, command);
  }

  get(name: string): CommandType | undefined {
    return this.commands.get(name);
  }

  findByAlias(alias: string): CommandType | undefined {
    return this.commands.find((c) => c.aliases?.includes(alias));
  }

  resolve(nameOrAlias: string): CommandType | undefined {
    return this.get(nameOrAlias) || this.findByAlias(nameOrAlias);
  }

  /** Build REST body for application command registration */
  toAPIJSON() {
    return this.commands
      .filter((c) => c.only_slash !== false)
      .map((c) => {
        const type = c.data.type ?? ApplicationCommandType.ChatInput;
        const body: any = {
          name: c.data.name,
          type,
          dm_permission: c.data.dm_permission ?? false,
          nsfw: c.data.nsfw ?? false
        };

        // Chat input needs description + options
        if (type === ApplicationCommandType.ChatInput) {
          body.description = c.data.description;
          body.options = c.data.options || [];
        }

        if (c.data.default_member_permissions) {
          const bitfield =
            typeof (c.data.default_member_permissions as any).bitfield !== "undefined"
              ? (c.data.default_member_permissions as any).bitfield.toString()
              : new (require("discord.js").PermissionsBitField)(
                  c.data.default_member_permissions
                ).bitfield.toString();
          body.default_member_permissions = bitfield;
        }

        return body;
      });
  }

  async deploy(client: DiscordClient): Promise<void> {
    if (!client.token || !client.user) {
      post("Cannot deploy commands – client not ready", "E");
      return;
    }

    const body = this.toAPIJSON();
    const rest = new REST({ version: "10" }).setToken(client.token);

    try {
      if (client.config.only_one_guild && client.config.serverId) {
        await rest.put(
          Routes.applicationGuildCommands(client.user.id, client.config.serverId),
          { body }
        );
        post(`Deployed ${body.length} guild application commands`, "S");
      } else {
        await rest.put(Routes.applicationCommands(client.user.id), { body });
        post(`Deployed ${body.length} global application commands`, "S");
      }
    } catch (e) {
      post("Application command deployment failed", "E");
      error(e);
    }
  }
}
