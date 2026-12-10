import kelantanGlossary from "../../data/kelantan/glossary.json";
import kelantanExamples from "../../data/kelantan/examples.json";
import sarawakGlossary from "../../data/sarawak/glossary.json";
import sarawakExamples from "../../data/sarawak/examples.json";
import type { Dialect, DialectData, Pair } from "@/lib/translate";

// Dialect registry: the Glossary and Example Pairs each dialect sends to the model.
// To add a dialect:
//   1. add its id to DIALECTS and its prompt name to DIALECT_NAMES in src/lib/translate.ts;
//   2. create data/<id>/glossary.json and data/<id>/examples.json (copy an existing pair of files);
//   3. register it below;
//   4. add its button to DIALECTS in src/app/translator.tsx and its colour in src/app/globals.css.
// TypeScript flags step 3 if it is missing, because the registry must cover every Dialect.

type GlossaryFile = { enabled: boolean; entries: Pair[]; spelling?: string[] };
type ExamplesFile = { enabled: boolean; pairs: Pair[] };

// Each data file has "enabled": set it to false to leave that file out of the prompt (and the dev mock).
function load(glossary: GlossaryFile, examples: ExamplesFile): DialectData {
  return {
    glossary: glossary.enabled ? glossary.entries : [],
    spelling: glossary.enabled ? (glossary.spelling ?? []) : [],
    examples: examples.enabled ? examples.pairs : [],
  };
}

export const DIALECT_DATA: Record<Dialect, DialectData> = {
  kelantan: load(kelantanGlossary, kelantanExamples),
  sarawak: load(sarawakGlossary, sarawakExamples),
};
