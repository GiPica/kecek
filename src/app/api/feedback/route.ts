import { toSheetRow, validateFeedback } from "@/lib/translate";

// shortcut: no per-IP rate limit, so a script could flood the sheet; add Cloudflare's rate-limit binding at deploy (ADR-0002).
export async function POST(request: Request) {
  const input = validateFeedback(await request.json().catch(() => null));
  if ("error" in input) return Response.json({ error: input.error }, { status: 400 });

  const url = process.env.FEEDBACK_WEBHOOK_URL;
  if (!url) return Response.json({ error: "not_configured" }, { status: 503 });

  try {
    const res = await fetch(url, {
      method: "POST",
      body: JSON.stringify(toSheetRow(input)),
      signal: AbortSignal.timeout(8000),
    });
    // Apps Script answers 200 with an HTML page when the script fails or access is restricted, so check the body.
    if (res.ok && (await res.text()).trim() === "ok") return Response.json({ status: "ok" });
    console.error("Feedback webhook rejected the row:", res.status);
  } catch (e) {
    console.error("Feedback webhook unreachable:", (e as Error).name); // name only: the URL is a secret
  }
  return Response.json({ error: "generic" }, { status: 502 });
}
