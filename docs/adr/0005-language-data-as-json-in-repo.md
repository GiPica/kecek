# Language data lives in the repo as JSON, with one standard spelling

Each Dialect's Glossary, Test Set and Example Pairs are JSON files under `data/<dialect>/`. They are the only copy: there is no Google Sheet and no database. The app reads them at build time. Reviewers send corrections to the Owner directly, and the Owner commits them, so git keeps the history of every data change.

Spelling is standardised to the Spelling Guide: common social-media forms, with the Lead Reviewer breaking ties. Without one fixed spelling, the automatic check that Glossary words were changed cannot work, and the same word would come out spelled differently from one Translation to the next.

## Considered Options

- **A Google Sheet as the master copy.** Rejected so there is only one copy of the data.
- **CSV files.** Rejected in favour of JSON, because only the Owner edits the files.
- **No standard spelling.** Rejected, for the reasons above.
