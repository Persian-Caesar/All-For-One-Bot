import { Collection, REST, Routes, ApplicationCommandType, PermissionsBitField } from "discord.js";
import DiscordClient from "../../classes/Client";
import { CommandType } from "../../types";
import post from "../../utils/post";
import error from "../../utils/error";

export default class CommandRegistry {
  readonly commands = new Collection<string, CommandType>();

  register(command: CommandType) {
    if (this.commands.has(command.data.name)) {
      post(`Duplicate command "${command.data.name}" – overwriting`, "W");
    }
    this.commands.set(command.data.name, command);
  }

  get(name: string) {
    return this.commands.get(name);
  }

  resolve(nameOrAlias: string) {
    return (
      this.commands.get(nameOrAlias) ||
      this.commands.find((c) => c.aliases?.includes(nameOrAlias))
    );
  }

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
        if (type === ApplicationCommandType.ChatInput) {
          body.description = c.data.description;
          body.options = c.data.options || [];
        }
        if (c.data.default_member_permissions) {
          const bf = new PermissionsBitField(c.data.default_member_permissions as any);
          body.default_member_permissions = bf.bitfield.toString();
        }
        return body;
      });
  }

  async deploy(client: DiscordClient) {
    if (!client.token || !client.user) return;
    const body = this.toAPIJSON();
    const rest = new REST({ version: "10" }).setToken(client.token);
    try {
      if (client.config.only_one_guild && client.config.serverId) {
        await rest.put(
          Routes.applicationGuildCommands(client.user.id, client.config.serverId),
          { body }
        );
        post(`Deployed ${body.length} guild commands`, "S");
      } else {
        await rest.put(Routes.applicationCommands(client.user.id), { body });
        post(`Deployed ${body.length} global commands`, "S");
      }
    } catch (e) {
      post("Command deploy failed", "E");
      error(e);
    }
  }
}
