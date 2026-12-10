export default {
  // General
  success: "✅ Success",
  error: "❌ Error",
  noPermission: "You don't have permission to use this command.",
  botNoPermission: "I don't have the required permissions to do that.",
  ownerOnly: "This command is restricted to bot owners.",
  cooldown: "Please wait **{time}s** before using this command again.",
  invalidUser: "Please provide a valid user.",
  invalidChannel: "Please provide a valid channel.",
  invalidRole: "Please provide a valid role.",
  notInGuild: "This command can only be used in a server.",
  somethingWrong: "Something went wrong. Please try again later.",

  // Ping
  pingTitle: "🏓 Pong!",
  botLatency: "Bot Latency",
  apiLatency: "API Latency",

  // Help
  helpTitle: "📖 Help Menu",
  helpDescription: "Here are the available commands.\nUse `/{command}` or `{prefix}{command}`",
  helpFooter: "Total commands: {count} • Language: English",

  // Language
  langSet: "Server language has been set to **English**.",
  langCurrent: "Current server language: **English**",
  langInvalid: "Invalid language. Available: `en`, `fa`",

  // Moderation
  banSuccess: "**{user}** has been banned.\nReason: {reason}",
  banFail: "Failed to ban the user.",
  kickSuccess: "**{user}** has been kicked.\nReason: {reason}",
  kickFail: "Failed to kick the user.",
  timeoutSuccess: "**{user}** has been timed out for **{duration}**.\nReason: {reason}",
  timeoutFail: "Failed to timeout the user.",
  untimeoutSuccess: "Timeout removed from **{user}**.",
  warnSuccess: "**{user}** has been warned.\nReason: {reason}\nTotal warns: **{count}**",
  clearSuccess: "Successfully deleted **{count}** messages.",
  clearFail: "Failed to delete messages.",
  lockSuccess: "🔒 Channel locked.",
  unlockSuccess: "🔓 Channel unlocked.",
  reasonDefault: "No reason provided",

  // Info
  serverInfoTitle: "Server Information",
  userInfoTitle: "User Information",
  owner: "Owner",
  members: "Members",
  channels: "Channels",
  roles: "Roles",
  createdAt: "Created At",
  joinedAt: "Joined At",
  boostLevel: "Boost Level",
  verification: "Verification Level",

  // Config
  configTitle: "Server Configuration",
  prefixSet: "Prefix updated to `{prefix}`",
  logChannelSet: "Log channel set to {channel}",

  // Categories
  cat_moderation: "Moderation",
  cat_utility: "Utility",
  cat_admin: "Admin"
} as const;
