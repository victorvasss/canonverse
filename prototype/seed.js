/* Run once from this folder:   npm install && node seed.js
   Needs service-account-key.json (Firebase console > Project settings >
   Service accounts > Generate new private key). NEVER upload or commit that file. */
const admin = require('firebase-admin');
const { franchises } = require('./seed-data');

admin.initializeApp({ credential: admin.credential.cert(require('./service-account-key.json')) });
const db = admin.firestore();

async function seed() {
    for (const [id, data] of Object.entries(franchises)) {
        await db.collection('franchises').doc(id).set(data);   // replaces the whole document
        const count = Object.values(data.categories).reduce((n, c) => n + c.media.length, 0);
        console.log(`Seeded ${id}: ${count} items`);
    }
    console.log('Database seeded successfully!');
}
seed().catch((err) => { console.error(err); process.exit(1); });
