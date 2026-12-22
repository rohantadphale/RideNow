# Hornet ride widget: build steps

**Goal:** one Scriptable script that scores the next 6 hours for riding and shows it as an 8-bit scene.
**Shape:** `src/rules.js` (pure functions) + `src/art.js` (page, canvas) + `src/app.js` (Scriptable) -> `build.mjs` -> `Hornet.js`

## Constraints
- All temperatures scored are feels-like, rounded as displayed. Ice uses air temperature.
- A page shown to the person runs no outside code before it is on screen (black screen otherwise).
- Every widget image is at most 266,000 px (516 x 516 is proven on the phone; 910 x 420 was black).
- No coordinates leave the phone except to Open-Meteo, rounded to 2 decimals.

## Review focus (each has a test)
1. Open-Meteo rain and gusts cover the PRECEDING hour, so slot i reads value i+1.
2. Cached data read later must score the current hour, not the hour it was saved.
3. Location or network fails or hangs: last good data with its age; no verdict after 3 h.
4. Missing values (null) in a forecast hour never count as rideable.
5. Rain that ended before now still leaves a wet road.

## Tasks
- [x] 1. Rules: `slots(data, now)`, `judge(data, now) -> {verdict, slots, window, line, why, gust, heat, feels}`. Tests first.
- [x] 2. Art: Easy ride scene, Hold off in the garage with rain, snow or dry outside, night skies, text-free stills.
- [x] 3. Page: live data, picker, Save; scenes preview.
- [x] 4. App: weather with cache and timeout, widget drawing (small, medium, large, Lock Screen), menu, bike photo.
- [x] 5. Simulated Scriptable run: happy path, no location, stale data, no pictures yet, every widget size.
