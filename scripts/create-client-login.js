/**
 * Creates (or gives a new password to) a client's dashboard login and makes their invitation active.
 * The password is typed in the terminal: it is shown as stars and never stored in a file.
 *
 *   node scripts/create-client-login.js <slug> <login id (email form)>
 */
require("dotenv").config({ path: ".env.local", quiet: true });
const fs = require("fs");
const readline = require("readline");
const admin = require("firebase-admin");

const [slug, email] = process.argv.slice(2);
const file = `src/data/clients/${slug}/invite.json`;
if (!slug || !email || !fs.existsSync(file)) {
  console.error("Use: node scripts/create-client-login.js <slug> <login id>  (the invitation must exist in src/data/clients)");
  process.exit(1);
}
const invite = JSON.parse(fs.readFileSync(file, "utf8"));

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});
const db = admin.firestore();
const auth = admin.auth();

function askPassword(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => {
      if (s.includes(question)) process.stdout.write(question + "*".repeat(rl.line.length));
      else if (s === "\r\n" || s === "\n") process.stdout.write(s);
      else process.stdout.write("*".repeat(s.length));
    };
    rl.question(question, (answer) => { rl.close(); resolve(answer.trim()); });
  });
}

async function main() {
  const docRef = db.collection("invitations").doc(slug);
  let existing = await docRef.get();
  const known = await auth.getUserByEmail(email).catch((e) => {
    if (e.code === "auth/user-not-found") return null;
    throw e;
  });
  if (known) {
    const owner = (await db.collection("users").doc(known.uid).get()).data();
    if (owner && (owner.role !== "client" || owner.slug !== slug)) throw new Error("This login ID already belongs to someone else.");
  }
  if (existing.exists && existing.data().clientEmail && existing.data().clientEmail !== email) throw new Error(`This invitation already has the login ID ${existing.data().clientEmail}.`);

  const name = [invite.couple.bride, invite.couple.groom].filter(Boolean).join(" & "); // one name when it is not a wedding
  console.log(`\n  Client   : ${name}\n  Login ID : ${email}\n`);
  let password = "";
  while (password.length < 6) {
    password = await askPassword("  Type the password (6 letters or more) and press Enter: ");
    if (password.length < 6) console.log("  Too short. Firebase needs at least 6 letters.");
  }

  existing = await docRef.get(); // counters may have moved while the password was typed
  const user = known ? await auth.updateUser(known.uid, { password }) : await auth.createUser({ email, password, displayName: name });
  await db.collection("users").doc(user.uid).set({ role: "client", slug, email });

  const now = new Date().toISOString();
  if (existing.exists) await docRef.update({ status: "active", clientEmail: email, clientUid: user.uid, activatedAt: now, updatedAt: now });
  else
    await docRef.set({
      slug, template: invite.template, lang: invite.lang || "en", status: "active",
      clientName: name, clientEmail: email, clientMobile: "", clientCity: "", clientAddress: "", clientUid: user.uid,
      amountPaid: 0, planTier: "Premium", paidAt: "",
      createdAt: now, updatedAt: now, activatedAt: now, viewCount: 0, rsvpCount: 0,
    });
  console.log("\n  DONE. The login is ready and the invitation is active.\n");
}

main().then(() => process.exit(0), (e) => { console.error("\n  NOT DONE:", e.message); process.exit(1); });
