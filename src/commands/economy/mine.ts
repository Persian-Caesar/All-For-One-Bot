import { EmbedBuilder, ApplicationCommandType, ChatInputCommandInteraction } from "discord.js";
import { BotClient, Command } from "../../types";
import error from "../../utils/error";

// Simple level rewards (can be expanded from original economy.json)
const mineLevel: Record<number, number> = {
  1: 50,
  2: 120,
  3: 250,
  4: 500,
  5: 1000
};

const command: Command = {
  name: "mine",
  description: "ماین بیت‌کوین برای دریافت پول",
  category: "economy",
  type: ApplicationCommandType.ChatInput,
  cooldown: 60 * 60,
  user_permissions: ["SendMessages"],
  bot_permissions: ["SendMessages", "EmbedLinks"],
  dm_permissions: false,
  only_owner: false,
  only_admin: false,
  only_slash: true,
  only_message: false,

  async run(client: BotClient, interaction: ChatInputCommandInteraction) {
    try {
      const db = client.db;
      if (!(await db.has(`users.${interaction.user.id}`))) {
        await interaction.deferReply({ ephemeral: true });
        return interaction.editReply({
          content: "❌| شما هیچ پروفایلی در بات ندارید. ابتدا با `/register` ثبت‌نام کنید."
        });
      }

      const profile = await db.get(`users.${interaction.user.id}`);
      if (profile.home <= 0) {
        await interaction.deferReply({ ephemeral: true });
        return interaction.editReply({ content: "❌| شما خانه‌ای ندارید. ابتدا خانه بخرید." });
      }
      if (profile.miner <= 0) {
        await interaction.deferReply({ ephemeral: true });
        return interaction.editReply({ content: "❌| شما ماینری ندارید. ابتدا ماینر بخرید." });
      }

      await interaction.deferReply({ ephemeral: false });
      const reward = mineLevel[profile.miner] || 50;
      await db.add(`users.${interaction.user.id}.wallet`, reward);

      const updated = await db.get(`users.${interaction.user.id}`);
      const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("Economy | Mine")
        .setDescription("با موفقیت بیت‌کوین‌های ماین شده فروخته شدند.")
        .addFields(
          { name: "مبلغ واریزی", value: `${reward.toLocaleString()} 🪙`, inline: true },
          { name: "سطح ماینر", value: `${profile.miner} Level ⛏`, inline: true },
          { name: "کیف پول", value: `${updated.wallet.toLocaleString()} 🪙`, inline: true }
        )
        .setThumbnail(interaction.user.displayAvatarURL({ forceStatic: true }))
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });
    } catch (e) {
      error(e);
    }
  }
};

export default command;
