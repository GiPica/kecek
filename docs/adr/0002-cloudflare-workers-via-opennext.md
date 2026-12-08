# Host on Cloudflare Workers through the OpenNext adapter

Kecek is a Next.js app, but it is deployed to Cloudflare Workers on the free plan using `@opennextjs/cloudflare`, not to Vercel. Cloudflare's built-in rate-limit binding gives per-IP limits without a database, about 10 requests per minute per IP.

## Considered Options

- **vinext.** Cloudflare recommends it for new Next.js apps on Workers. Rejected because it replaces Next's build with Vite, and Kecek should stay on standard Next.js.
- **Vercel Hobby.** This is the fallback if the Workers free plan fails.

## Consequences

- **Free-plan limits:** the Workers free plan caps CPU time per request at 10 ms and also limits the size of the deployed Worker bundle. Waiting on OpenAI does not count toward CPU time, but rendering does. A "hello world" deploy on day 1 must confirm both limits before feature work.
- **No Node.js middleware:** OpenNext does not support it, so don't add any.
- **Loose rate limiting:** the rate-limit binding counts separately at each Cloudflare location, so it stops casual abuse but is not exact. The OpenAI prepaid balance (ADR-0003) is the real budget guard.
