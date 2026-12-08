# Use OpenAI only, capped by a prepaid balance

Translations use a single provider: OpenAI's cheapest current mini model, moving up a size only if the average Test Set Score falls below 4. Billing is a prepaid balance of about US$8 with auto-recharge off, so spending stops close to that amount. When credit runs out the app shows a "service paused" message, and no backup provider takes over. The total budget is RM50 a month.

## Considered Options

- **Gemini Flash (paid tier).** First choice, then rejected. Kecek translates rude content except 3R Content (ADR-0004), and Gemini's default safety filters would have needed loosening to allow that.
- **Gemini free tier.** Rejected because Google may use free-tier input to improve its products, and human reviewers may read it.
- **Several providers with a fallback.** Rejected because it adds code and a second bill for no user benefit in a beta.

## Consequences

- The prepaid cutoff is not instant. A small overshoot becomes a negative balance, which is taken from the next top-up.
- The API key is stored as a Cloudflare secret and is never committed.
