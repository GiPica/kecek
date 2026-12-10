// Pure settings logic: no imports, so test/translate.test.mjs can load it directly with Node.

export const SETTINGS_KEY = "kecek-settings";

export const APPEARANCES = ["pelikat", "kopitiam", "kamus"] as const;
export type Appearance = (typeof APPEARANCES)[number];

export type Settings = {
  lang: "en" | "bm";
  dialect: "kelantan" | "sarawak";
  appearance: Appearance;
  showChanges: boolean;
  // Off: nothing is sent until the Translate button or Ctrl+Enter, which saves API calls.
  autoTranslate: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  lang: "en",
  dialect: "kelantan",
  appearance: "pelikat",
  showChanges: true,
  autoTranslate: true,
};

// Reads whatever is stored, keeping only valid values, so a stale or hand-edited entry cannot break the page.
export function parseSettings(raw: string | null): Settings {
  let stored: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(raw ?? "{}");
    if (parsed && typeof parsed === "object") stored = parsed;
  } catch {}
  return {
    lang: stored.lang === "bm" ? "bm" : "en",
    dialect: stored.dialect === "sarawak" ? "sarawak" : "kelantan",
    appearance: APPEARANCES.includes(stored.appearance as Appearance)
      ? (stored.appearance as Appearance)
      : DEFAULT_SETTINGS.appearance,
    showChanges: stored.showChanges !== false,
    autoTranslate: stored.autoTranslate !== false,
  };
}
