/* The only file that talks to Firebase: login, and reading and writing one person's own documents.
   Each document holds {j: the data as text, rev: a random mark, at: server time}. */
const Cloud = (() => { const conf = window.VIVA_FIREBASE || {}, on = !!(conf.apiKey && conf.projectId), at = n => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${n}.js`; let p = null, up = false, A, F, au, db;
  const load = () => p ||= (async () => { if (!on) throw Object.assign(new Error('setup'), {code: 'setup'}); const [a, b, c] = await Promise.all([import(at('app')), import(at('auth')), import(at('firestore-lite'))]).catch(() => { throw Object.assign(new Error('offline'), {code: 'unavailable'}) }); const app = a.getApps()[0] || a.initializeApp(conf); A = b; F = c; au ||= b.initializeAuth(app, {persistence: [b.indexedDBLocalPersistence, b.browserLocalPersistence], popupRedirectResolver: b.browserPopupRedirectResolver}); db = c.getFirestore(app); await au.authStateReady(); up = true })().catch(e => { p = null; throw e });
  const me = u => u && {uid: u.uid, email: u.email, name: u.displayName || ''}, home = u => F.doc(db, 'users', u), item = (u, l, id) => F.doc(db, 'users', u, l, id), row = o => ({...o, at: F.serverTimestamp()});
  return {on, ready: () => load(), async user() { await load(); return me(au.currentUser) },
    /* opens Google's own window. It must open straight from the tap, so the library is loaded before the button is used */
    async google() { if (!up) await load(); const g = new A.GoogleAuthProvider; g.setCustomParameters({prompt: 'select_account'}); const r = await A.signInWithPopup(au, g); return {...me(r.user), fresh: !!A.getAdditionalUserInfo(r)?.isNewUser} },
    /* true when the rules let this person save */
    async allowed(u) { await load(); try { await F.getDoc(home(u)); return true } catch (e) { if (/permission/.test(e?.code || '')) return false; throw e } },
    /* takes a person who is not allowed out again. A record made just now is removed, an older one is kept */
    async refuse(fresh) { await load(); try { if (fresh) return await A.deleteUser(au.currentUser) } catch {} await A.signOut(au) },
    async logout() { await load(); await A.signOut(au) },
    /* reads the main document and writes the answer of fn in one safe step. fn returns null to leave it as it is */
    async main(u, fn) { await load(); await F.runTransaction(db, async t => { const s = await t.get(home(u)), n = fn(s.exists() ? s.data() : null); if (n) t.set(home(u), row(n)) }) },
    async list(u, l, since) { await load(); const c = F.collection(db, 'users', u, l), s = await F.getDocs(since ? F.query(c, F.where('at', '>', F.Timestamp.fromMillis(since))) : c); return s.docs.map(d => ({id: d.id, j: d.data().j, at: d.data().at?.toMillis?.() || 0})) },
    async put(u, l, id, j) { await load(); await F.setDoc(item(u, l, id), row({j, rev: ''})) }, async del(u, l, id) { await load(); await F.deleteDoc(item(u, l, id)) }} })();
