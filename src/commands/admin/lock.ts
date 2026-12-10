import {
  EmbedBuilder,
  ApplicationCommandType,
  ApplicationCommandOptionType,
  ChatInputCommandInteraction,
  TextChannel,
  Role
} from "discord.js";
import { BotClient, Command } from "../../types";
import error from "../../utils/error";

const command: Command = {
  name: "lock",
  description: "بستن یا باز کردن یک چنل",
  category: "admin",
  type: ApplicationCommandType.ChatInput,
  user_permissions: ["ManageChannels"],
  bot_permissions: ["SendMessages", "EmbedLinks", "ManageChannels"],
  dm_permissions: false,
  only_owner: false,
  only_admin: false,
  only_slash: true,
  only_message: false,
  options: [
    {
      name: "type",
      description: "می‌خواهید چنل را ببندید یا باز کنید؟",
      type: ApplicationCommandOptionType.String,
      required: true,
      choices: [
        { name: "Lock", value: "lock" },
        { name: "Unlock", value: "unlock" }
      ]
    },
    {
      name: "role-member",
      description: "رولی که می‌خواهید چتش بسته باشد",
      type: ApplicationCommandOptionType.Mentionable,
      required: false
    },
    {
      name: "channel",
      description: "چنلی که می‌خواهید قفل کنید",
      type: ApplicationCommandOptionType.Channel,
      required: false
    }
  ],

  async run(client, interaction) {
    try {
      interaction = interaction as ChatInputCommandInteraction;
      
      const type = interaction.options.getString("type", true);
      const channel = (interaction.options.getChannel("channel") || interaction.channel) as TextChannel;
      const role = (interaction.options.getMentionable("role-member") || interaction.guild!.roles.everyone) as Role;

      if (type === "lock") {
        await channel.permissionOverwrites.edit(role.id, { SendMessages: false });
        return interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("Green")
              .setTitle("🔒| با موفقیت قفل شد")
              .addFields(
                { name: "چنل", value: `${channel}` },
                { name: "قفل شده توسط", value: `${interaction.user}` },
                { name: "رول قفل شده", value: `${role}` }
              )
              .setTimestamp()
          ],
          ephemeral: true
        });
      } else {
        await channel.permissionOverwrites.edit(role.id, { SendMessages: true });
        return interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("Green")
              .setTitle("🔓| با موفقیت باز شد")
              .addFields(
                { name: "چنل", value: `${channel}` },
                { name: "باز شده توسط", value: `${interaction.user}` },
                { name: "رول باز شده", value: `${role}` }
              )
              .setTimestamp()
          ],
          ephemeral: true
        });
      }
    } catch (e) {
      error(e);
    }
  }
};

export default command;
