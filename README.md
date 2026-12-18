# BIJLI GAYI! — Website Build Prompt
## Banao Express

> Use only the colours and fonts I gave you. Do not invent branding.
> This is a proper WEBSITE, not a game. Realistic, useful, paying.

---

## Basic structure first

Build basic structure only first, all pages as empty shells with
header, footer and navigation working. Then fill page by page.
Commit after structure, commit after each page.

```
Header (all pages): BIJLI GAYI! | Mohalla | Slab | UPS | Tips | [Quote]
Home /            hero + status buttons + board preview + tool cards
Mohalla /mohalla  gali board + report + timers + share
Slab /slab        calculator + meter watchlist
UPS /ups          battery calculator
Quote /quote      solar/UPS lead form
Tips /tips        tip cards + share
About /about      how it works + FAQ
Footer (all pages): pages + honest-data note
404               fan stopped, home button
```

## Font — Ricotta only

- Font family name in code: **"Ricotta" only**. Not Johnson.
  One family everywhere, no second font family.
- Style from my reference image: chunky playful bold sans for
  headings (the RICOTTA lettering), script accent word overlapping
  the heading in Goldfinch, small caps labels.
- Body text same family, regular weight, readable size.
  Headings huge and tight. No other fonts, no default system look.

## Colours — only these five

| Name | Hex | Use |
|---|---|---|
| **Butter** | `#FECE79` | **MAIN colour. Light background of the site.** |
| Bistre | `#210100` | Dark contrast: text, headings, dark sections, footer |
| Goldfinch | `#E6A341` | Accent: script words, highlights, bijli/hai states |
| Indian Red | `#B14A36` | Warning: bijli gayi state, slab danger |
| Garnet | `#8C0902` | Strong dark red: primary buttons, danger, footer band |

Light/dark contrast rule, always:
- Light Butter background -> Bistre dark text. Never light text on Butter.
- Dark Bistre/Garnet section -> Butter light text. Never dark text on dark.
- Goldfinch is accent only, never body text on Butter (too low contrast).
- Indian Red / Garnet for gayi/danger, Goldfinch for hai/positive.
- No other colours. No blue, no green, no purple, no gradients.

---

## What it is

**One line:** Apni gali ki bijli, mohallay ki zubaan se.

A loadshedding website for Pakistani homes. People report "bijli gayi /
aa gayi" for their gali, see their mohalla board, check how close they
are to the expensive slab, size their UPS battery, and request a
solar/UPS quote. Family WhatsApp forwarding is the growth loop.

Realistic rules:
- NO fake loadshedding schedule. Status comes from user reports only.
  Demo/seed data must be labelled "demo data" on screen.
- NO invented tariff numbers. Use only the slab facts in this file,
  labelled "base rate, taxes/adjustments extra".
- No login. No backend needed for v1. localStorage for user data.
- Mobile-first. Most users open from a WhatsApp forward on a phone.

---

## Pages (all of them, build in this order)

### 1. Home `/`
- Hero: big animated fan — bijli hai toh ghoomta hai, gayi toh ruk
  jata hai, screen dims. `[3D: hero fan / mohalla scene — placeholder]`
- Live status strip: "Aapki gali mein bijli hai ya gayi?"
  Two big buttons: **Bijli Gayi** / **Aa Gayi**
- On tap: status changes, UPS timer starts, share card generated
- Mohalla board preview: gali list with hai/gayi status + time since
- Three tool cards: Slab Bachao / UPS Kitni Battery / Solar Quote
- One real tip of the day (rotate from tips list below)
- WhatsApp share button everywhere it makes sense

### 2. Mohalla Board `/mohalla`
- Search/select city + area + gali (seed list, labelled demo data)
- Each gali card: status hai/gayi, last reported time, reporter count
- "Meri gali mein bijli gayi" report button per gali
- Timer: "40 minute se gayi hai" counting live
- Share this gali's status to WhatsApp as a card
- Add-my-gali form (name + area), saved locally

### 3. Slab Bachao `/slab`
The money page. 201st unit is the trap.
- Input: units used this month (slider + number), last 6 months
  protected status yes/no
- Output: estimated base bill, protected vs unprotected comparison,
  "aap kitni units door hain mehngay slab se" warning bar
- Facts used (only these, labelled base rate):
  - Protected = 200 units or less in each of last 6 months
  - Protected pays slab-by-slab; unprotected pays slab rate on all units
  - 200 units protected ≈ Rs 2,355 base
  - 201 units unprotected ≈ Rs 5,811 base
  - Line on page: "201st unit sab se mehngi unit hai."
- Meter watchlist: ghar + dukaan + kirayedaar meters, warning before
  crossing slab, saved in localStorage. This is the monthly habit.
- CTA at bottom: solar/UPS quote

### 4. UPS Calculator `/ups`
- Inputs: fans, lights, TV, fridge, router, laptop (counts),
  backup hours wanted
- Appliance watts (use only these): ceiling fan 75W, LED 12W,
  fridge 150W running, LED TV 50–120W, router 20W, 1-ton inverter
  AC 900W
- Formula: battery Ah = watts x hours / 12V / usable depth /
  inverter efficiency. Lead-acid usable depth 50%, efficiency 85%.
  Lithium usable 80–90%.
- Output: total watts, battery Ah needed, inverter VA suggestion,
  plain-language verdict: "Ek 180–200Ah battery + 1,000VA inverter"
- Worked example check: 2 fans + 4 LEDs + TV + laptop ≈ 300W,
  3 hours ≈ 176Ah lead-acid
- CTA: UPS/solar quote form
- `[3D: UPS unit / battery — placeholder]`

### 5. Solar / UPS Quote `/quote`
The paying page. Lead-gen, not fake checkout.
- Form: name, city, phone/WhatsApp, monthly bill range,
  interest: solar / UPS / battery, message optional
- Submit opens WhatsApp with prefilled message (no backend v1),
  and shows confirmation state
- Honest copy: "Quote request bhejein, companies aap se rabta
  karengi." No guaranteed prices, no fake discounts.
- Why-pay note for judges is in submission copy, not on the page

### 6. Tips / Bijli Bachao `/tips`
- Tip cards, real only:
  - AC 26°C not 22°C; each degree lower ≈ 6% more consumption
  - DC inverter fan 30–35W vs old fan 75–100W
  - 12W LED replaces 100W bulb
  - Stay at/under 200 units to keep protected status
  - Inverter AC uses 30–50% less than old non-inverter
- Each card: share to WhatsApp button

### 7. Share Card (component, used everywhere)
- Generated card: gali name, status, time, "hamari gali mein bijli
  gayi, 40 minute hue", site link
- Copy text + WhatsApp share
- Slab version: "Main 201 wali trap se bach gaya" style result card

### 8. About / How it works `/about`
- What it is, status from mohalla reports not official schedule,
  demo data labelled, who made it, Banao Express build note
- FAQ: schedule kahan se aata hai? bill estimate exact hai?
  (No — base rate, taxes/adjustments extra.) quote kaise kaam karta hai?

### Global
- Header: logo/name, nav (Mohalla, Slab, UPS, Tips), Quote button
- Footer: pages, honest-data note, made for Banao Express
- 404 page with fan stopped + "Yahan bhi bijli gayi" + home button

---

## 3D placeholders

> Placeholders only. I will tell you the 3D flow proper later.
> Reserve named slots with fixed size; layout must not break on swap.

| Slot | Placeholder now | 3D later |
|---|---|---|
| `[3D: hero fan / mohalla]` | Animated fan, dims on gayi | [to be told] |
| `[3D: UPS unit]` | Flat battery graphic + bar | [to be told] |
| `[3D: gali houses strip]` | Flat house cards | [to be told] |
| `[3D: share card art]` | Flat card design | [to be told] |

---

## Git + proof (do first)

1. New **public** repo `bijli-gayi` — private does not work, judges
   read commit history to verify the 72-hour build
2. First commit now: this file as README + site skeleton
   `start: bijli gayi website structure`
3. Deploy live tonight (Vercel), even half-built
4. Small commits per page/step, never one giant final commit:
   `home: fan hero + status buttons`, `mohalla: board + report`,
   `slab: calculator + watchlist`, `ups: battery calculator`,
   `quote: lead form`, `tips + share cards`
5. Banao dashboard draft tonight: name + one line + live link
6. Daily clips 20–30s before 22:00 Fri/Sat/Sun, unlisted YouTube
7. Final screenshot Sunday: landscape 1600x1000, home hero at top

## Timeline

- **Fri night:** repo, deploy, Home + Mohalla Board working, draft
  saved, Day 1 clip
- **Saturday:** Slab, UPS, Quote, Tips, share cards, Day 2 clip
- **Sunday:** polish, about/FAQ, screenshot, demo video,
  submit 21:00 (deadline 22:00), Day 3 clip, link up till
  Tue 22 Dec results

## Money (who would pay)

Solar/UPS referral + lead-gen. Published programs pay ~1% of system
value for a referred solar client; one 5kW system Rs 5–10 lakh, one
closed referral ≈ Rs 5,000–10,000. Solar affiliate tiers 3–7%
published by some companies. Daraz affiliate small extra. Claim
mechanism only, no invented income. Payout likely needs
parent/guardian as named affiliate (CNIC/bank).

## Submission copy

- **Name:** BIJLI GAYI!
- **One line:** Apni gali ki bijli, mohallay ki zubaan se — loadshedding
  board, slab trap warning, UPS sizing and solar quotes for Pakistani homes.
- **Who would pay:** Solar and UPS companies already pay for exactly
  this audience: published referral programs pay 1% of system value
  for a referred solar client, and solar affiliate tiers run 3–7% —
  one 5kW system is Rs 5–10 lakh, so one closed referral is worth
  thousands, not clicks. BIJLI GAYI turns loadshedding anger into
  quote requests.
