import {
  EmbedBuilder,
  ChannelType,
  ApplicationCommandType,
  ApplicationCommandOptionType,
  ChatInputCommandInteraction,
  TextChannel
} from "discord.js";
import { BotClient, Command } from "../../types";
import error from "../../utils/error";

const command: Command = {
  name: "clear",
  description: "پاک کردن پیام (حداکثر 100)",
  category: "admin",
  type: ApplicationCommandType.ChatInput,
  user_permissions: ["ManageMessages"],
  bot_permissions: ["SendMessages", "EmbedLinks", "ManageMessages"],
  dm_permissions: false,
  only_owner: false,
  only_admin: false,
  only_slash: true,
  only_message: false,
  options: [
    {
      name: "amount",
      description: "تعداد پیام برای پاک کردن",
      type: ApplicationCommandOptionType.String,
      required: false
    },
    {
      name: "channel",
      description: "چنلی که می‌خواهید پیام‌هایش پاک شود",
      type: ApplicationCommandOptionType.Channel,
      channelTypes: [ChannelType.GuildText],
      required: false
    }
  ],

  async run(client, interaction, args) {
    try {
      interaction = interaction as ChatInputCommandInteraction;
      
      const channel = (interaction.options.getChannel("channel") || interaction.channel) as TextChannel;
      let amount = parseInt(interaction.options.getString("amount") || "100");
      if (isNaN(amount) || amount < 1) amount = 100;
      if (amount > 100) amount = 100;

      const embed = new EmbedBuilder()
        .setColor("Yellow")
        .setTitle("⚖️| Clear Information")
        .addFields(
          { name: "چنل", value: `${channel}`, inline: true },
          { name: "پاک شده توسط", value: `${interaction.user}`, inline: true }
        )
        .setTimestamp();

      const deleted = await channel.bulkDelete(amount, true);
      embed.addFields({ name: "تعداد پیام‌های پاک شده", value: `${deleted.size}`, inline: true });

      if (deleted.size === 0) {
        return interaction.reply({ content: "**❌| پیامی برای پاک کردن پیدا نشد**", ephemeral: true });
      }
      return interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (e) {
      error(e);
    }
  }
};

export default command;
