import post from "./post";

export default function error(err: unknown): void {
  if (err == null) return;
  const anyErr = err as any;
  post(anyErr?.stack || anyErr?.message || String(err), "E");
}
