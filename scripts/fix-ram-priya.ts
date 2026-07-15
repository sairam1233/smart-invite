import * as admin from 'firebase-admin';

// Initialize Firebase Admin (using default credentials or env vars)
// Since we are running this in the next app dir, let's just initialize it manually using the env vars we know are there.
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const db = admin.firestore();
const auth = admin.auth();

async function run() {
  const email = "ram@example.com";
  const password = "password123";
  const slug = "ram-priya";

  console.log(`Fixing client ${slug}...`);

  // Create or update auth user
  let uid = "";
  try {
    const user = await auth.getUserByEmail(email);
    uid = user.uid;
    await auth.updateUser(uid, { password });
    console.log("Updated existing auth user");
  } catch (e: any) {
    if (e.code === 'auth/user-not-found') {
      const user = await auth.createUser({ email, password, displayName: "Ram Priya" });
      uid = user.uid;
      console.log("Created new auth user");
    } else {
      console.error("Auth error:", e);
      process.exit(1);
    }
  }

  // Update users collection
  await db.collection("users").doc(uid).set({
    role: "client",
    slug,
    email
  }, { merge: true });
  console.log("Updated users collection");

  // Update invitations collection
  await db.collection("invitations").doc(slug).set({
    clientEmail: email,
    clientUid: uid,
    clientCity: "Hyderabad",
    clientMobile: "+91 9876543210",
    clientAddress: "Jubilee Hills",
    amountPaid: 1500,
    planTier: "Premium",
    paidAt: "2026-07-15",
    status: "active"
  }, { merge: true });
  console.log("Updated invitations collection");

  console.log("Done updating ram-priya!");
  process.exit(0);
}

run().catch(console.error);
