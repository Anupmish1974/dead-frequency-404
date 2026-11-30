# Dead Frequency 404 — Blackwater Coastal Receiver

**404 Hackathon · World: Haunted — "The Last Transmission"**

> Live site: `https://dead-frequency-404.vercel.app` &nbsp;·&nbsp; Try a broken link: `/weather/moon` or `/sector/harbour/vanished-log`

## Project story
A mistyped URL becomes the last frequency of **Blackwater Harbour**, an abandoned coastal radio station. The visitor gets the night operator's receiver: sweep the dial, recover fragments of the final broadcast (the operator even reads the visitor's missing URL out loud as a vessel that never answered the roll call), and find the hidden **42.8 MHz** channel, which prints a *Return Ticket* addressed from the visitor's lost route to Safe Harbour. Someone who ignores the dial entirely still gets a plain-language explanation and a Home button above the fold.

Built solo during the 24-hour sprint (29–30 Nov 2026) with plain HTML, CSS and JavaScript. No framework, no build step, no external requests.

## What the visitor gets
| Feature | Details |
| --- | --- |
| **True HTTP 404** | Root `404.html` is served by the host with status **404** for any unknown path, shallow (`/ghost`) or nested (`/deep/lost/page`). There is no SPA catch-all and no rewrite to `/`. |
| **Clear escape** | "Return Home" (top bar) and "Return to Safe Harbour" (main button) are visible without touching anything. "Previous Port" goes back, and falls back to Home in a fresh tab with no history. |
| **Human explanation** | Says what happened and that it is not the visitor's fault, in plain words. |
| **Tuner** | Slider, ±0.2 buttons, preset chips; clarity drives the waveform, scrambled text and the (optional) static. |
| **Hidden secret (42.8 MHz)** | Found by sweeping the dial, typing `404` on a keyboard, or on the third visit. Reveals a screenshot-worthy Return Ticket. |
| **Side quest 01 — Logbook** | Visitors leave a note; stored on **this device only** (no backend) and the page says so. |
| **Side quest 02 — Knows the way back** | Reads the broken URL (weather / moon / log / about / deep path) and suggests where the visitor probably meant to go. |
| **Side quest 03 — Sound with mute** | Generated static (Web Audio), **off by default**, one visible Play/Mute button, auto-suspends when the tab is hidden. |
| **Side quest 04 — Works offline** | A service worker caches the shell and the 404 document. Offline missing routes still render the styled, interactive 404 (status 404). Needs one earlier online visit. |
| **Side quest 05 — Secret for the curious** | The `404` keyboard override, the Morse beacon `····− −−−−− ····−`, and the 42.8 MHz channel. |
| **Side quest 06 — Three languages** | English, हिन्दी, Español. Interface, explanation, suggestions, **and the recovered broadcasts** are translated. Language is auto-detected and remembered. |

## Accessibility & performance
- Skip link, semantic landmarks, visible focus, full keyboard use (Tab, arrows, Enter, Space).
- Slider has `aria-valuetext`; scrambled visual text is hidden from screen readers and replaced by clean text announced via a polite live region once tuning settles.
- `prefers-reduced-motion`: waveform is drawn as a still frame (redrawn when the dial changes), animations and transitions are disabled.
- Text contrast checked against the dark cabinet background; layout verified at 360 px and 320 px with no horizontal scroll.
- Zero third-party code, fonts or images. Total payload is roughly 50 KB. The favicon is an inline SVG, so there is no `/favicon.ico` request.

## Files
- `index.html` — working Safe Harbour home page with test links
- `404.html` — the custom missing-page experience
- `style.css` — visual system
- `app.js` — receiver, translations, audio, secret, suggestions, logbook
- `sw.js` — offline shell + offline 404 (versioned cache `dead-frequency-v6`)
- `vercel.json` — security/caching headers only; intentionally **no rewrites**

## Run locally
```bash
npx serve .
```
Local servers may handle unknown routes differently. The deployed host is the source of truth for the 404 status.

## Deploy (Vercel)
1. Push this repo to GitHub.
2. Vercel → **Add New → Project** → import the repo.
3. Framework Preset **Other**; leave Build Command and Output Directory empty.
4. Deploy.

Vercel serves the root `404.html` with a real 404 status for unknown routes. **Do not add a catch-all rewrite** to `/` or `/index.html`, because it would turn missing routes into `200 OK`.

## Verify the 404 (run against the deployed URL)
```bash
curl -I https://dead-frequency-404.vercel.app/this-route-does-not-exist   # expect 404
curl -I https://dead-frequency-404.vercel.app/deep/nested/missing         # expect 404
curl -I https://dead-frequency-404.vercel.app/                            # expect 200
```
In Chrome DevTools → Network → **Doc** filter, hard reload a shallow and a nested missing URL and confirm the document status is 404. Then open Home from a fresh tab with no history.

## Service-worker note
If a browser shows an old version while testing, open DevTools → Application → Service Workers → **Update** (or Unregister) and hard reload. The worker never rewrites a live response: online status codes come from the host.

## AI usage & asset credits
- **Google Gemini** — brainstorming the Blackwater receiver idea, early HTML/CSS/JS structure and Vercel routing.
- **ChatGPT (OpenAI)** — code review and refinements (storage safety, audio fallback, service worker, styling, language controls, docs).
- **Claude (Anthropic)** — final audit and fixes: offline asset caching, screen-reader announcements, translated broadcasts, contrast and small-text fixes, reduced-motion redraw, secret-channel reveal and Return Ticket, README.

I reviewed and tested every change myself. No external images, fonts, audio files, or third-party libraries are used. All audio is generated in the browser with the Web Audio API, and the waveform is drawn on a `<canvas>`.
