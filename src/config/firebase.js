import admin from 'firebase-admin';
import { env } from './env.js';

let initialized = false;
export function firebaseApp() {
  if (!initialized) {
    const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey
      })
    });
    initialized = true;
  }
  return admin;
}

