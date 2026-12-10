import post from "./post";
export default function error(err: unknown): void {
  if (err == null) return;
  const e = err as any;
  post(e?.stack || e?.message || String(err), "E");
}
