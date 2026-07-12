/**
 * Firebase Admin SDK — server-only singleton.
 * NEVER import this in client components or pages that run in the browser.
 * Used by: API routes, admin dashboard server components.
 */
import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

let _app: App | undefined;

function getAdminApp(): App {
  if (getApps().length > 0) return getApps()[0]!;
  _app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // The private key is stored with literal \n in the env var — replace them.
      privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    }),
  });
  return _app;
}

/** Firestore Admin instance — for all server-side DB reads/writes */
export const adminDb = () => getFirestore(getAdminApp());

/** Auth Admin instance — for creating/verifying users server-side */
export const adminAuth = () => getAuth(getAdminApp());
