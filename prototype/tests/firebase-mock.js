/* In-memory stand-in for the Firebase compat SDK, injected into the page for tests. */
(function () {
    const DEL = { __op: 'delete' };
    const store = new Map(Object.entries(window.__SEED__ || {}));
    const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v) && !v.__op;
    function merge(target, patch) {
        for (const [k, v] of Object.entries(patch)) {
            if (v && v.__op === 'delete') delete target[k];
            else if (v && v.__op === 'arrayUnion') { const a = target[k] || []; v.vals.forEach((x) => a.includes(x) || a.push(x)); target[k] = a; }
            else if (v && v.__op === 'arrayRemove') target[k] = (target[k] || []).filter((x) => !v.vals.includes(x));
            else if (isObj(v)) { target[k] = isObj(target[k]) ? target[k] : {}; merge(target[k], v); }
            else target[k] = v;
        }
        return target;
    }
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const snap = (id, data) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : clone(data)) });
    function docRef(col, id) {
        const path = col + '/' + id;
        return {
            path,
            get: async () => snap(id, store.get(path)),
            set: async (data, opts) => {
                if (window.__FAIL_WRITES__) throw new Error('write failed');
                if (opts && opts.merge) store.set(path, merge(clone(store.get(path) || {}), data));
                else store.set(path, merge({}, data));
            }
        };
    }
    function collection(col) {
        return {
            doc: (id) => docRef(col, id),
            where: (field, op, value) => ({
                get: async () => {
                    const docs = [...store.entries()].filter(([p, d]) => p.startsWith(col + '/') && d[field] === value)
                        .map(([p, d]) => snap(p.split('/')[1], d));
                    return { forEach: (fn) => docs.forEach(fn), size: docs.length };
                }
            })
        };
    }
    const firestore = () => ({
        collection,
        runTransaction: async (fn) => fn({
            get: async (ref) => ref.get(),
            set: (ref, data, opts) => ref.set(data, opts)
        })
    });
    firestore.FieldValue = {
        delete: () => DEL,
        arrayUnion: (...vals) => ({ __op: 'arrayUnion', vals }),
        arrayRemove: (...vals) => ({ __op: 'arrayRemove', vals })
    };
    let listeners = [], user = null;
    const emit = () => listeners.forEach((cb) => cb(user));
    const authObj = {
        onAuthStateChanged: (cb) => { listeners.push(cb); setTimeout(() => cb(user), 0); },
        signInWithEmailAndPassword: async (email, pw) => {
            if (pw !== 'secret1') { const e = new Error('bad'); e.code = 'auth/wrong-password'; throw e; }
            user = { uid: 'u-' + email, email }; emit(); return { user };
        },
        createUserWithEmailAndPassword: async (email) => { user = { uid: 'u-' + email, email }; emit(); return { user }; },
        signOut: async () => { user = null; emit(); }
    };
    window.firebase = {
        initializeApp: () => ({}),
        firestore,
        auth: () => authObj
    };
    window.__store = store;
})();
