import { validateInput } from "@/lib/translate";
import { translateText } from "@/server/translate-service";

// shortcut: no per-IP rate limit locally; add Cloudflare's rate-limit binding at deploy (ADR-0002).
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const input = validateInput(body);
  if ("error" in input) return Response.json({ error: input.error }, { status: 400 });

  const result = await translateText(input.text, input.dialect);
  if ("error" in result) return Response.json({ error: result.error }, { status: result.httpStatus });
  return Response.json(result);
}
