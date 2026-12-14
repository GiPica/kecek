# Phase 1 is one-way text translation with no accounts and no stored user data

Partly superseded by [ADR-0006](0006-in-app-feedback.md): Kecek now has in-app feedback, which stores what a user chooses to send.

Phase 1 only translates Standard Malay text into Kelantan Malay or Sarawak Malay. It does not translate dialect back into Standard Malay, and it has no audio. There are no user accounts, no database and no in-app feedback. User input is not stored by Kecek; the only copy is OpenAI's abuse-monitoring log, kept for up to 30 days. Kecek is a portfolio project with a 2-week deadline, and every one of these features would add storage, privacy duties or data collection that the deadline cannot carry.

## Considered Options

- **Both directions.** Dialect into Standard Malay is arguably the more common need. It was dropped to keep one prompt and one Test Set per Dialect.
- **Public 👍/👎 feedback (Google Form or database).** Dropped. The Owner collects corrections directly from Reviewers instead.
