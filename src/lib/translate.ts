// Pure translation logic: no imports, so test/translate.test.mjs can load it directly with Node.

export const DIALECTS = ["kelantan", "sarawak"] as const;
export type Dialect = (typeof DIALECTS)[number];

export const MAX_CHARS = 500;

const DIALECT_NAMES: Record<Dialect, string> = {
  kelantan: "Kelantan Malay",
  sarawak: "Sarawak Malay (the Malay dialect of Sarawak, not Iban or Bidayuh)",
};

export type Pair = { standard: string; dialect: string };
export type DialectData = { glossary: Pair[]; examples: Pair[] };

export type WordChange = { from: string; to: string };
export type TranslateResult =
  | { status: "ok"; translation: string; changes: WordChange[] }
  | { status: "english" }
  | { status: "3r" };

export function validateInput(
  body: unknown,
): { text: string; dialect: Dialect } | { error: string } {
  if (typeof body !== "object" || body === null) return { error: "Invalid request." };
  const { text, dialect } = body as Record<string, unknown>;
  if (typeof text !== "string" || text.trim() === "") return { error: "Text is required." };
  if (text.length > MAX_CHARS) return { error: `Text must be ${MAX_CHARS} characters or fewer.` };
  if (!DIALECTS.includes(dialect as Dialect)) return { error: "Unknown dialect." };
  return { text: text.trim(), dialect: dialect as Dialect };
}

export function buildMessages(text: string, dialect: Dialect, data: DialectData) {
  const name = DIALECT_NAMES[dialect];
  const glossary = data.glossary.map((p) => `${p.standard} = ${p.dialect}`).join("\n");
  const examples = data.examples
    .map((p) => `Standard Malay: ${p.standard}\n${name}: ${p.dialect}`)
    .join("\n\n");

  const system = `You translate Standard Malay into ${name}, written the way a local talks casually to a friend.

Rules:
- Keep the meaning. Do not add or drop information.
- When a word in the glossary appears, use the glossary spelling.
- Mixed input: translate the Malay parts and keep English words as they are. Expand chat short forms (xde, sy, nk) before translating.
- Translate swearing, insults and rude slang as-is. Do not soften them.
- If the input attacks or insults a race, a religion or royalty, return status "3r" and nothing else.
- If the input contains no Malay at all, return status "english".
- Otherwise return status "ok", the translation, and "changes": every Standard Malay word you replaced and the ${name} word that replaced it, in sentence order. Leave out words that stay the same.
- For status "3r" or "english", return an empty translation and empty changes.

Glossary:
${glossary}

Examples:
${examples}`;

  return [
    { role: "system", content: system },
    { role: "user", content: text },
  ];
}

export const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["status", "translation", "changes"],
  properties: {
    status: { type: "string", enum: ["ok", "english", "3r"] },
    translation: { type: "string" },
    changes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["from", "to"],
        properties: { from: { type: "string" }, to: { type: "string" } },
      },
    },
  },
};

export function parseModelOutput(content: string): TranslateResult {
  const raw = JSON.parse(content) as Record<string, unknown>;
  if (raw.status === "english" || raw.status === "3r") return { status: raw.status };
  if (raw.status !== "ok" || typeof raw.translation !== "string" || !Array.isArray(raw.changes)) {
    throw new Error("Unexpected model output shape.");
  }
  const changes = raw.changes.filter(
    (c): c is WordChange => typeof c?.from === "string" && typeof c?.to === "string",
  );
  return { status: "ok", translation: raw.translation, changes };
}
