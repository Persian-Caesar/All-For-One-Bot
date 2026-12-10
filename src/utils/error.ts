import post from "./post";

export default function error(err: any): void {
  if (!err) return;
  const message = err?.stack || err?.message || String(err);
  post(message, "E", "red", "redBright");
  // Optionally send to webhook here if configured
}
