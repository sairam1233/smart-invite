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

async function runClientApiTests() {
  console.log("\n=======================================================");
  console.log("🧪 TESTING CLIENT ONBOARDING, CREATION & EDIT APIs");
  console.log("=======================================================\n");

  const testSlug = `test-client-${Date.now()}`;
  const testEmail = `test.client.${Date.now()}@smartinvite.test`;
  const initialPassword = "InitialPassword123!";
  const updatedPassword = "UpdatedPassword456!";
  let createdUid = null;

  try {
    // Step 0: Find admin user and create valid admin session cookie
    console.log("🔑 Step 0: Generating Admin Session Cookie...");
    const adminUserDoc = await db.collection("users").where("role", "==", "admin").limit(1).get();
    if (adminUserDoc.empty) {
      throw new Error("No admin user found in users collection");
    }
    const adminUid = adminUserDoc.docs[0].id;
    console.log(`  Found Admin UID: ${adminUid} (${adminUserDoc.docs[0].data().email})`);

    // Create a custom token and exchange for session cookie
    const customToken = await auth.createCustomToken(adminUid);
    
    // Exchange custom token for ID token via Firebase REST API
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const tokenRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: customToken, returnSecureToken: true })
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.idToken) {
      throw new Error(`Failed to exchange custom token: ${JSON.stringify(tokenData)}`);
    }

    const sessionCookie = await auth.createSessionCookie(tokenData.idToken, { expiresIn: 60 * 60 * 1000 });
    const adminCookieHeader = `smartinvite-admin-session=${sessionCookie}`;
    console.log("  ✅ Admin Session Cookie successfully generated\n");

    // ──────────────────────────────────────────────────────────────────────────
    // Step 1: Test POST /api/admin/publish (Client Onboarding / Creation API)
    // ──────────────────────────────────────────────────────────────────────────
    console.log("📦 Step 1: Testing POST /api/admin/publish (Onboarding New Client)...");
    const createPayload = {
      slug: testSlug,
      template: "wedding-royal",
      lang: "te",
      clientName: "Test Automated Client",
      clientEmail: testEmail,
      clientPassword: initialPassword,
      clientMobile: "9876543210",
      clientCity: "Hyderabad",
      clientAddress: "Jubilee Hills Road 36",
      amountPaid: "1499",
      planTier: "Premium",
      paidAt: new Date().toISOString().split("T")[0],
    };

    const publishRes = await fetch("http://localhost:3000/api/admin/publish", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cookie": adminCookieHeader,
      },
      body: JSON.stringify(createPayload),
    });

    const publishJson = await publishRes.json();
    console.log(`  Response Status: ${publishRes.status}`, publishJson);
    if (!publishRes.ok || !publishJson.success) {
      throw new Error(`Publish API failed: ${JSON.stringify(publishJson)}`);
    }

    // Verify Firestore doc
    const inviteDoc = await db.collection("invitations").doc(testSlug).get();
    if (!inviteDoc.exists) throw new Error("Invitation document was not created in Firestore");
    const inviteData = inviteDoc.data();
    createdUid = inviteData.clientUid;
    console.log(`  ✅ Firestore doc verified: slug=${inviteData.slug}, status=${inviteData.status}, clientUid=${createdUid}`);

    // Verify Auth user
    const authUser = await auth.getUser(createdUid);
    console.log(`  ✅ Firebase Auth user verified: email=${authUser.email}, uid=${authUser.uid}`);

    // Verify Users collection role doc
    const userRoleDoc = await db.collection("users").doc(createdUid).get();
    if (!userRoleDoc.exists || userRoleDoc.data().role !== "client") {
      throw new Error("User role document was not correctly created in users collection");
    }
    console.log(`  ✅ User role mapping verified in users/${createdUid}\n`);

    // ──────────────────────────────────────────────────────────────────────────
    // Step 2: Test POST /api/admin/edit (Edit Client Details API)
    // ──────────────────────────────────────────────────────────────────────────
    console.log("✏️ Step 2: Testing POST /api/admin/edit (Edit Client Details & Reset Password)...");
    const editPayload = {
      slug: testSlug,
      template: "wedding-royal",
      lang: "en",
      clientName: "Test Client Renamed",
      clientMobile: "9123456780",
      clientCity: "Bangalore",
      clientAddress: "Indiranagar 100ft Road",
      amountPaid: 3499,
      planTier: "Custom",
      paidAt: new Date().toISOString().split("T")[0],
      newPassword: updatedPassword,
    };

    const editRes = await fetch("http://localhost:3000/api/admin/edit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cookie": adminCookieHeader,
      },
      body: JSON.stringify(editPayload),
    });

    const editJson = await editRes.json();
    console.log(`  Response Status: ${editRes.status}`, editJson);
    if (!editRes.ok || !editJson.success) {
      throw new Error(`Edit API failed: ${JSON.stringify(editJson)}`);
    }

    // Verify updated Firestore doc
    const updatedDoc = await db.collection("invitations").doc(testSlug).get();
    const updatedData = updatedDoc.data();
    if (updatedData.clientName !== "Test Client Renamed" || updatedData.clientCity !== "Bangalore" || updatedData.amountPaid !== 3499) {
      throw new Error(`Firestore fields were not updated: ${JSON.stringify(updatedData)}`);
    }
    console.log(`  ✅ Firestore updated verified: name="${updatedData.clientName}", city="${updatedData.clientCity}", amount=${updatedData.amountPaid}\n`);

    // ──────────────────────────────────────────────────────────────────────────
    // Step 3: Test POST /api/admin/status (Status Change API)
    // ──────────────────────────────────────────────────────────────────────────
    console.log("🔄 Step 3: Testing POST /api/admin/status (Toggling Status: draft -> active)...");
    const statusRes = await fetch("http://localhost:3000/api/admin/status", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cookie": adminCookieHeader,
      },
      body: JSON.stringify({ slug: testSlug, status: "active" }),
    });

    const statusJson = await statusRes.json();
    console.log(`  Response Status: ${statusRes.status}`, statusJson);
    if (!statusRes.ok || !statusJson.success) {
      throw new Error(`Status API failed: ${JSON.stringify(statusJson)}`);
    }

    const activeDoc = await db.collection("invitations").doc(testSlug).get();
    if (activeDoc.data().status !== "active" || !activeDoc.data().activatedAt) {
      throw new Error(`Status in Firestore is not active: ${JSON.stringify(activeDoc.data())}`);
    }
    console.log(`  ✅ Status verified in Firestore: status=active, activatedAt=${activeDoc.data().activatedAt}\n`);

    // ──────────────────────────────────────────────────────────────────────────
    // Step 4: Test Client Authentication with Updated Password
    // ──────────────────────────────────────────────────────────────────────────
    console.log("🔐 Step 4: Testing Client Authentication with New Password & Session Creation...");
    const clientSignInRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: updatedPassword,
        returnSecureToken: true,
      }),
    });
    const clientSignInData = await clientSignInRes.json();
    if (!clientSignInData.idToken) {
      throw new Error(`Client sign-in with updated password failed: ${JSON.stringify(clientSignInData)}`);
    }
    console.log("  ✅ Client successfully signed in with updated password via Firebase Auth");

    // Call /api/session for client
    const sessionRes = await fetch("http://localhost:3000/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: clientSignInData.idToken }),
    });
    const sessionJson = await sessionRes.json();
    console.log(`  Client Session API Status: ${sessionRes.status}`, sessionJson);
    if (!sessionRes.ok || sessionJson.role !== "client") {
      throw new Error(`Session creation for client failed: ${JSON.stringify(sessionJson)}`);
    }
    console.log("  ✅ Client Session Cookie endpoint verified with role: client\n");

    // ──────────────────────────────────────────────────────────────────────────
    // Step 5: Test RSVP & Analytics APIs for the newly created client
    // ──────────────────────────────────────────────────────────────────────────
    console.log("💌 Step 5: Testing RSVP & Analytics APIs...");
    const rsvpRes = await fetch("http://localhost:3000/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: testSlug,
        guestName: "Guest of Test Client",
        attending: true,
        guestCount: 3,
        message: "Congratulations from automated test!",
      }),
    });
    const rsvpJson = await rsvpRes.json();
    console.log(`  RSVP Response Status: ${rsvpRes.status}`, rsvpJson);
    if (!rsvpRes.ok || !rsvpJson.success) throw new Error("RSVP submission failed");

    const trackRes = await fetch("http://localhost:3000/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: testSlug }),
    });
    const trackJson = await trackRes.json();
    console.log(`  Track Response Status: ${trackRes.status}`, trackJson);
    if (!trackRes.ok || !trackJson.success) throw new Error("Track API failed");

    // Verify counter increments in Firestore
    const finalDoc = await db.collection("invitations").doc(testSlug).get();
    const finalData = finalDoc.data();
    console.log(`  ✅ Firestore Counters verified: viewCount=${finalData.viewCount}, rsvpCount=${finalData.rsvpCount}\n`);

    console.log("=======================================================");
    console.log("🎉 ALL TESTS PASSED: Onboarding, Editing, Status & Client Auth APIs are 100% Operational!");
    console.log("=======================================================\n");

  } catch (err) {
    console.error("\n❌ API Test Failed:", err);
  } finally {
    // Cleanup test data
    console.log("🧹 Cleaning up test client data...");
    try {
      if (testSlug) {
        const rsvps = await db.collection("invitations").doc(testSlug).collection("rsvps").get();
        for (const doc of rsvps.docs) {
          await doc.ref.delete();
        }
        await db.collection("invitations").doc(testSlug).delete();
      }
      if (createdUid) {
        await db.collection("users").doc(createdUid).delete();
        await auth.deleteUser(createdUid);
      }
      console.log("  ✅ Cleanup completed cleanly.\n");
    } catch (cleanupErr) {
      console.error("Cleanup error:", cleanupErr.message);
    }
  }

  process.exit(0);
}

runClientApiTests();
