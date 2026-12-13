# CanonVerse - final version

A canon-media tracker (Star Wars, MCU, DC, Cosmere ...). Plain HTML/CSS/JS + Firebase.

## Folder
- `public/` - the website (index.html, script.js, 9 CSS files). This is what gets hosted.
- `seed-data.js` - the franchise data (eras, media, release dates, in-universe order). Edit this to add content.
- `seed.js` - uploads seed-data.js to Firestore (`npm install`, then `node seed.js`).
- `firestore.rules` - security rules to paste in Firebase console > Firestore > Rules.
- `tests/` - automated browser test (`node tests/run.js`, needs Playwright).

## Run it
1. Firebase console (project canon-media-tracker): enable Authentication > Email/Password, create Firestore, paste `firestore.rules`.
2. Seed the data: put `service-account-key.json` (never share it!) next to seed.js, run `npm install` then `node seed.js`.
3. Open `public/index.html` through a local server (e.g. `npx serve public`) or deploy with `firebase deploy`.

## Posters
1. Free key at themoviedb.org (Settings > API).
2. `TMDB_KEY=your_key node fetch-posters.js` (Windows: `set TMDB_KEY=your_key && node fetch-posters.js`) - writes `posters.json`.
3. Missing/wrong ones (and all games and books): put links in `posters-manual.json`, e.g. `{ "cos-02": "https://..." }`.
4. `node seed.js` to upload. The TMDB credit in the footer is required by their terms - keep it.

## Adding a franchise
Add a block in `seed-data.js` (copy the `cosmere` one), re-run `node seed.js`, and add a card in `public/index.html`
with `data-franchise="<same id>"`.

## Data note
Eras, dates and in-universe order were reconstructed from memory/AI chats - verify them before presenting.
Item ids from your old seed (sw-01 ... sw-21, sw-thr-1/2) were kept, so old progress still matches.
