import clc from "cli-color";

export default function post(
  message: string,
  type: "S" | "E" | "W" | "I" | string = "I",
  _color1: string = "cyanBright",
  _color2: string = "greenBright"
): void {
  const time = new Date().toLocaleString("en-US", { hour12: false });
  let prefix = "";
  switch (type) {
    case "S": prefix = clc.greenBright("[SUCCESS]"); break;
    case "E": prefix = clc.redBright("[ERROR]"); break;
    case "W": prefix = clc.yellowBright("[WARN]"); break;
    default: prefix = clc.cyanBright("[INFO]");
  }
  console.log(`${prefix} ${clc.white(`[${time}]`)} ${message}`);
}
