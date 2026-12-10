import clc from "cli-color";
import path from "path";
import { BotClient } from "../types";
import loadCommand from "../utils/loadCommand";
import firstUpperCase from "../utils/firstUpperCase";
import post from "../utils/post";

export default async function commandHandler(client: BotClient): Promise<void> {
  const commandsPath = path.join(__dirname, "../commands");

  (["only_message", "only_slash"] as const).forEach((type) => {
    loadCommand(commandsPath, type, client.commands);
    const count = client.commands.filter((a) => !!(a as any)[type]).size;
    post(
      `${clc.cyanBright(count)} ${firstUpperCase(type.replace("only_", ""))} Commands Is Loaded!!`,
      "S"
    );
  });
}
