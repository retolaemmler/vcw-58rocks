# Architecture rules
- Self-hosted licensing has its own hero card and reuses company audience/schedule sections; this keeps the licensing offer separate from public ticket pricing.
- Workshop presentations use a central slide registry and a shared 1920×1080 scaled layout, with deck-specific semantic CSS tokens; this keeps presentation, overview, and print views consistent.
- Preserve uploaded presentation images as Lovable Assets pointers; this keeps screenshots faithful without storing binary media in the source tree.
- Only the signed Stripe webhook persists orders and sends ticket emails through registered React Email templates and event-derived idempotency keys; the browser confirmation endpoint is read-only for fulfillment and must never create orders or deliver tickets.
- After verifying payment, confirmation returns the webhook-recorded order when available and otherwise reports webhook pending; delivery failures must not hide a paid ticket, while the shared dispatcher still throws so webhook retries remain effective.
- The app runs on TanStack Start with file routes in `src/routes`; language pages live under the `$lang` layout, which sets the i18n language on first render so server and client text match.
- Pages keep react-router-style hooks through `src/lib/router-compat.tsx`; this let the migration keep page code unchanged while running on the TanStack router.
- App-internal backend calls are server functions in `src/lib/*.functions.ts` wrapping the original handler via `runLegacyHandler`; webhooks, auth hooks and the shared ticket-email path stay as backend functions because external services or shared idempotency depend on them.
- Gift voucher codes live in the app's database and are issued and marked used only by the signed Stripe webhook; redemption goes through a server-created single-seat checkout with a server-applied coupon, so a code can never discount the public ticket link or more than one seat.
