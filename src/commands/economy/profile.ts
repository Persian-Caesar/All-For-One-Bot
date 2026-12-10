import {
  EmbedBuilder,
  ApplicationCommandType,
  ApplicationCommandOptionType,
  ChatInputCommandInteraction
} from "discord.js";
import { BotClient, Command } from "../../types";
import error from "../../utils/error";

const command: Command = {
  name: "profile",
  description: "دیدن پروفایل خود یا دیگران در بات",
  category: "economy",
  type: ApplicationCommandType.ChatInput,
  cooldown: 10,
  user_permissions: ["SendMessages"],
  bot_permissions: ["SendMessages", "EmbedLinks"],
  dm_permissions: false,
  only_owner: false,
  only_admin: false,
  only_slash: true,
  only_message: false,
  options: [
    {
      name: "user",
      type: ApplicationCommandOptionType.User,
      description: "یک یوزر انتخاب کنید",
      required: false
    }
  ],

  async run(client: BotClient, interaction: ChatInputCommandInteraction) {
    try {
      const target = interaction.options.getUser("user") || interaction.user;
      const db = client.db;

      if (!(await db.has(`users.${target.id}`))) {
        return interaction.reply({
          content: target.id === interaction.user.id
            ? "❌| شما پروفایلی ندارید. از `/register` استفاده کنید."
            : "❌| این کاربر پروفایلی ندارد.",
          ephemeral: true
        });
      }

      const profile = await db.get(`users.${target.id}`);
      const embed = new EmbedBuilder()
        .setColor("Blue")
        .setTitle(`پروفایل ${target.username}`)
        .setThumbnail(target.displayAvatarURL({ forceStatic: true }))
        .addFields(
          { name: "کیف پول", value: `${(profile.wallet || 0).toLocaleString()} 🪙`, inline: true },
          { name: "بانک", value: `${(profile.bank || 0).toLocaleString()} 🪙`, inline: true },
          { name: "خانه", value: `${profile.home || 0}`, inline: true },
          { name: "ماینر", value: `${profile.miner || 0}`, inline: true }
        )
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    } catch (e) {
      error(e);
    }
  }
};

export default command;
