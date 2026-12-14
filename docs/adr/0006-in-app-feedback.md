# Collect in-app feedback in a Google Sheet

Users can mark a Translation as natural or off, pick reasons and correct the words. The app posts this, together with the input sentence and the Translation, to a Google Apps Script web app that appends one row to the Owner's sheet. Nothing is sent unless the user presses Send, and the form says the sentence is shared. This reverses the "no in-app feedback" part of ADR-0001.

## Considered Options

- **Server logs only.** No setup, but logs are short-lived once deployed, so corrections would be lost.
- **Cloudflare D1.** Durable, but needs the deploy setup from ADR-0002 first.

## Consequences

- Kecek now stores user input that a user chooses to send. The sheet can hold personal details, so keep it private and delete rows that are no longer needed.
- The webhook URL is a secret (`FEEDBACK_WEBHOOK_URL`): anyone who has it can add rows.
- The endpoint has no rate limit until Cloudflare's rate-limit binding is added.
