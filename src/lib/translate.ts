// Pure translation logic: no imports, so test/translate.test.mjs can load it directly with Node.

export const DIALECTS = ["kelantan", "sarawak"] as const;
export type Dialect = (typeof DIALECTS)[number];

export const MAX_CHARS = 500;

// Inputs this many words or fewer are sent without Example Pairs (see buildMessages).
export const SHORT_INPUT_WORDS = 3;

const DIALECT_NAMES: Record<Dialect, string> = {
  kelantan: "Kelantan Malay",
  sarawak: "Sarawak Malay (the Malay dialect of Sarawak, not Iban or Bidayuh)",
};

// note: optional usage hint for the model, e.g. when the dialect word fits and when it does not.
export type Pair = { standard: string; dialect: string; note?: string };
// spelling: sound and spelling rules that apply to many words at once (e.g. -ur becomes -or), so the model
// can change words that are not in the glossary.
export type DialectData = { glossary: Pair[]; examples: Pair[]; spelling?: string[] };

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

// Glossary Injector: only the entries whose Standard Malay word or phrase appears in the text go into the
// prompt, so a large glossary costs nothing extra and the model focuses on the terms that matter here.
// A word may have several entries (ais = batu for ice, ais = beng for cold water): all are sent, with their
// notes, and the model picks by context. Only exact repeats of the same word, dialect word and note are dropped.
export function findGlossaryTerms(text: string, glossary: Pair[]): Pair[] {
  const norm = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
  const haystack = norm(text);
  const seen = new Set<string>();
  return glossary.filter((p) => {
    const word = norm(p.standard);
    const entry = [word, norm(p.dialect), p.note ?? ""].join("|");
    if (word === "  " || seen.has(entry) || !haystack.includes(word)) return false;
    seen.add(entry);
    return true;
  });
}

// Reusable system prompt template: one per dialect via DIALECT_NAMES, with the injected glossary terms.
export function buildMessages(text: string, dialect: Dialect, data: DialectData) {
  const name = DIALECT_NAMES[dialect];
  const glossary = findGlossaryTerms(text, data.glossary)
    .map((p) => `${p.standard} = ${p.dialect}${p.note ? ` (${p.note})` : ""}`)
    .join("\n");
  // Short inputs (a word or two) get no Examples: given "mana", models answer with a whole Example sentence
  // that contains it ("Kitak maok pergi sine?") instead of translating the word.
  const shortInput = text.trim().split(/\s+/).length <= SHORT_INPUT_WORDS;
  const examples = (shortInput ? [] : data.examples)
    .map((p) => `Standard Malay: ${p.standard}\n${name}: ${p.dialect}`)
    .join("\n\n");

  const spelling = (data.spelling ?? []).map((r) => `- ${r}`).join("\n");

  const system = `You translate Standard Malay into ${name}, written the way a local talks casually to a friend.

Rules:
- Glossary as guidance (hybrid): the "Glossary terms in this text" are the preferred ${name} words. Use one when its meaning fits this sentence, with its exact spelling. If the sentence uses the word in another sense, or a local would phrase it differently here, choose the natural ${name} wording instead. Follow any note in brackets.
- Words not in the glossary: use your own knowledge of ${name}. If you are unsure of a dialect word, keep the Standard Malay word rather than inventing one.
- Keep the meaning. Do not add or drop information.
- Translate only the user's text, nothing more. A single word stays a single word, a short phrase stays a short phrase. Never complete it into a sentence, and never copy an Example: the Examples only show the style.
- Sound like a local, not a textbook: use the dialect's own pronouns, negation, question words, verbs, particles and spelling. Change every word a local would say differently. Do not return the sentence unchanged unless a local would really say it exactly that way.
- Avoid formal Standard Malay structures: no formal words (mengapa, tidak akan, adalah, sedang), no stiff word order. Use short, spoken phrasing.
- Bahasa Rojak (mixed languages): translate only the Malay parts. Keep English, Chinese and Tamil words and phrases as they are, in the same place. Expand chat short forms (xde, sy, nk, x) before translating.
- Translate swearing, insults and rude slang as-is. Do not soften them.
- If the input attacks or insults a race, a religion or royalty, return status "3r" and nothing else.
- If the input contains no Malay at all, return status "english".
- Otherwise return status "ok" and the translation.
- For status "3r" or "english", return an empty translation.${spelling ? `

${name} spelling rules (apply to every matching word, including words not in the glossary):
${spelling}` : ""}${glossary ? `

Glossary terms in this text:
${glossary}` : ""}${examples ? `

Examples (style only, never copy them as the answer):
${examples}` : ""}`;

  return [
    { role: "system", content: system },
    { role: "user", content: text },
  ];
}

// Only status and translation: the Word Changes are worked out by diffWords, which saves the output tokens
// a model-written change list would cost.
export const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["status", "translation"],
  properties: {
    status: { type: "string", enum: ["ok", "english", "3r"] },
    translation: { type: "string" },
  },
};

export function parseModelOutput(content: string): TranslateResult {
  const raw = JSON.parse(content) as Record<string, unknown>;
  if (raw.status === "english" || raw.status === "3r") return { status: raw.status };
  if (raw.status !== "ok" || typeof raw.translation !== "string") {
    throw new Error("Unexpected model output shape.");
  }
  // changes are filled in by the caller with diffWords; any list the model adds is ignored.
  return { status: "ok", translation: raw.translation, changes: [] };
}

// Keyless stand-in for the model: answers only the Example Pairs, with Word Changes found via the Glossary.
// shortcut: dev-only mock until an OpenAI key exists; remove once real translations are tested.
export function mockReply(text: string, data: DialectData): TranslateResult | null {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const pair = data.examples.find((p) => norm(p.standard) === norm(text));
  if (!pair) return null;
  const out = norm(pair.dialect).split(" ");
  const changes: WordChange[] = [];
  for (const word of norm(pair.standard).split(" ")) {
    const entry = data.glossary.find((g) => norm(g.standard) === word);
    if (entry && out.includes(norm(entry.dialect))) changes.push({ from: word, to: entry.dialect });
  }
  return { status: "ok", translation: pair.dialect, changes };
}

// Word Changes worked out from the text itself, not taken from the model, whose list misses words and
// adds non-changes ("kita" -> "kita"). Words kept in both (longest common subsequence, ignoring case and
// punctuation) anchor the sentence; each run of differing words between anchors becomes one change.
export function diffWords(input: string, translation: string): WordChange[] {
  const words = (s: string) =>
    s
      .split(/\s+/)
      .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
      .filter(Boolean);
  const a = words(input);
  const b = words(translation);
  const same = (x: string, y: string) => x.toLowerCase() === y.toLowerCase();

  // lcs[i][j] = length of the longest common subsequence of a[i..] and b[j..]
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lcs[i][j] = same(a[i], b[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);

  const changes: WordChange[] = [];
  let from: string[] = [];
  let to: string[] = [];
  const flush = () => {
    // Equal-length runs pair word by word (saya nak -> ambo nok); otherwise the run is one phrase.
    if (from.length === to.length) from.forEach((f, k) => changes.push({ from: f, to: to[k] }));
    else if (from.length && to.length) changes.push({ from: from.join(" "), to: to.join(" ") });
    from = [];
    to = [];
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && same(a[i], b[j])) {
      flush();
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1])) from.push(a[i++]);
    else to.push(b[j++]);
  }
  flush();
  return changes;
}

export type MarkedPart = { text: string; from?: string };

// Splits a translation into plain text and the changed words, so the UI can underline them in place.
// shortcut: matches changes in order and skips one it cannot find after the previous match; fine while the
// model lists changes left to right, revisit if words go unmarked.
export function markChanges(translation: string, changes: WordChange[]): MarkedPart[] {
  const parts: MarkedPart[] = [];
  let rest = translation;
  for (const c of changes) {
    const to = c.to.trim();
    if (!to) continue;
    const escaped = to.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "iu").exec(rest);
    if (!m) continue;
    if (m.index) parts.push({ text: rest.slice(0, m.index) });
    parts.push({ text: m[0], from: c.from });
    rest = rest.slice(m.index + m[0].length);
  }
  if (rest) parts.push({ text: rest });
  return parts;
}

// Feedback on one Translation (ADR-0006).
export const REASONS = ["word", "stiff", "meaning", "spelling"] as const;
export type Reason = (typeof REASONS)[number];
export const FEEDBACK_MAX_CHARS = MAX_CHARS * 4;

export type Feedback = {
  rating: "natural" | "off";
  reasons: Reason[];
  correction: string;
  text: string;
  translation: string;
  dialect: Dialect;
};

export function validateFeedback(body: unknown): Feedback | { error: string } {
  const input = validateInput(body);
  if ("error" in input) return input;
  const { rating, reasons, correction, translation } = body as Record<string, unknown>;
  const fits = (v: unknown): v is string => typeof v === "string" && v.length <= FEEDBACK_MAX_CHARS;
  if (rating !== "natural" && rating !== "off") return { error: "Unknown rating." };
  if (!Array.isArray(reasons) || !reasons.every((r) => REASONS.includes(r))) return { error: "Unknown reason." };
  if (!fits(translation) || translation.trim() === "") return { error: "Translation is required." };
  if (!fits(correction)) return { error: "Correction is too long." };
  return { ...input, rating, reasons: [...new Set<Reason>(reasons)], translation, correction: correction.trim() };
}

// The row goes into a spreadsheet, where a cell that starts like a formula would run.
export function toSheetRow(f: Feedback) {
  const cell = (s: string) => (/^\s*[=+\-@]/.test(s) ? `'${s}` : s);
  return {
    dialect: f.dialect,
    rating: f.rating,
    reasons: f.reasons.join(", "),
    text: cell(f.text),
    translation: cell(f.translation),
    correction: cell(f.correction),
  };
}
