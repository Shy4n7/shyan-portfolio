# Shyan Paul portfolio

Single-file site. Edit `src.html`, then run `python3 build.py` to inline `plates.js` into `index.html`.
Open `index.html` in a browser to preview. `Shyan_Paul_Resume.pdf` must sit next to it.

## Rules Shyan set
- No em dashes, no emojis, no photo of him, only verified facts, no invented metrics.
- Light Anthropic palette (#F0EEE6 background, clay #C6613F, gold #DDB971, ink #141413).
- Fonts: Instrument Serif (name and headings), Inter Tight (body), IBM Plex Mono, Caveat (hand notes).
- Do not deploy publicly or push to a public repo yet.
- Do not add Claude as a GitHub contributor.

## Current state
- Header: moon mark, nav About, Work, Experience, Contact with hand-drawn circle on the active link, dashed trail with a planet that moves with scroll.
- Hero: "Shyan Paul" drawn in ink, lead "Looking up, building forward", surreal moon scene.
- About: "Hi, I'm Shyan." plus the night room drawing (art/desk2.py generates art/desk2.svg; it is pasted into src.html).
- Work: 3 big notebook cards plus "Smaller experiments" list. Each project has its own page via #hash routing.
- Experience: timeline (Niyosoft Nov 2026 to now, AdroIT Jul to Oct 2026), proof strip, résumé button.
- Footer: dark night sky, "Let's talk.", email, links, telescope on a hill aimed at the moon along a dotted sight line. Planet orbit removed. Year removed from signature.

## Left to do
1. Mobile spacing check at about 375px: hero looked fine. Still to check About, Work cards, Experience, footer.
2. resume/ holds the site résumé (HTML and PDF). It still says "Coimbatore"; Shyan may want it removed.
3. Original résumés elsewhere still say 87.92% macro-average; the confirmed figure is 87.97%.

## Test
`test/t11.js` is a jsdom check: `cd test && npm install && node t11.js`.
