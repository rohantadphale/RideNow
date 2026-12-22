# RideNow — brag plan

**What it is:** an 8-bit iPhone widget (Scriptable script) that tells you if it's a good time to ride your motorcycle, now and for the next 6 hours.
**For:** riders who check three weather apps before every ride. **What it does:** turns the forecast into one verdict — PRIME RIDE, GOOD RIDE, EASY RIDE, HOLD OFF, PARK IT — drawn as a pixel-art scene.
**Sets it apart:** hard rules on feels-like temp, gusts, ice and wet roads (a road stays "wet" for 2–4 h after rain); a rider you dress yourself; no App Store app.
**Best claim:** "Rain at 6 PM, be back by then." — it plans your ride, not just the weather.
**Visual hook:** the real animated pixel scene, blown up to full screen.
**Share caption:** An 8-bit widget that answers one question: should I ride right now?

## Angle
A tiny video game that only answers one question. Chiptune, pixel type in the project's own font, real scenes from `src/art.js` rendered live (not screenshots).

**Tone:** default — playful, punchy, clean. **Format:** landscape 1920×1080, 30 fps, 21 s.
**Identity:** card bg `#12151c`, INK `#0c0e18`, rating colors `#4fd18b / #a5d65a / #f0b445 / #e2604f`, the project's 7-px pixel font (`textRects` from `src/shared.js`), SF/system sans for the card UI.
Only addition: a `?` glyph drawn in the same style (the font has none).

## Music
Synthesized chiptune, **120 BPM** (beat 0.5 s, bar 2 s), A minor → C major lift at the reveal. Square lead, triangle bass, noise drums. SFX in key, under the music: typing blips (hook), a rising "power-up" arpeggio on the reveal, a coin blip per verdict, a soft pop per rider skin.

## Storyboard (cuts on beats)
| # | Time | Scene | On screen |
|---|---|---|---|
| 1 Hook | 0.0–2.0 | Dark garage-night sky, rain falling | Pixel type types in: **SHOULD I RIDE TODAY?** (done by 1.0 s, holds 1 s) |
| 2 Reveal | 2.0–6.0 | Hard cut + flash: PRIME RIDE scene full-bleed, bike riding, petals | Caption: **RideNow** — "An 8-bit iPhone widget that answers." |
| 3 Highlight: 6 hours | 6.0–10.0 | The real page card (`src/page.html`) with live forecast data: rain arriving at 6 PM | "It reads your next 6 hours." Card's own line: "Rain at 6 PM, be back by then" |
| 4 Highlight: rules | 10.0–14.0 | Scene cycles every 0.8 s: PRIME → GOOD → EASY → HOLD OFF → PARK IT | Rule chip per verdict from README: "Feels 15–33°C", "Feels 10–14°C", "Feels 6–9°C", "Rain or wet road", "Snow or ice" |
| 5 Highlight: rider | 14.0–17.5 | The five real skins pop in one by one | "Dress your rider." Rebel · Racer · Explorer · Café · Neon |
| 6 Outro | 17.5–21.0 | Night ride scene, dimmed | **RIDENOW** · "Free. One script in Scriptable." · github.com/rohantadphale/RideNow |

Data shown is synthetic forecast data run through the real `judge()` rules; no location or personal data.
