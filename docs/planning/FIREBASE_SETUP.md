# Firebase Setup — Smart Invites
**Status:** 🔴 Not started  
**Estimated time:** 20 min (console steps) + 30 min (code)

> **Context about this file:**  
> Smart Invites currently reads invitation data from JSON files on disk (`src/lib/getInviteData.ts`
> reads `data/customers/*.json`). This works for 1-2 invites but breaks on Vercel (serverless
> filesystem is read-only) and cannot scale. This setup replaces it with **Firebase Firestore** as
> the database. The types in `src/lib/types.ts` stay exactly the same — only the data source changes.
>
> The `.env.local` already has placeholder Firebase keys commented out (lines 13–16). We just need
> to fill them in.

---

## What You Will Do (Summary)

```
Firebase Console (browser, ~15 min)
  Step 1 → Create project
  Step 2 → Enable Firestore database
  Step 3 → Enable Authentication (Email/Password)
  Step 4 → Register web app → get firebaseConfig
  Step 5 → Generate service account key → download JSON

Terminal (I will do this for you once you give me the keys)
  Step 6 → Switch Firebase CLI to your new account
  Step 7 → Install Firebase SDK packages
  Step 8 → Create firebase/ files in src/lib/
  Step 9 → Rewrite getInviteData.ts to read from Firestore
  Step 10 → Add keys to .env.local
  Step 11 → Deploy Firestore security rules
  Step 12 → Seed first test invite
```

---

## Step 1 — Create the Firebase Project

**In your browser:**

1. Go to **https://console.firebase.google.com**
2. Make sure you are logged in with your **new** Firebase account (not the old one)
3. Click the big **"+ Add project"** card
4. **Project name:** type `smart-invites`  
   *(Firebase will auto-suggest `smart-invites-XXXXX` — you can leave the suffix or remove it)*
5. Click **"Continue"**
6. **Google Analytics:** select **"Enable Google Analytics"** → click **"Continue"**
7. **Analytics account:** select **"smart-invite"** (your existing GA account from GA4 setup)  
   *(If you don't see it, select "Create a new account" and name it `smart-invites`)*
8. Click **"Create project"**
9. Wait ~30 seconds → click **"Continue"** when it says "Your new project is ready"

---

## Step 2 — Enable Firestore Database

*(You should now be inside the Firebase project dashboard)*

1. In the **left sidebar**, click **"Build"** → click **"Firestore Database"**
2. Click **"Create database"**
3. **Security rules:** select **"Start in production mode"** → click **"Next"**  
   *(We will add proper rules later — production mode means nothing is readable/writable by default, which is safe)*
4. **Cloud Firestore location:** select **`asia-south1 (Mumbai)`**  
   *(Closest to India = fastest for your clients)*
5. Click **"Enable"**
6. Wait ~20 seconds. You'll see an empty Firestore console.

---

## Step 3 — Enable Authentication (Email/Password)

1. In the left sidebar, click **"Build"** → **"Authentication"**
2. Click **"Get started"**
3. Under **"Sign-in providers"**, click **"Email/Password"**
4. Toggle **"Email/Password"** to **ON** (the first toggle, not "Email link")
5. Click **"Save"**

---

## Step 4 — Register the Web App (Get firebaseConfig)

1. Click the **gear icon** (⚙️) in the top-left next to "Project Overview" → **"Project settings"**
2. Scroll down to **"Your apps"** section
3. Click the **`</>`** icon (Web app)
4. **App nickname:** type `Smart Invites Web`
5. **Firebase Hosting:** leave unchecked (we use Vercel, not Firebase Hosting)
6. Click **"Register app"**
7. You will see a code block like this — **copy the entire `firebaseConfig` object:**

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "smart-invites-xxxxx.firebaseapp.com",
  projectId: "smart-invites-xxxxx",
  storageBucket: "smart-invites-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
  measurementId: "G-XXXXXXX"
};
```

8. Click **"Continue to console"**

> ⚠️ **Send me this `firebaseConfig` block.** I need all 7 values inside it.

---

## Step 5 — Generate Service Account Key (Admin SDK)

The Admin SDK is used server-side (API routes, admin dashboard) to write to Firestore securely.

1. Go to **"Project settings"** (gear icon ⚙️ → Project settings)
2. Click the **"Service accounts"** tab at the top
3. You'll see **"Firebase Admin SDK"** with Node.js selected — leave it on Node.js
4. Click **"Generate new private key"**
5. A warning dialog appears — click **"Generate key"**
6. A JSON file downloads automatically (e.g. `smart-invites-firebase-adminsdk-xxxxx.json`)
7. **Open that file in Notepad** — you'll see something like:

```json
{
  "type": "service_account",
  "project_id": "smart-invites-xxxxx",
  "private_key_id": "abc123",
  "private_key": "-----BEGIN RSA PRIVATE KEY-----\nMIIEo...\n-----END RSA PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@smart-invites-xxxxx.iam.gserviceaccount.com",
  "client_id": "123456789",
  ...
}
```

> ⚠️ **Send me these 3 values from that JSON file:**
> - `project_id`
> - `private_key` (the entire long string including `-----BEGIN RSA PRIVATE KEY-----`)
> - `client_email`
>
> ⚠️ **IMPORTANT:** Never commit this JSON file to Git. Delete it after you've sent me the 3 values.

---

## Step 6 — Switch Firebase CLI to Your New Account

*(I will run this in terminal once you confirm — just showing you what will happen)*

```bash
# Add your new Firebase account to the CLI (keeps old account too)
firebase login:add

# OR if you want to completely switch:
firebase logout
firebase login

# Then link this project
firebase use --add
# → Select your new project "smart-invites-xxxxx" from the list
# → Give it an alias: "default"
```

---

## What I Need From You (Checklist)

Before I can do anything in the terminal, paste me these values:

```
1. firebaseConfig.apiKey         = AIzaSy...
2. firebaseConfig.authDomain     = smart-invites-xxxxx.firebaseapp.com
3. firebaseConfig.projectId      = smart-invites-xxxxx
4. firebaseConfig.storageBucket  = smart-invites-xxxxx.appspot.com
5. firebaseConfig.messagingSenderId = 123456789
6. firebaseConfig.appId          = 1:123456789:web:abc123

7. service_account.project_id    = smart-invites-xxxxx
8. service_account.private_key   = -----BEGIN RSA PRIVATE KEY-----\nMII...
9. service_account.client_email  = firebase-adminsdk-xxxxx@smart-invites-xxxxx.iam.gserviceaccount.com
```

---

## What I Will Do After You Give Me the Keys

### Files I will create:

**`src/lib/firebase/admin.ts`** — Admin SDK (server only, never sent to browser)
```ts
// Uses project_id, private_key, client_email
// Used by: API routes, admin dashboard
```

**`src/lib/firebase/client.ts`** — Web SDK (browser only, Auth only)
```ts
// Uses the public firebaseConfig
// Used by: /login page client-side Auth
```

**`src/lib/firebase/invitations.ts`** — Typed Firestore helpers
```ts
getInvite(slug)        // read one invite
listInvites()          // read all (admin only)
upsertInvite(data)     // write/update
setStatus(slug, status) // draft → active → expired
```

### Files I will modify:

**`src/lib/getInviteData.ts`** — Replace file system reads with Firestore reads  
**`.env.local`** — Fill in Firebase keys (uncomment the placeholders)

### Files I will create fresh:

**`firestore.rules`** — Security rules:
```
- Public: can read invitations WHERE status == "active" only
- Clients: can read their own RSVPs (matched by clientUid)
- Admin: all access (via Admin SDK, not client SDK — bypasses rules)
- Everyone: can write to rsvps subcollection only (rate-limited in API)
```

### Seed data:
I will create a test invite document in Firestore so you can verify the page loads correctly.

---

## After Setup — What Changes for You

| Before | After |
|--------|-------|
| Add client = create JSON file in `data/customers/` | Add client = fill form in `/admin/new` → saves to Firestore |
| Edit invite = edit JSON file | Edit invite = use `/admin/edit/[slug]` |
| View tracking = not possible | View tracking = automatic (per-visit counter) |
| RSVP = not built | RSVP = submits to Firestore, you get email alert |
| Client login = fake (no real auth) | Client login = real Firebase Auth |

---

## Status Tracker

- [ ] Step 1 — Firebase project created
- [ ] Step 2 — Firestore enabled (asia-south1)
- [ ] Step 3 — Auth enabled (Email/Password)
- [ ] Step 4 — Web app registered, firebaseConfig copied
- [ ] Step 5 — Service account key generated, 3 values extracted
- [ ] Step 6 — Firebase CLI switched to new account
- [ ] Step 7 — Firebase packages installed (`npm install firebase firebase-admin`)
- [ ] Step 8 — `src/lib/firebase/` files created
- [ ] Step 9 — `getInviteData.ts` rewritten to use Firestore
- [ ] Step 10 — `.env.local` keys filled in + Vercel env vars set
- [ ] Step 11 — `firestore.rules` deployed
- [ ] Step 12 — First invite seeded, page loads from Firestore ✅
