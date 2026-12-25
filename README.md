# Shyan Paul portfolio

Live at https://shy4n7.github.io/shyan-portfolio/

One page and no libraries: `index.html` holds the markup, styles and code. `404.html` is the not-found page for the host.
To preview, serve the folder (`python -m http.server 8765`) and open http://localhost:8765. Opening the file directly won't load the moon.

## Rules Shyan set
- No em dashes, no emojis, no photo of him, only verified facts, no invented metrics.
- Black background, warm white text (#F0EEE6), orange (#E2885D) only for full stops and the contact screen.
- Fonts: Instrument Serif for names and reading, IBM Plex Mono for small labels and numbers. Both are in `fonts/` with their licences.
- Every name ends in an orange full stop. A hollow one means unfinished.
- The repo is public and served by GitHub Pages from `main` (December 2026).
- Do not add Claude as a GitHub contributor.

## How it works
- **Moon:** a WebGL2 sphere lit for tonight's real phase, worked out from the visitor's clock (Meeus, main terms). It only draws while it is on screen. Without WebGL it falls back to `moon/still.jpg`.
- **First line:** how far light has travelled since the page opened, in millions of km. The digits roll on once a second. The same count closes the contact screen.
- **Projects:** the scroll decides which name is open. Its full stop grows into the picture. A clip plays only once the list has stopped moving, one at a time.
- **Project pages:** each has its own address, like `/tinygpt/`, so a shared link shows that project's name and picture. Those pages are copies of `index.html` with a different head, made by `node tools/make_pages.js`. **Run it after every change to `index.html`.** Old `#tinygpt` links still work. "Watch the trailer" grows the circle into the trailer.
- **Sunfall page:** aim a cloud at Earth. The chance and the arrival window come from the formula that was live in the Sunfall project on 24 December 2026, with its numbers copied into `aimit` in `index.html`. The control room section reads the newest numbers from shy4n7.github.io/Sunfall, which the Sunfall repo publishes itself. The paper link goes in once the paper is on Zenodo.
- **QViT-Exo page:** a planet transit to drag (a drawing, not the model) and "Still looking", the first 90 stars of the real TESS search. The totals and the two candidates in its text are written by hand. `hunt.js` is built by `tools/make_hunt.py` from the results in the QViT-Exo repo.
- **QViT-Exo control room:** `qvit-exo/room/`, a page of its own. It reads the nightly search's list and runs from the QViT-Exo repo. `data/` is a saved copy, shown with a tag when GitHub can't be reached.
- **TinyGPT page:** version 3 of TinyGPT running in the visitor's browser. `gpt/gpt.js` is the model, `gpt/worker.js` runs it on its own thread so the page stays smooth, `gpt/gpt.bin` (6.2 MB) holds its weights, written by `tools/export_gpt.py`. Retrained for this site with the settings in the TinyGPT repo on the first 90% of Tiny Shakespeare. Best loss on the last 10%: 1.485.
- **SQL-RAG page:** a real SQLite database in the visitor's browser that they can try to break. `sql/worker.js` is built from `tools/sql-worker.src.js` (the build command is on its first line) and `sql/sqlite3.wasm` is SQLite itself. The people and feedback in it are made up. Below it, the In-Context Window RAG demo finds the rows for a question through the same database and shows the prompt a model would get. No model is called.
- **Galaxy Classifier page:** a guessing game with 40 Galaxy10 DECaLS images in one file, `galaxy/guess.webp`. The model's scores are its test accuracy for each shape.
- **Hidden:** hold the orange full stop after the name on the front page.
- **So far:** experience and studies. **Say hello:** contact.
- Reduced motion and data saver get still pictures and no movement.

## Files
- `trailers/<project>.mp4` and `-tall.mp4`: the trailer, wide and for phones. `-loop.mp4` and `-mid.mp4`: silent loops for the circles. `-start.jpg`: the loop's first frame. `.jpg`: the still used when nothing plays.
- `moon/`: colour and height maps from NASA's Scientific Visualization Studio.
- `share.jpg`: the picture shown when the link is shared. `share/<project>.jpg`: the same for each project, drawn by `tools/share.html`.
- `resume/`: the site résumé, as HTML and PDF. `Shyan_Paul_Resume.pdf` in the root is the one the site links to.

Footage credits are on each project page under "Trailer credits".

## Check
`node test/check.js` checks that every file exists and the writing rules hold.
