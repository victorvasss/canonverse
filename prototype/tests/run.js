/* Browser smoke test: node tests/run.js
   Uses Playwright's Chromium and an in-memory Firebase mock (no network, no real database). */
const http = require('http'), fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { ({ chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright')); }
const { franchises } = require('../seed-data');

const root = path.join(__dirname, '..', 'public');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
    const f = path.join(root, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
    fs.readFile(f, (err, buf) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(buf);
    });
});

let failed = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failed++; };

(async () => {
    await new Promise((r) => server.listen(0, r));
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|write failed/.test(m.text())) errors.push(m.text()); });
    // block external CDNs; supply the Firebase mock instead
    await page.route(/^(?!http:\/\/127\.0\.0\.1).*/, (r) => r.abort());
    const seed = {};
    Object.entries(franchises).forEach(([id, d]) => { seed['franchises/' + id] = d; });
    await page.addInitScript(`window.__SEED__ = ${JSON.stringify(seed)};`);
    await page.addInitScript({ path: path.join(__dirname, 'firebase-mock.js') });

    await page.goto(url);
    await page.waitForSelector('.franchise-card');
    ok(await page.locator('.franchise-card').count() === Object.keys(franchises).length, 'landing shows a card per franchise');

    // search on landing
    await page.fill('#global-search-input', 'star');
    await page.waitForTimeout(300);
    ok(await page.locator('.franchise-card:not(.hidden)').count() === 1, 'landing search filters to Star Wars');
    await page.fill('#global-search-input', '');
    await page.waitForTimeout(300);

    // open Star Wars (release order default)
    await page.click('.franchise-card[data-franchise="star-wars"]');
    await page.waitForSelector('.timeline-item');
    const swTotal = Object.values(franchises['star-wars'].categories).reduce((n, c) => n + c.media.length, 0);
    ok(await page.locator('.timeline-item').count() === swTotal, `tracker lists all ${swTotal} Star Wars items`);
    const firstTitle = await page.locator('.timeline-item .media-title-clickable').first().textContent();
    ok(/A New Hope/.test(firstTitle), 'release order starts with A New Hope (1977): ' + firstTitle);

    // chronology order grouped by era, in the right era order
    await page.selectOption('#sort-method', 'chronology');
    const eras = await page.locator('.timeline-section h2').allTextContents();
    ok(eras[0].startsWith('The High Republic Era') && eras[eras.length - 1].startsWith('Rise of the First Order'), 'in-universe order groups eras in order: ' + eras.map((e) => e.replace(/\d+$/, '')).join(' > '));
    const firstChron = await page.locator('.timeline-item .media-title-clickable').first().textContent();
    ok(/Young Jedi/.test(firstChron), 'in-universe order starts with the High Republic item');

    // filter
    await page.selectOption('#media-type-filter', 'game');
    ok(await page.locator('.timeline-item').count() === 2, 'type filter: 2 games');
    await page.selectOption('#media-type-filter', '');

    // not signed in -> checkbox refused
    await page.locator('.item-check').first().evaluate((e) => e.click());
    ok(!(await page.locator('.item-check').first().isChecked()), 'checkbox refused when signed out');

    // sign in with Enter key
    await page.fill('#email', 'a@b.com');
    await page.fill('#password', 'secret1');
    await page.press('#password', 'Enter');
    await page.waitForSelector('#welcome-message', { state: 'visible' });
    ok((await page.textContent('#user-email')) === 'a@b.com', 'signed in, welcome message shows email');
    ok(await page.locator('#track-franchise-btn').isVisible(), 'track button visible when signed in');

    // tick 3 items
    for (let i = 0; i < 3; i++) await page.locator('.item-check').nth(i).evaluate((e) => e.click());
    await page.waitForTimeout(100);
    ok(/3\/\d+/.test(await page.textContent('#progress-text')), 'progress text shows 3 done: ' + await page.textContent('#progress-text'));
    let stored = await page.evaluate(() => window.__store.get('users/u-a@b.com'));
    ok(Object.keys(stored.progress).length === 3 && stored.franchiseProgress['star-wars'].completedCount === 3, 'progress + completedCount saved to Firestore');
    // untick one -> exact recount
    await page.locator('.item-check').first().evaluate((e) => e.click());
    stored = await page.evaluate(() => window.__store.get('users/u-a@b.com'));
    ok(stored.franchiseProgress['star-wars'].completedCount === 2 && Object.keys(stored.progress).length === 2, 'untick recounts to 2');

    // expand details + vote
    await page.locator('.media-title-clickable').first().click();
    ok(await page.locator('.timeline-item.expanded').count() === 1, 'details expand');
    const id = await page.locator('.timeline-item.expanded').getAttribute('data-id');
    await page.locator('.timeline-item.expanded .rating-btn[data-rating="soft-canon"]').click();
    await page.waitForTimeout(100);
    const agg = await page.evaluate((i) => window.__store.get('mediaAggregates/' + i), id);
    ok(agg && agg.soft_canon_votes === 1, 'vote stored in aggregate');
    ok(await page.locator('.timeline-item.expanded .rating-btn.selected[data-rating="soft-canon"]').count() === 1, 'vote button active');
    await page.locator('.timeline-item.expanded .rating-btn[data-rating="canon"]').click();
    await page.waitForTimeout(100);
    const agg2 = await page.evaluate((i) => window.__store.get('mediaAggregates/' + i), id);
    ok(agg2.soft_canon_votes === 0 && agg2.canon_votes === 1, 'changing vote moves the count');

    // card view
    await page.click('#view-card-btn');
    ok(await page.locator('.media-card').count() === swTotal, 'card view renders all items');
    await page.screenshot({ path: path.join(__dirname, 'shot-card.png') });
    await page.click('#view-list-btn');

    // track
    await page.click('#track-franchise-btn');
    await page.waitForTimeout(100);
    ok(/Tracking/.test(await page.textContent('#track-franchise-btn')), 'track button toggles');

    // floating sidebar
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(800);
    ok(await page.locator('#progress-sidebar.floating').count() === 1, 'progress box floats after scrolling');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    ok(await page.locator('#progress-sidebar.floating').count() === 0, 'progress box returns on scroll up');

    // profile
    await page.click('#profile-btn');
    await page.waitForSelector('.progress-wheel-card');
    ok(/2 \/ \d+ items/.test(await page.textContent('.progress-wheel-card')), 'profile shows 2 completed');
    await page.screenshot({ path: path.join(__dirname, 'shot-profile.png') });

    // browser back goes to tracker
    await page.goBack();
    await page.waitForSelector('.timeline-item');
    ok(await page.locator('#tracker-page').isVisible(), 'browser Back returns to tracker');

    // clear progress
    page.once('dialog', (d) => d.accept());
    await page.click('#clear-progress-btn');
    await page.waitForTimeout(150);
    stored = await page.evaluate(() => window.__store.get('users/u-a@b.com'));
    ok(Object.keys(stored.progress).length === 0 && stored.franchiseProgress['star-wars'].completedCount === 0, 'clear all progress works');

    // failed write rolls back
    await page.evaluate(() => { window.__FAIL_WRITES__ = true; });
    await page.locator('.item-check').first().evaluate((e) => e.click());
    await page.waitForTimeout(150);
    ok(!(await page.locator('.item-check').first().isChecked()), 'failed save rolls the checkbox back');
    await page.evaluate(() => { window.__FAIL_WRITES__ = false; });

    // franchise w/o data
    await page.goto(url + '#/franchise/doctor-who');
    await page.waitForSelector('#checklist .empty-note');
    ok(/coming soon/.test(await page.textContent('#checklist')), 'unknown franchise shows "coming soon"');

    // other franchises render
    for (const id of ['marvel-cinematic-universe', 'dcu', 'cosmere']) {
        await page.goto(url + '#/franchise/' + id);
        await page.waitForSelector('.timeline-item');
        const n = Object.values(franchises[id].categories).reduce((a, c) => a + c.media.length, 0);
        ok(await page.locator('.timeline-item').count() === n, `${id} renders ${n} items`);
    }

    // logout
    await page.click('#logout-btn');
    await page.waitForSelector('#auth-form', { state: 'visible' });
    ok(true, 'logout shows sign-in form');

    ok(errors.length === 0, 'no JavaScript errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
    await browser.close(); server.close();
    console.log(failed ? `\n${failed} test(s) FAILED` : '\nAll tests passed');
    process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
