import post from "./post";

export default function error(err: any) {
  if (!err) return;
  post(err?.stack || err?.message || String(err), "E");
}
