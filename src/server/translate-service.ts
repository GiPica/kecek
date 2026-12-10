import { TtlCache } from "@/lib/cache";
import {
  buildMessages,
  diffWords,
  mockReply,
  parseModelOutput,
  RESPONSE_SCHEMA,
  type Dialect,
  type TranslateResult,
} from "@/lib/translate";
import { DIALECT_DATA } from "./dialects";

// Translation service: [User Input] -> [Glossary Injector] -> [ILMU or OpenAI call] -> [Output].
// The Glossary Injector lives in buildMessages (findGlossaryTerms), so the prompt only carries matching terms.

export type ServiceError = { error: "not_configured" | "paused" | "upstream"; httpStatus: number };

// shortcut: in-memory, so each server instance (and each Cloudflare isolate) has its own cache and it empties
// on restart or deploy; move to Workers KV if repeat phrases across instances matter.
const cache = new TtlCache<TranslateResult>(500, 24 * 60 * 60 * 1000);

type Provider = { name: string; model: string; call: (messages: Message[]) => Promise<Response> };
type Message = ReturnType<typeof buildMessages>[number];

// ILMU wins when its key is set; otherwise OpenAI.
function pickProvider(): Provider | null {
  const ilmuKey = process.env.ILMU_API_KEY;
  if (ilmuKey) {
    const base = process.env.ILMU_BASE_URL?.replace(/\/+$/, "");
    if (!base) return null;
    const model = process.env.ILMU_MODEL || "ilmu-v3.1";
    return {
      name: "ILMU",
      model,
      // ILMU speaks the Anthropic Messages format ({base}/v1/messages, x-api-key), which has no strict
      // json_schema, so the prompt shows the reply shape. An example, not the raw schema: given the schema,
      // small ILMU models echo it back and often break the JSON.
      call: (messages) =>
        fetch(`${base}/v1/messages`, {
          method: "POST",
          headers: { "x-api-key": ilmuKey, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            // Plenty for a 500-character translation; caps the cost of a runaway reply.
            max_tokens: 400,
            temperature: 0,
            system: `${messages
              .filter((m) => m.role === "system")
              .map((m) => m.content)
              .join("\n\n")}\n\nReply with only one JSON object, nothing else. Example: {"status":"ok","translation":"Demo nok gi mano?"}`,
            messages: messages.filter((m) => m.role !== "system"),
          }),
        }),
    };
  }
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) return null;
  const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";
  return {
    name: "OpenAI",
    model,
    call: (messages) =>
      fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${openaiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages,
          response_format: {
            type: "json_schema",
            json_schema: { name: "translation", strict: true, schema: RESPONSE_SCHEMA },
          },
        }),
      }),
  };
}

// Text of the reply in either format; a refusal from OpenAI comes back as null.
function replyText(provider: Provider, json: Record<string, unknown>): string | null {
  if (provider.name === "ILMU") {
    const blocks = (json.content as { type: string; text?: string }[] | undefined) ?? [];
    return blocks
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("");
  }
  const message = (json.choices as { message?: { content?: string; refusal?: string } }[] | undefined)?.[0]?.message;
  return message?.refusal ? null : (message?.content ?? "");
}

export async function translateText(text: string, dialect: Dialect): Promise<TranslateResult | ServiceError> {
  const data = DIALECT_DATA[dialect];
  const provider = pickProvider();
  if (!provider) {
    // Without a key, local dev still answers the Example Pairs so the UI can be tried.
    const mock = process.env.NODE_ENV !== "production" && mockReply(text, data);
    if (mock) return mock;
    console.error("No translator configured: set ILMU_API_KEY and ILMU_BASE_URL, or OPENAI_API_KEY");
    return { error: "not_configured", httpStatus: 500 };
  }

  // Same text, dialect and model give the same answer (temperature 0), so it is served from the cache.
  const key = [provider.name, provider.model, dialect, text.replace(/\s+/g, " ")].join("\u0000");
  const cached = cache.get(key);
  if (cached) return cached;

  const res = await provider.call(buildMessages(text, dialect, data));
  if (!res.ok) {
    const detail = await res.text();
    console.error(`${provider.name} error`, res.status, detail);
    // Prepaid credit used up or rate limited: the app is paused, not broken (ADR-0003).
    const paused = res.status === 429 || detail.includes("credit_balance_exhausted");
    return { error: paused ? "paused" : "upstream", httpStatus: 503 };
  }

  const content = replyText(provider, await res.json());
  let result: TranslateResult;
  if (content === null) result = { status: "3r" };
  else {
    try {
      result = parseModelOutput(content.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ""));
    } catch (err) {
      console.error("Bad model output", err, content);
      return { error: "upstream", httpStatus: 502 };
    }
    // The model's own change list is unreliable, so the changes come from comparing the two texts.
    if (result.status === "ok") result.changes = diffWords(text, result.translation);
  }

  cache.set(key, result); // only answers are cached, never errors
  return result;
}
