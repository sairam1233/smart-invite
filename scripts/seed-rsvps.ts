import * as admin from 'firebase-admin';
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

async function run() {
  const slug = "ram-priya";
  console.log(`Seeding dummy data for ${slug}...`);

  // Update invitations collection with dummy analytics
  const d = new Date();
  const d1 = new Date(d); d1.setDate(d.getDate() - 0); const k1 = d1.toISOString().split("T")[0].replace(/-/g, "");
  const d2 = new Date(d); d2.setDate(d.getDate() - 1); const k2 = d2.toISOString().split("T")[0].replace(/-/g, "");
  const d3 = new Date(d); d3.setDate(d.getDate() - 2); const k3 = d3.toISOString().split("T")[0].replace(/-/g, "");
  const d4 = new Date(d); d4.setDate(d.getDate() - 3); const k4 = d4.toISOString().split("T")[0].replace(/-/g, "");

  await db.collection("invitations").doc(slug).set({
    viewCount: 1248,
    rsvpCount: 8,
    views: {
      byCity: {
        "Hyderabad": 842,
        "Bengaluru": 215,
        "Mumbai": 110,
        "Chennai": 45,
        "Delhi": 36
      },
      byDevice: {
        "mobile": 1150,
        "desktop": 98
      },
      byDay: {
        [k1]: 42,
        [k2]: 156,
        [k3]: 312,
        [k4]: 85,
      }
    }
  }, { merge: true });
  console.log("Updated analytics");

  // Add dummy RSVPs
  const rsvpsRef = db.collection("invitations").doc(slug).collection("rsvps");
  
  // Clear existing first (optional, but good for testing)
  const existing = await rsvpsRef.get();
  for (const doc of existing.docs) {
    await doc.ref.delete();
  }

  const dummyRsvps = [
    { guestName: "Rahul Sharma", attending: true, guestCount: 2, phone: "+91 9876543210", submittedAt: new Date().toISOString() },
    { guestName: "Sneha Reddy", attending: true, guestCount: 1, phone: "+91 9123456789", submittedAt: new Date(Date.now() - 86400000).toISOString() },
    { guestName: "Amit Kumar", attending: false, guestCount: 0, phone: "+91 9988776655", submittedAt: new Date(Date.now() - 172800000).toISOString() },
    { guestName: "Priya Singh", attending: true, guestCount: 4, phone: "+91 9876512345", submittedAt: new Date(Date.now() - 259200000).toISOString() },
    { guestName: "Vikram & Family", attending: true, guestCount: 3, phone: "+91 9123498765", submittedAt: new Date().toISOString() },
    { guestName: "Neha Gupta", attending: false, guestCount: 0, phone: "+91 9988112233", submittedAt: new Date(Date.now() - 50000000).toISOString() },
    { guestName: "Karthik", attending: true, guestCount: 1, phone: "+91 9876599999", submittedAt: new Date(Date.now() - 100000000).toISOString() },
    { guestName: "Anjali Desai", attending: true, guestCount: 2, phone: "+91 9123411111", submittedAt: new Date(Date.now() - 200000000).toISOString() },
  ];

  for (const rsvp of dummyRsvps) {
    await rsvpsRef.add(rsvp);
  }
  
  console.log(`Added ${dummyRsvps.length} RSVPs`);
  console.log("Done!");
  process.exit(0);
}

run().catch(console.error);
