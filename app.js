// Jingle Jog — advent running calendar for you and your friends
const CFG = window.JJ_CONFIG || {};

// ---------- calendar data ----------
const MILES = [1, 3, 1, 2, 3.5, 1, 2.5, 1, 4.5, 2, 1, 3, 1, 5, 2, 2.5, 1, 3.5, 1, 6, 2, 3, 1, 3];
const PLANS = {
  classic: { name: 'Classic', mult: 1, em: '🎄', blurb: 'The advent calendar miles' }
};
const milesFor = day => MILES[day - 1];
const num = m => String(Math.round(m * 10) / 10);
const planTotal = () => MILES.reduce((a, m) => a + m, 0);

// ---------- dates ----------
function nowDate() {
  const p = new URLSearchParams(location.search).get('today'); // ?today=2026-12-10 for testing
  if (p) { const [y, m, d] = p.split('-').map(Number); return new Date(y, m - 1, d, 12); }
  return new Date();
}
const YEAR = CFG.adventYear || nowDate().getFullYear();
function advent() {
  const n = nowDate();
  if (n.getFullYear() < YEAR || (n.getFullYear() === YEAR && n.getMonth() < 11)) return { status: 'before', day: 0 };
  if (n.getFullYear() > YEAR || n.getDate() > 24) return { status: 'after', day: 24 };
  return { status: 'during', day: n.getDate() };
}
const dayDate = d => new Date(YEAR, 11, d);
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayLabel = d => `${WD[dayDate(d).getDay()]}, Dec ${d}`;

// ---------- small helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ---------- profile badges: pattern + two Christmas colors ----------
const BADGE_COLORS = { red: '#c8202f', green: '#1f6a47', navy: '#1c2a5c', gold: '#c9a227', purple: '#4b1f6f', white: '#ffffff' };
const BADGE_COLOR_NAMES = { red: 'Red', green: 'Green', navy: 'Navy', gold: 'Gold', purple: 'Royal purple', white: 'White' };
const BADGE_PATTERNS = { solid: 'Solid', stripes: 'Stripes', dots: 'Polka dots', checks: 'Checkers' };
const BADGE_PRESETS = [
  { p: 'solid', a: 'red', b: 'white' }, { p: 'stripes', a: 'red', b: 'white' }, { p: 'dots', a: 'green', b: 'white' },
  { p: 'checks', a: 'navy', b: 'white' }, { p: 'solid', a: 'purple', b: 'gold' }, { p: 'stripes', a: 'green', b: 'gold' },
  { p: 'dots', a: 'navy', b: 'gold' }, { p: 'checks', a: 'red', b: 'green' }, { p: 'solid', a: 'green', b: 'gold' },
  { p: 'dots', a: 'purple', b: 'white' }, { p: 'stripes', a: 'navy', b: 'red' }, { p: 'checks', a: 'gold', b: 'white' }
];
const hashKey = key => { let h = 0; for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const randomBadge = () => ({ ...BADGE_PRESETS[Math.floor(Math.random() * BADGE_PRESETS.length)] });
const badgeOf = uid => { const u = (typeof S !== 'undefined' && S.users.find(x => x.uid === uid)) || (S.profile && S.profile.uid === uid ? S.profile : null);
  const b = u && u.avatar; return b && BADGE_COLORS[b.a] && BADGE_PATTERNS[b.p] ? b : BADGE_PRESETS[hashKey(uid) % BADGE_PRESETS.length]; };
function badgeCSS(b) {
  const A = BADGE_COLORS[b.a], B = BADGE_COLORS[b.b] || '#ffffff';
  const light = b.a === 'white' || b.a === 'gold';
  const ink = light ? 'color:#1d2a24' : 'color:#fff';
  const ring = b.a === 'white' ? ';box-shadow:inset 0 0 0 2px #e3dccd' : '';
  if (b.p === 'stripes') return `background:repeating-linear-gradient(45deg,${A} 0 5px,${B} 5px 10px);${ink};text-shadow:0 0 3px ${light ? '#fff' : 'rgba(0,0,0,.75)'}${ring}`;
  if (b.p === 'dots') return `background:radial-gradient(circle,${B} 2.2px,transparent 2.8px) 0 0/9px 9px,${A};${ink};text-shadow:0 0 3px ${light ? '#fff' : 'rgba(0,0,0,.6)'}${ring}`;
  if (b.p === 'checks') return `background:conic-gradient(${A} 25%,${B} 0 50%,${A} 0 75%,${B} 0) 0 0/12px 12px;${ink};text-shadow:0 0 3px ${light ? '#fff' : 'rgba(0,0,0,.75)'}${ring}`;
  return `background:${A};${ink}${ring}`;
}
const avStyle = uid => badgeCSS(badgeOf(uid));
const colorFor = uid => { const b = badgeOf(uid); return b.a === 'white' ? BADGE_COLORS[b.b === 'white' ? 'red' : b.b] : BADGE_COLORS[b.a]; };
function ago(ts) {
  const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm';
  if (s < 86400) return Math.floor(s / 3600) + 'h';
  return Math.floor(s / 86400) + 'd';
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#c8202f', '#fff', '#2f9e55', '#f2b84b'];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % 4];
    c.style.animationDelay = Math.random() * .5 + 's'; c.style.animationDuration = 1.4 + Math.random() + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 3000);
  }
}
(function snow() {
  const box = $('#snow');
  for (let i = 0; i < 28; i++) {
    const f = document.createElement('div'); f.className = 'flake';
    const s = 3 + Math.random() * 4; f.style.width = f.style.height = s + 'px';
    f.style.left = Math.random() * 100 + 'vw';
    f.style.animationDuration = 9 + Math.random() * 10 + 's';
    f.style.animationDelay = -Math.random() * 18 + 's';
    box.appendChild(f);
  }
})();

// Shrink a photo so it fits in the database (about 100–250 KB)
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const max = 1000; let { width: w, height: h } = img;
      const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
      let q = .75, out = cv.toDataURL('image/jpeg', q);
      while (out.length > 700000 && q > .3) { q -= .1; out = cv.toDataURL('image/jpeg', q); }
      resolve(out);
    };
    img.onerror = () => reject(new Error("Couldn't read that photo."));
    img.src = url;
  });
}

// ---------- backend: Firebase ----------
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const emailFor = u => `${u.toLowerCase().replace(/ /g, '_')}@jinglejog.app`; // never emailed; just lets Firebase use usernames

async function firebaseBackend(cfg) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')
  ]);
  const app = initializeApp(cfg); const auth = A.getAuth(app); const db = F.getFirestore(app);
  await A.setPersistence(auth, A.browserLocalPersistence);
  const getProfile = async uid => { const s = await F.getDoc(F.doc(db, 'users', uid)); return s.exists() ? { uid, ...s.data() } : null; };
  const nice = e => {
    const c = (e && e.code) || '';
    if (c.includes('email-already-in-use')) return 'That name is taken. Try adding an initial.';
    if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'Wrong name or password.';
    if (c.includes('weak-password')) return 'Password needs at least 6 characters.';
    if (c.includes('too-many-requests')) return 'Too many tries. Wait a minute and try again.';
    if (c.includes('network')) return 'No connection. Check your internet.';
    return e.message || 'Something went wrong.';
  };
  return {
    mode: 'firebase',
    onAuth(cb) {
      A.onAuthStateChanged(auth, async u => {
        if (!u) return cb(null);
        try { const p = await getProfile(u.uid); if (p) cb(p); } catch (e) { cb(null); }
      });
    },
    async signUp(username, password, invite, plan) {
      let cred;
      try { cred = await A.createUserWithEmailAndPassword(auth, emailFor(username), password); }
      catch (e) { throw new Error(nice(e)); }
      try {
        await F.setDoc(F.doc(db, 'users', cred.user.uid), { username, login: username, plan, avatar: randomBadge(), invite: invite || '', createdAt: Date.now() });
      } catch (e) {
        await cred.user.delete().catch(() => {});
        throw new Error(CFG.requireInvite ? "That invite code isn't right." : nice(e));
      }
      return getProfile(cred.user.uid);
    },
    async signIn(username, password) {
      try { const c = await A.signInWithEmailAndPassword(auth, emailFor(username), password); return getProfile(c.user.uid); }
      catch (e) { throw new Error(nice(e)); }
    },
    signOut: () => A.signOut(auth),
    setPlan: (uid, plan) => F.updateDoc(F.doc(db, 'users', uid), { plan }),
    setAvatar: (uid, avatar) => F.updateDoc(F.doc(db, 'users', uid), { avatar }),
    setName: (uid, username, login) => F.updateDoc(F.doc(db, 'users', uid), login ? { username, login } : { username }),
    subscribe(cb, uid) {
      const data = { users: [], runs: [], comments: [], friendships: [], kudos: [] };
      const map = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
      const offs = [
        F.onSnapshot(F.query(F.collection(db, 'friendships'), F.where('users', 'array-contains', uid)), s => { data.friendships = map(s); cb({ ...data }); }),
        F.onSnapshot(F.collection(db, 'users'), s => { data.users = map(s).map(u => ({ ...u, uid: u.id })); cb({ ...data }); }),
        F.onSnapshot(F.collection(db, 'runs'), s => { data.runs = map(s); cb({ ...data }); }),
        F.onSnapshot(F.collection(db, 'comments'), s => { data.comments = map(s); cb({ ...data }); }),
        F.onSnapshot(F.collection(db, 'kudos'), s => { data.kudos = map(s); cb({ ...data }); })
      ];
      return () => offs.forEach(f => f());
    },
    async saveRun(r) {
      const id = `${r.uid}_${r.day}`;
      if (r.photo) await F.setDoc(F.doc(db, 'photos', id), { uid: r.uid, data: r.photo });
      else await F.deleteDoc(F.doc(db, 'photos', id)).catch(() => {});
      await F.setDoc(F.doc(db, 'runs', id), {
        uid: r.uid, username: r.username, day: r.day, miles: r.miles, caption: r.caption || '',
        hasPhoto: !!r.photo, createdAt: Date.now()
      });
    },
    async deleteRun(id) {
      await F.deleteDoc(F.doc(db, 'photos', id)).catch(() => {});
      await F.deleteDoc(F.doc(db, 'runs', id));
    },
    async getPhoto(id) { const s = await F.getDoc(F.doc(db, 'photos', id)); return s.exists() ? s.data().data : null; },
    addComment: (runId, c) => F.addDoc(F.collection(db, 'comments'), { runId, ...c, createdAt: Date.now() }),
    async requestFriend(me, other) {
      const users = [me, other].sort();
      await F.setDoc(F.doc(db, 'friendships', users.join('_')), { users, requester: me, status: 'pending', createdAt: Date.now() });
    },
    acceptFriend: id => F.updateDoc(F.doc(db, 'friendships', id), { status: 'accepted' }),
    removeFriend: id => F.deleteDoc(F.doc(db, 'friendships', id)),
    giveKudos: (runId, uid, username, type) => F.setDoc(F.doc(db, 'kudos', `${runId}_${uid}`), { runId, uid, username, type, createdAt: Date.now() }),
    removeKudos: id => F.deleteDoc(F.doc(db, 'kudos', id))
  };
}

// ---------- backend: demo (this device only) ----------
function demoBackend() {
  const KEY = 'jj-demo-v1', SKEY = 'jj-demo-session';
  const listeners = new Set(); let authCb = () => {};
  let db = null; try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!db) { db = seed(); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  function seed() {
    const today = Math.max(advent().day, 1);
    const friends = [['holly', 'classic'], ['rudy', 'classic'], ['noel', 'classic'], ['ivy', 'classic'], ['jasper', 'classic']];
    const caps = ['Frosty but done ❄️', 'Hot cocoa earned ☕️', 'Legs = jingle bells', 'Treadmill counts!', 'Ran past the tree lot 🎄', 'Sleigh-ed it', ''];
    const d = { users: {}, runs: {}, comments: {}, photos: {}, friendships: {} };
    const fr = (a, b, requester, status) => { const users = ['u-' + a, 'u-' + b].sort(); d.friendships[users.join('_')] = { id: users.join('_'), users, requester: 'u-' + requester, status, createdAt: Date.now() }; };
    fr('holly', 'rudy', 'holly', 'accepted'); fr('holly', 'noel', 'noel', 'accepted'); fr('holly', 'ivy', 'ivy', 'pending'); fr('holly', 'jasper', 'holly', 'pending');
    friends.forEach(([n, plan], i) => {
      d.users['u-' + n] = { username: n, plan, password: 'demo' };
      for (let day = 1; day <= today; day++) {
        const skip = (day + i) % 4 === 0 || (day === today && i % 2 === 1);
        if (skip) continue;
        const id = `u-${n}_${day}`;
        d.runs[id] = { id, uid: 'u-' + n, username: n, day, miles: milesFor(day, plan), caption: caps[(day + i) % caps.length], hasPhoto: false, createdAt: Date.now() - (today - day) * 86400000 - i * 3600000 };
      }
    });
    const first = Object.keys(d.runs).sort((a, b) => d.runs[b].createdAt - d.runs[a].createdAt)[0];
    if (first) d.comments.c1 = { id: 'c1', runId: first, uid: 'u-holly', username: 'holly', text: 'Go go go! 🦌', createdAt: Date.now() - 1800000 };
    return d;
  }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('Demo storage is full'); } };
  const snap = () => ({
    users: Object.entries(db.users).map(([uid, u]) => ({ uid, username: u.username, plan: u.plan, avatar: u.avatar })),
    runs: Object.values(db.runs), comments: Object.values(db.comments), kudos: Object.values(db.kudos || {}),
    friendships: Object.values(db.friendships || {}).filter(f => f.users.includes(localStorage.getItem(SKEY)))
  });
  const emit = () => { persist(); const s = snap(); listeners.forEach(f => f(s)); };
  const profile = uid => db.users[uid] ? { uid, username: db.users[uid].username, login: db.users[uid].login || uid.slice(2), plan: db.users[uid].plan } : null;
  const wait = v => new Promise(r => setTimeout(() => r(v), 120));
  return {
    mode: 'demo',
    onAuth(cb) { authCb = cb; cb(profile(localStorage.getItem(SKEY))); },
    async signUp(username, password, invite, plan) {
      const uid = 'u-' + username.toLowerCase();
      if (db.users[uid]) throw new Error('That name is taken. Try adding an initial.');
      if (password.length < 6) throw new Error('Password needs at least 6 characters.');
      db.users[uid] = { username, plan, password, avatar: randomBadge() };
      db.friendships = db.friendships || {};
      if (db.users['u-holly']) { const users = ['u-holly', uid].sort(); db.friendships[users.join('_')] = { id: users.join('_'), users, requester: 'u-holly', status: 'pending', createdAt: Date.now() }; }
      emit();
      localStorage.setItem(SKEY, uid); return wait(profile(uid));
    },
    async signIn(username, password) {
      const uid = 'u-' + username.toLowerCase(); const u = db.users[uid];
      if (!u || u.password !== password) throw new Error('Wrong name or password. (Demo friends use "demo")');
      localStorage.setItem(SKEY, uid); return wait(profile(uid));
    },
    async signOut() { localStorage.removeItem(SKEY); authCb(null); },
    async setPlan(uid, plan) { db.users[uid].plan = plan; emit(); },
    async setAvatar(uid, avatar) { db.users[uid].avatar = avatar; emit(); },
    async setName(uid, username, login) { db.users[uid].username = username; if (login) db.users[uid].login = login; emit(); },
    subscribe(cb) { listeners.add(cb); cb(snap()); return () => listeners.delete(cb); },
    async saveRun(r) {
      const id = `${r.uid}_${r.day}`;
      if (r.photo) db.photos[id] = r.photo; else delete db.photos[id];
      db.runs[id] = { id, uid: r.uid, username: r.username, day: r.day, miles: r.miles, caption: r.caption || '', hasPhoto: !!r.photo, createdAt: Date.now() };
      emit(); return wait();
    },
    async deleteRun(id) { delete db.runs[id]; delete db.photos[id]; emit(); },
    async getPhoto(id) { return db.photos[id] || null; },
    async addComment(runId, c) { const id = 'c' + Date.now(); db.comments[id] = { id, runId, ...c, createdAt: Date.now() }; emit(); },
    async requestFriend(me, other) { const users = [me, other].sort(); const id = users.join('_'); db.friendships[id] = { id, users, requester: me, status: 'pending', createdAt: Date.now() }; emit(); },
    async acceptFriend(id) { db.friendships[id].status = 'accepted'; emit(); },
    async removeFriend(id) { delete db.friendships[id]; emit(); },
    async giveKudos(runId, uid, username, type) { db.kudos = db.kudos || {}; const id = `${runId}_${uid}`; db.kudos[id] = { id, runId, uid, username, type, createdAt: Date.now() }; emit(); },
    async removeKudos(id) { delete db.kudos[id]; emit(); },
    reset() { localStorage.removeItem(KEY); localStorage.removeItem(SKEY); location.reload(); }
  };
}

// ---------- app state ----------
let api;
const S = { profile: null, users: [], runs: [], comments: [], friendships: [], kudos: [], tab: 'today', authMode: 'signin', signupPlan: 'classic', loaded: false };
const drafts = {};
const photoCache = {};
let unsub = null;

const myRuns = () => S.runs.filter(r => S.profile && r.uid === S.profile.uid);
const myRunFor = d => myRuns().find(r => r.day === d);

// ---------- kudos ----------
const CANE_SM = '<svg viewBox="0 0 24 40" width="13" height="22"><path d="M7 37V13a6 6 0 0112 0v3" fill="none" stroke="#9b1a1a" stroke-width="8.5" stroke-linecap="round"/><path d="M7 37V13a6 6 0 0112 0v3" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M7 37V13a6 6 0 0112 0v3" fill="none" stroke="#d42a2a" stroke-width="6" stroke-dasharray="3.2 3.2"/></svg>';
const GREEN_SM = '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="10" fill="#5ea832" stroke="#3f7d1f" stroke-width="1.5"/><circle cx="8.5" cy="10.5" r="2.6" fill="#fff"/><circle cx="15.5" cy="10.5" r="2.6" fill="#fff"/><circle cx="9" cy="11" r="1.2" fill="#1d2a24"/><circle cx="16" cy="11" r="1.2" fill="#1d2a24"/></svg>';
const ICICLE_SM = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M2 3.5h20c-.6 1.6-1.8 2.4-2.9 2.6L17.6 13l-1.5-6.4-1.9 14.6L12 6.7l-1.9 10.6L8.3 6.6 6.6 15.2 5.1 6.1C3.8 5.9 2.6 5 2 3.5z" fill="#cfeaf8" stroke="#6fb3d6" stroke-width="1.2" stroke-linejoin="round"/><path d="M4 4.6h16" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><circle cx="14.2" cy="22" r="1" fill="#8cc8e6"/></svg>';
const KUDOS = [['santa', '🎅', 'Santa'], ['reindeer', '🦌', 'Reindeer'], ['cane', CANE_SM, 'Candy cane'], ['icicle', ICICLE_SM, 'Icicle'], ['grinch', GREEN_SM, 'Grinch']];
function kudosRow(r) {
  const ks = S.kudos.filter(k => k.runId === r.id);
  const mine = ks.find(k => k.uid === S.profile.uid);
  const names = ks.map(k => k.uid === S.profile.uid ? 'You' : nameOf(k.uid, k.username));
  return `<div class="kudos">${KUDOS.map(([k, em, label]) => { const n = ks.filter(x => x.type === k).length;
      return `<button class="kd ${mine && mine.type === k ? 'on' : ''}" data-act="kudos" data-run="${esc(r.id)}" data-type="${k}" aria-label="Give ${label} kudos">${em}${n ? `<span>${n}</span>` : ''}</button>`; }).join('')}</div>
    ${names.length ? `<div class="kd-who">Kudos from ${esc(names.slice(0, 3).join(', '))}${names.length > 3 ? ` and ${names.length - 3} more` : ''}</div>` : ''}`;
}

// ---------- friends ----------
const otherOf = f => f.users.find(u => u !== S.profile.uid);
const nameOf = (uid, fallback) => (S.users.find(u => u.uid === uid) || {}).username || fallback || 'a jogger';
const friendIds = () => new Set(S.friendships.filter(f => f.status === 'accepted').map(otherOf));
const visibleIds = () => new Set([S.profile.uid, ...friendIds()]);
const stable = () => { const v = visibleIds(); return S.users.filter(u => v.has(u.uid)); };
const incoming = () => S.friendships.filter(f => f.status === 'pending' && f.requester !== S.profile.uid);
const outgoing = () => S.friendships.filter(f => f.status === 'pending' && f.requester === S.profile.uid);

async function boot() {
  const ready = CFG.firebase && CFG.firebase.apiKey && !/^PASTE/.test(CFG.firebase.apiKey);
  try { api = ready ? await firebaseBackend(CFG.firebase) : demoBackend(); }
  catch (e) { $('#app').innerHTML = `<div class="spinner">Couldn't connect to Firebase.<br>Check config.js.</div>`; console.error(e); return; }
  api.onAuth(p => setProfile(p));
}
function setProfile(p) {
  S.profile = p;
  if (unsub) { unsub(); unsub = null; }
  if (p) {
    S.loaded = false;
    unsub = api.subscribe(d => {
      Object.assign(S, d, { loaded: true });
      const me = S.users.find(u => u.uid === S.profile.uid); if (me) S.profile = { ...S.profile, ...me };
      render();
      if ($('#friends-sheet')) renderFriends();
      checkWorkshopSurprise();
      checkFinale();
    }, p.uid);
  }
  render();
}

// ---------- icons ----------
const ICON = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 5h-2l3 5h-2l3 5H7l3-5H8l3-5H9z"/><path d="M12 17v4"/></svg>',
  feed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>',
  progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8.5 15l2 2 4-4"/></svg>',
  gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  friends: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M19 8v6M16 11h6"/></svg>',
  santa: '<svg width="36" height="40" viewBox="0 0 36 40"><path d="M7 15 Q12 2 25 4 Q31 6 32 14 Z" fill="#d42a2a" stroke="#fff" stroke-width="1.5"/><circle cx="31" cy="15" r="3.6" fill="#fff"/><rect x="5" y="13" width="24" height="6" rx="3" fill="#fff"/><circle cx="17" cy="23" r="8" fill="#f6c9a6"/><path d="M8 24 Q8 37 17 38 Q26 37 26 24 Q22 30 17 29 Q12 30 8 24 Z" fill="#fff" stroke="#e6e0d6" stroke-width="1"/><circle cx="14" cy="22" r="1.4" fill="#2b2b30"/><circle cx="20" cy="22" r="1.4" fill="#2b2b30"/><circle cx="17" cy="25.5" r="1.8" fill="#e46a6a"/><circle cx="11.5" cy="25" r="1.4" fill="#f29c9c" opacity=".8"/><circle cx="22.5" cy="25" r="1.4" fill="#f29c9c" opacity=".8"/></svg>',
  coal: '<svg width="38" height="34" viewBox="0 0 38 34"><path d="M6 12 L13 4 L24 3 L33 9 L36 20 L30 30 L17 32 L6 28 L2 19 Z" fill="#2b2b30" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M11 9 L17 7 M27 22 L31 18" stroke="#55555e" stroke-width="2" stroke-linecap="round"/><path d="M11 14 L16 16 M27 14 L22 16" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="14.5" cy="18.5" r="2" fill="#fff"/><circle cx="23.5" cy="18.5" r="2" fill="#fff"/><path d="M14 26 Q19 22 24 26" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="10.5" cy="22.5" r="1.6" fill="#e05656" opacity=".7"/><circle cx="27.5" cy="22.5" r="1.6" fill="#e05656" opacity=".7"/></svg>',
  cane: '<svg width="24" height="40" viewBox="0 0 24 40"><path d="M7 37V13a6 6 0 0112 0v3" fill="none" stroke="#9b1a1a" stroke-width="8.5" stroke-linecap="round"/><path d="M7 37V13a6 6 0 0112 0v3" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M7 37V13a6 6 0 0112 0v3" fill="none" stroke="#d42a2a" stroke-width="6" stroke-dasharray="3.2 3.2"/></svg>'
};

// ---------- render ----------
function render() {
  const app = $('#app');
  // keep typed comment + focus across live updates
  const focused = document.activeElement && document.activeElement.id;
  const sel = focused && document.activeElement.selectionStart;

  if (!S.profile) { app.innerHTML = authView(); return; }
  app.innerHTML = `
    ${api.mode === 'demo' ? '<div class="demo-banner">DEMO MODE · data stays on this device · see README to go live</div>' : ''}
    <header class="top">
      <div class="logo">Jingle Jog<small>${S.tab === 'today' ? 'Today' : S.tab === 'feed' ? 'The Sleigh Feed' : 'My Progress'}</small></div>
      <div class="top-btns">
        <button class="icon-btn" data-act="friends" aria-label="Friends">${ICON.friends}${incoming().length ? `<span class="badge">${incoming().length}</span>` : ''}</button>
        <button class="icon-btn" data-act="settings" aria-label="Settings">${ICON.gear}</button>
      </div>
    </header>
    <main>${!S.loaded ? '<div class="empty">Loading…</div>' : S.tab === 'today' ? todayView() : S.tab === 'feed' ? feedView() : progressView()}</main>
    <nav class="tabs"><div class="inner">
      <span class="bump" aria-hidden="true"><i></i></span>
      ${[['progress', 'My Progress'], ['today', 'Today'], ['feed', 'Feed']].map(([k, l]) => k === 'today'
        ? `<button class="tab-mid ${S.tab === k ? 'on' : ''}" data-tab="today">${ICON.today}${l}</button>`
        : `<button class="${S.tab === k ? 'on' : ''}" data-tab="${k}">${ICON[k]}${k === 'feed' && S.tab !== 'feed' && newFeedCount() ? '<span class="tab-dot"></span>' : ''}${l}</button>`).join('')}
    </div></nav>`;
  if (S.tab === 'feed') loadPhotos();
  if (focused) { const el = document.getElementById(focused); if (el) { el.focus(); try { el.setSelectionRange(sel, sel); } catch (e) {} } }
}

function authView() {
  const up = S.authMode === 'signup';
  return `<div class="auth">
    <div class="logo">Jingle Jog</div>
    <div class="tag">24 days · 24 jogs · one merry crew</div>
    <div class="panel">
      <div class="seg">
        <button class="${!up ? 'on' : ''}" data-auth="signin">Sign in</button>
        <button class="${up ? 'on' : ''}" data-auth="signup">Create account</button>
      </div>
      <form id="auth-form" autocomplete="on">
        <div class="field"><label>Display name</label><input name="username" autocapitalize="words" autocorrect="off" spellcheck="false" autocomplete="username" placeholder="${up ? 'What friends will see, e.g. Tressa' : 'Your display name'}" required></div>
        <div class="field"><label>Password</label><input name="password" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" required ${up ? 'minlength="6"' : ''}></div>
        ${up && api.mode === 'firebase' && CFG.requireInvite ? `<div class="field"><label>Invite code</label><input name="invite" autocapitalize="characters" autocorrect="off" required placeholder="From whoever invited you"></div>` : ''}
        <div class="err" id="auth-err"></div>
        <button class="btn btn-green" type="submit">${up ? 'Join the jog 🎄' : 'Sign in'}</button>
      </form>
      ${api.mode === 'demo' ? `<div class="demo-note">Demo mode: create any account, or sign in as <b>holly</b> / <b>demo</b>.</div>` : `<div class="demo-note">No email needed. Remember your password — ask the organizer if you forget it.</div>`}
    </div>
  </div>`;
}

function planCards(current, act) {
  return `<div class="plans">${Object.entries(PLANS).map(([k, p]) => `
    <button type="button" class="plan-card ${current === k ? 'on' : ''}" data-act="${act}" data-plan="${k}">
      <span class="em">${p.em}</span><span><b>${p.name}</b><span>${p.blurb} · ${num(planTotal(k))} mi total</span></span>
    </button>`).join('')}</div>`;
}

function todayView() {
  const A = advent(); const plan = 'classic';
  let hero;
  if (A.status === 'before') {
    const days = Math.ceil((dayDate(1) - nowDate()) / 86400000);
    hero = `<div class="card hero"><div class="day">Countdown</div><div class="miles">${days}<span> days</span></div><div>until Day 1 · ${num(milesFor(1, plan))} mi</div></div>`;
  } else if (A.status === 'after') {
    const done = myRuns().length;
    hero = `<div class="card hero"><div class="day">Advent complete 🎁</div><div class="miles">${done}<span>/24 days</span></div><div>${num(myRuns().reduce((a, r) => a + r.miles, 0))} miles jogged. Merry Christmas!</div>
      <button class="link-btn" data-act="log">Log a missed day</button></div>`;
  } else {
    const d = A.day; const mine = myRunFor(d);
    hero = mine ? `<div class="card hero hero-done">
      <div class="day">DAY ${d} · ${WDL[dayDate(d).getDay()].toUpperCase()}, DEC ${d}</div>
      <div class="done-line"><b>✓ ${num(mine.miles)} mi</b><span>Jogged today. Nice work!</span></div>
      <button class="link-btn" data-act="log" data-day="${d}">Edit today or log another day</button>
    </div>` : `<div class="card hero">
      <div class="day">DAY ${d} · ${WDL[dayDate(d).getDay()].toUpperCase()}, DEC ${d}</div>
      <div class="miles">${num(milesFor(d, plan))}<span> mi</span></div>
      <button class="btn btn-white" data-act="log" data-day="${d}">Log today's jog</button>
      <button class="link-btn" data-act="log" data-day="${Math.max(1, d - 1)}">Log a past day</button>
    </div>`;
  }

  // today's stats
  const statDay = A.status === 'before' ? 0 : A.day;
  const crew = stable();
  const total = crew.length;
  const doneUids = new Set(S.runs.filter(r => r.day === statDay).map(r => r.uid));
  const doneN = crew.filter(u => doneUids.has(u.uid)).length;
  const hasFriends = total > 1;
  const magic = hasFriends && statDay > 0 && doneN === total;
  const pct = total ? Math.round(doneN / total * 100) : 0;
  const pos = p => Math.min(96, Math.max(4, p));
  const chips = crew.slice().sort((a, b) => (doneUids.has(b.uid) - doneUids.has(a.uid)) || a.username.localeCompare(b.username))
    .map(u => `<span class="chip ${doneUids.has(u.uid) ? 'done' : 'not'}">${doneUids.has(u.uid) ? '✓ ' : ''}${esc(u.username)}</span>`).join('');

  const reqs = incoming();
  const reqBanner = '';
  const head = `<div class="h2row"><h2>Santa's Stable: Reindeer Roundup${A.status === 'after' ? ' · Day 24' : ''}</h2></div>`;
  const addRow = hasFriends ? `<div class="af-row"><button class="add-friend" data-act="friends">+ Add a friend</button></div>` : '';
  const stats = magic ? `${reqBanner}${head}
    <div class="card magic">
      ${magicScene()}
      <div class="magic-txt"><b>The whole stable is ready to fly!</b><span>All ${total} reindeer jogged ${A.status === 'after' ? 'on Day 24' : 'today'}. ✨</span></div>
      <div class="chips">${chips}</div>
    </div>${addRow}` : `${reqBanner}${head}
    <div class="card">
      <div class="stat-head"><b>${doneN} of ${total}</b><span>joggers done${statDay ? ` · Day ${statDay}` : ''}</span></div>
      <div class="bar-row">
        <div class="bar-label"><span>🎅 Jogged</span><span>${pct}%</span></div>
        <div class="track"><div class="fill cane" style="width:${pct}%"></div><div class="thumb" style="left:${pos(pct)}%">${ICON.santa}</div></div>
      </div>
      <div class="bar-row">
        <div class="bar-label"><span>🪨 Not yet <em>· the grinch is winning</em></span><span>${100 - pct}%</span></div>
        <div class="track"><div class="fill grinch" style="width:${100 - pct}%"></div><div class="thumb" style="left:${pos(100 - pct)}%">${ICON.coal}</div></div>
      </div>
      <div class="chips">${chips}</div>
      ${hasFriends ? '' : `<button class="btn btn-ghost empty-stable" data-act="friends">Your stable is just you so far. Add a friend 🦌</button>`}
    </div>${addRow}`;

  // my quick numbers
  const elapsed = A.day;
  const myDone = myRuns().filter(r => r.day <= elapsed).length;
  const miles = myRuns().reduce((a, r) => a + (r.miles || 0), 0);
  let streak = 0; for (let d = elapsed; d >= 1; d--) { if (myRunFor(d)) streak++; else if (d === elapsed && A.status === 'during') continue; else break; }
  const mini = `<h2>You</h2><div class="mini">
    <div><b>${myDone}/${elapsed || 0}</b><span>Days</span></div>
    <div><b>${num(miles)}</b><span>Miles</span></div>
    <div><b>${streak}🔥</b><span>Streak</span></div></div>`;

  const reqCards = reqs.length ? `<div class="req-top">
    <div class="req-title">🦌 Friend request${reqs.length > 1 ? 's' : ''} (${reqs.length})</div>
    ${reqs.map(f => { const uid = otherOf(f); return `<div class="req-row"><div class="av sm" style="${avStyle(uid)}">${esc(nameOf(uid)[0] || '?').toUpperCase()}</div>
      <span class="req-name"><b>${esc(nameOf(uid))}</b> wants to join your stable</span>
      <button class="mini-btn ok" data-act="accept-friend" data-id="${esc(f.id)}">Accept</button>
      <button class="mini-btn" data-act="remove-friend" data-id="${esc(f.id)}" data-msg="Request declined">Decline</button></div>`; }).join('')}
  </div>` : '';
  return reqCards + hero + stats + mini;
}

function progressView() {
  const A = advent(); const plan = 'classic';
  const first = dayDate(1).getDay();
  let cells = WD.map(w => `<div class="wd">${w[0]}</div>`).join('');
  for (let i = 0; i < first; i++) cells += '<div></div>';
  let missed = 0, done = 0;
  for (let d = 1; d <= 24; d++) {
    const run = myRunFor(d);
    let cls = 'future';
    if (run) { cls = 'done'; done++; }
    else if (d < A.day || (A.status === 'after')) { cls = 'missed'; missed++; }
    else if (d === A.day && A.status === 'during') cls = 'today';
    const canLog = A.status !== 'before' && d <= A.day;
    const tag = canLog ? 'button' : 'div';
    cells += `<${tag} class="cell ${cls}" ${canLog ? `data-act="log" data-day="${d}"` : ''}><span class="d">${d}</span><span class="m">${num(milesFor(d, plan))} mi</span></${tag}>`;
  }
  cells += `<div class="cell xmas"><span class="d">25</span><span class="m">🎄</span></div>`;
  const miles = myRuns().reduce((a, r) => a + (r.miles || 0), 0);
  return `<div class="mini">
      <div><b style="color:var(--done)">${done}</b><span>Jogged</span></div>
      <div><b style="color:var(--miss)">${missed}</b><span>Missed</span></div>
      <div><b>${num(miles)}</b><span>of ${num(planTotal(plan))} mi</span></div>
    </div>
    <h2>December ${YEAR}</h2>
    <div class="card"><div class="cal">${cells}</div>
      <div class="legend"><span><i style="background:var(--done)"></i>Jogged</span><span><i style="background:var(--miss)"></i>Missed</span><span><i style="border:2px solid var(--gold)"></i>Today</span></div>
    </div>
    <p style="text-align:center;color:var(--muted);font-weight:700;font-size:14px;margin-top:14px">Tap a red day to log a run you forgot.</p>
    ${finishedAll(recapStats()) || A.status === 'after' ? `<button class="btn recap-btn" data-act="recap">${finishedAll(recapStats()) ? '🏆 See your Santa-approved finish' : '🎁 See your Jingle Jog recap'}</button>` : ''}
    <h2>${workshopUnlocked() ? "🔓 Secret level: Santa's Workshop" : "The road to Santa's sleigh"}</h2>
    ${workshopUnlocked() ? workshopMap() : poleMap()}`;
}

function poleMap() {
  const GOAL = planTotal();
  const total = uid => S.runs.filter(r => r.uid === uid).reduce((a, r) => a + (r.miles || 0), 0);
  const C = 170, R = 118, A0 = 90, SWEEP = 320;            // start at the bottom, travel clockwise
  const pt = f => { const a = (A0 + SWEEP * Math.min(1, Math.max(0, f))) * Math.PI / 180; return [C + R * Math.cos(a), C + R * Math.sin(a)]; };
  const arc = (f0, f1) => { const [x0, y0] = pt(f0), [x1, y1] = pt(f1); const big = (f1 - f0) * SWEEP > 180 ? 1 : 0; return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${big} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const mine = total(S.profile.uid), f = Math.min(1, mine / GOAL);
  const [rx, ry] = pt(f), [sx, sy] = pt(1), [bx, by] = pt(0);
  const ticks = [10, 20, 30, 40, 50].map(m => { const [x, y] = pt(m / GOAL); const [lx, ly] = [C + (x - C) * 1.2, C + (y - C) * 1.2];
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#fff" stroke="#9fb9c8" stroke-width="1.5"/><text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" class="tick">${m}</text>`; }).join('');
  const fids = friendIds();
  const friends = placeDots(S.users.filter(u => fids.has(u.uid)), pt, u => total(u.uid) / GOAL, [rx, ry])
    .map(({ u, x, y }) => friendDot(u, x, y, total(u.uid))).join('');
  const left = Math.max(0, GOAL - mine);
  return `<div class="card map-card">
    <svg viewBox="0 0 340 340" class="pole-map" role="img" aria-label="Your reindeer has traveled ${num(mine)} of ${num(GOAL)} miles toward Santa's sleigh">
      <defs><radialGradient id="ice" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe5f2"/></radialGradient></defs>
      <circle cx="${C}" cy="${C}" r="165" fill="url(#ice)"/>
      <circle cx="${C}" cy="${C}" r="70" fill="none" stroke="#b9d6e6" stroke-dasharray="2 5"/>
      <circle cx="${C}" cy="${C}" r="150" fill="none" stroke="#b9d6e6" stroke-dasharray="2 5"/>
      <text x="${C - 95}" y="${C - 40}" class="deco">🌲</text><text x="${C + 70}" y="${C + 70}" class="deco">🌲</text><text x="${C + 62}" y="${C - 62}" class="deco">❄️</text><text x="${C - 88}" y="${C + 62}" class="deco">🏔️</text>
      <rect x="${C - 4}" y="${C - 34}" width="8" height="44" rx="3" fill="#fff" stroke="#d42a2a" stroke-width="1"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${C - 4}" y="${C - 30 + i * 9}" width="8" height="4" fill="#d42a2a"/>`).join('')}
      <circle cx="${C}" cy="${C - 37}" r="6" fill="#f2b84b"/>
      <text x="${C}" y="${C + 26}" text-anchor="middle" class="pole">NORTH POLE</text>
      <path d="${arc(0, 1)}" fill="none" stroke="#9fb9c8" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 10"/>
      ${f > 0.001 ? `<path d="${arc(0, f)}" fill="none" stroke="#d42a2a" stroke-width="7" stroke-linecap="round"/>` : ''}
      ${ticks}
      <text x="${bx.toFixed(1)}" y="${(by + 22).toFixed(1)}" text-anchor="middle" class="tick">START</text>
      <text x="${sx.toFixed(1)}" y="${(sy + 9).toFixed(1)}" text-anchor="middle" class="sleigh">🛷</text>
      <text x="${(sx + 20).toFixed(1)}" y="${(sy - 8).toFixed(1)}" text-anchor="middle" class="sleigh-s">🎅</text>
      ${friends}
      <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="17" fill="#fff" stroke="#d42a2a" stroke-width="3"/>
      <text x="${rx.toFixed(1)}" y="${(ry + 7).toFixed(1)}" text-anchor="middle" class="deer">🦌</text>
    </svg>
    <div class="map-cap">${left > 0 ? `<b>${num(mine)} of ${num(GOAL)} mi</b> · ${num(left)} mi to Santa's sleigh` : `<b>You reached Santa's sleigh! 🎉</b>`}</div>
    ${fids.size ? `<div class="map-note">Dots are your friends' reindeer.</div>` : ''}
  </div>`;
}

// ---------- secret easter egg: Santa's Workshop ----------
const WORKSHOP_UNLOCK = 53.5, WORKSHOP_GOAL = 120;
const myTotal = () => myRuns().reduce((a, r) => a + (r.miles || 0), 0);
const workshopUnlocked = () => { const n = nowDate(); return myTotal() >= WORKSHOP_UNLOCK && (n.getFullYear() < YEAR || (n.getFullYear() === YEAR && n.getMonth() <= 11)); };
function checkWorkshopSurprise() {
  if (!S.profile || !workshopUnlocked()) return;
  const key = 'jj-workshop-' + S.profile.uid;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (e) { return; }
  setTimeout(() => { toast("🔓 Secret unlocked: Santa's Workshop!"); confetti(); }, 400);
}
function workshopMap() {
  // a winding candy-stripe conveyor: three rows joined by two half-loops
  const X0 = 46, X1 = 294, R = 28, Y = [128, 184, 240];
  const row = X1 - X0, loop = Math.PI * R, TOT = row * 3 + loop * 2;
  const pt = f => { let d = Math.min(1, Math.max(0, f)) * TOT;
    if (d <= row) return [X0 + d, Y[0]]; d -= row;
    if (d <= loop) { const a = -Math.PI / 2 + d / R; return [X1 + R * Math.cos(a), Y[0] + R + R * Math.sin(a)]; } d -= loop;
    if (d <= row) return [X1 - d, Y[1]]; d -= row;
    if (d <= loop) { const a = -Math.PI / 2 - d / R; return [X0 + R * Math.cos(a), Y[1] + R + R * Math.sin(a)]; } d -= loop;
    return [X0 + Math.min(d, row), Y[2]]; };
  const D = `M${X0} ${Y[0]} H${X1} A${R} ${R} 0 0 1 ${X1} ${Y[1]} H${X0} A${R} ${R} 0 0 0 ${X0} ${Y[2]} H${X1}`;
  const total = uid => S.runs.filter(r => r.uid === uid).reduce((a, r) => a + (r.miles || 0), 0);
  const mine = myTotal(), f = Math.min(1, mine / WORKSHOP_GOAL);
  const [ex, ey] = pt(f), [sx, sy] = pt(1);
  const ticks = [20, 40, 60, 80, 100].map(m => { const [x, y] = pt(m / WORKSHOP_GOAL);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#f6d27a" stroke="#7a4a22" stroke-width="1.5"/><text x="${x.toFixed(1)}" y="${(y - 9).toFixed(1)}" text-anchor="middle" class="wk-tick">${m}</text>`; }).join('');
  const [ux, uy] = pt(WORKSHOP_UNLOCK / WORKSHOP_GOAL);
  const fids = friendIds();
  const friends = placeDots(S.users.filter(u => fids.has(u.uid)), pt, u => total(u.uid) / WORKSHOP_GOAL, [ex, ey])
    .map(({ u, x, y }) => friendDot(u, x, y, total(u.uid))).join('');
  const lights = Array.from({ length: 15 }, (_, i) => { const x = 14 + i * 22, y = 20 + (i % 2) * 6; const c = ['#ff5a5a', '#ffd34d', '#5fe08a', '#6fb6ff', '#d38bff'][i % 5];
    return `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" class="tw" style="animation-delay:${(i % 5) * 0.3}s"/>`; }).join('');
  const left = Math.max(0, WORKSHOP_GOAL - mine);
  return `<div class="card map-card wk-card">
    <svg viewBox="0 0 340 300" class="pole-map wk-map" role="img" aria-label="Santa's Workshop: ${num(mine)} of ${WORKSHOP_GOAL} miles">
      <defs>
        <linearGradient id="wkwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d1420"/><stop offset="1" stop-color="#a51d2b"/></linearGradient>
        <linearGradient id="wkfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c88a52"/><stop offset="1" stop-color="#9c6332"/></linearGradient>
        <pattern id="wkpaper" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="none"/><path d="M0 8h16M8 0v16" stroke="#ffffff" stroke-opacity=".07" stroke-width="2"/></pattern>
      </defs>
      <rect width="340" height="300" rx="14" fill="url(#wkfloor)"/>
      ${[110, 150, 190, 230, 270].map(y => `<path d="M0 ${y}H340" stroke="#7a4a22" stroke-opacity=".25"/>`).join('')}
      <path d="M0 14 Q0 0 14 0 H326 Q340 0 340 14 V96 H0 Z" fill="url(#wkwall)"/>
      <rect x="0" y="0" width="340" height="96" fill="url(#wkpaper)"/>
      <path d="M0 18 Q24 32 44 22 T88 24 T132 22 T176 24 T220 22 T264 24 T308 22 T340 20" stroke="#1f6a47" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${lights}
      <g><rect x="34" y="40" width="54" height="40" rx="6" fill="#bfe0f2" stroke="#f6d27a" stroke-width="4"/><path d="M61 40v40M34 60h54" stroke="#f6d27a" stroke-width="3"/><text x="44" y="57" class="wk-snow">❄</text><text x="66" y="76" class="wk-snow">❄</text></g>
      <g><rect x="252" y="40" width="54" height="40" rx="6" fill="#bfe0f2" stroke="#f6d27a" stroke-width="4"/><path d="M279 40v40M252 60h54" stroke="#f6d27a" stroke-width="3"/><text x="262" y="57" class="wk-snow">❄</text><text x="284" y="76" class="wk-snow">❄</text></g>
      <rect x="112" y="38" width="116" height="34" rx="8" fill="#f6d27a" stroke="#7a4a22" stroke-width="2"/>
      <text x="170" y="53" text-anchor="middle" class="wk-sign">SANTA'S</text><text x="170" y="66" text-anchor="middle" class="wk-sign">WORKSHOP</text>
      <path d="${D}" fill="none" stroke="#5a3a22" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${D}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${D}" fill="none" stroke="#e0313d" stroke-width="11" stroke-dasharray="7 7" class="wk-belt"/>
      <path d="${D}" fill="none" stroke="#2f9e55" stroke-width="5" stroke-linecap="round" pathLength="1000" stroke-dasharray="${(f * 1000).toFixed(1)} 1000" opacity=".9"/>
      ${ticks}
      <text x="${ux.toFixed(1)}" y="${(uy - 12).toFixed(1)}" text-anchor="middle" class="wk-tick">🔓 53.5</text>
      <text x="${X0 - 4}" y="${Y[0] - 14}" class="wk-tick">START</text>
      <text x="200" y="${Y[0] + 26}" class="wk-deco">🧝</text><text x="222" y="${Y[0] + 26}" class="wk-deco sm">🧸</text>
      <text x="96" y="${Y[1] + 26}" class="wk-deco">🧝</text><text x="118" y="${Y[1] + 26}" class="wk-deco sm">🪀</text>
      <text x="150" y="${Y[0] + 26}" class="wk-deco sm">🔨</text>
      <text x="262" y="${Y[1] + 30}" class="wk-deco">🧝</text><text x="240" y="${Y[1] + 30}" class="wk-deco sm">🚂</text>
      <text x="120" y="${Y[2] + 30}" class="wk-deco">🧝</text><text x="142" y="${Y[2] + 30}" class="wk-deco sm">🎨</text>
      <text x="${(sx + 6).toFixed(1)}" y="${(sy + 10).toFixed(1)}" text-anchor="middle" class="wk-sack">🎁</text>
      <text x="${(sx - 4).toFixed(1)}" y="${(sy + 34).toFixed(1)}" text-anchor="middle" class="wk-tick">TOY SACK · 120</text>
      ${friends}
      <circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="16" fill="#fff" stroke="#2f9e55" stroke-width="3"/>
      <text x="${ex.toFixed(1)}" y="${(ey + 7).toFixed(1)}" text-anchor="middle" class="deer">🧝</text>
    </svg>
    <div class="map-cap">${left > 0 ? `<b>${num(mine)} of ${WORKSHOP_GOAL} mi</b> · ${num(left)} mi to fill the toy sack` : `<b>The toy sack is full! You're an honorary elf 🎉</b>`}</div>
    <div class="map-note">You found the secret workshop by passing ${WORKSHOP_UNLOCK} miles. Keep logging extra miles!</div>
  </div>`;
}

// Place friends' dots so two people on the same mileage don't hide each other:
// try the spot on the path first, then step sideways off the path (in, out, further in...)
function placeDots(users, pt, fracOf, me) {
  const placed = [{ x: me[0], y: me[1], r: 17 }];
  const steps = [0, -21, 21, -40, 40, -58, 58];
  return users.map(u => {
    const f = Math.min(1, Math.max(0, fracOf(u)));
    const [x, y] = pt(f), [x2, y2] = pt(Math.min(1, f + 0.002)), [x0, y0] = pt(Math.max(0, f - 0.002));
    let tx = x2 - x0, ty = y2 - y0; const tl = Math.hypot(tx, ty) || 1; const nx = -ty / tl, ny = tx / tl;
    let best = null;
    for (const k of steps) { const px = x + nx * k, py = y + ny * k;
      if (placed.every(p => Math.hypot(p.x - px, p.y - py) >= p.r + 10.5)) { best = [px, py]; break; } }
    if (!best) best = [x + nx * 58, y + ny * 58];
    placed.push({ x: best[0], y: best[1], r: 9.5 });
    return { u, x: best[0], y: best[1] };
  });
}

// ---------- end-of-advent celebration & recap ----------
function recapStats() {
  const runs = myRuns().filter(r => r.day >= 1 && r.day <= 24);
  const days = new Set(runs.map(r => r.day));
  const miles = runs.reduce((a, r) => a + (r.miles || 0), 0);
  let best = 0, cur = 0; for (let d = 1; d <= 24; d++) { cur = days.has(d) ? cur + 1 : 0; best = Math.max(best, cur); }
  const top = runs.slice().sort((a, b) => b.miles - a.miles)[0];
  const ids = new Set(runs.map(r => r.id));
  return { days: days.size, miles, goal: planTotal(), pct: Math.min(1, miles / planTotal()), streak: best,
    top, photos: runs.filter(r => r.hasPhoto).length,
    kudos: S.kudos.filter(k => ids.has(k.runId) && k.uid !== S.profile.uid).length,
    comments: S.comments.filter(c => ids.has(c.runId) && c.uid !== S.profile.uid).length };
}
const finishedAll = st => st.days === 24 && st.miles >= st.goal;
function recapGrid(st) {
  const cell = (b, l) => `<div><b>${b}</b><span>${l}</span></div>`;
  return `<div class="cel-grid">
    ${cell(`${st.days}/24`, 'Days jogged')}${cell(num(st.miles), 'Miles')}
    ${cell(`${st.streak}🔥`, 'Best streak')}${cell(st.top ? num(st.top.miles) : '0', st.top ? `Biggest day · Dec ${st.top.day}` : 'Biggest day')}
    ${cell(st.kudos, 'Kudos received')}${cell(st.comments, 'Comments received')}
  </div>`;
}
function openCelebration(force) {
  const st = recapStats(); const name = esc(S.profile.username);
  const done = finishedAll(st);
  let body;
  if (done) {
    body = `<div class="cel-hero cel-gold"><div class="cel-santa">${ICON.santa}</div><div class="cel-stars">✨🎄✨</div></div>
      <h2 class="cel-h">${name}, Santa is so proud of you!</h2>
      <p class="cel-p">You jogged all 24 days and every one of the ${num(st.goal)} Jingle Jog miles. That's a whole advent calendar of showing up. 🦌</p>
      ${recapGrid(st)}`;
  } else {
    const msg = st.pct >= 0.75 ? `You got ${Math.round(st.pct * 100)}% of the way to Santa's sleigh. That's a seriously strong December, and the reindeer noticed.`
      : st.pct >= 0.4 ? `You showed up on ${st.days} days in the busiest month of the year and covered ${num(st.miles)} miles. That's real effort, and it counts.`
      : st.miles > 0 ? `${num(st.miles)} miles in December is ${num(st.miles)} more than staying on the couch. Every one of those jogs was a win.`
      : `Jingle Jog will be back next year, and your reindeer will be waiting. 🦌`;
    body = `<div class="cel-hero"><div class="cel-santa">${ICON.santa}</div><div class="cel-stars">❄️🎁❄️</div></div>
      <h2 class="cel-h">${name}, look what you did this December!</h2>
      <p class="cel-p">${msg}</p>
      <div class="cel-bar"><div style="width:${Math.round(st.pct * 100)}%"></div></div>
      <div class="cel-bar-l">${num(st.miles)} of ${num(st.goal)} miles · ${Math.round(st.pct * 100)}%</div>
      ${recapGrid(st)}
      <p class="cel-p small">Thank you for jogging with your stable. Merry Christmas! 🎄</p>`;
  }
  const root = document.createElement('div'); root.className = 'cel-scrim';
  root.innerHTML = `<div class="cel-card" role="dialog" aria-label="Jingle Jog recap">${body}<button class="btn btn-green cel-close">Ho ho ho! 🎄</button></div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('show'));
  const close = () => { root.classList.remove('show'); setTimeout(() => root.remove(), 300); };
  root.querySelector('.cel-close').onclick = close;
  root.onclick = e => { if (e.target === root) close(); };
  confetti(); if (done) { setTimeout(confetti, 900); setTimeout(confetti, 1800); }
}
function checkFinale() {
  if (!S.profile) return;
  const st = recapStats(), A = advent();
  const key = finishedAll(st) ? 'jj-finale-' : (A.status === 'after' ? 'jj-recap-' : null);
  if (!key) return;
  try { if (localStorage.getItem(key + S.profile.uid)) return; localStorage.setItem(key + S.profile.uid, '1'); } catch (e) { return; }
  setTimeout(() => openCelebration(), 600);
}

// A friend's map dot drawn with their badge pattern and colors
function friendDot(u, x, y, miles) {
  const b = badgeOf(u.uid), A = BADGE_COLORS[b.a], B = BADGE_COLORS[b.b] || '#ffffff';
  const id = 'bd-' + String(u.uid).replace(/[^a-zA-Z0-9_-]/g, '');
  let defs = '', fill = A;
  if (b.p === 'stripes') { defs = `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${A}"/><rect width="3" height="6" fill="${B}"/></pattern>`; fill = `url(#${id})`; }
  if (b.p === 'dots') { defs = `<pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${A}"/><circle cx="2.5" cy="2.5" r="1.2" fill="${B}"/></pattern>`; fill = `url(#${id})`; }
  if (b.p === 'checks') { defs = `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${A}"/><rect width="3" height="3" fill="${B}"/><rect x="3" y="3" width="3" height="3" fill="${B}"/></pattern>`; fill = `url(#${id})`; }
  const light = b.a === 'white' || b.a === 'gold';
  const X = x.toFixed(1), Y = y.toFixed(1);
  return `<g>${defs ? `<defs>${defs}</defs>` : ''}<circle cx="${X}" cy="${Y}" r="9.5" fill="${fill}" stroke="${b.a === 'white' ? '#b9ad98' : '#fff'}" stroke-width="2"/>
    <text x="${X}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" class="ini" style="fill:${light ? '#1d2a24' : '#fff'};paint-order:stroke;stroke:${light ? '#fff' : 'rgba(0,0,0,.55)'};stroke-width:2px">${esc(u.username[0] || '?').toUpperCase()}</text>
    <title>${esc(u.username)}: ${num(miles)} mi</title></g>`;
}

function magicScene() {
  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 53 + 17) % 320, y = (i * 37 + 11) % 120, r = 0.8 + (i % 3) * 0.6;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" class="tw" style="animation-delay:${(i % 7) * 0.35}s"/>`;
  }).join('');
  return `<svg viewBox="0 0 320 150" class="magic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1640"/><stop offset="1" stop-color="#23306b"/></linearGradient>
      <linearGradient id="aur1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3dffb0" stop-opacity="0"/><stop offset=".5" stop-color="#3dffb0" stop-opacity=".55"/><stop offset="1" stop-color="#8a7dff" stop-opacity="0"/></linearGradient>
      <linearGradient id="aur2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b47dff" stop-opacity="0"/><stop offset=".5" stop-color="#ff7dd6" stop-opacity=".4"/><stop offset="1" stop-color="#3dffb0" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="320" height="150" fill="url(#night)"/>
    ${stars}
    <path class="aur a1" d="M-20 70 C 60 20, 120 90, 190 40 S 300 30, 340 60" stroke="url(#aur1)" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path class="aur a2" d="M-20 95 C 70 55, 140 110, 210 70 S 300 60, 340 85" stroke="url(#aur2)" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M0 150 L0 128 Q40 118 80 126 T160 124 T240 128 T320 122 L320 150 Z" fill="#e9f3fa"/>
    <path d="M0 150 L0 136 Q60 128 120 136 T240 134 T320 132 L320 150 Z" fill="#fff"/>
    <g class="fly"><text y="0" x="0" text-anchor="end" transform="scale(-1,1)" class="fly-txt">🦌🦌🦌🛷</text></g>
    <g class="spark" fill="#ffe28a"><path d="M40 30 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/><path d="M270 22 l1.5 4.5 4.5 1.5 -4.5 1.5 -1.5 4.5 -1.5 -4.5 -4.5 -1.5 4.5 -1.5z"/><path d="M210 108 l1.5 4.5 4.5 1.5 -4.5 1.5 -1.5 4.5 -1.5 -4.5 -4.5 -1.5 4.5 -1.5z"/></g>
  </svg>`;
}

function friendsHTML() {
  const fr = S.friendships.filter(f => f.status === 'accepted');
  const row = (uid, buttons) => `<div class="f-row"><div class="av sm" style="${avStyle(uid)}">${esc(nameOf(uid)[0] || '?').toUpperCase()}</div><span class="f-name">${esc(nameOf(uid))}</span>${buttons}</div>`;
  return `
    <h3>Your stable 🦌</h3>
    <p class="sub">Only friends you've accepted show up in your Reindeer Roundup, feed and map.</p>
    <div class="share-box">
      <div class="share-title">Invite friends to Jingle Jog</div>
      <div class="share-row"><input id="share-url" readonly value="${esc(shareUrl())}" aria-label="Jingle Jog link"><button type="button" class="mini-btn ok" data-act="copy-link">Copy</button>${navigator.share ? '<button type="button" class="mini-btn" data-act="share-link">Share</button>' : ''}</div>
      <div class="share-note">Text them the link. Once they make an account, add them below.</div>
    </div>
    <form id="add-friend-form" class="add-row">
      <input id="friend-name" placeholder="Friend's display name" autocapitalize="none" autocorrect="off" spellcheck="false" list="all-users">
      <button class="btn btn-green" type="submit">Send</button>
    </form>
    <div class="err" id="friend-err"></div>
    ${incoming().length ? `<h4>Requests for you</h4>${incoming().map(f => row(otherOf(f), `<button class="mini-btn ok" data-act="accept-friend" data-id="${esc(f.id)}">Accept</button><button class="mini-btn" data-act="remove-friend" data-id="${esc(f.id)}" data-msg="Request declined">Decline</button>`)).join('')}` : ''}
    <h4>Friends${fr.length ? ` (${fr.length})` : ''}</h4>
    ${fr.length ? fr.map(f => row(otherOf(f), `<button class="mini-btn" data-act="remove-friend" data-id="${esc(f.id)}" data-confirm="Remove ${esc(nameOf(otherOf(f)))} from your stable?" data-msg="Friend removed">Remove</button>`)).join('') : '<p class="f-empty">No friends yet. Send a request with their display name.</p>'}
    ${(() => { const linked = new Set(S.friendships.map(otherOf)); const others = S.users.filter(u => u.uid !== S.profile.uid && !linked.has(u.uid)).sort((a, b) => a.username.localeCompare(b.username));
      return others.length ? `<h4>Others on Jingle Jog</h4>${others.map(u => row(u.uid, `<button class="mini-btn ok" data-act="quick-add" data-name="${esc(u.username)}">+ Add</button>`)).join('')}` : ''; })()}
    ${outgoing().length ? `<h4>Waiting on</h4>${outgoing().map(f => row(otherOf(f), `<span class="pending">Pending</span><button class="mini-btn" data-act="remove-friend" data-id="${esc(f.id)}" data-msg="Request canceled">Cancel</button>`)).join('')}` : ''}`;
}
const shareUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
const shareText = () => `Join my Jingle Jog stable 🦌🎄 24 days of December miles together: ${shareUrl()}`;
async function copyLink() {
  const url = shareUrl();
  try { await navigator.clipboard.writeText(url); }
  catch (e) { const inp = $('#share-url'); if (inp) { inp.focus(); inp.select(); inp.setSelectionRange(0, 999); document.execCommand('copy'); } }
  toast('Link copied! Paste it into a text 📋');
}
function renderFriends() { const box = $('#friends-sheet'); if (box) box.innerHTML = friendsHTML(); }
function openFriends() { openSheet(`<div id="friends-sheet">${friendsHTML()}</div>`); }

async function sendFriendRequest(name) {
  const err = $('#friend-err'); err.textContent = '';
  const u = S.users.find(x => x.username.toLowerCase() === name.trim().toLowerCase());
  if (!name.trim()) return;
  if (!u) { err.textContent = `No one called "${name.trim()}" has joined yet. Check the spelling, or send them the link first.`; return; }
  if (u.uid === S.profile.uid) { err.textContent = "That's you!"; return; }
  const existing = S.friendships.find(f => otherOf(f) === u.uid);
  try {
    if (existing && existing.status === 'accepted') { err.textContent = `${u.username} is already in your stable.`; return; }
    if (existing && existing.requester === S.profile.uid) { err.textContent = `You already asked ${u.username}. Waiting on them.`; return; }
    if (existing) { await api.acceptFriend(existing.id); toast(`${u.username} joined your stable! 🦌`); return; }
    await api.requestFriend(S.profile.uid, u.uid);
    toast(`Request sent to ${u.username}`); const inp = $('#friend-name'); if (inp) inp.value = '';
  } catch (e) { err.textContent = "Couldn't send that request. Try again."; }
}

function feedView() {
  const vis = visibleIds();
  const runs = S.runs.filter(r => vis.has(r.uid)).sort((a, b) => b.createdAt - a.createdAt);
  const addBtn = friendIds().size ? '' : `<button class="btn btn-ghost" style="margin-bottom:14px" data-act="friends">+ Add friends to see their jogs here</button>`;
  if (!runs.length) return addBtn + `<div class="empty"><div class="big">🦌</div>No jogs yet. Be the first to log one!</div>`;
  return commentAlerts() + addBtn + feedPosts(runs);
}

// ---------- "you're all caught up" ----------
const seenKey = () => 'jj-feedseen-' + S.profile.uid;
const getSeen = () => { try { return Number(localStorage.getItem(seenKey())) || 0; } catch (e) { return 0; } };
const setSeen = t => { try { localStorage.setItem(seenKey(), String(t)); } catch (e) {} };
const commentsOnMine = since => { const mine = new Set(myRuns().map(r => r.id));
  return S.comments.filter(c => mine.has(c.runId) && c.uid !== S.profile.uid && c.createdAt > since).sort((a, b) => b.createdAt - a.createdAt); };
const newFeedCount = () => { const seen = getSeen(); if (!seen) return 0; const f = friendIds(); return S.runs.filter(r => f.has(r.uid) && r.createdAt > seen).length + commentsOnMine(seen).length; };
function commentAlerts() {
  const list = commentsOnMine(S.feedMark || 0);
  if (!S.feedMark || !list.length) return '';
  const runDay = id => (S.runs.find(r => r.id === id) || {}).day;
  return `<div class="notif">
    <div class="notif-title">💬 New comment${list.length > 1 ? 's' : ''} on your jogs</div>
    ${list.slice(0, 5).map(c => `<button class="notif-row" data-act="goto-post" data-run="${esc(c.runId)}">
      <div class="av sm" style="${avStyle(c.uid)}">${esc(nameOf(c.uid, c.username)[0] || '?').toUpperCase()}</div>
      <span><b>${esc(nameOf(c.uid, c.username))}</b> commented on your Day ${runDay(c.runId) || '?'} jog: “${esc(c.text.length > 60 ? c.text.slice(0, 60) + '…' : c.text)}”<small>${ago(c.createdAt)}</small></span>
    </button>`).join('')}
    ${list.length > 5 ? `<div class="notif-more">and ${list.length - 5} more</div>` : ''}
  </div>`;
}
function enterFeed() { S.feedMark = getSeen(); setSeen(Date.now()); }
const caughtUp = top => `<div class="caught-up"><span>🎄</span><div><b>You're all caught up</b><small>${top ? 'No new jogs since your last visit.' : "Everything below is stuff you've already seen."}</small></div></div>`;

function feedPosts(runs) {
  const mark = S.feedMark || 0;
  const cut = mark ? runs.findIndex(r => r.createdAt <= mark) : -1;
  return runs.map((r, i) => (i === cut ? caughtUp(i === 0) : '') + feedPost(r)).join('');
}

function feedPost(r) {
  {
    const cmts = S.comments.filter(c => c.runId === r.id).sort((a, b) => a.createdAt - b.createdAt);
    return `<article class="post" id="post-${esc(r.id)}">
      <div class="post-head">
        <div class="av" style="${avStyle(r.uid)}">${esc(nameOf(r.uid, r.username)[0] || '?').toUpperCase()}</div>
        <div><div class="who">${esc(nameOf(r.uid, r.username))}</div><div class="meta">Day ${r.day} · ${ago(r.createdAt)}</div></div>
        <span class="pill">✓ ${num(r.miles)} mi</span>
      </div>
      ${r.hasPhoto ? `<div class="photo" data-photo="${esc(r.id)}">Loading photo…</div>` : ''}
      ${r.caption ? `<div class="caption"><b>${esc(nameOf(r.uid, r.username))}</b> ${esc(r.caption)}</div>` : ''}
      ${kudosRow(r)}
      <div class="comments">${cmts.map(c => `<div class="cmt"><b>${esc(nameOf(c.uid, c.username))}</b> ${esc(c.text)}<span class="t">${ago(c.createdAt)}</span></div>`).join('')}</div>
      <form class="cform" data-run="${esc(r.id)}">
        <input id="c-${esc(r.id)}" maxlength="300" placeholder="Add a comment…" value="${esc(drafts[r.id] || '')}" autocomplete="off">
        <button type="submit">Post</button>
      </form>
    </article>`;
  }
}

function loadPhotos() {
  document.querySelectorAll('[data-photo]').forEach(async el => {
    const id = el.dataset.photo;
    const show = src => { el.innerHTML = src ? `<img src="${src}" alt="Run photo" loading="lazy">` : 'Photo unavailable'; };
    if (id in photoCache) return show(photoCache[id]);
    try { photoCache[id] = await api.getPhoto(id); } catch (e) { photoCache[id] = null; }
    if (document.body.contains(el)) show(photoCache[id]);
  });
}

// ---------- sheets ----------
function openSheet(html, onMount) {
  const root = $('#sheet-root');
  root.innerHTML = `<div class="scrim"></div><div class="sheet"><div class="grab"></div>${html}</div>`;
  requestAnimationFrame(() => { $('.scrim', root).classList.add('show'); $('.sheet', root).classList.add('show'); });
  $('.scrim', root).onclick = closeSheet;
  if (onMount) onMount($('.sheet', root));
}
function closeSheet() {
  const root = $('#sheet-root'); const sh = $('.sheet', root); if (!sh) return;
  sh.classList.remove('show'); $('.scrim', root).classList.remove('show');
  setTimeout(() => { root.innerHTML = ''; }, 300);
}

function openLog(startDay) {
  const A = advent();
  if (A.status === 'before') return toast('The calendar starts Dec 1!');
  const maxDay = A.day; const plan = 'classic';
  let day = Math.min(maxDay, Math.max(1, startDay || maxDay));
  let photo = null, milesEdited = false;
  const opts = [];
  for (let d = 1; d <= maxDay; d++) opts.push(`<div class="opt" data-d="${d}">${dayLabel(d)}${d === maxDay && A.status === 'during' ? ' · Today' : ''}${myRunFor(d) ? '<span class="ok">✓</span>' : ''}</div>`);
  openSheet(`
    <h3>Log a jog</h3>
    <p class="sub">Spin the wheel to pick the day.</p>
    <div class="wheel-wrap"><div class="wheel-hl"></div><div class="wheel"><div class="pad"></div>${opts.join('')}<div class="pad"></div></div></div>
    <div class="req"><span id="req-day"></span><b id="req-mi"></b></div>
    <div class="warn hidden" id="req-warn">You already logged this day. Saving replaces it.</div>
    <div class="field"><label>Photo</label>
      <label class="photo-pick" id="pick"><input type="file" accept="image/*" id="photo-in"><span id="pick-txt">📸 Tap to add a photo</span></label></div>
    <div class="field"><label>Miles you jogged</label>
      <div class="miles-in"><button type="button" class="step" data-step="-0.5" aria-label="Less">−</button><input id="mi-in" type="number" inputmode="decimal" step="0.1" min="0.1" max="50"><span>mi</span><button type="button" class="step" data-step="0.5" aria-label="More">+</button></div></div>
    <div class="field"><label>Thoughts</label><textarea id="cap" maxlength="300" placeholder="How'd it go?"></textarea></div>
    <button class="btn btn-green" id="save-run">I did it! 🎉</button>
    <button class="btn btn-ghost hidden" id="del-run" style="margin-top:10px">Remove this day's log</button>
  `, sheet => {
    const wheel = $('.wheel', sheet);
    const H = 44;
    const update = () => {
      sheet.querySelectorAll('.opt').forEach(o => o.classList.toggle('sel', +o.dataset.d === day));
      $('#req-day', sheet).textContent = dayLabel(day);
      $('#req-mi', sheet).textContent = num(milesFor(day, plan)) + ' mi';
      const existing = myRunFor(day);
      if (!milesEdited) $('#mi-in', sheet).value = num(existing ? existing.miles : milesFor(day, plan));
      $('#req-warn', sheet).classList.toggle('hidden', !existing);
      $('#del-run', sheet).classList.toggle('hidden', !existing);
    };
    requestAnimationFrame(() => { wheel.scrollTop = (day - 1) * H; update(); });
    let t; wheel.addEventListener('scroll', () => {
      const d = Math.min(maxDay, Math.max(1, Math.round(wheel.scrollTop / H) + 1));
      if (d !== day) { day = d; update(); if (navigator.vibrate) navigator.vibrate(5); }
      clearTimeout(t); t = setTimeout(() => wheel.scrollTo({ top: (day - 1) * H, behavior: 'smooth' }), 120);
    }, { passive: true });
    wheel.addEventListener('click', e => { const o = e.target.closest('.opt'); if (o) wheel.scrollTo({ top: (+o.dataset.d - 1) * H, behavior: 'smooth' }); });

    const miIn = $('#mi-in', sheet);
    miIn.addEventListener('input', () => { milesEdited = true; });
    sheet.querySelectorAll('.step').forEach(b => b.onclick = () => {
      milesEdited = true; const v = Math.max(0.5, (parseFloat(miIn.value) || 0) + parseFloat(b.dataset.step));
      miIn.value = num(v);
    });
    $('#photo-in', sheet).onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      $('#pick-txt', sheet).textContent = 'Processing…';
      try { photo = await compressImage(f); $('#pick-txt', sheet).innerHTML = `<img src="${photo}" alt="">`; }
      catch (err) { $('#pick-txt', sheet).textContent = err.message; }
    };
    $('#save-run', sheet).onclick = async e => {
      const b = e.currentTarget;
      const miles = Math.round((parseFloat(miIn.value) || 0) * 10) / 10;
      if (!(miles > 0 && miles <= 50)) { toast('Enter how many miles you jogged'); return; }
      b.disabled = true; b.textContent = 'Saving…';
      try {
        await api.saveRun({ uid: S.profile.uid, username: S.profile.username, day, miles, caption: $('#cap', sheet).value.trim(), photo });
        delete photoCache[`${S.profile.uid}_${day}`];
        closeSheet(); toast(`Day ${day} logged! 🎄`); confetti();
      } catch (err) { b.disabled = false; b.textContent = 'I did it! 🎉'; toast(err.message || 'Could not save'); }
    };
    $('#del-run', sheet).onclick = async () => {
      if (!confirm(`Remove your Day ${day} log?`)) return;
      try { await api.deleteRun(`${S.profile.uid}_${day}`); closeSheet(); toast(`Day ${day} removed`); }
      catch (err) { toast(err.message || 'Could not remove'); }
    };
  });
}

function badgePickerHTML(b) {
  const sw = (key, cur, act) => `<button type="button" class="sw ${cur === key ? 'on' : ''}" data-act="${act}" data-v="${key}" aria-label="${BADGE_COLOR_NAMES[key]}" style="background:${BADGE_COLORS[key]}"></button>`;
  return `<div class="badge-pick" id="badge-pick">
    <div class="badge-preview av" style="${badgeCSS(b)}">${esc((S.profile.username || '?')[0]).toUpperCase()}</div>
    <div class="badge-opts">
      <div class="seg pat">${Object.entries(BADGE_PATTERNS).map(([k, l]) => `<button type="button" class="${b.p === k ? 'on' : ''}" data-act="badge-p" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="sw-label">Main color</div><div class="sw-row">${Object.keys(BADGE_COLORS).map(k => sw(k, b.a, 'badge-a')).join('')}</div>
      ${b.p === 'solid' ? '' : `<div class="sw-label">${b.p === 'dots' ? 'Dot' : b.p === 'stripes' ? 'Stripe' : 'Check'} color</div><div class="sw-row">${Object.keys(BADGE_COLORS).map(k => sw(k, b.b, 'badge-b')).join('')}</div>`}
    </div>
  </div>`;
}
let badgeDraft = null;
function openSettings() {
  badgeDraft = { ...badgeOf(S.profile.uid) };
  openSheet(`
    <h3>Hi, ${esc(S.profile.username)} 👋</h3>
    <p class="sub">${num(planTotal('classic'))} miles from Dec 1 to Dec 24</p>
    <div class="field"><label>Display name</label></div>
    <form id="name-form" class="settings-name">
      <input id="name-in" value="${esc(S.profile.username)}" maxlength="20" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="e.g. Toymaker Tress">
      <button class="btn btn-green" type="submit">Save</button>
    </form>
    <div class="err" id="name-err"></div>
    <p class="login-note">This is what friends see. You still sign in as <b>${esc(S.profile.login || S.profile.username)}</b>.</p>
    <div class="field"><label>Your badge</label></div>
    <div id="badge-box">${badgePickerHTML(badgeDraft)}</div>
    <button class="btn btn-green" data-act="badge-save" style="margin:10px 0 16px">Save badge</button>
    <div class="card" style="font-size:14px;font-weight:700;color:var(--muted);margin-bottom:14px">
      <b style="color:var(--ink)">Add to your iPhone home screen:</b> open this page in Safari, tap the Share button, then <b style="color:var(--ink)">Add to Home Screen</b>.
    </div>
    <button class="btn btn-ghost" data-act="signout">Sign out</button>
    ${api.mode === 'demo' ? '<button class="btn btn-ghost" style="margin-top:10px" data-act="reset-demo">Reset demo data</button>' : ''}
  `);
}

// ---------- events ----------
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-act],[data-auth]'); if (!t) return;
  if (t.dataset.tab) { if (t.dataset.tab === 'feed' && S.tab !== 'feed') enterFeed(); S.tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
  if (t.dataset.auth) { S.authMode = t.dataset.auth; render(); return; }
  const act = t.dataset.act;
  if (act === 'settings') openSettings();
  else if (act === 'friends') openFriends();
  else if (act === 'recap') openCelebration(true);
  else if (act === 'copy-link') copyLink();
  else if (act === 'share-link') { try { await navigator.share({ title: 'Jingle Jog', text: shareText(), url: shareUrl() }); } catch (e) {} }
  else if (act === 'badge-p' || act === 'badge-a' || act === 'badge-b') {
    badgeDraft[act.slice(-1)] = t.dataset.v;
    if (badgeDraft.p !== 'solid' && badgeDraft.a === badgeDraft.b) badgeDraft.b = badgeDraft.a === 'white' ? 'red' : 'white';
    $('#badge-box').innerHTML = badgePickerHTML(badgeDraft);
  }
  else if (act === 'badge-save') {
    try { await api.setAvatar(S.profile.uid, { ...badgeDraft }); S.profile = { ...S.profile, avatar: { ...badgeDraft } }; closeSheet(); render(); toast('Badge saved ✨'); }
    catch (err) { toast("Couldn't save your badge"); }
  }
  else if (act === 'goto-post') {
    const el = document.getElementById('post-' + t.dataset.run);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
  }
  else if (act === 'kudos') {
    const id = `${t.dataset.run}_${S.profile.uid}`; const mine = S.kudos.find(k => k.id === id || (k.runId === t.dataset.run && k.uid === S.profile.uid));
    try {
      if (mine && mine.type === t.dataset.type) await api.removeKudos(mine.id || id);
      else { await api.giveKudos(t.dataset.run, S.profile.uid, S.profile.username, t.dataset.type); if (navigator.vibrate) navigator.vibrate(8); }
    } catch (err) { toast('Could not give kudos'); }
  }
  else if (act === 'quick-add') { t.disabled = true; await sendFriendRequest(t.dataset.name); }
  else if (act === 'accept-friend') {
    try { await api.acceptFriend(t.dataset.id); toast('Added to your stable! 🦌'); } catch (err) { toast('Could not accept'); }
  }
  else if (act === 'remove-friend') {
    if (t.dataset.confirm && !confirm(t.dataset.confirm)) return;
    try { await api.removeFriend(t.dataset.id); toast(t.dataset.msg || 'Done'); } catch (err) { toast('Could not update'); }
  }
  else if (act === 'log') openLog(+t.dataset.day || 0);
  else if (act === 'signup-plan') { S.signupPlan = t.dataset.plan; document.querySelectorAll('[data-act="signup-plan"]').forEach(b => b.classList.toggle('on', b === t)); }
  else if (act === 'set-plan') {
    const plan = t.dataset.plan; document.querySelectorAll('[data-act="set-plan"]').forEach(b => b.classList.toggle('on', b === t));
    try { await api.setPlan(S.profile.uid, plan); S.profile.plan = plan; render(); toast(`${PLANS[plan].em} ${PLANS[plan].name} it is!`); }
    catch (err) { toast('Could not change plan'); }
  }
  else if (act === 'signout') { closeSheet(); await api.signOut(); }
  else if (act === 'reset-demo') { if (confirm('Wipe demo data?')) api.reset(); }
});

document.addEventListener('input', e => {
  const f = e.target.closest('.cform'); if (f) drafts[f.dataset.run] = e.target.value;
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'name-form') {
    const err = $('#name-err'); err.textContent = '';
    const name = $('#name-in').value.trim().replace(/\s+/g, ' ');
    if (!/^[a-zA-Z0-9_.' -]{2,20}$/.test(name)) { err.textContent = "Names are 2–20 letters, numbers, spaces, ' _ . or -"; return; }
    if (name === S.profile.username) { closeSheet(); return; }
    if (S.users.some(u => u.uid !== S.profile.uid && u.username.toLowerCase() === name.toLowerCase())) { err.textContent = 'Someone already uses that name. Try another!'; return; }
    try {
      await api.setName(S.profile.uid, name, S.profile.login ? null : S.profile.username);
      S.profile = { ...S.profile, login: S.profile.login || S.profile.username, username: name };
      closeSheet(); render(); toast(`You're now ${name} 🎄`);
    } catch (ex) { err.textContent = "Couldn't save your name. Try again."; }
    return;
  }
  if (e.target.id === 'add-friend-form') { await sendFriendRequest($('#friend-name').value); return; }
  if (e.target.id === 'auth-form') {
    const fd = new FormData(e.target); const err = $('#auth-err'); err.textContent = '';
    const username = String(fd.get('username') || '').trim().replace(/\s+/g, ' '); const password = String(fd.get('password') || '');
    if (!/^[a-zA-Z0-9_. -]{2,20}$/.test(username)) { err.textContent = 'Display names are 2–20 letters, numbers, spaces, _ . or -'; return; }
    const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      const p = S.authMode === 'signup'
        ? await api.signUp(username, password, String(fd.get('invite') || '').trim().toUpperCase(), S.signupPlan)
        : await api.signIn(username, password);
      if (p) setProfile(p);
    } catch (ex) { err.textContent = ex.message; btn.disabled = false; }
    return;
  }
  const cf = e.target.closest('.cform');
  if (cf) {
    const input = cf.querySelector('input'); const text = input.value.trim(); if (!text) return;
    const runId = cf.dataset.run; input.value = ''; drafts[runId] = ''; input.blur();
    try { await api.addComment(runId, { uid: S.profile.uid, username: S.profile.username, text }); }
    catch (err) { toast('Could not post comment'); }
  }
});

boot();
