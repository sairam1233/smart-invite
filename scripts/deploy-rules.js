/**
 * Deploy Firestore security rules using the Firebase REST API
 * Uses the Admin SDK service account to get an access token, then
 * calls the Firebase Rules API to deploy the rules file.
 * 
 * Run: node scripts/deploy-rules.js
 */
require("dotenv").config({ path: ".env.local" });
const fs = require("fs");
const path = require("path");
const admin = require("firebase-admin");

// Initialize Admin SDK to get access token
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
}

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID;

async function deployRules() {
  console.log(`\n🔐 Deploying Firestore rules to project: ${PROJECT_ID}`);
  
  // Read the rules file
  const rulesPath = path.join(__dirname, "../firestore.rules");
  const rulesContent = fs.readFileSync(rulesPath, "utf-8");
  console.log("📄 Rules file loaded.");

  // Get an access token from the Admin SDK service account
  const token = await admin.app().options.credential.getAccessToken();
  const accessToken = token.access_token;
  
  // Step 1: Create a new ruleset
  console.log("\n📤 Creating ruleset...");
  const createResponse = await fetch(
    `https://firebaserules.googleapis.com/v1/projects/${PROJECT_ID}/rulesets`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source: {
          files: [
            {
              name: "firestore.rules",
              content: rulesContent,
            }
          ]
        }
      }),
    }
  );

  if (!createResponse.ok) {
    const error = await createResponse.text();
    throw new Error(`Failed to create ruleset: ${error}`);
  }

  const ruleset = await createResponse.json();
  const rulesetName = ruleset.name;
  console.log(`  ✅ Ruleset created: ${rulesetName}`);

  // Step 2: Update the Cloud Firestore service to use the new ruleset
  console.log("\n📎 Applying ruleset to Firestore service...");
  const updateResponse = await fetch(
    `https://firebaserules.googleapis.com/v1/projects/${PROJECT_ID}/releases/cloud.firestore`,
    {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        release: {
          name: `projects/${PROJECT_ID}/releases/cloud.firestore`,
          rulesetName: rulesetName,
        }
      }),
    }
  );

  if (!updateResponse.ok) {
    const errText = await updateResponse.text();
    // Try PUT if PATCH fails
    console.log("  ↪️  PATCH failed, trying PUT...");
    const putResponse = await fetch(
      `https://firebaserules.googleapis.com/v1/projects/${PROJECT_ID}/releases/cloud.firestore`,
      {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          release: {
            name: `projects/${PROJECT_ID}/releases/cloud.firestore`,
            rulesetName: rulesetName,
          }
        }),
      }
    );
    if (!putResponse.ok) {
      throw new Error(`Failed to apply ruleset: ${await putResponse.text()}`);
    }
  }

  const release = await updateResponse.json().catch(() => ({}));
  console.log(`  ✅ Firestore rules deployed successfully!`);
  console.log(`\n🎉 DONE! Firestore security rules are now live on ${PROJECT_ID}`);
  console.log("\n📋 Rules summary:");
  console.log("  - invitations/{slug}: READ only if status == 'active'");
  console.log("  - invitations/{slug}/rsvps/{id}: NO client access");
  console.log("  - users/{uid}: NO client access");
  console.log("  - All writes: Admin SDK only (server-side)");
  
  process.exit(0);
}

deployRules().catch(err => {
  console.error("\n❌ Deploy failed:", err.message);
  process.exit(1);
});
