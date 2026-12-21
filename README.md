# Shyan Paul portfolio

**A hand-drawn, single-file portfolio site for my AI and ML projects.**

![Home page with an ink drawing of a moon, ladder and constellation](docs/screenshot.png)

## Features

- Each project opens on its own page, with a plain-language summary, results, limits and engineering details
- Ink drawings and a night mode
- Works without a build step, and respects reduced motion

## Tech stack

HTML, CSS, JavaScript and SVG, hosted on GitHub Pages. Python generates some of the drawings.

## How to run

Single-file site: `index.html` is the source, with no build step. `404.html` is the not-found page for the host.
Open `index.html` in a browser, or serve the folder (`python -m http.server 8765`), to preview. `Shyan_Paul_Resume.pdf` must sit next to it.

## Rules Shyan set
- No em dashes, no emojis, no photo of him, only verified facts, no invented metrics.
- Light Anthropic palette (#F0EEE6 background, clay #C6613F, gold #DDB971, ink #141413).
- Fonts: Instrument Serif (name and headings), Inter Tight (body), IBM Plex Mono, Caveat (hand notes).
- The repo is public and served by GitHub Pages from `main` (December 2026).
- Do not add Claude as a GitHub contributor.

## Current state
- Header: moon mark, nav About, Work, Experience, Contact with hand-drawn circle on the active link, dashed trail with a planet that moves with scroll.
- Header also has a night-mode toggle (saved in localStorage).
- Hero: "Shyan Paul" drawn in ink, lead "Head in the stars, feet on the ground", surreal moon scene.
- About: "Hi, I'm Shyan.", a "how it started" story, links to the two pytorch/examples pull requests (in review), a Studies card, and the night room drawing (art/desk2.py generates art/desk2.svg; it is pasted into index.html).
- Work: 3 big notebook cards plus "Smaller experiments" list. Each project has its own page via #hash routing.
- Experience: "Now" card (open to ML and GenAI internships in 2027), timeline (Niyosoft Nov 2026 to now, AdroIT Jul to Oct 2026), proof strip, résumé and envelope email buttons.
- Footer: dark night sky with a torn top edge, "Let's talk.", email with a Copy email button, links, telescope on a hill aimed at the moon, lantern cursor that reveals hidden drawings.
- SEO: Person structured data, per-project titles and descriptions. Unknown #hash routes show an in-page 404.

## Left to do
1. resume/ holds the site résumé (HTML and PDF). It still says "Coimbatore"; Shyan may want it removed.
2. Original résumés elsewhere still say 87.92% macro-average; the confirmed figure is 87.97%.

## Test
`test/t11.js` is a jsdom check: `cd test && npm install && node t11.js`.

## What I learned

- A site with several pages can live in one HTML file with hash routing, as long as unknown links get their own 404.
- Writing down what a model cannot do makes its results easier to trust.
