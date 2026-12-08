"use client";

import { useEffect, useState } from "react";
import { MAX_CHARS, type Dialect, type WordChange } from "@/lib/translate";

type Lang = "en" | "bm";

const COPY = {
  en: {
    headline: "Talk like you grew up there.",
    sub: "Type Standard Malay and get it back in Kelantan or Sarawak dialect.",
    dialect: "Dialect",
    input: "Standard Malay",
    placeholder: "Contoh: Awak nak pergi mana?",
    translate: "Translate",
    translating: "Translating…",
    empty: "Your translation shows up here.",
    changes: "Words changed",
    noChanges: "No words needed changing.",
    copy: "Copy",
    copied: "Copied",
    shortcut: "Ctrl + Enter to translate",
    beta: "Beta. Native speakers are still checking the word lists, so some translations will be wrong.",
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
    sub: "Taip Bahasa Melayu standard dan dapatkan versi dialek Kelantan atau Sarawak.",
    dialect: "Dialek",
    input: "Bahasa Melayu standard",
    placeholder: "Contoh: Awak nak pergi mana?",
    translate: "Terjemah",
    translating: "Menterjemah…",
    empty: "Terjemahan anda akan muncul di sini.",
    changes: "Perkataan yang berubah",
    noChanges: "Tiada perkataan yang perlu diubah.",
    copy: "Salin",
    copied: "Disalin",
    shortcut: "Ctrl + Enter untuk terjemah",
    beta: "Beta. Penutur asli masih menyemak senarai perkataan, jadi sesetengah terjemahan mungkin salah.",
    errors: {
      english: "Itu nampak macam Bahasa Inggeris. Kecek hanya menterjemah Bahasa Melayu.",
      "3r": "Kecek tidak menterjemah serangan terhadap kaum, agama atau raja.",
      paused: "Kecek berehat buat masa ini. Cuba lagi nanti.",
      not_configured: "Penterjemah belum disediakan.",
      generic: "Ada masalah. Cuba lagi.",
    },
  },
} as const;

type ErrorKey = keyof (typeof COPY)["en"]["errors"];

const DIALECT_TABS: { id: Dialect; name: string; sample: string }[] = [
  { id: "kelantan", name: "Kelantan", sample: "ambo, demo, gapo" },
  { id: "sarawak", name: "Sarawak", sample: "kamek, kitak, kenak" },
];

export default function Translator() {
  const [lang, setLang] = useState<Lang>("en");
  const [dialect, setDialect] = useState<Dialect>("kelantan");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ translation: string; changes: WordChange[] } | null>(null);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [copied, setCopied] = useState(false);
  const t = COPY[lang];

  useEffect(() => {
    const saved = localStorage.getItem("kecek-lang");
    // localStorage only exists after mount; reading it in useState would break hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "en" || saved === "bm") setLang(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "bm" ? "ms" : "en";
  }, [lang]);

  function chooseLang(next: Lang) {
    setLang(next);
    localStorage.setItem("kecek-lang", next);
  }

  function chooseDialect(next: Dialect) {
    setDialect(next);
    setResult(null);
    setError(null);
  }

  async function translate() {
    if (!text.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setCopied(false);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, dialect }),
      });
      const data = await res.json();
      if (data.status === "ok") setResult({ translation: data.translation, changes: data.changes });
      else if (data.status === "english" || data.status === "3r") setError(data.status);
      else setError(data.error in COPY.en.errors ? data.error : "generic");
    } catch {
      setError("generic");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!result) return;
    await navigator.clipboard.writeText(result.translation);
    setCopied(true);
  }

  return (
    <div className="page" data-dialect={dialect}>
      <header className="topbar">
        <span className="wordmark">kecek</span>
        <div className="lang" role="group" aria-label="Language / Bahasa">
          {(["en", "bm"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => chooseLang(l)}>
              {l === "en" ? "EN" : "BM"}
            </button>
          ))}
        </div>
      </header>

      <main className="main">
        <h1 className="headline">{t.headline}</h1>
        <p className="sub">{t.sub}</p>

        <div className="tabs" role="radiogroup" aria-label={t.dialect}>
          {DIALECT_TABS.map((d) => (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={dialect === d.id}
              className="tab"
              onClick={() => chooseDialect(d.id)}
            >
              <span className="tab-name">{d.name}</span>
              <span className="tab-sample">{d.sample}</span>
            </button>
          ))}
        </div>

        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            translate();
          }}
        >
          <label htmlFor="input" className="field-label">
            {t.input}
          </label>
          <textarea
            id="input"
            value={text}
            maxLength={MAX_CHARS}
            rows={3}
            placeholder={t.placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                translate();
              }
            }}
          />
          <div className="panel-foot">
            <span className="hint">
              <span>
                {text.length}/{MAX_CHARS}
              </span>
              <span className="shortcut">{t.shortcut}</span>
            </span>
            <button type="submit" className="go" disabled={loading || !text.trim()}>
              {loading ? t.translating : t.translate}
            </button>
          </div>
        </form>

        <section className="output" aria-live="polite" aria-busy={loading}>
          <div className="layers" aria-hidden="true" />
          {error ? (
            <p className="error">{t.errors[error]}</p>
          ) : result ? (
            <>
              <div className="output-head">
                <span className="field-label">
                  {DIALECT_TABS.find((d) => d.id === dialect)?.name}
                </span>
                <button type="button" className="copy" onClick={copy}>
                  {copied ? t.copied : t.copy}
                </button>
              </div>
              <p className="translation">{result.translation}</p>
              <h2 className="field-label changes-title">{t.changes}</h2>
              {result.changes.length ? (
                <ul className="changes">
                  {result.changes.map((c, i) => (
                    <li key={i}>
                      <span className="from">{c.from}</span>
                      <span aria-hidden="true"> → </span>
                      <span className="sr-only"> becomes </span>
                      <span className="to">{c.to}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t.noChanges}</p>
              )}
            </>
          ) : (
            <p className="muted">{t.empty}</p>
          )}
        </section>
      </main>

      <footer className="footer">{t.beta}</footer>
    </div>
  );
}
