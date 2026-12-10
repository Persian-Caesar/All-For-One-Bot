import en from "../locales/en";
import fa from "../locales/fa";
import { Language } from "../types";
import DiscordClient from "../classes/Client";

const locales = { en, fa };

export type TranslationKey = keyof typeof en;

export async function getGuildLanguage(client: DiscordClient, guildId?: string | null): Promise<Language> {
  if (!guildId || !client.db) return "en";
  try {
    const settings = await client.db.get<any>(`guilds.${guildId}`);
    return (settings?.language as Language) || "en";
  } catch {
    return "en";
  }
}

export function t(lang: Language, key: TranslationKey, vars: Record<string, string | number> = {}): string {
  const dict = locales[lang] || locales.en;
  let text: string = (dict as any)[key] || (locales.en as any)[key] || key;

  for (const [k, v] of Object.entries(vars)) {
    text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  }
  return text;
}

export async function translate(
  client: DiscordClient,
  guildId: string | null | undefined,
  key: TranslationKey,
  vars: Record<string, string | number> = {}
): Promise<string> {
  const lang = await getGuildLanguage(client, guildId);
  return t(lang, key, vars);
}
