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

const adminEmail = "vinaysairam1233@gmail.com";
const adminPassword = "SmartInvitesAdmin123!";

async function createAdmin() {
  console.log("Creating Admin User...");

  let uid;
  try {
    const userRecord = await auth.getUserByEmail(adminEmail);
    console.log(`User already exists with UID: ${userRecord.uid}`);
    console.log(`Updating password...`);
    await auth.updateUser(userRecord.uid, { password: adminPassword });
    uid = userRecord.uid;
  } catch (error) {
    if (error.code === "auth/user-not-found") {
      const userRecord = await auth.createUser({
        email: adminEmail,
        password: adminPassword,
        displayName: "Super Admin",
      });
      uid = userRecord.uid;
      console.log(`Created new Firebase user with UID: ${uid}`);
    } else {
      throw error;
    }
  }

  // Save the admin role to Firestore
  console.log(`Setting role='admin' in Firestore for users/${uid}...`);
  await db.collection("users").doc(uid).set({
    email: adminEmail,
    role: "admin",
    createdAt: new Date().toISOString(),
  }, { merge: true });

  console.log("\n✅ Admin User Setup Complete!");
  console.log("-----------------------------------------");
  console.log(`Email    : ${adminEmail}`);
  console.log(`Password : ${adminPassword}`);
  console.log("-----------------------------------------");
  console.log("You can change this password anytime in the Firebase Console (Authentication tab).");

  process.exit(0);
}

createAdmin().catch(console.error);
