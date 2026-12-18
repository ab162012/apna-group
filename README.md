# BIJLI GAYI! — Mohalla Bachao
## Banao Express build file

> Use only the colours and fonts I gave you. Do not invent branding.

---

## 1. Git — proof we started in the window

Yes, commits are the justification. Rules: new **public** repository, commit as you go, judges read the history to check the app was built inside Thu 17 Dec 22:00 → Sun 20 Dec 22:00. Daily clips are the second proof.

Do this first, before building anything:

1. Create new public repo: `bijli-gayi`
2. First commit immediately: this file as `README.md` + empty app skeleton
   - Commit message: `start: bijli gayi structure`
3. Deploy skeleton live (Vercel/Netlify) from that repo — live link exists tonight
4. Commit every working step, small and often. Never one giant final commit.
   - `scene: mohalla houses + battery bar`
   - `loop: demands pop, tap to power, drain`
   - `end: score screen + share`
   - `polish: characters, dialogue, daily seed`
5. Save draft on Banao dashboard tonight: name + one line + live link.
   A complete saved draft auto-submits at deadline if anything goes wrong.
6. Day 1 clip before Fri 22:00, Day 2 Sat 22:00, Day 3 Sun 22:00.
   20–30 seconds each, unlisted YouTube.

---

## 2. The game

**One line:** One battery. Twelve houses. Ninety seconds. Mohalla bachao.

Loadshedding hits at 8pm. One UPS battery. Twelve houses start demanding power. Tap houses to power them, battery drains, demands lose patience, mohalla mood drops. Survive 90 seconds till bijli returns.

### Flow

```
START SCREEN
  title / one-line how to play / Play / Daily Mohalla
      |
      v
BIJLI GAYI MOMENT
  lights cut, fans stop, battery bar appears
      |
      v
GAME SCREEN (90 seconds)
  top bar: battery | timer | mohalla mood | score
  scene: 12 houses, demand bubbles pop on houses
  tap house -> window lights, demand satisfied, battery drains faster
  ignore demand -> patience ring empties -> red -> mood drops, funny line
  demands ramp every 15 seconds
      |
      v
BIJLI AA GAYI (timer ends)
      |
      v
END SCREEN
  score | houses saved | battery left
  one real bijli-saving tip
  WhatsApp share (emoji grid) | Play Again | Daily Mohalla
```

### Demands (characters)

| House | Demand | Line |
|---|---|---|
| Ammi | Fridge | "Doodh kharab ho jayega!" |
| Baby | Fan | "Bacha ro raha hai!" |
| Student | Wi-Fi | "Exam hai kal!" |
| Match wale | TV | "Last over hai!" |
| Dadi | Dawai fridge | "Dawai garam ho jayegi" |
| Gamer | PC | "Ranked match hai!" |
| Dulhan | Makeup light | "Baraat aanay wali hai!" |
| Tailor | Machine | "Suit kal dena hai!" |

### Tuning rules

- Ramp, don't spike: 0–20s fans/lights only, fridge/Wi-Fi at 30s, match TV + baby clash at 60s, final surge last 15s
- Failure cheap and funny: ignored house loses mood points + shouts a line, never game-over before 90s
- Instant feedback: tap = window lights + sound tick + battery visibly dips, same frame
- Battery drain scales with number of powered houses

### Daily seed + share

Same demand order for everyone that day. End screen share text:

```
BIJLI GAYI! ⚡ [date] — Mohalla #[seed]
Score: [score] | Battery bachi: [%] 🔋
[emoji grid of 12 houses: 🟩 saved 🟨 struggled ⬛ dark]
Tumhara mohalla bach sakta hai? [link]
```

---

## 3. Initial structure (build in this order)

1. **Start screen** — title, how to play, Play, Daily Mohalla
2. **Game screen** — top bar + 12-house scene + demand bubbles
3. **Demand system** — pop, patience ring, tap to power, drain, mood
4. **Round flow** — 90s timer, ramp, bijli returns
5. **End screen** — score, tip, share, play again
6. **Daily seed** — seeded demand order + emoji-grid share

Mobile-first, big tap targets, smooth animations, no login, no backend.
Structure and core loop first, polish after.

---

## 4. 3D placeholders

> Placeholders only. I will tell you the 3D flow proper later.
> Do not build final 3D yet — reserve the slots so nothing breaks.

| Slot | Placeholder now | 3D later |
|---|---|---|
| `[3D: mohalla scene]` | Flat houses grid | [to be told] |
| `[3D: hero house / UPS unit]` | Flat icon + battery bar | [to be told] |
| `[3D: character pop-ins]` | Icon + speech bubble | [to be told] |
| `[3D: bijli return moment]` | Lights-on flash | [to be told] |
| `[3D: end screen trophy/battery]` | Flat score card | [to be told] |

Rules for placeholders:
- Every 3D slot is a named component/container with fixed size
- Game logic must not depend on the 3D layer
- Swapping placeholder -> 3D must not change layout or flow

---

## 5. Money (who would pay)

Solar/UPS referral and lead-gen. Published programs pay ~1% of system
value for a referred solar client; one 5kW system is Rs 5–10 lakh, so
one closed referral is worth thousands. End screen turns players into
quote requests when loadshedding anger peaks. Daraz affiliate for
small energy products is the secondary stream. Claim the mechanism
only, no invented income numbers.

End-screen tip example (real): "201st unit sab se mehngi unit hai" —
200 units protected ≈ Rs 2,355 base, 201 unprotected ≈ Rs 5,811 base.
Label: base rate, taxes/adjustments extra.

---

## 6. Timeline

- **Fri night:** repo + first commit + deploy skeleton + core loop +
  dashboard draft saved + Day 1 clip before 22:00
- **Saturday:** characters, dialogue, events, daily seed, share card,
  sound, Day 2 clip
- **Sunday:** balance, screenshot 1600x1000, demo video, submit 21:00
  (deadline 22:00), Day 3 clip, link stays up till Tue 22 Dec results

## 7. Submission copy

- **Name:** BIJLI GAYI! — Mohalla Bachao
- **One line:** One battery. Twelve houses. Ninety seconds. Mohalla bachao.
- **Who would pay:** Solar and UPS companies already pay for exactly
  this audience: published referral programs pay 1% of system value
  for a referred solar client, and solar affiliate tiers run 3–7% —
  one 5kW system is Rs 5–10 lakh, so one closed referral is worth
  thousands, not clicks. BIJLI GAYI's end screen turns players into
  quote requests at the moment loadshedding anger peaks.
