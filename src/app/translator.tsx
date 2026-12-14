"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { markChanges, MAX_CHARS, type Dialect, type MarkedPart } from "@/lib/translate";
import {
  APPEARANCES,
  DEFAULT_SETTINGS,
  parseSettings,
  SETTINGS_KEY,
  type Appearance,
  type Settings,
} from "@/lib/settings";
import { ArrowIcon, CheckIcon, GearIcon, InfoIcon, KecekMark, type MarkTone } from "./art";
import { FeedbackPage, type Translated } from "./feedback";
import { Motifs } from "./motifs";

// How long typing must pause before an automatic re-translate (each one is a paid API call).
const TYPING_PAUSE_MS = 700;

const COPY = {
  en: {
    headline: "Talk like you grew up there.",
    sub: "Type Standard Malay and get the dialect version next to it, with every changed word underlined.",
    translator: "Translator",
    dialect: "Dialect",
    input: "Standard Malay",
    placeholder: "Awak nak pergi mana?",
    translate: "Translate",
    translating: "Translating…",
    empty: "Your translation shows up here.",
    changes: "Words changed",
    wordsChanged: (n: number) => (n === 1 ? "1 word changed" : `${n} words changed`),
    was: "was",
    becomes: "becomes",
    noChanges: "No words needed changing.",
    copy: "Copy",
    copied: "Copied",
    feedback: "Give feedback",
    shortcut: "Ctrl + Enter",
    beta: "Native speakers are still checking the word lists, so some translations will be wrong.",
    settings: "Settings",
    done: "Done",
    interfaceLang: "Interface language",
    defaultDialect: "Default dialect",
    appearance: "Appearance",
    showChanges: "Show words changed",
    autoTranslate: "Translate as I type",
    autoNote: "Off: press Translate or Ctrl + Enter. Uses fewer API calls.",
    retry: "Try again",
    saved: "Saved on this device.",
    errors: {
      english: "That looks like English. Kecek only translates Malay, so try typing it in Malay.",
      "3r": "Kecek doesn't translate attacks on race, religion or royalty.",
      paused: "Kecek is paused for now. Try again later.",
      not_configured: "The translator isn't set up yet.",
      generic: "Something went wrong. Try again.",
    },
  },
  bm: {
    headline: "Cakap macam orang sana.",
    sub: "Taip Bahasa Melayu standard dan dapatkan versi dialek di sebelahnya, dengan setiap perkataan yang berubah bergaris.",
    translator: "Penterjemah",
    dialect: "Dialek",
    input: "Bahasa Melayu standard",
    placeholder: "Awak nak pergi mana?",
    translate: "Terjemah",
    translating: "Menterjemah…",
    empty: "Terjemahan anda akan muncul di sini.",
    changes: "Perkataan yang berubah",
    wordsChanged: (n: number) => `${n} perkataan berubah`,
    was: "asalnya",
    becomes: "menjadi",
    noChanges: "Tiada perkataan yang perlu diubah.",
    copy: "Salin",
    copied: "Disalin",
    feedback: "Beri maklum balas",
    shortcut: "Ctrl + Enter",
    beta: "Penutur asli masih menyemak senarai perkataan, jadi sesetengah terjemahan mungkin salah.",
    settings: "Tetapan",
    done: "Siap",
    interfaceLang: "Bahasa antara muka",
    defaultDialect: "Dialek lalai",
    appearance: "Rupa",
    showChanges: "Tunjuk perkataan yang berubah",
    autoTranslate: "Terjemah semasa menaip",
    autoNote: "Tutup: tekan Terjemah atau Ctrl + Enter. Kurang panggilan API.",
    retry: "Cuba lagi",
    saved: "Disimpan pada peranti ini.",
    errors: {
      english: "Itu nampak macam Bahasa Inggeris. Kecek hanya menterjemah Bahasa Melayu.",
      "3r": "Kecek tidak menterjemah serangan terhadap kaum, agama atau raja.",
      paused: "Kecek berehat buat masa ini. Cuba lagi nanti.",
      not_configured: "Penterjemah belum disediakan.",
      generic: "Ada masalah. Cuba lagi.",
    },
  },
};

type ErrorKey = keyof (typeof COPY)["en"]["errors"];

const DIALECTS: { id: Dialect; name: string }[] = [
  { id: "kelantan", name: "Kelantan" },
  { id: "sarawak", name: "Sarawak" },
];

const APPEARANCE_NAMES: Record<Appearance, string> = {
  pelikat: "Pelikat",
  kopitiam: "Kopitiam",
  kamus: "Kamus",
};

const MARK_TONE: Record<Appearance, MarkTone> = {
  pelikat: "kelantan",
  kopitiam: "gold",
  kamus: "kelantan",
};

// Settings live in localStorage; useSyncExternalStore keeps every reader in step without effects.
let cachedRaw: string | null | undefined;
let cachedSettings: Settings = DEFAULT_SETTINGS;

function readSettings(): Settings {
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSettings = parseSettings(raw);
  }
  return cachedSettings;
}

function subscribeSettings(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(SETTINGS_KEY, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SETTINGS_KEY, onChange);
  };
}

function saveSettings(patch: Partial<Settings>) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...readSettings(), ...patch }));
  window.dispatchEvent(new Event(SETTINGS_KEY));
}

// Each word gets its own span and index so the result can fade in word by word.
function revealWords(parts: MarkedPart[], was: string): ReactNode[] {
  let i = 0;
  return parts.flatMap((p, pi) =>
    p.from
      ? [
          <span key={pi} className="word" style={{ "--i": i++ } as CSSProperties}>
            <mark title={`${was} “${p.from}”`}>{p.text}</mark>
            <span className="sr-only">
              {" "}
              ({was} {p.from})
            </span>
          </span>,
        ]
      : p.text
          .split(/(\s+)/)
          .filter(Boolean)
          .map((w, wi) =>
            /^\s+$/.test(w) ? (
              w
            ) : (
              <span key={`${pi}-${wi}`} className="word" style={{ "--i": i++ } as CSSProperties}>
                {w}
              </span>
            ),
          ),
  );
}

// Radio groups take one tab stop; arrow keys move and select, as the radio role promises.
function arrowNav(e: KeyboardEvent<HTMLElement>) {
  const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
  if (!forward && e.key !== "ArrowLeft" && e.key !== "ArrowUp") return;
  const radios = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  const i = radios.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const next = radios[(i + (forward ? 1 : radios.length - 1)) % radios.length];
  next.focus();
  next.click();
}

function Segmented<T extends string>(props: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <span className="set-label">{props.label}</span>
      <div className="seg" role="radiogroup" aria-label={props.label} onKeyDown={arrowNav}>
        {props.options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            tabIndex={props.value === o.value ? 0 : -1}
            aria-checked={props.value === o.value}
            onClick={() => props.onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Translator() {
  const settings = useSyncExternalStore(subscribeSettings, readSettings, () => DEFAULT_SETTINGS);
  const { lang, appearance, showChanges, autoTranslate } = settings;
  const [picked, setPicked] = useState<Dialect | null>(null);
  const dialect = picked ?? settings.dialect;
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Translated | null>(null);
  // The Translation being rated: a snapshot, so later typing cannot change what gets sent.
  const [review, setReview] = useState<Translated | null>(null);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const t = COPY[lang];

  // The theme lives on <html> so the pre-paint script in layout.tsx and React agree.
  useEffect(() => {
    document.documentElement.dataset.appearance = appearance;
    document.documentElement.lang = lang === "bm" ? "ms" : "en";
  }, [appearance, lang]);

  // Feedback gets its own history entry, so the phone's back button returns to the translator.
  useEffect(() => {
    const close = () => setReview(null);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  function openFeedback() {
    window.history.pushState(null, "");
    setReview(result);
  }

  // Only the latest request may update the panel: a newer one aborts the one still in flight.
  async function translate(to: Dialect = dialect, input: string = text) {
    clearTimeout(typingTimer.current);
    abortRef.current?.abort();
    if (!input.trim()) {
      setLoading(false);
      setResult(null);
      setError(null);
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, dialect: to }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (data.status === "ok")
        setResult({ translation: data.translation, changes: data.changes, text: input.trim(), dialect: to });
      else {
        setResult(null);
        if (data.status === "english" || data.status === "3r") setError(data.status);
        else setError(data.error in COPY.en.errors ? data.error : "generic");
      }
    } catch {
      if (controller.signal.aborted) return; // superseded by a newer request, which owns the panel now
      setResult(null);
      setError("generic");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }

  // Typing (or deleting) re-translates once the user pauses, so the right pane follows the text.
  function onType(value: string) {
    setText(value);
    clearTimeout(typingTimer.current);
    if (autoTranslate) typingTimer.current = setTimeout(() => translate(dialect, value), TYPING_PAUSE_MS);
  }

  // Switching dialect re-translates the same text, so the right pane always matches the picked dialect.
  function chooseDialect(next: Dialect) {
    setPicked(next);
    // Also covers a pending typing timer, which would otherwise fire with the old dialect.
    if (text.trim()) translate(next);
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.translation);
    } catch {
      return; // clipboard blocked (insecure page or denied permission): the button stays "Copy"
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // A shown result stays up (dimmed) while its replacement loads, so the pane doesn't flicker as you type.
  const state = result ? "result" : loading ? "loading" : error ? "refusal" : "empty";

  // The result and its Word Changes, shown in the translator and again on the feedback page.
  const output = ({ translation, changes }: Translated) => (
    <>
      <p className="result" data-long={translation.length > 90}>
        {revealWords(markChanges(translation, showChanges ? changes : []), t.was)}
      </p>
      {showChanges && (
        <>
          <h2 className="sr-only">{t.changes}</h2>
          {changes.length ? (
            <ul className="changes">
              {changes.map((c, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  {c.from}
                  <ArrowIcon />
                  <span className="sr-only">{t.becomes}</span>
                  <b>{c.to}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="none">{t.noChanges}</p>
          )}
        </>
      )}
    </>
  );

  const shown = review?.dialect ?? dialect;

  return (
    <div className="app" data-dialect={shown}>
      <Motifs dialect={shown} />
      <div className="top checks" aria-hidden="true" />
      <header className="header">
        <span className="logo" role="img" aria-label="kecek">
          <KecekMark tone={MARK_TONE[appearance]} />
          <span className="wm" aria-hidden="true">
            kece<span className="fk">k</span>
          </span>
        </span>
        <button
          type="button"
          className="gear"
          aria-label={t.settings}
          title={t.settings}
          onClick={() => dialogRef.current?.showModal()}
        >
          <GearIcon />
        </button>
      </header>

      {review && (
        <FeedbackPage
          lang={lang}
          item={review}
          dialectName={DIALECTS.find((d) => d.id === review.dialect)!.name}
          output={output(review)}
          onBack={() => window.history.back()}
          onAnother={() => {
            setText("");
            setResult(null);
            window.history.back();
          }}
        />
      )}

      {/* hidden, not unmounted, so the sentence and result are still there on the way back */}
      <main className="main" hidden={!!review}>
        <h1 className="headline">{t.headline}</h1>
        <p className="sub">{t.sub}</p>

        <section className="tool" aria-label={t.translator}>
          <div className="bar">
            <span className="from">{t.input}</span>
            <span className="arrow" aria-hidden="true">
              <ArrowIcon />
            </span>
            <div className="dialects" role="radiogroup" aria-label={t.dialect} onKeyDown={arrowNav}>
              {DIALECTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  role="radio"
                  data-dialect={d.id}
                  tabIndex={dialect === d.id ? 0 : -1}
                  aria-checked={dialect === d.id}
                  onClick={() => chooseDialect(d.id)}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <div className="panes">
            <form
              className="pane pane-in"
              onSubmit={(e) => {
                e.preventDefault();
                translate();
              }}
            >
              <label htmlFor="input" className="sr-only">
                {t.input}
              </label>
              <textarea
                id="input"
                className="ta"
                value={text}
                maxLength={MAX_CHARS}
                placeholder={t.placeholder}
                onChange={(e) => onType(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    translate();
                  }
                }}
              />
              <div className="foot">
                <span className="hint">
                  <span className="count">
                    {text.length}/{MAX_CHARS}
                  </span>
                  {!autoTranslate && <kbd className="kbd">{t.shortcut}</kbd>}
                </span>
                {/* Auto mode needs no button: Ctrl+Enter still skips the typing pause. */}
                {!autoTranslate && (
                  <button type="submit" className="btn" disabled={!text.trim()}>
                    {loading ? t.translating : t.translate}
                  </button>
                )}
              </div>
            </form>

            <section className="pane pane-out" data-state={state} aria-live="polite" aria-busy={loading}>
              {result ? (
                <>
                  {output(result)}
                  <div className="foot">
                    <span className="legend">
                      {showChanges && result.changes.length > 0 && (
                        <>
                          <i aria-hidden="true" />
                          {t.wordsChanged(result.changes.length)}
                        </>
                      )}
                    </span>
                    <span className="acts">
                      <button type="button" className="quiet plain" onClick={openFeedback}>
                        {t.feedback}
                      </button>
                      <button type="button" className="quiet" onClick={copy}>
                        {/* keyed so each label swap remounts and pops in */}
                        <span key={String(copied)} className="pop">
                          {copied && <CheckIcon />}
                          {copied ? t.copied : t.copy}
                        </span>
                      </button>
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="msg">
                    {error && !loading && <InfoIcon />}
                    <span>{loading ? t.translating : error ? t.errors[error] : t.empty}</span>
                  </p>
                  {!loading && (error === "generic" || error === "paused") && (
                    <button type="button" className="quiet retry" onClick={() => translate()}>
                      {t.retry}
                    </button>
                  )}
                  {loading && (
                    <div className="bar-load" aria-hidden="true">
                      <i />
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </section>

        <p className="beta">
          <strong>Beta.</strong> {t.beta}
        </p>
      </main>

      <dialog
        ref={dialogRef}
        className="settings"
        aria-labelledby="settings-title"
        onClick={(e) => {
          // A click on the backdrop lands on the dialog element itself.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <span className="handle" aria-hidden="true" />
        <div className="settings-head">
          <h2 id="settings-title">{t.settings}</h2>
          <button type="button" className="quiet" onClick={() => dialogRef.current?.close()}>
            {t.done}
          </button>
        </div>
        <div className="set">
          <Segmented
            label={t.interfaceLang}
            value={lang}
            options={[
              { value: "en", label: "English" },
              { value: "bm", label: "Bahasa Melayu" },
            ]}
            onChange={(v) => saveSettings({ lang: v })}
          />
          <Segmented
            label={t.defaultDialect}
            value={settings.dialect}
            options={DIALECTS.map((d) => ({ value: d.id, label: d.name }))}
            onChange={(v) => {
              setPicked(null); // a new default must show now, not wait for a reload
              saveSettings({ dialect: v });
            }}
          />
          <Segmented
            label={t.appearance}
            value={appearance}
            options={APPEARANCES.map((a) => ({ value: a, label: APPEARANCE_NAMES[a] }))}
            onChange={(v) => saveSettings({ appearance: v })}
          />
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={showChanges}
            onClick={() => saveSettings({ showChanges: !showChanges })}
          >
            <span>{t.showChanges}</span>
            <span className="track" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={autoTranslate}
            aria-describedby="auto-note"
            onClick={() => saveSettings({ autoTranslate: !autoTranslate })}
          >
            <span>{t.autoTranslate}</span>
            <span className="track" aria-hidden="true" />
          </button>
          <p id="auto-note" className="note">
            {t.autoNote}
          </p>
          <p className="note">{t.saved}</p>
        </div>
      </dialog>
    </div>
  );
}
