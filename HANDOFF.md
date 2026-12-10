# Kecek: handoff

Kecek translates Standard Malay into Kelantan or Sarawak dialect. It is a portfolio beta built with Next.js 16
(App Router, Turbopack), React 19, TypeScript and Tailwind v4. Translation runs on ILMU (YTL AI Labs).

## Where things stand

- Branch: `feat/finalized-design`. **Nothing on it is committed yet.** `main` is at `e494554`.
- Do not push to `main` or merge until the owner says so.
- Deploy to Cloudflare (ADR-0002) is the **last** step. It has not been started.
- Checks pass: `npm test` (12 tests), `npx tsc --noEmit`, `npx eslint src test`.
- Live translation works with ILMU (`ilmu-v3.1`).
- The word lists are placeholders. A native speaker has not checked them (`"verified": false`).

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:3000. Restart `npm run dev` after editing `data/*.json` or `.env.local`, which also clears
the answer cache.

`.env.local` (git-ignored; never commit it, never put a key in `.env.example`):

```
ILMU_API_KEY=...            # if set, ILMU is used; otherwise OpenAI
ILMU_BASE_URL=https://api.ilmu.ai/anthropic
ILMU_MODEL=ilmu-v3.1        # see "Model choice"
# OPENAI_API_KEY / OPENAI_MODEL: optional fallback
```

With no key at all, local dev answers only the example sentences (a stand-in, never used in production).

## How translation works

```
browser (translator.tsx)
  -> POST /api/translate          src/app/api/translate/route.ts   checks input (≤500 chars, known dialect)
  -> translateText()              src/server/translate-service.ts
       1. dialect data            src/server/dialects.ts  (data/<dialect>/*.json, "enabled" switch)
       2. cache check             src/lib/cache.ts         (500 answers, 24 h, in memory)
       3. build prompt            src/lib/translate.ts     buildMessages()
            - findGlossaryTerms: only word-list entries found in the text, all meanings of a word, with notes
            - spelling rules: always sent (e.g. Sarawak -ur → -or)
            - example sentences: only for inputs longer than 3 words (SHORT_INPUT_WORDS)
            - rules: hybrid word list, own dialect knowledge for gaps, casual tone, no formal Malay,
              rojak kept as is, keep meaning, refuse attacks on race/religion/royalty ("3r")
       4. call ILMU               {ILMU_BASE_URL}/v1/messages (Anthropic format), temperature 0, max_tokens 400
                                  reply is only {"status","translation"}
       5. diffWords               works out the changed words by comparing input and translation
  -> browser underlines changes (markChanges) and lists "from → to"
```

Browser behaviour:
- Translates as you type, 0.7 s after you stop (`TYPING_PAUSE_MS`). A newer request cancels an older one.
- Settings has "Translate as I type". Off brings back the Translate button and Ctrl+Enter, and saves API calls.
- Errors show "Try again" for generic and paused errors.

## Tuning without code

| To change | Edit |
|---|---|
| Dialect words | `data/<dialect>/glossary.json` → `entries` |
| When a word applies | add `"note"`; several entries for one word are fine (ais → batu / beng) |
| Sound patterns | `data/<dialect>/glossary.json` → `spelling` |
| Style examples | `data/<dialect>/examples.json` |
| Turn a data file off | `"enabled": false` in that file |
| Model | `ILMU_MODEL` in `.env.local` |

Prompt rules live in `buildMessages` in `src/lib/translate.ts`.

To add a dialect, follow the 4 steps at the top of `src/server/dialects.ts`.

## Model choice (tested)

| Model | Result |
|---|---|
| `ilmu-mini-v3.3` | fast; ignores usage notes; once dropped a negation (meaning flipped) |
| `ilmu-v3.1` | **current**; fast (~0.3–1 s); follows notes; occasional meaning slips |
| `ilmu-glm-5.3` | best context judgement; 3–5× slower; sometimes adds words, mixes in Iban |

With no word list, the models barely know the dialects. Accuracy comes from the data files.

## Known issues

- Sarawak: ILMU turns "tengah masak" into "sik/sikda masak" ("not cooking"). This needs a word-list entry for "tengah".
- Sarawak: "kita" sometimes becomes "kitak" ("you"); "esok" is not turned into "pagi" (no entry yet).
- Word-list matching is whole-word only, so prefixed forms are missed ("bergaduh" does not match "gaduh").
- Chat short forms (sy, x, nk) are not expanded before the word-list scan.
- The cache is in memory: one per server instance, emptied on restart. Move to Workers KV when deployed if it
  matters.
- The rate limit is not built yet: add Cloudflare's rate-limit binding at deploy (ADR-0002).
- ADR-0003 says "OpenAI only". The app now prefers ILMU. Update the ADR or add a new one.
- Entries added from the Scribd Kelantan document and by hand (gilo, nate, mu, mok, ais, -ur → -or, r → gh) are
  unverified.

## Next steps

1. A native speaker reviews both word lists and spelling rules, and adds notes and 30–50 examples per dialect.
2. Add missing common words (aku, dia, korang, tengah, esok for Sarawak, …).
3. Commit this branch and open a pull request (not to `main` until approved).
4. Record the ILMU decision in an ADR.
5. Deploy to Cloudflare (last), with a rate limit and a shared cache.

## UI (for context)

- Layout "Sebelah": input and result side by side.
- Three appearances, set in Settings: Pelikat (default), Kopitiam and Kamus.
- Background motifs per dialect. Kelantan: wau and batik flowers. Sarawak: kenyalang and bunga terung. They
  animate in on a dialect switch.
- Motion respects reduced-motion.
- Files: `src/app/translator.tsx`, `globals.css`, `art.tsx`, `motifs.tsx`, `src/lib/settings.ts`.
