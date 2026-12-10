import clc from "cli-color";

type Color = "cyanBright" | "blueBright" | "yellow" | "redBright" | "greenBright" | "magentaBright" | "red" | "yellowBright" | string;

/**
 * Colored console logger used across the bot
 */
export default function post(
  message: string,
  type: "S" | "E" | "W" | "I" | string = "I",
  color1: Color = "cyanBright",
  color2: Color = "greenBright"
): void {
  const time = new Date().toLocaleString("en-US", { hour12: false });
  let prefix = "";

  switch (type) {
    case "S":
      prefix = clc.greenBright("[SUCCESS]");
      break;
    case "E":
      prefix = clc.redBright("[ERROR]");
      break;
    case "W":
      prefix = clc.yellowBright("[WARN]");
      break;
    default:
      prefix = clc.cyanBright("[INFO]");
  }

  // @ts-ignore - cli-color dynamic
  const coloredMsg = (clc as any)[color1] ? (clc as any)[color1](message) : message;
  console.log(`${prefix} ${clc.white(`[${time}]`)} ${coloredMsg}`);
}
