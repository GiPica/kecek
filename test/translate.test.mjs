import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMessages, parseModelOutput, validateInput, MAX_CHARS } from "../src/lib/translate.ts";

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

test("buildMessages puts glossary and examples in the system prompt", () => {
  const [system, user] = buildMessages("Saya lapar", "sarawak", {
    glossary: [{ standard: "saya", dialect: "kamek" }],
    examples: [{ standard: "Saya tak tahu.", dialect: "Kamek sik tauk." }],
  });
  assert.match(system.content, /saya = kamek/);
  assert.match(system.content, /Kamek sik tauk\./);
  assert.match(system.content, /Sarawak Malay/);
  assert.equal(user.content, "Saya lapar");
});

test("parseModelOutput handles each status", () => {
  assert.deepEqual(
    parseModelOutput('{"status":"ok","translation":"Demo nok gi mano?","changes":[{"from":"awak","to":"demo"}]}'),
    { status: "ok", translation: "Demo nok gi mano?", changes: [{ from: "awak", to: "demo" }] },
  );
  assert.deepEqual(parseModelOutput('{"status":"3r","translation":"","changes":[]}'), { status: "3r" });
  assert.deepEqual(parseModelOutput('{"status":"english","translation":"","changes":[]}'), {
    status: "english",
  });
  assert.throws(() => parseModelOutput('{"status":"ok"}'));
  assert.throws(() => parseModelOutput("not json"));
});
