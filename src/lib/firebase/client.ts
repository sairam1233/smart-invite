"use client";
/**
 * Firebase Web SDK — browser-only, used ONLY for client-side Authentication.
 * Firestore is NEVER accessed from here — all DB work goes through API routes
 * which use the Admin SDK (src/lib/firebase/admin.ts).
 */
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Prevent re-initialising on hot-reload
const clientApp = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);

/** Firebase Auth for client-side sign-in (login page) */
export const clientAuth = getAuth(clientApp);
