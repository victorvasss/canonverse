/* Fetches poster links from TMDB for every movie/TV item in seed-data.js.

   1. Get a free key: themoviedb.org > Settings > API  (either the "API Key" or the long "API Read Access Token" works)
   2. Run:   TMDB_KEY=your_key node fetch-posters.js          (Mac/Linux)
             set TMDB_KEY=your_key && node fetch-posters.js   (Windows Command Prompt)
   3. It writes posters.json  { "sw-01": "https://image.tmdb.org/t/p/w500/....jpg", ... }
      and prints every match so you can check them.
   4. Run  node seed.js  again to upload.

   Wrong or missing poster? Put the right link in posters-manual.json
   ({ "sw-03": "https://..." }). Manual entries always win and are never overwritten.
   Games and books are skipped here - add them to posters-manual.json. */
const fs = require('fs');
const path = require('path');
const { franchises } = require('./seed-data');

const KEY = process.env.TMDB_KEY || process.argv[2];
if (!KEY) { console.error('Missing key. Run:  TMDB_KEY=your_key node fetch-posters.js'); process.exit(1); }

const IMG = 'https://image.tmdb.org/t/p/w500';
const isBearer = KEY.length > 40;
const outFile = path.join(__dirname, 'posters.json');
const manualFile = path.join(__dirname, 'posters-manual.json');
const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return {}; } };

async function tmdb(endpoint, params) {
    const url = new URL('https://api.themoviedb.org/3' + endpoint);
    Object.entries(params).forEach(([k, v]) => v && url.searchParams.set(k, v));
    if (!isBearer) url.searchParams.set('api_key', KEY);
    const res = await fetch(url, isBearer ? { headers: { Authorization: 'Bearer ' + KEY } } : undefined);
    if (res.status === 401) throw new Error('TMDB rejected the key (401). Check that you copied it correctly.');
    if (!res.ok) throw new Error('TMDB error ' + res.status);
    return res.json();
}
function pick(results, year, dateField) {
    const withPoster = results.filter((r) => r.poster_path);
    const near = withPoster.find((r) => Math.abs(Number(String(r[dateField] || '').slice(0, 4)) - year) <= 1);
    return near || null;      // no year match -> better to show nothing than a wrong poster
}
async function findPoster(item) {
    const isTv = item.type === 'tv';
    const clean = item.title.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    for (const query of [...new Set([item.title, clean])]) {
        const data = await tmdb(isTv ? '/search/tv' : '/search/movie', { query });
        const hit = pick(data.results || [], item.year, isTv ? 'first_air_date' : 'release_date');
        if (hit) return { url: IMG + hit.poster_path, matched: hit.title || hit.name };
    }
    return null;
}

(async () => {
    const manual = read(manualFile);
    const posters = read(outFile);
    let found = 0, missing = [];
    for (const [fid, f] of Object.entries(franchises)) {
        for (const cat of Object.values(f.categories)) {
            for (const item of cat.media) {
                if (manual[item.id]) continue;
                if (!['movie', 'tv'].includes(item.type)) { console.log(`skip   ${item.id}  ${item.title} (${item.type}: add to posters-manual.json)`); continue; }
                if (posters[item.id]) { found++; continue; }       // already fetched earlier
                try {
                    const hit = await findPoster(item);
                    if (hit) { posters[item.id] = hit.url; found++; console.log(`ok     ${item.id}  ${item.title}  ->  ${hit.matched}`); }
                    else { missing.push(item); console.log(`MISS   ${item.id}  ${item.title}`); }
                } catch (err) { console.error(err.message); process.exit(1); }
                await new Promise((r) => setTimeout(r, 120));      // be polite to the API
            }
        }
    }
    fs.writeFileSync(outFile, JSON.stringify(posters, null, 2));
    console.log(`\nDone: ${found} posters saved to posters.json, ${missing.length} not found.`);
    if (missing.length) console.log('Add links for the MISS items to posters-manual.json, then run node seed.js.');
})();
