# 🎄 Jingle Jog

**Live site:** https://tressascott04.github.io/jingle-jog/

A running advent calendar for you and your friends. Jog the day's miles, post a photo, and watch the candy-cane bar fill up.

- **Today**: the day's miles, a button to log your jog, and Today's Stats (candy-cane bar = % of joggers done, green bar with a grumpy coal lump = % not yet)
- **Feed**: everyone's photos, captions and comments
- **My Progress**: Dec 1–24 calendar. Green = jogged, red = missed. Tap a red day to log it late.
- **Accounts**: username + password only. No email needed.

Until you finish setup, the app runs in **demo mode**: data stays on that one device. Sign in as `holly` / `demo` to see sample friends.

---

## Setup (about 15 minutes)

### 1. Create the free Firebase backend
1. Go to <https://console.firebase.google.com> and sign in with any Google account.
2. **Add project** → name it `jingle-jog` → you can turn Google Analytics off → **Create**.
3. In the left menu: **Build → Authentication → Get started → Email/Password → Enable → Save.**
   (The app turns usernames into fake addresses like `tressa@jinglejog.app` behind the scenes. Nothing is ever emailed.)
4. **Build → Firestore Database → Create database** → pick a location near you → **Start in production mode** → Create.
5. In Firestore, open the **Rules** tab, delete what's there, paste everything from `firestore.rules`, and **Publish**.
   - There's no invite code: anyone with the link can join. To require one, follow the comment at the top of the rules and set `requireInvite: true` in `config.js`.
6. Click the ⚙︎ next to **Project Overview → Project settings → Your apps → the `</>` (Web) icon**. Name it `jingle-jog`, skip hosting, **Register app**.
7. Copy the `apiKey`, `authDomain`, `projectId` and `appId` values into `config.js`.

This all fits the free "Spark" plan. Photos are shrunk to about 150 KB and stored in Firestore, so you don't need Firebase Storage (which now needs a paid plan).

### 2. Put it on GitHub Pages
1. On GitHub: **New repository** → name it `jingle-jog` → Public → Create.
2. **Add file → Upload files** → drag in everything from this folder (keep the `icons` folder) → Commit.
3. **Settings → Pages → Source: Deploy from a branch → Branch: `main` / root → Save.**
4. After a minute your site is at `https://YOUR-USERNAME.github.io/jingle-jog/`.
5. Optional, for tidiness: in Firebase **Authentication → Settings → Authorized domains**, add `YOUR-USERNAME.github.io`.

### 3. Add it to your iPhone home screen
Open the link in **Safari** → tap **Share** → **Add to Home Screen** → it's named "Jingle Jog" → **Add**.
The home-screen app keeps its own sign-in, so sign in once more after adding it.

### 4. Invite friends
Send them the link. Each person creates a username and password.

---

## Good to know
- **Forgot password?** Without email there's no reset link. In Firebase → Authentication → Users, delete their account, and in Firestore → `users`, delete their doc. They can then sign up again with the same username. (Their old runs stay in `runs`; delete those too if you want a clean slate.)
- **Editing the miles:** they're in the `MILES` list at the top of `app.js`.
- **Testing other dates:** add `?today=2026-12-15` to the URL.
- **Next year:** delete the `runs`, `photos` and `comments` collections in Firestore (or set `adventYear` in `config.js`).
- The Firebase `apiKey` is safe to publish. Your data is protected by the security rules, not by hiding the key.
