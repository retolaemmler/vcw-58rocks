# OpenAI Ads ticket clicks
- [x] Send checkout_started on the English/German ticket purchase button without blocking Stripe navigation.
- [x] Verify the payload, endpoint safety, and both language clicks including measurement failure.
- [ ] Confirm live OpenAI acceptance after publication: validate_only returned HTTP 403, so provider acceptance is unconfirmed.

# Gift voucher
- [x] Create a personalized gift card page for employees, friends, birthdays and other occasions.
- [x] Verify personalization, mobile layout, and a single-page printable PDF.

# Workshop licensing
- [x] Add the Host yourself tab with English/German licensing details and inquiry link.
- [x] Verify tab switching and mobile layout in the running site.

# Workshop slides
- [x] Recreate all 29 slides using the website’s typography, teal accents, and original presentation images.
- [x] Add public /slides with navigation, overview, fullscreen, notes, and PDF printing.
- [x] Verify desktop/mobile slides and request publication of the website (deployment scheduled).

# Ticket emails
- [x] Migrate buyer confirmations and both organizer notices to Lovable email.
- [x] Replace calendar attachments with a calendar download link.
- [x] Deploy, test sending to Reto, and verify send logs.

# Paid-ticket confirmation
- [x] Keep saved, paid tickets confirmed when calendar or email delivery fails.
- [x] Verify delivery-failure regressions and the thank-you page (simulated failures; no live purchase).

# Failure screen
- [x] Check every page for the cause of the "This page didn't load" screen; none reproduced.
- [x] Give the failure screen a full page reload option so it is never a dead end.
- [x] Restore checkout links opening in the same browser window.
# Mobile tab alignment
- [x] Put the three hero tabs on one line at phone widths.
- [x] Verify English/German tabs at 320-393 px and desktop in the running site.

# Selected security fixes
- [x] Return only aggregated Zugerberg slide statistics, never raw survey answers.
- [x] Generate testimonials without looking up stored participant details by email.
- [x] Make waitlist signup insert-only and remove email-existence lookups.
- [x] Require a private June survey link and rotate its exposed token.
- [x] Restrict ticket creation and delivery to the signed payment webhook.
- [x] Run focused regression tests and browser checks; update only the nine selected findings.

# Paid gift voucher
- [x] Create the CHF 299 voucher price in Stripe and take payment from the voucher page.
- [x] Replace seasonal voucher and redemption styling with the main site's light, teal design.
- [x] Update both share previews and verify an unpaid Stripe checkout totals CHF 299.
- [x] Issue a one-time voucher code after payment, show it on the printable card and email it.
- [x] Let recipients redeem the code for one evening workshop seat when booking.
- [ ] Verify with a real purchase and redemption (needs a live card payment by the owner).

# Modern Slim Refresh draft
- [x] Refresh homepage and shared header/footer without changing payment or survey logic.
- [x] Verify English/German offers and desktop/mobile layout.

# Mobile performance follow-up
- [x] Serve small portraits on both participant directories and the November prep survey.
- [x] Use the small logo on survey, feedback, and admin pages with reserved dimensions.
- [x] Self-host Inter and Space Grotesk and reserve partner logo dimensions.
- [x] Verify homepage, directories, surveys, fonts, and partner logos in the browser.
