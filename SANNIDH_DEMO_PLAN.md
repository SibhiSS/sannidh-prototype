# Sannidh — Demo Prototype Build Plan

Owner: Sibhi (CTO, Sannidh)
Demo: resident feedback session at Prof. Nithya Venkatesan's apartment building, 4–5 Dec 2026 (date to be reconfirmed by Sibhi)
Stack: Next.js + Supabase, delivered as a web app (installable PWA). Android app comes later and is out of scope here.

---

## Pilot study changes (3 Dec 2026, approved by Sibhi)

These override anything below that disagrees.

- This is now a **pilot study**, not only a feedback demo.
- **Admin dashboard is in scope** at `/admin`: requests, status changes, residents, feedback, CSV export.
- **No OTP login for the pilot.** Residents enter name, mobile number and address once and give consent. Numbers are unverified.
- **Family flow is hidden** (screen removed; the latest version is in git history at commit `dc8a8c2`). Residents can save several addresses.
- **Feedback button** (`[PROPOSED-10]`) approved.
- **Services:** all 8 live services stay bookable, including Health at home (Sibhi, 3 Dec 2026, after being told bookings record who asked for health visits). This overrides the "no health data" lines below for bookings only; still no medical details are typed or stored.
- **Demo data removed.** Made-up arrival times (service chips, vehicle ETAs) removed; only the grocery "By 8 AM" stays.
- **Still unconfirmed by Sibhi:** all prices, fares and package durations, the 9 PM / 8 AM grocery promise, laundry return times.

**Backend setup** (3 Dec 2026): Supabase project `sannidh` (`aqfyrsozkckcejfxayrk`, Mumbai) in a second Supabase account. `supabase/schema.sql` is applied. The two `NEXT_PUBLIC_SUPABASE_*` variables are set in Vercel and `.env.local`.

Admin access: Sibhi creates the user in Supabase (Authentication → Users → Add user), then that user's id goes into the `admins` table.

## 0. Rules for Claude (read first, follow strictly)

1. **Do not assume anything.** If a detail is not written in this file, stop and ask Sibhi. Do not fill gaps with "sensible defaults".
2. **Build only what is listed under "In scope".** No extra features, services, screens, integrations, analytics or libraries unless Sibhi asks.
3. **Items marked `[PROPOSED]` are not approved.** Ask Sibhi to confirm each one before building it.
4. **Items marked `[OPEN]` block the work that depends on them.** Ask the question and wait for the answer.
5. **Never invent data.** No made-up prices, phone numbers, shop names, partner names, addresses or people. Sibhi supplies all seed and demo data. Use an empty state until he does.
6. **Work in the build order in Section 9.** Stop at each checkpoint, show Sibhi what was built, and wait for a go-ahead.
7. **No real money, no real SMS, no health data** (see Sections 7 and 8).
8. If an instruction here conflicts with something Sibhi says later, follow Sibhi and update this file.

---

## 1. What this demo is for

- Show residents a working prototype and **collect their feedback**. It is not the live pilot. Nobody needs to place a real order on demo day.
- Survey takeaways that shape the design (from the forms collected in the building):
  - Elders prefer **phone calls and WhatsApp** over apps.
  - Trust comes from **known/trusted people** and **clear pricing**.
  - The most requested needs were **home maintenance** and **medicine delivery**.

---

## 2. Decided (by Sibhi)

- **One web app** for now. Android comes later.
- **Stack:** Next.js + Supabase.
- **Accounts:** anyone can sign up on their own. Using the app does not require belonging to a family.
- **Family model:**
  - A user can create a family and becomes its **family manager**.
  - The manager gets a **family code**.
  - Another user enters the code to send a **join request**, and the request must be **accepted** before they become a member (see `[OPEN-4]` for who accepts).
  - **Any member can order for any member**: children for parents, parents for children, or for themselves. The person ordering chooses whose address the order goes to.
- **Simple mode:** a toggle at the top of the app. It must **not** be called "elder mode" or anything implying age. The label is "Simple mode".
- **Real requests should reach Sibhi's side on WhatsApp** when someone books.
- **Healthcare** (consults, physio, lab tests and similar) is handled entirely by other faculty contacts. Nothing for healthcare gets built here beyond what `[OPEN-6]` decides.
- **Keep the service list small** for the demo. More services are added later.
- Demo services named by Sibhi: **home maintenance, delivery, ride booking ("Uber"-style)**.
- **Language & styling (1 Dec 2026):** TypeScript, Tailwind.
- **Supabase (1 Dec 2026):** new hosted project, Mumbai region (ap-south-1).
- **Front end first (1 Dec 2026):** backend (Supabase project, Twilio, auth) is on hold. Build the front end only, from mock-ups and inspiration apps Sibhi shares. This overrides the Section 9 build order until Sibhi says otherwise.
- **Demo data (1 Dec 2026):** overrides rule 5 for the demo build. Claude fills sample people, addresses, orders, grocery items and estimated Chennai prices, clearly marked as demo. WhatsApp and Call us use Sibhi's number 9789662300. The home screen gets an Urban Company style look with a scrolling banner. Colours are Claude's choice until Sibhi says otherwise.
- **Restyle (2 Dec 2026):** home screen follows a dense grid layout (teal header, sticky search, photo tiles, Book again row) in Sannidh teal with Plus Jakarta Sans and Phosphor icons. Simple mode switches design tokens via `<html data-simple>`.
- **PWA (2 Dec 2026):** `[PROPOSED-1]` approved. Installable manifest, icons and an offline service worker (`public/sw.js`). Deployed at sannidh.vercel.app (`[OPEN-14]`: Vercel).
- **More services (2 Dec 2026):** house cleaning, laundry, AC service and pest control are bookable through one generic form (`/book/[service]`). Medicine delivery, doctor visits, lab tests and elder care stay as the text-only "Coming soon" line, because healthcare belongs to other faculty (see above). Prices are demo estimates. Simple mode shows only repairs, groceries and rides.
- **Coming-soon list, answers `[OPEN-8]` (2 Dec 2026):** Prof. Nithya's list of services to add (photo of her message): hair cut services, massage, physiotherapy, home cooking, recreation events organising, bhajans / prayer meeting, ritual services at home, flower selling during functions, home cleaning, pet care, auto mobile care, document filling services, vitals monitoring, periodic health checkup services, printing services, sastrigal services, blood test measuring, gardening support, washing clothes, and a 20th item cut off in the photo (reads "Ironi..."). All are shown as non-tappable "Coming soon" chips, grouped, and hidden in Simple mode. Home cleaning, washing clothes and ironing are already live (House cleaning, Laundry), so they are not repeated. Medicine delivery is kept from the earlier list; doctor visits, lab tests and elder care were dropped as they overlap with her list. The photo may continue past item 20, so ask for the rest.
- **Health at home, live for the demo (2 Dec 2026):** Sibhi asked for the health items to be bookable "for demo". Physiotherapy, vitals check, health checkup, blood tests and medicine delivery are one service (`/book/health`) with demo prices. It is a plain booking: no symptoms, medicines or other medical details are typed or stored in the app (plan section 7), the form has no free-text box, and the team phones the resident. Fulfilment stays with the other faculty contacts (`[OPEN-6]` still needs a real answer before any live pilot).
- **Booking screen (2 Dec 2026):** the visit-style services use a package list with photos (pick a category, ADD packages, pick a day and 2-hour slot, then Confirm), laid out like Urban Company's. No ratings or reviews, because the plan rules them out. Package prices are demo estimates.
- **Login (1 Dec 2026):** `[PROPOSED-11]` approved. Phone OTP with Supabase test numbers. Sibhi sets up a Twilio account (hosted Supabase requires an SMS provider even for test numbers) and adds its keys in the Supabase dashboard.

---

## 3. Proposed — confirm each with Sibhi before building

- `[PROPOSED-1]` **Installable PWA** (manifest + icons) so it sits on the home screen like an app.
- `[PROPOSED-2]` **Four live services:**
  1. Home maintenance (plumbing, electrical, carpentry)
  2. Medicine delivery (blocked by `[OPEN-6]`)
  3. Groceries & vegetables
  4. Ride booking
- `[PROPOSED-3]` **"Coming soon" tiles** for Prof. Nithya's other services, greyed out and not tappable. The exact list comes from Sibhi.
- `[PROPOSED-4]` **WhatsApp click-to-chat** instead of the WhatsApp Business API. Booking saves the request in Supabase first, then opens `https://wa.me/<number>?text=<prefilled request>`. Needs no Meta approval.
- `[PROPOSED-5]` **Razorpay in test mode** for the payment screen. No real money moves.
- `[PROPOSED-6]` **Groceries & vegetables as a scheduled order:** order by the evening cutoff, delivered next morning. Short fixed item list with quantities. Cutoff time and item list come from Sibhi.
- `[PROPOSED-7]` **Payment default:** the person who places the order pays. Optional "ask a family member to pay" comes later.
- `[PROPOSED-8]` **Simple mode stays on per device** once switched on (stored in localStorage, wrapped in try/catch).
- `[PROPOSED-9]` **Bilingual labels (Tamil + English)**, at least on Simple mode tiles. Tamil text comes from Sibhi.
- `[PROPOSED-10]` **In-app "Tell us what you think" feedback** button saved to Supabase, since feedback is the purpose of the demo.
- ~~`[PROPOSED-11]`~~ **Approved 1 Dec 2026, see Section 2.** Supabase phone OTP login, using Supabase test phone numbers with fixed OTPs during the demo so no real SMS is sent.

---

## 4. Open questions — must be answered before the dependent work

| ID | Question | Blocks |
|---|---|---|
| `[OPEN-1]` | **App name** on screen: "Sannidh" or a separate app name? | Branding, PWA manifest |
| `[OPEN-2]` | **WhatsApp number** that receives requests: Sibhi's, Santosh's, or a shared number? | Booking flow |
| `[OPEN-3]` | **"Call us" number** shown in Simple mode | Simple mode |
| `[OPEN-4]` | **Join approval:** does the manager approve the person who entered the code, or something else? Can there be more than one manager? | Family flow |
| `[OPEN-5]` | **Prices** to display for each service (visit charge, delivery fee). If none, show nothing, never made-up numbers. | Service screens, payment |
| `[OPEN-6]` | **Medicine delivery:** is it part of "healthcare" (other faculty) or built here? | Service #2 |
| `[OPEN-7]` | **Partners** for the demo: plumber, electrician, pharmacy, grocery shop (names are optional; Sibhi decides what is shown) | Service screens |
| `[OPEN-8]` | **Coming-soon list:** which of Prof. Nithya's services to show | Home grid |
| `[OPEN-9]` | **Demo seed data:** families, members, addresses, past orders (Sibhi provides) | Demo prep |
| `[OPEN-10]` | **Can a user belong to more than one family?** (e.g. own parents and in-laws) | Data model |
| `[OPEN-11]` | **Order visibility inside a family:** do all members see all orders, or only orders they placed or that are for them? | Data model, RLS |
| `[OPEN-12]` | **Ride booking fields:** pickup, drop, time, vehicle type (auto/cab)? | Ride screen |
| `[OPEN-13]` | **Home maintenance fields:** category, problem description, preferred time slot? Photo upload? | Maintenance screen |
| `[OPEN-14]` | **Hosting/deploy target** (e.g. Vercel) and domain | Deploy |
| `[OPEN-15]` | **Exact demo date(s) and venue setup** (projector? residents' phones?) | Demo prep |

---

## 5. Scope

**In scope (demo)**
- Sign up / log in by phone
- Profile with one or more addresses
- Create family → family code → join request → approval → member list
- Home screen with service tiles (live + coming soon, once `[OPEN-8]` is answered)
- Booking flow for each confirmed live service: choose service → choose whose address → fill details → confirm → (test payment if confirmed) → request saved + WhatsApp opens with the request text
- "My orders" list with simple statuses
- Simple mode toggle
- Feedback button (if `[PROPOSED-10]` is confirmed)

**Out of scope (do not build)**
- Android app
- Porter, Borzo, Shadowfax, ONDC, Namma Yatri, UHI or any other partner API
- WhatsApp Business API
- Real payments
- Healthcare features or any medical data
- Admin dashboard, analytics, notifications, chat
- Ratings, reviews, subscriptions, coupons

---

## 6. Screens

### 6.1 Normal mode
- **Top bar:** "Ordering for: <member name / address>" selector · family switcher (only if `[OPEN-10]` = yes) · Simple mode toggle
- **Home:** grid of service tiles (live first, coming soon greyed out)
- **Service booking:** one screen per live service, with fields per the `[OPEN-12]` / `[OPEN-13]` answers
- **Confirm:** summary (service, for whom, address, details, price only if `[OPEN-5]` provides one) → Confirm
- **Payment:** Razorpay test checkout (only if `[PROPOSED-5]` is confirmed)
- **Done:** "Request sent" + opens WhatsApp with prefilled text
- **My orders:** list with status
- **Family:** create family, show code (manager), enter code (joiner), pending requests (approver), member list

### 6.2 Simple mode
- No top-bar clutter. Only the Simple mode toggle stays visible so it can be switched off.
- Large tiles for live services only (no coming-soon tiles)
- One large **"Call us"** button (`[OPEN-3]`)
- One action per screen, minimal typing, large confirm button
- Orders are for the logged-in user's own address by default; switching to another member's address happens only in normal mode

### 6.3 Accessibility (applies to both modes)
- Body text ≥ 18 px in Simple mode, ≥ 16 px elsewhere
- Touch targets ≥ 48 px, high contrast
- Test on a low-end Android phone, not just a laptop
- Visual style: clean and plain. Sibhi gives final direction on colours; do not choose a palette without asking.

---

## 7. Data model (Supabase) — draft, confirm with Sibhi before migrating

- `profiles` — id (auth user), name, phone, created_at
- `addresses` — id, profile_id, label, address text, created_at
- `families` — id, name, code (unique), created_by, created_at
- `family_members` — family_id, profile_id, role (`manager` | `member`), status (`pending` | `accepted`), created_at
- `services` — id, key, name_en, name_ta (if `[PROPOSED-9]`), status (`live` | `coming_soon`), sort_order
- `requests` — id, service_id, created_by (profile), for_profile, address_id, details (jsonb), status (`sent` | `confirmed` | `done` | `cancelled`), payment_status (`none` | `test_paid`), created_at
- `feedback` — id, profile_id (nullable), message, created_at (if `[PROPOSED-10]`)

Row Level Security on every table. Visibility rules for `requests` depend on `[OPEN-11]`. Do not store any health or medical information.

---

## 8. Integrations for the demo

| Need | Demo approach | Status |
|---|---|---|
| Login | Supabase phone OTP, test numbers with fixed OTPs | `[PROPOSED-11]` |
| Request delivery to the team | WhatsApp click-to-chat (`wa.me`) with prefilled text, request saved in Supabase first | `[PROPOSED-4]`, needs `[OPEN-2]` |
| Payment | Razorpay test mode | `[PROPOSED-5]` |
| Actual fulfilment | Done by hand by the operator (Porter app, shop's own delivery, auto/cab booked manually) | Not in code |

Secrets (Supabase keys, Razorpay test keys) go in environment variables only. Never commit them.

---

## 9. Build order with checkpoints

1. **Setup:** Next.js app, Supabase project, auth with test phone numbers. → *Checkpoint 1: show login working.*
2. **Profiles & addresses.** → *Checkpoint 2*
3. **Family:** create, code, join request, approval, member list. → *Checkpoint 3: demo the family flow end to end.*
4. **Home grid + services table** (after `[OPEN-8]`). → *Checkpoint 4*
5. **Booking flow** for each confirmed service, saving the request + opening WhatsApp. → *Checkpoint 5: one real WhatsApp message received.*
6. **My orders.** → *Checkpoint 6*
7. **Simple mode.** → *Checkpoint 7: test on a low-end Android.*
8. **Razorpay test payment** (if confirmed). → *Checkpoint 8*
9. **PWA + feedback button** (if confirmed). → *Checkpoint 9*
10. **Seed demo data** supplied by Sibhi, then deploy (`[OPEN-14]`). → *Checkpoint 10: full demo run-through.*

---

## 10. Demo-day checklist (for Sibhi)

- [ ] Demo accounts pre-created and logged in on the demo phones; nobody signs up live
- [ ] Mobile hotspot (don't rely on building Wi-Fi)
- [ ] Screen recording of the full flow as a backup
- [ ] WhatsApp number from `[OPEN-2]` on hand to show requests arriving
- [ ] Feedback capture ready (in-app button or a printed/Google form)
- [ ] One person noting residents' comments verbatim

---

## 11. Done means

- Every confirmed screen works on a low-end Android phone browser
- A booking made in the app saves to Supabase and opens WhatsApp with a correct prefilled message
- The family flow works end to end between two phones
- No invented data anywhere; no real payments; no real SMS; no health data stored

## Elder-friendly changes (3 Dec 2026, approved by Sibhi: items 1–9, 11–16, 19)

- Simple mode is on by default, saved on the phone, keeps the bottom tabs and shows all 8 services. This answers [PROPOSED-8] and replaces the three-tile Simple mode.
- Larger text and buttons, darker input borders. "Send on WhatsApp" appears only after a failed send. Removing an address asks first, and the last one cannot be removed.
- Rides use the same time buttons as other services: as soon as possible, or a 2-hour slot between 8 AM and 6 PM in the next 3 days. Other times are booked by phone.
- Signup lists what is missing. Statuses refresh and unsent requests retry on every screen.
- Residents can cancel an open request (database function `cancel_order`, in `supabase/schema.sql`). Book again copies the old choices; the time is chosen again.
- Tamil added (`lib/i18n.ts`) with a language switch at signup and on Profile. Requests are still stored in English. UNCONFIRMED: the Tamil has not been checked by a native reader.
