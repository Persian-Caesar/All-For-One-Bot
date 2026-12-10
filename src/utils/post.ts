import clc from "cli-color";

export type LogType = "S" | "E" | "W" | "I";

export default function post(message: string, type: LogType = "I"): void {
  const time = new Date().toLocaleString("en-GB", { hour12: false });
  const prefix =
    type === "S" ? clc.greenBright("[SUCCESS]") :
    type === "E" ? clc.redBright("[ERROR]") :
    type === "W" ? clc.yellowBright("[WARN]") :
    clc.cyanBright("[INFO]");

  console.log(`${prefix} ${clc.white(`[${time}]`)} ${message}`);
}
