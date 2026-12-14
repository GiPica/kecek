import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMessages, diffWords, findGlossaryTerms, markChanges, mockReply, parseModelOutput, toSheetRow, validateFeedback, validateInput, FEEDBACK_MAX_CHARS, MAX_CHARS } from "../src/lib/translate.ts";
import { DEFAULT_SETTINGS, parseSettings } from "../src/lib/settings.ts";
import { TtlCache } from "../src/lib/cache.ts";

test("parseSettings falls back to defaults for missing or broken data", () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("not json"), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('{"appearance":"neon","lang":"fr","dialect":"johor"}'), DEFAULT_SETTINGS);
});

test("parseSettings keeps valid stored values", () => {
  assert.deepEqual(
    parseSettings('{"appearance":"kamus","lang":"bm","dialect":"sarawak","showChanges":false,"autoTranslate":false}'),
    { appearance: "kamus", lang: "bm", dialect: "sarawak", showChanges: false, autoTranslate: false },
  );
});

test("validateInput accepts valid input and trims it", () => {
  assert.deepEqual(validateInput({ text: "  Awak nak pergi mana? ", dialect: "kelantan" }), {
    text: "Awak nak pergi mana?",
    dialect: "kelantan",
  });
});

test("validateInput rejects bad input", () => {
  assert.ok("error" in validateInput(null));
  assert.ok("error" in validateInput({ text: "   ", dialect: "kelantan" }));
  assert.ok("error" in validateInput({ text: "a".repeat(MAX_CHARS + 1), dialect: "kelantan" }));
  assert.ok("error" in validateInput({ text: "hai", dialect: "terengganu" }));
});

test("buildMessages injects only the glossary terms found in the text", () => {
  const [system, user] = buildMessages("Saya lapar sangat hari ini", "sarawak", {
    glossary: [
      { standard: "saya", dialect: "kamek" },
      { standard: "buat", dialect: "polah" },
      { standard: "lapar", dialect: "lapar", note: "same word" },
    ],
    examples: [{ standard: "Saya tak tahu.", dialect: "Kamek sik tauk." }],
  });
  const [ruled] = buildMessages("Mak masak di dapur", "sarawak", {
    glossary: [],
    examples: [],
    spelling: ["Final -ur becomes -or: dapur → dapor."],
  });
  assert.match(ruled.content, /spelling rules[^\n]*\n- Final -ur becomes -or/);
  assert.match(system.content, /lapar = lapar \(same word\)/);
  assert.match(system.content, /saya = kamek/);
  assert.doesNotMatch(system.content, /buat = polah/);
  assert.match(system.content, /Kamek sik tauk\./);
  assert.match(system.content, /Sarawak Malay/);
  assert.match(system.content, /Bahasa Rojak/);
  assert.equal(user.content, "Saya lapar sangat hari ini");
  // A word or two: no Examples, so the model cannot answer with a copied Example sentence.
  const [short] = buildMessages("tak tahu", "sarawak", {
    glossary: [],
    examples: [{ standard: "Saya tak tahu.", dialect: "Kamek sik tauk." }],
  });
  assert.doesNotMatch(short.content, /Kamek sik tauk/);
  // Nothing matches: no empty glossary heading.
  const [bare] = buildMessages("Hello", "sarawak", { glossary: [{ standard: "buat", dialect: "polah" }], examples: [] });
  assert.doesNotMatch(bare.content, /Glossary terms in this text:\n/);
});

test("findGlossaryTerms matches whole words and phrases, any case, once each", () => {
  const glossary = [
    { standard: "tak", dialect: "sik" },
    { standard: "tahu", dialect: "tauk" },
    { standard: "macam mana", dialect: "camne" },
    { standard: "Tak", dialect: "sik" },
  ];
  assert.deepEqual(findGlossaryTerms("Tak tahu macam-mana, takut!", glossary), [
    { standard: "tak", dialect: "sik" },
    { standard: "tahu", dialect: "tauk" },
    { standard: "macam mana", dialect: "camne" },
  ]);
  assert.deepEqual(findGlossaryTerms("takut", glossary), []);
  // Same word, different meanings: both entries are kept so the model can choose by context.
  const ais = [
    { standard: "ais", dialect: "batu", note: "when ais means ice" },
    { standard: "ais", dialect: "beng", note: "when ais means cold water" },
  ];
  assert.deepEqual(findGlossaryTerms("Nak air ais satu", ais), ais);
});

test("TtlCache expires entries and drops the least recently used", () => {
  let now = 0;
  const cache = new TtlCache(2, 100, () => now);
  cache.set("a", 1);
  cache.set("b", 2);
  assert.equal(cache.get("a"), 1); // a is now the most recent
  cache.set("c", 3); // evicts b
  assert.equal(cache.get("b"), undefined);
  assert.equal(cache.get("a"), 1);
  now = 150;
  assert.equal(cache.get("a"), undefined);
  assert.equal(cache.size, 1);
});

test("parseModelOutput handles each status", () => {
  assert.deepEqual(
    parseModelOutput('{"status":"ok","translation":"Demo nok gi mano?"}'),
    { status: "ok", translation: "Demo nok gi mano?", changes: [] },
  );
  // A change list from the model is ignored: diffWords works the changes out instead.
  assert.deepEqual(
    parseModelOutput('{"status":"ok","translation":"Demo nok gi mano?","changes":[{"from":"x","to":"y"}]}').changes,
    [],
  );
  assert.deepEqual(parseModelOutput('{"status":"3r","translation":"","changes":[]}'), { status: "3r" });
  assert.deepEqual(parseModelOutput('{"status":"english","translation":"","changes":[]}'), {
    status: "english",
  });
  assert.throws(() => parseModelOutput('{"status":"ok"}'));
  assert.throws(() => parseModelOutput("not json"));
});

test("markChanges marks each changed word in place", () => {
  const changes = [
    { from: "awak", to: "demo" },
    { from: "nak", to: "nok" },
    { from: "mana", to: "mano" },
  ];
  assert.deepEqual(markChanges("Demo nok gi mano?", changes), [
    { text: "Demo", from: "awak" },
    { text: " " },
    { text: "nok", from: "nak" },
    { text: " gi " },
    { text: "mano", from: "mana" },
    { text: "?" },
  ]);
});

test("markChanges matches whole words only and skips missing ones", () => {
  assert.deepEqual(markChanges("Ambo make.", [{ from: "ikan", to: "ike" }, { from: "makan", to: "make" }]), [
    { text: "Ambo " },
    { text: "make", from: "makan" },
    { text: "." },
  ]);
  assert.deepEqual(markChanges("tokoh", [{ from: "tidak", to: "tok" }]), [{ text: "tokoh" }]);
});

test("mockReply answers Example Pairs only, with glossary word changes", () => {
  const data = {
    glossary: [
      { standard: "awak", dialect: "demo" },
      { standard: "nak", dialect: "nok" },
      { standard: "pergi", dialect: "gi" },
      { standard: "mana", dialect: "mano" },
    ],
    examples: [{ standard: "Awak nak pergi mana?", dialect: "Demo nok gi mano?" }],
  };
  assert.deepEqual(mockReply("awak nak pergi mana", data), {
    status: "ok",
    translation: "Demo nok gi mano?",
    changes: [
      { from: "awak", to: "demo" },
      { from: "nak", to: "nok" },
      { from: "pergi", to: "gi" },
      { from: "mana", to: "mano" },
    ],
  });
  assert.equal(mockReply("Saya lapar", data), null);
});

test("diffWords finds every changed word and skips unchanged ones", () => {
  assert.deepEqual(
    diffWords("hensem jugak mamat yang kita nampak semalam", "hensem jugak mamat yang kita meda semalam"),
    [{ from: "nampak", to: "meda" }],
  );
  assert.deepEqual(diffWords("Saya nak makan nasi.", "Ambo nok make nasi."), [
    { from: "Saya", to: "Ambo" },
    { from: "nak", to: "nok" },
    { from: "makan", to: "make" },
  ]);
  assert.deepEqual(diffWords("Kenapa awak tak datang", "Bakpo demo tok mari"), [
    { from: "Kenapa", to: "Bakpo" },
    { from: "awak", to: "demo" },
    { from: "tak", to: "tok" },
    { from: "datang", to: "mari" },
  ]);
  // Uneven runs become one phrase; identical text has no changes.
  assert.deepEqual(diffWords("saya tidak tahu", "kamek sik tauk"), [
    { from: "saya", to: "kamek" },
    { from: "tidak", to: "sik" },
    { from: "tahu", to: "tauk" },
  ]);
  assert.deepEqual(diffWords("pergi ke sana", "gi sana"), [{ from: "pergi ke", to: "gi" }]);
  assert.deepEqual(diffWords("Berapa harga", "berapa harga"), []);
});

const feedback = {
  rating: "off",
  reasons: ["word", "word"],
  correction: " Demo nok gi mano? ",
  text: "Awak nak pergi mana?",
  translation: "Demo nok pergi mano?",
  dialect: "kelantan",
};

test("validateFeedback trims and dedupes a valid body", () => {
  assert.deepEqual(validateFeedback(feedback), { ...feedback, reasons: ["word"], correction: "Demo nok gi mano?" });
});

test("validateFeedback rejects bad input", () => {
  for (const bad of [
    null,
    { ...feedback, rating: "meh" },
    { ...feedback, reasons: ["rude"] },
    { ...feedback, reasons: "word" },
    { ...feedback, translation: "" },
    { ...feedback, dialect: "johor" },
    { ...feedback, correction: "a".repeat(FEEDBACK_MAX_CHARS + 1) },
  ])
    assert.ok("error" in validateFeedback(bad), JSON.stringify(bad)?.slice(0, 80));
});

test("toSheetRow stops user text running as a spreadsheet formula", () => {
  const row = toSheetRow({ ...feedback, text: "=HYPERLINK(1)", correction: "  @x" });
  assert.equal(row.text, "'=HYPERLINK(1)");
  assert.equal(row.correction, "'  @x");
  assert.equal(row.translation, feedback.translation);
});
