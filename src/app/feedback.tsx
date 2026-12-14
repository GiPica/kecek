import { useState, type ReactNode } from "react";
import { FEEDBACK_MAX_CHARS, REASONS, type Feedback, type Reason, type WordChange, type Dialect } from "@/lib/translate";
import type { Settings } from "@/lib/settings";
import { ArrowIcon, CheckIcon, ThumbIcon } from "./art";

export type Translated = { translation: string; changes: WordChange[]; text: string; dialect: Dialect };

const COPY = {
  en: {
    back: "Back to translator",
    headline: "How does it sound?",
    sub: (dialect: string) => `Rate this ${dialect} translation.`,
    input: "Standard Malay",
    verdict: "Your verdict",
    natural: "Sounds natural",
    off: "Sounds off",
    whatsOff: "What is off? (optional)",
    reasons: { word: "Wrong word", stiff: "Stiff phrasing", meaning: "Meaning changed", spelling: "Spelling" },
    fix: "Fix the wrong words (optional)",
    pick: "Pick a rating to send.",
    note: "Sending also shares your sentence and its translation.",
    send: "Send feedback",
    sending: "Sending…",
    failed: "That didn't send. Your answer is still here, so try again.",
    retry: "Try again",
    sentTitle: "Terima kasih, it's sent.",
    another: "Translate another",
  },
  bm: {
    back: "Kembali ke penterjemah",
    headline: "Macam mana bunyinya?",
    sub: (dialect: string) => `Nilai terjemahan ${dialect} ini.`,
    input: "Bahasa Melayu standard",
    verdict: "Penilaian anda",
    natural: "Bunyi semula jadi",
    off: "Bunyi janggal",
    whatsOff: "Apa yang janggal? (pilihan)",
    reasons: { word: "Perkataan salah", stiff: "Ayat kaku", meaning: "Maksud berubah", spelling: "Ejaan" },
    fix: "Betulkan perkataan yang salah (pilihan)",
    pick: "Pilih penilaian untuk menghantar.",
    note: "Menghantar turut berkongsi ayat anda dan terjemahannya.",
    send: "Hantar maklum balas",
    sending: "Menghantar…",
    failed: "Tidak berjaya dihantar. Jawapan anda masih di sini, cuba lagi.",
    retry: "Cuba lagi",
    sentTitle: "Terima kasih, sudah dihantar.",
    another: "Terjemah yang lain",
  },
};

// Stable identity, so React runs it on mount only and typing never loses focus.
const focusOnMount = (el: HTMLElement | null) => el?.focus();

export function FeedbackPage(props: {
  lang: Settings["lang"];
  item: Translated;
  dialectName: string;
  output: ReactNode;
  onBack: () => void;
  onAnother: () => void;
}) {
  const { item, dialectName } = props;
  const t = COPY[props.lang];
  const [rating, setRating] = useState<Feedback["rating"] | null>(null);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [correction, setCorrection] = useState(item.translation);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  async function send() {
    if (!rating) return;
    setStatus("sending");
    const off = rating === "off";
    const feedback: Feedback = {
      rating,
      reasons: off ? reasons : [],
      correction: off && correction.trim() !== item.translation.trim() ? correction : "",
      text: item.text,
      translation: item.translation,
      dialect: item.dialect,
    };
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedback),
      });
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <main className="main">
        <section className="tool sent">
          <span className="tick">
            <CheckIcon />
          </span>
          <h1 className="fb-title" tabIndex={-1} ref={focusOnMount}>
            {t.sentTitle}
          </h1>
          <button type="button" className="btn" onClick={props.onAnother}>
            {t.another}
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="main">
      <button type="button" className="back" onClick={props.onBack}>
        <ArrowIcon />
        {t.back}
      </button>
      <h1 className="headline fb-title" tabIndex={-1} ref={focusOnMount}>
        {t.headline}
      </h1>
      <p className="sub">{t.sub(dialectName)}</p>

      <div className="tool fb">
        <div className="fb-source">
          <p className="fb-label">{t.input}</p>
          <p className="fb-text">{item.text}</p>
          <p className="fb-label fb-dialect">{dialectName}</p>
          {props.output}
        </div>

        <form
          className="fb-form"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div className="rates" role="group" aria-label={t.verdict}>
            {(["natural", "off"] as const).map((r) => (
              <button key={r} type="button" className="rate" aria-pressed={rating === r} onClick={() => setRating(r)}>
                <ThumbIcon down={r === "off"} />
                {t[r]}
              </button>
            ))}
          </div>

          {rating === "off" && (
            <>
              <p className="fb-label fb-gap" id="reasons-label">
                {t.whatsOff}
              </p>
              <div className="chips" role="group" aria-labelledby="reasons-label">
                {REASONS.map((r) => {
                  const on = reasons.includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      className="chip"
                      aria-pressed={on}
                      onClick={() => setReasons(on ? reasons.filter((x) => x !== r) : [...reasons, r])}
                    >
                      {on && <CheckIcon />}
                      {t.reasons[r]}
                    </button>
                  );
                })}
              </div>
              <label className="fb-label fb-gap" htmlFor="fix">
                {t.fix}
              </label>
              <textarea
                id="fix"
                className="fix"
                value={correction}
                maxLength={FEEDBACK_MAX_CHARS}
                onChange={(e) => setCorrection(e.target.value)}
              />
            </>
          )}

          {!rating && <p className="fb-hint">{t.pick}</p>}
          {status === "failed" && (
            <p className="fb-error" role="alert">
              {t.failed}
            </p>
          )}
          <p className="fb-note">{t.note}</p>
          <button type="submit" className="btn fb-send" disabled={!rating || status === "sending"}>
            {status === "sending" ? t.sending : status === "failed" ? t.retry : t.send}
          </button>
        </form>
      </div>
    </main>
  );
}
