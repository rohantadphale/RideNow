# RideNow

<img width="1440" height="270" alt="image" src="https://github.com/user-attachments/assets/094e8056-a246-4317-8b5b-81917a4ee6b4" />
An 8-bit iPhone widget that tells you whether it's a good time to ride your motorcycle, now and over the next 6 hours. It runs in [Scriptable](https://scriptable.app), so there's no App Store app to install.

## Install

1. Install Scriptable (1.8.1 or later for the refresh button).
2. Paste the contents of `Hornet.js` into a new script and run it once. Allow location.
3. Choose **Next 6 hours and rider**, pick your rider, tap **Save**.
4. Add a Scriptable widget to the Home Screen, tap **Edit Widget** and choose the script. If you see **When Interacting**, set it to **Run Script**.

Not on a Hornet? Choose **Use my own bike photo** and pick a side-on cutout.

## Ride rules

All in `src/rules.js`, scored on the feels-like temperature.

| Condition | Result |
|---|---|
| Feels 15 to 33°C | Prime |
| Feels 10 to 14°C | Good |
| Feels over 33°C | Good, with a heat warning |
| Feels 6 to 9°C | Easy |
| Feels 5°C or less | No ride |
| Air at 3°C or less | No ride (ice risk) |
| Rain, snow, storm, dense fog or a wet road | No ride |
| Gusts 40 to 65 km/h | Warning |
| Gusts over 65 km/h | No ride |

A road counts as wet for 2 hours after rain in warm daylight, otherwise 4. This is an estimate: it can't see ice, gravel or shade.

## Select Avatars
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/778fbaf7-b7ca-4bee-9817-31443098fd96" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/8161e2af-4669-46a3-bde2-d7656099c97e" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/4a53f380-d23c-4be3-8b9c-1f239022f66e" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/4a860c82-e5d7-4f5a-99f6-72961f19fc2a" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/1d20fa0e-55d7-426f-adcf-8a71125898a3" />


## Widget parameters

| Parameter | Effect |
|---|---|
| `text` | Words only, no picture |
| `button2` | Scriptable's own refresh button |
| `nobutton` | No refresh button |

## Development

```sh
npm install
npm test        # ride rules and pixel font
npm run build   # writes Hornet.js
npm run sim     # runs Hornet.js in a simulated Scriptable (needs Python, Playwright, Pillow)
```

- `src/rules.js`: weather in, verdict out
- `src/art.js`, `src/page.html`: pixel art, animation, rider picker
- `src/app.js`: Scriptable side: location, forecast, widgets, menu
- `src/shared.js`: pixel font and icons
- `Hornet.js`: the built script. Don't edit it by hand.

## Status

Parked at 1.3 (December 2026).

- The 1.3 refresh button fix is not confirmed on a phone. Scriptable's buttons are new.
- Widget pictures are capped at 266,000 pixels, because larger ones turned black on the phone.
- Scriptable can't animate a widget. Idea for later: a new pose on each refresh.
- iOS decides when widgets update. A native app could load the next hours ahead of time.

## Credits

Forecast by [Open-Meteo](https://open-meteo.com) (free for non-commercial use). Weather effects from [pixelfx](https://github.com/patch-gg/pixelfx), MIT, in `vendor/pixelfx`.
