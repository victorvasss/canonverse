import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../environments/environment';

// One Firebase connection for the whole app.
// Components never use this directly: they go through the services.
export const firebaseApp = initializeApp(environment.firebase);
export const db = getFirestore(firebaseApp);
