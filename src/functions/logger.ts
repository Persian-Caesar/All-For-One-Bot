import error from "../utils/error";

export default function logger(data: any) {
  try {
    const logstring = `${`[G]〢┃  ${"Perisan Caesar"}`}${" 〢 "}`;
    if (typeof data == "string")
      console.log(
        logstring +
        data
          .split("\n")
          .map(d => `${d}`)
          .join(`\n${logstring}`)
      );

    else if (typeof data == "object")
      console.log(logstring + JSON.stringify(data, null, 3));

    else if (typeof data == "boolean")
      console.log(logstring + String(data));

    else
      console.log(logstring + data);
  } catch (e: any) {
    error(e);
  }
}
/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */