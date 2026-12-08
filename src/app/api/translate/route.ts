import kelantanGlossary from "../../../../data/kelantan/glossary.json";
import kelantanExamples from "../../../../data/kelantan/examples.json";
import sarawakGlossary from "../../../../data/sarawak/glossary.json";
import sarawakExamples from "../../../../data/sarawak/examples.json";
import {
  buildMessages,
  parseModelOutput,
  RESPONSE_SCHEMA,
  validateInput,
  type Dialect,
  type DialectData,
} from "@/lib/translate";

const DATA: Record<Dialect, DialectData> = {
  kelantan: { glossary: kelantanGlossary.entries, examples: kelantanExamples.pairs },
  sarawak: { glossary: sarawakGlossary.entries, examples: sarawakExamples.pairs },
};

// shortcut: no per-IP rate limit locally; add Cloudflare's rate-limit binding at deploy (ADR-0002).
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const input = validateInput(body);
  if ("error" in input) return Response.json({ error: input.error }, { status: 400 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("OPENAI_API_KEY is not set");
    return Response.json({ error: "not_configured" }, { status: 500 });
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
      messages: buildMessages(input.text, input.dialect, DATA[input.dialect]),
      response_format: {
        type: "json_schema",
        json_schema: { name: "translation", strict: true, schema: RESPONSE_SCHEMA },
      },
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    console.error("OpenAI error", res.status, detail);
    // Prepaid credit used up or rate limited: the app is paused, not broken (ADR-0003).
    const paused = res.status === 429 || detail.includes("credit_balance_exhausted");
    return Response.json({ error: paused ? "paused" : "upstream" }, { status: 503 });
  }

  const json = await res.json();
  const message = json.choices?.[0]?.message;
  if (message?.refusal) return Response.json({ status: "3r" });

  try {
    return Response.json(parseModelOutput(message?.content ?? ""));
  } catch (err) {
    console.error("Bad model output", err, message?.content);
    return Response.json({ error: "upstream" }, { status: 502 });
  }
}
