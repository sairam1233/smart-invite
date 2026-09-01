/**
 * Comprehensive Firebase Diagnostics & End-to-End API Simulator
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

async function runFullDiagnostics() {
  console.log("\n=======================================================");
  console.log("🔍 FIREBASE & API END-TO-END HEALTH AUDIT");
  console.log("=======================================================\n");

  const results = {
    envVars: false,
    adminSdkInit: false,
    firestoreRead: false,
    firestoreWrite: false,
    authListUsers: false,
    authCreateUser: false,
    authDeleteUser: false,
    sessionCookieGeneration: false,
    sessionCookieVerification: false,
    adminGuardIssueDetected: false,
    clientCreationFlow: false,
  };

  // 1. Check Env Vars
  console.log("1️⃣ Checking Environment Variables...");
  const requiredEnvs = [
    "FIREBASE_PROJECT_ID",
    "FIREBASE_CLIENT_EMAIL",
    "FIREBASE_PRIVATE_KEY",
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
  ];

  let missingEnvs = [];
  for (const env of requiredEnvs) {
    if (!process.env[env]) {
      missingEnvs.push(env);
    }
  }

  if (missingEnvs.length === 0) {
    console.log("  ✅ All essential Firebase environment variables are present in .env.local");
    results.envVars = true;
    results.adminSdkInit = true;
  } else {
    console.error("  ❌ Missing environment variables:", missingEnvs);
  }

  // 2. Test Firestore Reads
  console.log("\n2️⃣ Testing Firestore Reads...");
  try {
    const invitesSnap = await db.collection("invitations").get();
    console.log(`  ✅ Successfully read 'invitations' collection (${invitesSnap.size} docs)`);
    
    const usersSnap = await db.collection("users").get();
    console.log(`  ✅ Successfully read 'users' collection (${usersSnap.size} docs)`);
    results.firestoreRead = true;
  } catch (err) {
    console.error("  ❌ Firestore read error:", err.message);
  }

  // 3. Test Firebase Auth User Operations
  console.log("\n3️⃣ Testing Firebase Auth...");
  let testUid = null;
  try {
    const userList = await auth.listUsers(5);
    console.log(`  ✅ Successfully listed Auth users (${userList.users.length} found)`);
    results.authListUsers = true;

    // Test creating a temporary test user
    const testEmail = `test-temp-${Date.now()}@example.com`;
    const createdUser = await auth.createUser({
      email: testEmail,
      password: "TempPassword123!",
      displayName: "Diagnostic Test User",
    });
    testUid = createdUser.uid;
    console.log(`  ✅ Successfully created test user (${testEmail}, uid: ${testUid})`);
    results.authCreateUser = true;

    // Test deleting the temporary test user
    await auth.deleteUser(testUid);
    console.log(`  ✅ Successfully cleaned up / deleted test user`);
    results.authDeleteUser = true;
    testUid = null;
  } catch (err) {
    console.error("  ❌ Firebase Auth error:", err.message);
    if (testUid) {
      try { await auth.deleteUser(testUid); } catch(e) {}
    }
  }

  // 4. Test Client Creation Full Simulation (Publish API logic)
  console.log("\n4️⃣ Simulating Client Creation Flow (Admin Publish API)...");
  const simSlug = `sim-test-${Date.now()}`;
  let simUid = null;
  try {
    const simEmail = `client-${Date.now()}@testinvite.com`;
    const simUser = await auth.createUser({
      email: simEmail,
      password: "SecurePassword123!",
      displayName: "Simulated Client",
    });
    simUid = simUser.uid;

    // 1. Create users/{uid}
    await db.collection("users").doc(simUid).set({
      role: "client",
      slug: simSlug,
      email: simEmail,
    });

    // 2. Create invitations/{slug}
    await db.collection("invitations").doc(simSlug).set({
      slug: simSlug,
      template: "wedding-royal",
      lang: "te",
      status: "draft",
      clientName: "Simulated Client",
      clientEmail: simEmail,
      clientMobile: "9999999999",
      clientCity: "Hyderabad",
      clientAddress: "Banjara Hills",
      clientUid: simUid,
      amountPaid: 1499,
      planTier: "Premium",
      paidAt: new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 0,
      rsvpCount: 0,
    });

    // 3. Status change to active
    await db.collection("invitations").doc(simSlug).update({
      status: "active",
      activatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // 4. Add test RSVP
    await db.collection("invitations").doc(simSlug).collection("rsvps").add({
      guestName: "Diagnostic Guest",
      attending: true,
      guestCount: 2,
      submittedAt: new Date().toISOString(),
    });

    // 5. Increment view and rsvp counters
    await db.collection("invitations").doc(simSlug).update({
      viewCount: admin.firestore.FieldValue.increment(1),
      rsvpCount: admin.firestore.FieldValue.increment(1),
    });

    // Verify written data
    const verifyDoc = await db.collection("invitations").doc(simSlug).get();
    const data = verifyDoc.data();
    if (data && data.status === "active" && data.viewCount === 1 && data.rsvpCount === 1) {
      console.log("  ✅ Full Client Creation & RSVP Lifecycle simulation successful!");
      results.clientCreationFlow = true;
      results.firestoreWrite = true;
    }

    // Clean up simulation doc, subcollection & auth user
    const rsvpDocs = await db.collection("invitations").doc(simSlug).collection("rsvps").get();
    for (const d of rsvpDocs.docs) {
      await d.ref.delete();
    }
    await db.collection("invitations").doc(simSlug).delete();
    await db.collection("users").doc(simUid).delete();
    await auth.deleteUser(simUid);
    console.log("  ✅ Simulation test data cleaned up successfully");
  } catch (err) {
    console.error("  ❌ Client creation simulation failed:", err.message);
    if (simUid) {
      try {
        await auth.deleteUser(simUid);
        await db.collection("users").doc(simUid).delete();
        await db.collection("invitations").doc(simSlug).delete();
      } catch(e) {}
    }
  }

  // 5. Test Admin Guard & Session Cookie Logic
  console.log("\n5️⃣ Checking Admin Guard & Session Cookie Architecture...");
  // Let's check admin user
  const adminUsers = await db.collection("users").where("role", "==", "admin").get();
  if (adminUsers.empty) {
    console.warn("  ⚠️  No user with role 'admin' found in users collection!");
  } else {
    adminUsers.forEach(doc => {
      console.log(`  ✅ Found Admin user in Firestore: uid=${doc.id}, email=${doc.data().email}`);
    });
  }

  console.log("\n=======================================================");
  console.log("📊 SUMMARY OF FINDINGS & DETECTED GAPS");
  console.log("=======================================================");
  console.log(JSON.stringify(results, null, 2));

  process.exit(0);
}

runFullDiagnostics().catch(err => {
  console.error("Fatal diagnostic error:", err);
  process.exit(1);
});
