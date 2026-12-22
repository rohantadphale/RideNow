# RideNow — brag plan

**What it is:** an 8-bit iPhone widget (Scriptable script) that tells you if it's a good time to ride your motorcycle, now and for the next 6 hours.
**For:** riders who check three weather apps before every ride. **What it does:** turns the forecast into one verdict — PRIME RIDE, GOOD RIDE, EASY RIDE, HOLD OFF, PARK IT — drawn as a pixel-art scene.
**Sets it apart:** hard rules on feels-like temp, gusts, ice and wet roads (a road stays "wet" for 2–4 h after rain); a rider you dress yourself; no App Store app.
**Best claim:** "Rain at 6 PM, be back by then." — it plans your ride, not just the weather.
**Visual hook:** the real animated pixel scene, blown up to full screen.
**Share caption:** An 8-bit widget that answers one question: should I ride right now?

## Angle
A calm little video game that only answers one question. Soft chiptune, pixel type in the project's own font, real scenes from `src/art.js` rendered live (not screenshots). The main rider is the "Her" Rebel; the rider row alternates her and him.

**Tone:** calm but game-like (between `polished` and `default`): long holds, gentle eases, block-dissolve transitions like a game screen change. **Format:** landscape 1920×1080, 30 fps, 21.3 s.
**Identity:** card bg `#12151c`, INK `#0c0e18`, rating colors `#4fd18b / #a5d65a / #f0b445 / #e2604f`, the project's 7-px pixel font (`textRects` from `src/shared.js`), Inter standing in for SF on captions.
Only addition: a `?` glyph drawn in the same style (the font has none).
**No easter eggs:** only the standard outfits (kits 0–4) are used; the render throws if a locked outfit (Beach day, Birthday suit, party hat…) is picked. Coffee, not cigarette.

## Music
Synthesized lo-fi chiptune, **112.5 BPM** (one beat = 16 frames), Cmaj7–Am7–Fmaj7–G6. Quiet Am7 pad under the hook, then soft kick, brushes, rolling pulse arp, filtered lead. SFX in key and under the music: typing blips, a "level start" arpeggio into the reveal, a chime on the card highlight, a descending chime per verdict, a soft pluck per rider.

## Storyboard (beats; cuts are block dissolves on the beat)
| # | Beats (s) | Scene | On screen |
|---|---|---|---|
| 1 Hook | 0–5 (0–2.7) | Her in the garage at night, rain | **SHOULD I RIDE TODAY?** types in, one letter per 32nd note |
| 2 Reveal | 5–12 (2.7–6.4) | PRIME RIDE scene, her riding | **RIDENOW** · "An 8-bit iPhone widget that tells you if it's a good time to ride." |
| 3 6 hours | 12–19 (6.4–10.1) | Real `page.html` card, synthetic forecast through `judge()` | "It reads your next 6 hours." Highlight on "Rain at 6 PM, be back by then" and the 6 PM column. "And tells you when to be back." |
| 4 Rules | 19–29 (10.1–15.5) | PRIME → GOOD → EASY → HOLD OFF → PARK IT, two beats each | Rule chip per verdict, from the README |
| 5 Riders | 29–35 (15.5–18.7) | Her Rebel, him Racer, her Explorer, him Café, her Neon | DRESS YOUR RIDER |
| 6 Outro | 35–40 (18.7–21.3) | Night ride (him), dimmed | **RIDENOW** · "Free. One script in Scriptable." · github.com/rohantadphale/RideNow |

Data shown is synthetic forecast data run through the real rules; no location or personal data.
