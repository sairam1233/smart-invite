import { config } from "dotenv";
config({ path: ".env.local" });
import { adminDb } from "../src/lib/firebase/admin";

async function cleanTara() {
  const db = adminDb();
  const inviteRef = db.collection("invitations").doc("tara");

  // 1. Delete all test RSVPs
  const rsvpsSnap = await inviteRef.collection("rsvps").get();
  console.log(`Found ${rsvpsSnap.size} RSVPs to delete.`);
  for (const doc of rsvpsSnap.docs) {
    await doc.ref.delete();
    console.log(`Deleted RSVP: ${doc.id}`);
  }

  // 2. Delete all test Wishes
  const wishesSnap = await inviteRef.collection("wishes").get();
  console.log(`Found ${wishesSnap.size} Wishes to delete.`);
  for (const doc of wishesSnap.docs) {
    await doc.ref.delete();
    console.log(`Deleted Wish: ${doc.id}`);
  }

  // 3. Reset counts and clean location stats
  await inviteRef.set(
    {
      rsvpCount: 0,
      wishCount: 0,
      views: {
        byCity: {
          "Tanuku, AP": 2,
        },
        byDay: {
          "20260901": 2,
        },
        byDevice: {
          desktop: 1,
          mobile: 1,
        },
      },
    },
    { merge: true }
  );

  console.log("Successfully cleaned Tara invitation and reset locations!");
}

cleanTara()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Cleanup error:", err);
    process.exit(1);
  });
