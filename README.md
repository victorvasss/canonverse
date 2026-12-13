# CanonVerse

A tracker for big fictional universes (Star Wars, MCU, DC, Cosmere): tick off the films, shows, games and books you have consumed, see your progress, switch between release order and in-universe order, and vote on what is canon.

**Live:** https://canon-media-tracker.web.app

## Team

| Area | Owner |
|---|---|
| A. Data and accounts (setup, Firebase, auth, services, deployment) | Viktor |
| B. Tracker UI and franchise content | Thanos |
| C. Community (canon votes, profile) | Abdul |
| D. Integrations and quality (TMDB, tests, README, user guide) | Emre |

## Local setup

Requirements: [Node.js](https://nodejs.org/) 24 (LTS), e.g. `nvm install 24`.

```bash
git clone https://github.com/victorvasss/canonverse.git
cd canonverse
npm install
npm start
```

Then open http://localhost:4200.

Other commands:

- `npm test` - run the unit tests
- `npm run build` - production build into `dist/canonverse/browser`

## Deployment

The app is hosted on Firebase Hosting (Firebase project `canon-media-tracker`).
Settings live in `firebase.json` and `.firebaserc`.

```bash
npm install -g firebase-tools   # once per computer
firebase login                  # once, with a Google account that has access to the project
npm run build
firebase deploy --only hosting
```

## Working rules

- `main` always builds and runs.
- One branch per feature (`feature/tracker-list`), merged through a pull request.
- Every pull request needs one approval from another team member.
- API keys and secrets never go into the repo.

## Repository structure

- `src/` - the Angular app
- `prototype/` - the original plain-JavaScript prototype (reference design, franchise seed data, seed script, Firestore rules)
