/**
 * Firestore seed script — Phase 1 verify
 * Run: node scripts/seed-firestore.js
 */
require("dotenv").config({ path: ".env.local" });

const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

// ── Init Admin SDK ────────────────────────────────────────────────────────────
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

// ── Load ram-priya.json ───────────────────────────────────────────────────────
const dataPath = path.join(__dirname, "../src/data/customers/ram-priya.json");
const ramPriya = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

// ── Add SaaS metadata fields (not in JSON yet) ────────────────────────────────
ramPriya.status = "active";
ramPriya.createdAt = new Date().toISOString();
ramPriya.updatedAt = new Date().toISOString();
ramPriya.viewCount = 0;
ramPriya.rsvpCount = 0;

// ── Write to Firestore ────────────────────────────────────────────────────────
async function seed() {
  console.log("🔥 Connecting to Firestore project:", process.env.FIREBASE_PROJECT_ID);

  // Check if already exists
  const existing = await db.collection("invitations").doc("ram-priya").get();
  if (existing.exists) {
    console.log("⚠️  Document 'ram-priya' already exists — updating...");
  }

  await db.collection("invitations").doc("ram-priya").set(ramPriya, { merge: true });

  console.log("✅ Seeded: invitations/ram-priya");
  console.log("   slug:", ramPriya.slug);
  console.log("   template:", ramPriya.template);
  console.log("   status:", ramPriya.status);
  console.log("\n✅ Phase 1 Verify: open http://localhost:3000/invite/wedding-royal/ram-priya");

  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
