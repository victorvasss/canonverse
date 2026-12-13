// Firebase web config for the project "canon-media-tracker".
// This is not a secret: it only tells the app which Firebase project to talk to,
// and it ends up in the public JavaScript of the site anyway.
// Access is protected by the Firestore security rules, not by hiding this config.
// Real secrets (service account keys, TMDB API key) never go into the repo.
export const environment = {
  firebase: {
    apiKey: 'AIzaSyDfTMvboDwhKtQ-RYRugiZtwGHL8eleYoM',
    authDomain: 'canon-media-tracker.firebaseapp.com',
    projectId: 'canon-media-tracker',
    storageBucket: 'canon-media-tracker.appspot.com',
    messagingSenderId: '626717642100',
    appId: '1:626717642100:web:84c8e37907d35fb97a3021',
  },
};
