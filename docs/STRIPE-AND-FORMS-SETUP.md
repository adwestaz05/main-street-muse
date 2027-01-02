# Stripe + form notifications setup (Section C, 2027-01-01)

Code is done and degrades gracefully with **no** keys set: forms still
submit, they just don't email Andrew and don't show a human check.
Nothing below asks for a secret in chat — every key goes straight into
the provider dashboard named in the step.

## 1. Email Andrew every submission + Turnstile (Cloudflare)

Submissions (`/add`, `/claim`, chambers walkthrough, accessible-hotels
add/correct, town events) now POST to the Pages Function
`functions/api/submit.js`, which verifies Turnstile, inserts into
Supabase, and emails the submission via Resend.

1. **Turnstile widget:** Cloudflare dashboard → **Turnstile** → **Add
   widget** → name it `mainandmuse forms`, add hostname
   `mainandmuse.com` (and `www.mainandmuse.com` if used), widget mode
   **Managed** → Create. Copy the **Site Key** and **Secret Key**.
2. **Resend sending domain:** Resend dashboard → **Domains** → confirm
   `mainandmuse.com` shows **Verified**. If it doesn't: Add Domain →
   `mainandmuse.com` → add the exact DNS records Resend lists (DKIM TXT
   + SPF/MX) in Cloudflare → DNS → Records, then wait for Verified.
   (Resend owning this domain belongs to the shared account — do not
   move/transfer it.)
3. **Cloudflare Pages env vars:** Cloudflare dashboard → **Workers &
   Pages** → the Main & Muse Pages project → **Settings** →
   **Variables and secrets** → add for **Production** (and Preview if
   previews should behave the same), then **redeploy**:
   - `TURNSTILE_SITE_KEY` = site key from step 1 (plain text)
   - `TURNSTILE_SECRET_KEY` = secret key from step 1 (**Secret**)
   - `RESEND_API_KEY` = Resend API key (**Secret**; Resend → API Keys)
   - `MAIL_FROM` = `Main & Muse <contact@mainandmuse.com>`
   - `SUBMISSION_NOTIFY_EMAIL` = where submission emails land
     (optional; defaults to `contact@mainandmuse.com`)
   - `SUPABASE_URL` = the project URL (Supabase → Settings → API)
   - `SUPABASE_SERVICE_ROLE_KEY` = service-role/secret key (**Secret**;
     Supabase → Settings → API Keys). Preferred insert identity; without
     it the function falls back to the public anon key.
4. **Verify:** open `https://mainandmuse.com/api/submit` — it should
   return `{"ok":true,"turnstileSiteKey":"0x…","turnstileConfigured":true,"emailConfigured":true}`.
   Then submit a test listing on `/add` and confirm the email arrives
   with subject `[Main & Muse] New business listing: …`. Delete the
   test row in Supabase afterwards.

## 2. Supabase (run once)

Run `supabase/migration-2027-01-01-section-c-submissions.sql` in the
Supabase **SQL Editor**. It grants the anon role INSERT on the exact
columns `/add` now sends (including private `owner_email` and street
`address`), the photo provenance columns, and storage policies for the
`business-photos` bucket (upload only into a pending business's folder,
public read). Safe to re-run. Verify queries are at the bottom of the
file. Also confirm in **Storage** that a bucket named exactly
`business-photos` exists; if not, create it (public bucket) first.

## 3. Stripe: checkout shows "Main & Muse", promo pre-applied, self-serve cancel

Prices are unchanged. The pricing page now links to each Payment Link
with `?prefilled_promo_code=FOUNDING49` (or `FOUNDING99`) and
`client_reference_id=<ref code, else town slug>` for attribution.

1. **Allow promotion codes on both Payment Links** (required, or the
   prefilled code is silently ignored): Stripe Dashboard → **Payment
   Links** → open the Premium link → **⋯ / Edit** → enable **Allow
   promotion codes** → Save. Repeat for Premium Plus.
2. **Checkout display name:** Stripe → **Settings** (gear) → **Business
   settings** → **Public details** → Business name `Main & Muse`,
   support email `contact@mainandmuse.com`, website
   `https://mainandmuse.com`. Then **Settings → Checkout and Payment
   Links** → confirm the branding/name shown is Main & Muse (logo +
   brand color `#1B2A4A`). Note: one Stripe account serves all ventures,
   so the account-level name/descriptor is shared — the per-link product
   names below are what make checkout read "Main & Muse".
3. **Product names on the links:** Payment Links → each link → product
   name `Main & Muse Premium Page` / `Main & Muse Premium Plus`, with
   the intro-code terms in the description. Confirm each link's
   after-payment redirect goes to
   `https://mainandmuse.com/pricing/?checkout=success` and cancellation
   returns to `https://mainandmuse.com/pricing/?checkout=cancelled`.
4. **Statement descriptor:** Settings → **Payments** → statement
   descriptor — set/confirm something recognizable (e.g.
   `MAINANDMUSE.COM`); if the shared account descriptor must stay
   generic, note it in the checkout description so members recognize
   the charge.
5. **Self-serve cancellation (customer portal):** Settings →
   **Billing** → **Customer portal** → **Activate** → enable
   **Cancel subscriptions** (at period end), **Update payment method**,
   and **View invoices** → Save. Copy the portal login link Stripe
   shows (`https://billing.stripe.com/p/login/…`).
6. **Show the portal link on /pricing:** add the copied link as
   `NEXT_PUBLIC_STRIPE_PORTAL_URL` in Cloudflare Pages env vars
   (Production) and redeploy — the "Manage or cancel your subscription"
   link appears automatically. Until then it stays hidden (no dead link).
7. **Verify without charging:** open `/pricing`, click Start Premium —
   checkout should show Main & Muse, the FOUNDING49 discount already
   applied ($49.99 first 3 months, then $79.99), and no manual code
   entry needed. Back out without paying; repeat for Plus ($99.99 →
   $149.99). In Stripe → Payments, an abandoned checkout shows the
   `client_reference_id` (ref code or town) for attribution.


## Update 2027-01-01 late (Andrew decisions + connector setup done)
- Decisions: submission emails to contact@mainandmuse.com; reviews route
  through /api/submit (kind=review, approved=false, email + Turnstile);
  SEO rebuild weekly auto.
- Done via connectors: Turnstile widget `mainandmuse forms` created and
  TURNSTILE_SITE_KEY/SECRET_KEY + MAIL_FROM + SUBMISSION_NOTIFY_EMAIL set
  in Pages (production + preview). SUPABASE_URL/SERVICE_ROLE already set.
  Stripe: both Main payment links already allow promotion codes (verified),
  submit text updated to say code is applied; customer portal created
  (cancel at period end, payment-method update, invoices) and
  NEXT_PUBLIC_STRIPE_PORTAL_URL set in Pages. Portal is the shared
  account's first/default configuration, so its headline is neutral
  ("Manage your subscription"); create per-venture configurations before
  linking other ventures to a portal.
- Weekly SEO rebuild: Muse cron `main-muse-weekly-seo-rebuild`
  (Mondays ~07:00 America/Denver) triggers a Cloudflare Pages production
  deployment from main and verifies; no GitHub secret needed.
- Still Andrew-only: RESEND_API_KEY (create in the Resend account owning
  mainandmuse.com, paste into Cloudflare Pages secret, redeploy) and
  creating the public Supabase Storage bucket `business-photos`
  (verified missing 2027-01-01; photo uploads fail until it exists).
