/* ======================================================================
   CanonVerse - main script
   Plain JavaScript + Firebase (compat SDK 9.0.2): Auth + Firestore.

   Firestore layout
     franchises/{id}        { title, posterURL?, bannerURL?, categories: { "<Era>": { order, media: [...] } } }
     users/{uid}            { progress: {mediaId: true}, franchiseProgress: {fid: {completedCount}},
                              trackedFranchises: [fid], canonRatings: {mediaId: "canon"|"soft-canon"|"non-canon"} }
     mediaAggregates/{mediaId} { franchiseId, canon_votes, soft_canon_votes, non_canon_votes }
   ====================================================================== */

const firebaseConfig = {
    apiKey: "AIzaSyDfTMvboDwhKtQ-RYRugiZtwGHL8eleYoM",
    authDomain: "canon-media-tracker.firebaseapp.com",
    projectId: "canon-media-tracker",
    storageBucket: "canon-media-tracker.appspot.com",
    messagingSenderId: "626717642100",
    appId: "1:626717642100:web:84c8e37907d35fb97a3021"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
const FieldValue = firebase.firestore.FieldValue;

// ---------------------------------------------------------------- state
let currentUser = null;
let userData = emptyUserData();      // mirror of users/{uid}
let currentFranchiseId = null;
let currentFranchise = null;         // franchise document data
let currentMedia = [];               // flattened media of the current franchise
let aggregates = {};                 // mediaId -> {canon_votes, soft_canon_votes, non_canon_votes}
let viewMode = 'list';
let currentView = 'landing';         // landing | tracker | profile
let expandedIds = new Set();
let loadToken = 0;                   // guards against out-of-order async loads

const VOTE_FIELD = { 'canon': 'canon_votes', 'soft-canon': 'soft_canon_votes', 'non-canon': 'non_canon_votes' };
const VOTE_LABEL = { 'canon': 'Canon', 'soft-canon': 'Soft canon', 'non-canon': 'Non-canon' };
const TYPE_ICON = { movie: 'fa-film', tv: 'fa-tv', game: 'fa-gamepad', book: 'fa-book' };
const TYPE_LABEL = { movie: 'Movie', tv: 'TV show', game: 'Game', book: 'Book' };

function emptyUserData() {
    return { progress: {}, franchiseProgress: {}, trackedFranchises: [], canonRatings: {} };
}

// ---------------------------------------------------------------- DOM
const $ = (id) => document.getElementById(id);
const el = {
    banner: $('franchise-banner'), landing: $('landing-page'), tracker: $('tracker-page'), profile: $('profile-page'),
    title: $('franchise-title'), checklist: $('checklist'), progress: $('progress'), progressText: $('progress-text'),
    wrapper: $('progress-wrapper'), sidebar: $('progress-sidebar'), trackBtn: $('track-franchise-btn'),
    typeFilter: $('media-type-filter'), sort: $('sort-method'), listBtn: $('view-list-btn'), cardBtn: $('view-card-btn'),
    search: $('global-search-input'), email: $('email'), password: $('password'),
    authForm: $('auth-form'), welcome: $('welcome-message'), userEmail: $('user-email'),
    profileEmail: $('profile-user-email'), profileContainer: $('franchise-progress-container'),
    landingEmpty: $('landing-empty'),
    modal: $('detail-modal'), modalBody: $('modal-body'), modalClose: $('modal-close')};

// ---------------------------------------------------------------- helpers
function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function safeUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '';
}
function toast(message) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = message;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3500);
}
function authErrorText(err) {
    const map = {
        'auth/invalid-email': 'That email address is not valid.',
        'auth/user-not-found': 'No account with that email.',
        'auth/wrong-password': 'Wrong password.',
        'auth/invalid-credential': 'Wrong email or password.',
        'auth/email-already-in-use': 'An account with that email already exists.',
        'auth/weak-password': 'Password must be at least 6 characters.',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
        'auth/network-request-failed': 'Network error. Check your connection.'
    };
    return map[err && err.code] || (err && err.message) || 'Something went wrong.';
}
function debounce(fn, ms) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
function titleCompare(a, b) { return String(a.title).localeCompare(String(b.title)); }
function releaseKey(m) { return String(m.release_date != null ? m.release_date : m.year != null ? m.year : ''); }

// ---------------------------------------------------------------- routing
// #/            landing
// #/franchise/<id>
// #/profile
function go(hash) {
    if (location.hash === hash) route(); else location.hash = hash;
}
function showLandingPage() { go('#/'); }
function showProfilePage() { go('#/profile'); }
function openFranchise(id) { go('#/franchise/' + encodeURIComponent(id)); }

function route() {
    const hash = location.hash || '#/';
    const m = hash.match(/^#\/franchise\/(.+)$/);
    if (m) return enterTracker(decodeURIComponent(m[1]));
    if (hash === '#/profile') return enterProfile();
    return enterLanding();
}
function setView(view) {
    currentView = view;
    el.landing.style.display = view === 'landing' ? 'block' : 'none';
    el.tracker.style.display = view === 'tracker' ? 'block' : 'none';
    el.profile.style.display = view === 'profile' ? 'block' : 'none';
    if (view !== 'tracker') el.banner.style.display = 'none';
    el.search.value = '';
    el.search.placeholder = view === 'landing' ? 'Search for a franchise...'
        : view === 'tracker' ? 'Search this franchise...' : 'Search your franchises...';
    window.scrollTo(0, 0);
    handleScroll();
}
function enterLanding() {
    loadToken++;
    setView('landing');
    applyLandingSearch('');
}
function enterProfile() {
    if (!currentUser) {
        toast('Sign in to see your profile.');
        return go('#/');
    }
    setView('profile');
    renderProfile();
}
async function enterTracker(id) {
    setView('tracker');
    await loadFranchise(id);
}

// ---------------------------------------------------------------- auth
async function handleSignIn() {
    const email = el.email.value.trim(), password = el.password.value;
    if (!email || !password) return toast('Enter email and password.');
    try { await auth.signInWithEmailAndPassword(email, password); el.password.value = ''; }
    catch (err) { toast(authErrorText(err)); }
}
async function handleSignUp() {
    const email = el.email.value.trim(), password = el.password.value;
    if (!email || !password) return toast('Enter email and password.');
    try {
        const cred = await auth.createUserWithEmailAndPassword(email, password);
        await db.collection('users').doc(cred.user.uid).set({ email: cred.user.email }, { merge: true });
        el.password.value = '';
    } catch (err) { toast(authErrorText(err)); }
}
async function handleLogout() {
    try { await auth.signOut(); } catch (err) { toast(authErrorText(err)); }
}
function updateAuthUI() {
    const signedIn = !!currentUser;
    el.authForm.style.display = signedIn ? 'none' : 'flex';
    el.welcome.style.display = signedIn ? 'flex' : 'none';
    el.userEmail.textContent = signedIn ? currentUser.email : '';
    updateTrackButton();
}
async function loadUserData() {
    userData = emptyUserData();
    if (!currentUser) return;
    try {
        const snap = await db.collection('users').doc(currentUser.uid).get();
        if (snap.exists) {
            const d = snap.data();
            userData = {
                progress: d.progress || {},
                franchiseProgress: d.franchiseProgress || {},
                trackedFranchises: d.trackedFranchises || [],
                canonRatings: d.canonRatings || {}
            };
        }
    } catch (err) {
        console.error('Could not load user data', err);
        toast('Could not load your saved progress.');
    }
}

// ---------------------------------------------------------------- franchise loading
function flattenFranchise(data) {
    const out = [];
    const cats = data.categories || {};
    Object.keys(cats).forEach((era) => {
        const cat = cats[era] || {};
        (cat.media || []).forEach((m) => {
            out.push(Object.assign({}, m, { era: m.era || era, eraOrder: typeof cat.order === 'number' ? cat.order : 9999 }));
        });
    });
    return out;
}
async function loadFranchise(id) {
    const token = ++loadToken;
    currentFranchiseId = id;
    currentFranchise = null;
    currentMedia = [];
    aggregates = {};
    expandedIds = new Set();
    el.typeFilter.value = '';
    el.title.textContent = 'Loading...';
    el.checklist.innerHTML = '<p class="empty-note">Loading...</p>';
    el.banner.style.display = 'none';
    updateTrackButton();
    updateProgressUI();
    try {
        const snap = await db.collection('franchises').doc(id).get();
        if (token !== loadToken) return;
        if (!snap.exists) {
            const card = document.querySelector('.franchise-card[data-franchise="' + CSS.escape(id) + '"]');
            el.title.textContent = card ? card.dataset.title : id;
            el.checklist.innerHTML = '<p class="empty-note">This franchise is coming soon - no media has been added yet.</p>';
            return;
        }
        currentFranchise = snap.data();
        currentMedia = flattenFranchise(currentFranchise);
        el.title.textContent = (currentFranchise.title || id) + ' Progress';
        const banner = safeUrl(currentFranchise.bannerURL);
        if (banner) {
            el.banner.style.backgroundImage = 'url("' + banner.replace(/"/g, '%22') + '")';
            el.banner.style.display = 'block';
        }
        // community ratings (best effort)
        try {
            const aggSnap = await db.collection('mediaAggregates').where('franchiseId', '==', id).get();
            if (token !== loadToken) return;
            aggSnap.forEach((d) => { aggregates[d.id] = d.data(); });
        } catch (err) { console.warn('Could not load community ratings', err); }
        renderTimeline();
        updateProgressUI();
        updateTrackButton();
        handleScroll();
    } catch (err) {
        if (token !== loadToken) return;
        console.error(err);
        el.title.textContent = id;
        el.checklist.innerHTML = '<p class="error-note">Could not load this franchise. Check your connection and try again.</p>';
    }
}

// ---------------------------------------------------------------- rendering
function isDone(m) { return !!userData.progress[m.id]; }

function getVisibleMedia() {
    const term = el.search.value.trim().toLowerCase();
    const type = el.typeFilter.value;
    return currentMedia.filter((m) =>
        (!type || m.type === type) &&
        (!term || String(m.title).toLowerCase().includes(term) || String(m.era || '').toLowerCase().includes(term)));
}
function buildGroups(items) {
    // Card view is one flat grid (as in the original design); list view groups by era.
    // Franchises with eraGrouping 'release' (MCU phases) group by era in release order,
    // and show the in-universe order as one flat list.
    const releaseGroups = currentFranchise && currentFranchise.eraGrouping === 'release';
    const groupByEra = viewMode === 'list' &&
        (releaseGroups ? el.sort.value === 'release' : el.sort.value === 'chronology');
    if (groupByEra) {
        const byEra = new Map();
        items.forEach((m) => {
            if (!byEra.has(m.era)) byEra.set(m.era, { heading: m.era, order: m.eraOrder, items: [] });
            byEra.get(m.era).items.push(m);
        });
        const groups = [...byEra.values()].sort((a, b) => a.order - b.order || String(a.heading).localeCompare(b.heading));
        groups.forEach((g) => g.items.sort((a, b) => releaseGroups
            ? releaseKey(a).localeCompare(releaseKey(b)) || titleCompare(a, b)
            : (a.chronology_order ?? 1e9) - (b.chronology_order ?? 1e9) || titleCompare(a, b)));
        return groups;
    }
    const byChronology = el.sort.value === 'chronology';
    const sorted = items.slice().sort((a, b) => byChronology
        ? (releaseGroups ? 0 : a.eraOrder - b.eraOrder) || ((a.chronology_order ?? 1e9) - (b.chronology_order ?? 1e9)) || titleCompare(a, b)
        : releaseKey(a).localeCompare(releaseKey(b)) || titleCompare(a, b));
    return [{ heading: null, items: sorted }];
}
function ratingWidgetHTML(m) {
    const agg = aggregates[m.id] || {};
    const counts = { 'canon': agg.canon_votes || 0, 'soft-canon': agg.soft_canon_votes || 0, 'non-canon': agg.non_canon_votes || 0 };
    const total = counts['canon'] + counts['soft-canon'] + counts['non-canon'];
    const mine = userData.canonRatings[m.id];
    const buttons = Object.keys(VOTE_LABEL).map((v) =>
        '<button type="button" class="rating-btn' + (mine === v ? ' selected' : '') + '" data-rating="' + v + '" data-id="' + esc(m.id) + '"' +
        (currentUser ? '' : ' disabled') + '>' + VOTE_LABEL[v] + '</button>').join('');
    let summary = '<div class="community-rating-summary">No community votes yet.</div>';
    if (total > 0) {
        const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
        summary = '<div class="community-rating-summary">Community: <span class="consensus-value">' + VOTE_LABEL[top] + '</span> ' +
            '<span class="vote-count canon-count">Canon: ' + counts['canon'] + '</span>' +
            '<span class="vote-count soft-canon-count">Soft: ' + counts['soft-canon'] + '</span>' +
            '<span class="vote-count non-canon-count">Non: ' + counts['non-canon'] + '</span></div>';
    }
    const own = mine ? '<span class="current-user-rating">Your rating: <span>' + VOTE_LABEL[mine] + '</span></span>'
        : (currentUser ? '' : '<span class="current-user-rating">Sign in to vote.</span>');
    return '<div class="canon-rating-widget canon-rating" data-id="' + esc(m.id) + '">' + buttons + own + summary + '</div>';
}
function detailsHTML(m) {
    const poster = safeUrl(m.posterPath);
    const meta = [TYPE_LABEL[m.type] || m.type, m.era, m.release_date != null ? 'Released: ' + m.release_date : '']
        .filter(Boolean).map(esc).join(' &middot; ');
    return '<div class="details-content"><div class="details-left">' +
        (poster ? '<img class="details-poster" loading="lazy" alt="Poster of ' + esc(m.title) + '" src="' + esc(poster) + '">' : '<div class="details-poster"></div>') +
        '</div><div class="details-right">' +
        '<div class="details-meta">' + meta + '</div>' +
        '<h4>Plot Summary</h4><p>' + (m.plotSummary ? esc(m.plotSummary) : '<em>No summary yet.</em>') + '</p>' +
        '<h4>Your Canon Rating</h4>' + ratingWidgetHTML(m) + '</div></div>';
}
function checkboxHTML(m) {
    return '<div class="item-checkbox-area"><input class="timeline-checkbox-input item-check" type="checkbox" id="cb-' + esc(m.id) + '" data-id="' + esc(m.id) + '"' +
        (isDone(m) ? ' checked' : '') + ' aria-label="Mark ' + esc(m.title) + ' as consumed"><label class="timeline-checkbox-label" for="cb-' + esc(m.id) + '"></label></div>';
}
const TYPE_ICON_CLASS = { movie: 'fa-clapperboard movie-icon', tv: 'fa-tv tv-icon', game: 'fa-gamepad game-icon', book: 'fa-book book-icon' };
function iconHTML(m) {
    return '<i class="media-icon fa-solid ' + (TYPE_ICON_CLASS[m.type] || 'fa-circle-question') + '" title="' + esc(TYPE_LABEL[m.type] || m.type) + '"></i>';
}
function itemHTML(m) {
    const done = isDone(m) ? ' completed' : '';
    if (viewMode === 'card') {
        const poster = safeUrl(m.posterPath);
        return '<div class="media-card' + done + '" data-id="' + esc(m.id) + '" tabindex="0" role="button" aria-label="Details: ' + esc(m.title) + '">' +            '<div class="media-card-poster">' + (poster ? '<img loading="lazy" alt="Poster of ' + esc(m.title) + '" src="' + esc(poster) + '">' : iconHTML(m)) + '</div>' +
            '<div class="media-card-info"><h4 class="media-card-title">' + esc(m.title) + '</h4>' +
            '<span class="media-card-year">(' + esc(m.year != null ? m.year : 'N/A') + ')</span></div>' +
            checkboxHTML(m) + '</div>';
    }
    return '<div class="timeline-item' + done + (expandedIds.has(m.id) ? ' expanded' : '') + '" data-id="' + esc(m.id) + '">' +
        '<div class="item-main-row"><div class="timeline-year">' + esc(m.inUniverseDate || '—') + '</div>' +
        '<div class="item-content"><h3 class="media-title-clickable" title="Click to expand details">' + esc(m.title) + '</h3>' +
        '<span class="media-info"><span class="media-year-info">(' + esc(m.year != null ? m.year : 'N/A') + ')</span>' + iconHTML(m) + '</span></div>' +
        checkboxHTML(m) + '</div>' +
        '<div class="item-details">' + detailsHTML(m) + '</div></div>';
}
function renderTimeline() {
    if (!currentFranchise) return;
    el.checklist.className = viewMode === 'card' ? 'view-mode-card' : 'view-mode-list';
    const items = getVisibleMedia();
    if (!items.length) {
        el.checklist.innerHTML = '<p class="empty-note">' + (currentMedia.length ? 'Nothing matches your filters.' : 'No media added yet.') + '</p>';
        return;
    }
    if (viewMode === 'card') {
        el.checklist.innerHTML = '<div class="media-card-grid">' + buildGroups(items)[0].items.map(itemHTML).join('') + '</div>';
        return;
    }
    el.checklist.innerHTML = buildGroups(items).map((g) => {
        const heading = g.heading || (viewMode === 'list' ? (el.sort.value === 'chronology' ? 'In-Universe Order' : 'Release Order') : '');
        const body = g.items.map(itemHTML).join('');
        return '<div class="timeline-section"' + (g.heading ? ' data-era="' + esc(g.heading) + '"' : '') + '>' +
            (heading ? '<h2>' + esc(heading) + '</h2>' : '') +
            (viewMode === 'card' ? '<div class="media-card-grid">' + body + '</div>' : body) + '</div>';
    }).join('');
}
function setViewMode(mode) {
    viewMode = mode;
    el.listBtn.classList.toggle('active', mode === 'list');
    el.cardBtn.classList.toggle('active', mode === 'card');
    renderTimeline();
}

// ---------------------------------------------------------------- progress
function completedCount() { return currentMedia.filter(isDone).length; }
function updateProgressUI() {
    const total = currentMedia.length, done = completedCount();
    const pct = total ? Math.round((done / total) * 100) : 0;
    el.progress.style.width = pct + '%';
    el.progressText.textContent = total ? pct + '% Complete (' + done + '/' + total + ')' : '0% Complete';
}
async function handleCheckboxChange(input) {
    const id = input.dataset.id;
    if (!currentUser) {
        input.checked = false;
        return toast('Sign in to track your progress.');
    }
    const checked = input.checked;
    const wasDone = !!userData.progress[id];
    if (checked) userData.progress[id] = true; else delete userData.progress[id];
    const row = input.closest('.timeline-item, .media-card');
    if (row) row.classList.toggle('completed', checked);
    updateProgressUI();
    userData.franchiseProgress[currentFranchiseId] = { completedCount: completedCount() };
    try {
        await db.collection('users').doc(currentUser.uid).set({
            progress: { [id]: checked ? true : FieldValue.delete() },
            franchiseProgress: { [currentFranchiseId]: { completedCount: completedCount() } }
        }, { merge: true });
    } catch (err) {
        console.error(err);
        if (wasDone) userData.progress[id] = true; else delete userData.progress[id];
        userData.franchiseProgress[currentFranchiseId] = { completedCount: completedCount() };
        input.checked = wasDone;
        if (row) row.classList.toggle('completed', wasDone);
        updateProgressUI();
        toast('Could not save. Please try again.');
    }
}
async function clearFranchiseProgress() {
    if (!currentUser) return toast('Sign in first.');
    if (!currentMedia.length) return;
    if (!confirm('Clear all progress for ' + (currentFranchise ? currentFranchise.title : 'this franchise') + '?')) return;
    const previous = Object.assign({}, userData.progress);
    const progressUpdate = {};
    currentMedia.forEach((m) => { progressUpdate[m.id] = FieldValue.delete(); delete userData.progress[m.id]; });
    userData.franchiseProgress[currentFranchiseId] = { completedCount: 0 };
    renderTimeline();
    updateProgressUI();
    try {
        await db.collection('users').doc(currentUser.uid).set({
            progress: progressUpdate,
            franchiseProgress: { [currentFranchiseId]: { completedCount: 0 } }
        }, { merge: true });
    } catch (err) {
        console.error(err);
        userData.progress = previous;
        userData.franchiseProgress[currentFranchiseId] = { completedCount: completedCount() };
        renderTimeline();
        updateProgressUI();
        toast('Could not clear progress. Please try again.');
    }
}

// ---------------------------------------------------------------- tracking a franchise
function isTracked() { return userData.trackedFranchises.includes(currentFranchiseId); }
function updateTrackButton() {
    const show = !!currentUser && !!currentFranchise;
    el.trackBtn.style.display = show ? 'inline-block' : 'none';
    el.trackBtn.classList.toggle('tracking', show && isTracked());
    el.trackBtn.textContent = show && isTracked() ? 'Tracking ✓' : 'Track Franchise';
}
async function toggleTrack() {
    if (!currentUser || !currentFranchiseId) return;
    const was = isTracked();
    el.trackBtn.disabled = true;
    try {
        await db.collection('users').doc(currentUser.uid).set({
            trackedFranchises: was ? FieldValue.arrayRemove(currentFranchiseId) : FieldValue.arrayUnion(currentFranchiseId)
        }, { merge: true });
        userData.trackedFranchises = was
            ? userData.trackedFranchises.filter((x) => x !== currentFranchiseId)
            : userData.trackedFranchises.concat(currentFranchiseId);
    } catch (err) { console.error(err); toast('Could not update tracking.'); }
    el.trackBtn.disabled = false;
    updateTrackButton();
}

// ---------------------------------------------------------------- canon votes
async function handleCanonVote(mediaId, vote) {
    if (!currentUser) return toast('Sign in to vote.');
    if (!VOTE_FIELD[vote]) return;
    const userRef = db.collection('users').doc(currentUser.uid);
    const aggRef = db.collection('mediaAggregates').doc(mediaId);
    const franchiseId = currentFranchiseId;
    try {
        const result = await db.runTransaction(async (tx) => {
            const [uSnap, aSnap] = await Promise.all([tx.get(userRef), tx.get(aggRef)]);
            const old = ((uSnap.exists ? uSnap.data().canonRatings : null) || {})[mediaId];
            const next = old === vote ? null : vote;       // clicking again removes the vote
            const agg = Object.assign({ canon_votes: 0, soft_canon_votes: 0, non_canon_votes: 0 }, aSnap.exists ? aSnap.data() : {});
            if (old && VOTE_FIELD[old]) agg[VOTE_FIELD[old]] = Math.max(0, (agg[VOTE_FIELD[old]] || 0) - 1);
            if (next) agg[VOTE_FIELD[next]] = (agg[VOTE_FIELD[next]] || 0) + 1;
            agg.franchiseId = franchiseId;
            tx.set(aggRef, agg, { merge: true });
            tx.set(userRef, { canonRatings: { [mediaId]: next || FieldValue.delete() } }, { merge: true });
            return { next, agg };
        });
        if (result.next) userData.canonRatings[mediaId] = result.next; else delete userData.canonRatings[mediaId];
        aggregates[mediaId] = result.agg;
        refreshRatingWidget(mediaId);
    } catch (err) {
        console.error(err);
        toast('Could not save your vote.');
    }
}
function refreshRatingWidget(mediaId) {
    const m = currentMedia.find((x) => x.id === mediaId);
    if (!m) return;
    document.querySelectorAll('.canon-rating').forEach((node) => {
        if (node.dataset.id === mediaId) node.outerHTML = ratingWidgetHTML(m);
    });
}

// ---------------------------------------------------------------- details popup (card view)
let lastFocus = null;
function openDetails(id) {
    const m = currentMedia.find((x) => x.id === id);
    if (!m) return;
    lastFocus = document.activeElement;
    el.modalBody.innerHTML = '<h2 id="modal-title">' + esc(m.title) + ' <small>(' + esc(m.year != null ? m.year : 'N/A') + ')</small></h2>' + detailsHTML(m);
    el.modal.style.display = 'flex';
    el.modalClose.focus();
}
function closeDetails() {
    el.modal.style.display = 'none';
    el.modalBody.innerHTML = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
}
function handleVoteClick(e) {
    const vote = e.target.closest('.rating-btn');
    if (vote) handleCanonVote(vote.dataset.id, vote.dataset.rating);
}

// ---------------------------------------------------------------- search
function applyLandingSearch(term) {
    term = term.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll('.franchise-card').forEach((card) => {
        const match = !term || (card.dataset.title || '').toLowerCase().includes(term);
        card.classList.toggle('hidden', !match);
        if (match) visible++;
    });
    el.landingEmpty.style.display = visible ? 'none' : 'block';
}
function handleSearch() {
    const term = el.search.value;
    if (currentView === 'landing') applyLandingSearch(term);
    else if (currentView === 'tracker') renderTimeline();
    else if (currentView === 'profile') renderProfile();
}

// ---------------------------------------------------------------- scroll: floating progress box
function handleScroll() {
    const floating = currentView === 'tracker' && el.wrapper.getBoundingClientRect().top < 70 && window.scrollY > 0;
    if (floating && !el.sidebar.classList.contains('floating')) {
        el.wrapper.style.height = el.sidebar.offsetHeight + 'px';
        el.sidebar.classList.add('floating');
    } else if (!floating && el.sidebar.classList.contains('floating')) {
        el.sidebar.classList.remove('floating');
        el.wrapper.style.height = '';
    }
}

// ---------------------------------------------------------------- profile
async function renderProfile() {
    el.profileEmail.textContent = currentUser ? currentUser.email : '';
    if (!currentUser) return;
    const ids = [...new Set(userData.trackedFranchises.concat(Object.keys(userData.franchiseProgress)))];
    if (!ids.length) {
        el.profileContainer.innerHTML = '<p class="empty-note">You are not tracking any franchise yet. Open one and tap "Track Franchise" or tick some items.</p>';
        return;
    }
    el.profileContainer.innerHTML = '<p>Loading progress...</p>';
    const token = ++loadToken;
    const cards = [];
    for (const id of ids) {
        try {
            const snap = await db.collection('franchises').doc(id).get();
            if (!snap.exists) continue;
            const data = snap.data();
            const total = flattenFranchise(data).length;
            const doneIds = new Set(flattenFranchise(data).map((m) => m.id));
            const done = Object.keys(userData.progress).filter((k) => doneIds.has(k)).length;
            cards.push({ id, title: data.title || id, total, done });
        } catch (err) { console.error(err); }
    }
    if (token !== loadToken || currentView !== 'profile') return;
    const term = el.search.value.trim().toLowerCase();
    const shown = cards.filter((c) => !term || c.title.toLowerCase().includes(term));
    el.profileContainer.innerHTML = shown.length ? shown.map((c) => {
        const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
        return '<div class="progress-wheel-card" data-franchise="' + esc(c.id) + '" tabindex="0">' +
            '<h3>' + esc(c.title) + '</h3>' +
            '<div class="progress-wheel" style="--percentage: ' + pct + '%;"><div class="progress-wheel-text">' + pct + '%</div></div>' +
            '<div class="progress-wheel-counts">' + c.done + ' / ' + c.total + ' items</div></div>';
    }).join('') : '<p class="empty-note">Nothing to show.</p>';
}

// ---------------------------------------------------------------- events
function initializeEventListeners() {
    $('signin-btn').addEventListener('click', handleSignIn);
    $('signup-btn').addEventListener('click', handleSignUp);
    $('logout-btn').addEventListener('click', handleLogout);
    $('profile-btn').addEventListener('click', showProfilePage);
    $('back-btn').addEventListener('click', showLandingPage);
    $('profile-back-btn').addEventListener('click', showLandingPage);
    $('clear-progress-btn').addEventListener('click', clearFranchiseProgress);
    el.trackBtn.addEventListener('click', toggleTrack);
    const title = $('site-title');
    title.addEventListener('click', showLandingPage);
    title.addEventListener('keydown', (e) => { if (e.key === 'Enter') showLandingPage(); });

    [el.email, el.password].forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSignIn(); }));

    el.listBtn.addEventListener('click', () => setViewMode('list'));
    el.cardBtn.addEventListener('click', () => setViewMode('card'));
    el.typeFilter.addEventListener('change', renderTimeline);
    el.sort.addEventListener('change', renderTimeline);
    el.search.addEventListener('input', debounce(handleSearch, 150));

    // landing cards + profile cards
    const openFromCard = (e) => {
        const card = e.target.closest('.franchise-card, .progress-wheel-card');
        if (card && card.dataset.franchise) openFranchise(card.dataset.franchise);
    };
    el.landing.addEventListener('click', openFromCard);
    el.profileContainer.addEventListener('click', openFromCard);
    [el.landing, el.profileContainer].forEach((c) => c.addEventListener('keydown', (e) => { if (e.key === 'Enter') openFromCard(e); }));

    // checklist: delegated events
    el.checklist.addEventListener('change', (e) => {
        if (e.target.classList.contains('item-check')) handleCheckboxChange(e.target);
    });
    el.checklist.addEventListener('click', (e) => {
        const toggle = e.target.closest('.media-title-clickable');
        if (toggle) {
            const item = toggle.closest('.timeline-item');
            const id = item.dataset.id;
            const open = !item.classList.contains('expanded');
            item.classList.toggle('expanded', open);
            if (open) expandedIds.add(id); else expandedIds.delete(id);
            return;
        }
            handleVoteClick(e);
        // card view: clicking a poster (but not its check badge) opens the details popup
            const card = e.target.closest('.media-card');
            if (card && !e.target.closest('.item-checkbox-area')) openDetails(card.dataset.id);
    });
    el.checklist.addEventListener('keydown', (e) => {
        const card = e.target.closest('.media-card');
        if (card && e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openDetails(card.dataset.id); }
    });
    el.modalBody.addEventListener('click', handleVoteClick);
    el.modalClose.addEventListener('click', closeDetails);
    el.modal.addEventListener('click', (e) => { if (e.target === el.modal) closeDetails(); });   // click on the dark backdrop
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.modal.style.display !== 'none') closeDetails(); });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    window.addEventListener('hashchange', route);
}

// ---------------------------------------------------------------- start
initializeEventListeners();
let firstAuthEvent = true;
auth.onAuthStateChanged(async (user) => {
    currentUser = user;
    updateAuthUI();
    await loadUserData();
    if (firstAuthEvent) { firstAuthEvent = false; route(); return; }
    // auth changed while browsing: refresh whatever is on screen
    if (currentView === 'profile') { if (user) renderProfile(); else go('#/'); }
    else if (currentView === 'tracker') { updateTrackButton(); updateProgressUI(); renderTimeline(); }
});
