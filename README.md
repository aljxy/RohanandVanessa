# Mr. & Mrs. Simpson — A Celebration of Love, Faith & Forever

A bespoke, single-page cinematic wedding album. Built with plain HTML5, CSS3 and
vanilla ES-module JavaScript — no frameworks, no build step, no backend.

## Structure

```
index.html              entry point — the whole album lives on this one page
css/                     tokens, typography, layouts, navigation, components,
                         slideshows, scripture displays, animations, responsive rules
js/                      ES modules: album-data.js / scripture-data.js / quote-data.js
                         hold all content; main.js orchestrates every chapter
images/                  the 198 original, untouched source photographs (not served)
images-web/              generated responsive JPEGs — 480 / 900 / 1600px tiers,
                         plus manifest.json (the photo catalogue js/album-data.js mirrors)
.nojekyll                tells GitHub Pages to serve the folder as-is
```

Only `index.html`, `css/`, `js/`, `images-web/`, `favicon.svg` and `.nojekyll` are
needed to serve the site. `images/` holds the original photographs the site was
built from — keep it for your own records, but it is never linked to by the page.

## Running locally

Because the page loads its JavaScript as ES modules, it must be served over
`http://`, not opened directly as a `file://` URL (browsers block module
`import` under the file scheme). Any static file server works, for example:

```bash
cd "Mr. & Mrs. Simpson"
python3 -m http.server 8080
```

Then open `http://localhost:8080/` in a browser.

## Deploying to GitHub Pages

1. Initialize a repository in this folder (if you have not already):
   ```bash
   cd "Mr. & Mrs. Simpson"
   git init
   git add index.html css js images-web favicon.svg .nojekyll README.md
   git commit -m "Initial wedding album"
   ```
   The `images/` folder (raw originals) is intentionally left out of this
   `git add` — it is not needed by the live site and is large. Add a
   `.gitignore` line for `images/` if you want to be certain it's never
   committed.
2. Create a new GitHub repository and push:
   ```bash
   git remote add origin <your-repo-url>
   git branch -M main
   git push -u origin main
   ```
3. In the repository's **Settings → Pages**, set the source to the `main`
   branch, root folder, and save. GitHub will publish the site at
   `https://<username>.github.io/<repo>/`.
4. All paths in the project are relative, so the site works correctly whether
   it's served from a domain root or a project subpath like the one above.

## Optional: background music for the cinematic film

The full-screen film player (`#cinematic-player`) is wired for an optional
soundtrack via `<audio id="cinema-audio">` in `index.html`, but ships with no
audio file. To add one, drop a royalty-cleared track in the project (e.g.
`audio/theme.mp3`) and point a `<source>` at it inside that `<audio>` element;
the player's mute/volume controls will pick it up automatically.

## Content notes

- All scripture (11 KJV verses) and all 15 romantic statements live in
  `js/scripture-data.js` and `js/quote-data.js` — edit the text there, not in
  `index.html`, and it updates everywhere it's used.
- The photo catalogue (category, orientation, alt text, featured placement) is
  `images-web/manifest.json`, mirrored into `js/album-data.js`. Re-categorizing
  or re-featuring a photo means editing both files identically.
- The father of the bride appears, correctly, only in the Ceremony chapter's
  first "The Arrival" slide and the matching cinematic film scene — nowhere
  else in the album.
