# Kecek

Kecek turns Standard Malay text into how people actually speak it in Kelantan or Sarawak. It exists so outsiders, learners and the curious can see natural, everyday dialect next to the Malay they already know.

## Language varieties

**Standard Malay**:
The formal, nationally taught form of Malay. It is the only input language Kecek accepts, including its casual, abbreviated and English-mixed forms.
_Avoid_: BM (except as the UI-language label), Bahasa Baku, formal Malay

**Dialect**:
A regional spoken variety of Malay that Kecek outputs. Phase 1 has two: Kelantan Malay and Sarawak Malay.
_Avoid_: Accent (that means pronunciation, which Kecek does not handle), loghat, slang

**Kelantan Malay**:
The Malay dialect spoken in Kelantan.
_Avoid_: Kelantanese, Kelate, Kelantan-Pattani Malay

**Sarawak Malay**:
The Malay dialect spoken by Malay communities in Sarawak. It does not include Iban, Bidayuh or other Sarawak languages.
_Avoid_: Sarawakian, Bahasa Sarawak

**Mixed Input**:
Standard Malay that mixes in English words or chat short forms (such as _xde_ or _sy_). Kecek accepts it and translates only the Malay parts.
_Avoid_: Rojak, broken Malay

**Register**:
How casual or formal an output sounds. Kecek always targets natural, everyday casual speech: how a local talks to a friend.
_Avoid_: Tone, style, thick dialect

## Translation

**Translation**:
One Standard Malay input turned into one Dialect output, together with its Word Changes. A Translation always goes one way, from Standard Malay into a Dialect.
_Avoid_: Conversion, dialectify

**Word Change**:
One pair in a Translation showing a Standard Malay word and the Dialect word that replaced it (such as _apa_ → _gapo_).
_Avoid_: Diff, mapping, substitution

**Refusal**:
A fixed polite message Kecek returns instead of a Translation. It is used when the input is fully English or attacks race, religion or royalty.
_Avoid_: Error, block

**Feedback**:
A user's verdict on one Translation (sounds natural or sounds off), with optional reasons and a corrected version. It is sent to the Owner and is never published.
_Avoid_: Score (that is a Reviewer's 1–5), review

**3R Content**:
Content that attacks race, religion or royalty. Kecek refuses it. Other rude content, including swearing, is translated as-is.
_Avoid_: Hate speech, offensive content, sensitive content

## Language data

**Glossary**:
The list of Glossary Entries for one Dialect, used to guide and check Translations.
_Avoid_: Dictionary, vocabulary, wordlist

**Glossary Entry**:
One Standard Malay word paired with its standard Dialect spelling.
_Avoid_: Term, word pair

**Spelling Guide**:
The agreed standard spelling for one Dialect. Spelling follows common social-media usage, and the Lead Reviewer breaks ties.
_Avoid_: Orthography, spelling rules

**Test Set**:
The fixed collection of Test Pairs for one Dialect, used to measure Translation quality. Test Pairs are never shown to the model as examples.
_Avoid_: Eval set, benchmark, dataset

**Test Pair**:
One Standard Malay sentence and the Dialect sentence a native speaker expects for it.
_Avoid_: Sample, example, row

**Example Pair**:
A Standard Malay sentence and its Dialect version, shown to the model to guide Translations. It is always kept separate from Test Pairs.
_Avoid_: Few-shot, shot, training example

**Score**:
A native speaker's 1–5 rating of how natural a Translation sounds and whether it keeps the meaning.
_Avoid_: Rating, grade, accuracy

## People

**Reviewer**:
A native speaker of one Dialect who checks Translations and data for that Dialect.
_Avoid_: Validator, annotator, checker

**Lead Reviewer**:
The one Reviewer per Dialect who has the final say on the Spelling Guide.
_Avoid_: Head reviewer, owner

**Owner**:
The person who runs Kecek. They collect Reviewer corrections and update the language data.
_Avoid_: Admin, maintainer
