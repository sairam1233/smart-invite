/**
 * Firebase project verification script
 * Run: node scripts/verify-firebase.js
 * Checks: Firestore connection, invitations collection, Auth users
 */
require("dotenv").config({ path: ".env.local" });
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
}

const db = admin.firestore();
const auth = admin.auth();

async function verify() {
  console.log("\n🔥 Firebase Project Verification");
  console.log("=".repeat(50));
  console.log(`📌 Project ID : ${process.env.FIREBASE_PROJECT_ID}`);
  console.log(`📧 Service Acct: ${process.env.FIREBASE_CLIENT_EMAIL}`);
  
  console.log("\n📦 Checking Firestore...");
  
  // 1. Check invitations collection
  const invitationsSnap = await db.collection("invitations").get();
  console.log(`  ✅ invitations collection: ${invitationsSnap.size} document(s)`);
  
  invitationsSnap.docs.forEach(doc => {
    const d = doc.data();
    console.log(`     - [${doc.id}] status=${d.status}, template=${d.template}, couple=${d.couple?.groom} & ${d.couple?.bride}`);
  });
  
  // 2. Check rsvps subcollection for ram-priya
  const ramPriyaRsvps = await db.collection("invitations/ram-priya/rsvps").get();
  console.log(`\n  📋 ram-priya RSVPs: ${ramPriyaRsvps.size} response(s)`);
  
  // 3. Check users collection
  const usersSnap = await db.collection("users").get();
  console.log(`\n  👥 users collection: ${usersSnap.size} document(s)`);
  usersSnap.docs.forEach(doc => {
    const d = doc.data();
    console.log(`     - [${doc.id}] role=${d.role}, email=${d.email}`);
  });

  console.log("\n🔐 Checking Firebase Auth...");
  const authUsers = await auth.listUsers(10);
  console.log(`  ✅ Auth users: ${authUsers.users.length} user(s)`);
  authUsers.users.forEach(u => {
    console.log(`     - ${u.email} (uid: ${u.uid})`);
  });

  console.log("\n📋 CHECKLIST vs PLAN:");
  const invites = invitationsSnap.docs.map(d => d.data());
  const hasRamPriya = invitationsSnap.docs.some(d => d.id === "ram-priya");
  const ramPriya = hasRamPriya ? invitationsSnap.docs.find(d => d.id === "ram-priya").data() : null;
  
  console.log(`  ${hasRamPriya ? "✅" : "❌"} Seed document ram-priya exists`);
  console.log(`  ${ramPriya?.status === "active" ? "✅" : "❌"} ram-priya status = active (current: ${ramPriya?.status})`);
  console.log(`  ${authUsers.users.length > 0 ? "✅" : "⚠️ "} Firebase Auth has users`);

  console.log("\n⚠️  FIRESTORE RULES:");
  console.log("  Cannot read rules via Admin SDK. These need to be set manually.");
  console.log("  Check: Firebase Console → Firestore → Rules tab");
  console.log("  Required rules: deny all client writes, allow read only for status=active\n");

  console.log("=".repeat(50));
  console.log("✅ Verification complete. All Firestore reads successful.\n");
  
  process.exit(0);
}

verify().catch(err => {
  console.error("❌ Verification failed:", err.message);
  process.exit(1);
});
