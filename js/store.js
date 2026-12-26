/* Accounts and saved data.
   Login: every change is kept on this device at once and sent to the online database a moment later. If there is no internet it waits and is sent later.
   Guest: starts empty every time, lasts for one tab, and never touches an account. */
const Store = (() => {
  const GKEY = 'viva-guest', GAP = [0, 1, 3, 7, 14, 30], DAY = 864e5, L = ['tests', 'talks'];
  const blank = () => ({v: 4, up: 0, q: {}, saved: {}, un: {}, tests: [], talks: [], runs: {}, days: {}, gone: {}, bites: {}, reset: 0, set: {bg: 'all', rate: 1, think: 10, limit: 90, fu: true, show: true, free: false, lang: 'en-IN'}}), up = v => { const b = blank(); return {...b, ...v, set: {...b.set, ...v?.set}} };
  const clean = () => ({m: 0, tests: {}, talks: {}, since: {}, rev: ''});
  let S = blank(), D = clean(), who = null, me = null, n = 0, tm = 0, job = Promise.resolve(), st = 'ok', pulled = 0, warned = false;
  const read = (s, k) => { try { return JSON.parse(s.getItem(k)) } catch { return null } }, put = (s, k, v) => { try { s.setItem(k, v); return true } catch { return false } }, drop = (s, ...k) => { try { k.forEach(x => s.removeItem(x)) } catch {} }, plain = x => JSON.parse(JSON.stringify(x)), kS = () => 'viva-data:' + me.uid, kD = () => 'viva-wait:' + me.uid;
  /* the browser copy has a size limit: older tests drop their question text first, which is still in the question bank and in the online copy */
  const slim = t => t.items?.forEach(i => { delete i.q; delete i.o; delete i.e }), keep = (s, k) => { if (put(s, k, JSON.stringify(S))) return; const c = plain(S); for (const m of [40, 10, 0]) { c.tests.slice(0, m ? -m : undefined).filter(t => !D.tests[t.id]).forEach(slim); if (put(s, k, JSON.stringify(c))) return } };
  const local = () => { if (who === 'main') { keep(localStorage, kS()); put(localStorage, kD(), JSON.stringify(D)) } else if (who) keep(sessionStorage, GKEY) };
  const save = () => { if (!who) return; S.up = Date.now(); if (who === 'main') D.m = ++n; local(); later() }, later = (ms = 1200) => { if (who !== 'main') return; clearTimeout(tm); tm = setTimeout(() => sync(), ms) };
  const state = s => { if (s === st) return; st = s; dispatchEvent(new Event('viva-state')) }, waiting = () => !!(D.m || Object.keys(D.tests).length || Object.keys(D.talks).length);

  /* joins the online copy with this device. The newest answer to a question wins, and nothing is counted twice */
  const top = (a = {}, b = {}) => { const o = {...a}; for (const [k, v] of Object.entries(b)) if (!(k in o) || v > o[k]) o[k] = v; return o };
  const merge = r => { r = up(r); if (r.reset > S.reset) { const f = a => a.filter(x => x.ts > r.reset); S = {...r, tests: f(S.tests), talks: f(S.talks)}; return } if (S.reset > r.reset) Object.assign(r, {q: {}, days: {}, runs: {}, gone: {}, bites: {}});
    for (const [k, v] of Object.entries(r.q)) if (!S.q[k] || v[2] > S.q[k][2]) S.q[k] = v; for (const [k, v] of Object.entries(r.days)) S.days[k] = S.days[k] ? v.map((x, i) => Math.max(x || 0, S.days[k][i] || 0)) : v; for (const [k, v] of Object.entries(r.runs)) if (!S.runs[k] || v.up > S.runs[k].up) S.runs[k] = v;
    for (const [k, v] of Object.entries(r.bites)) { const w = S.bites[k]; if (!w || v.s > w.s || v.s === w.s && v.n > w.n) S.bites[k] = v }
    S.gone = {...r.gone, ...S.gone}; const a = top(S.saved, r.saved), b = top(S.un, r.un); for (const k in {...a, ...b}) (a[k] || 0) > (b[k] || 0) ? delete b[k] : delete a[k]; S.saved = a; S.un = b; if (r.up > S.up) { S.set = r.set; S.up = r.up; if (r.last) S.last = r.last; if (r.date) S.date = r.date } S.last ??= r.last; S.date ??= r.date; for (const l of L) S[l] = S[l].filter(x => !S.gone[x.id]) };
  const join = (l, a) => { const h = new Map(S[l].map(x => [x.id, x])); let c = 0; for (const x of a) { const y = h.get(x.id); if (S.gone[x.id] || x.ts <= S.reset) continue; if (!y || (x.up || 0) > (y.up || 0)) { h.set(x.id, x); c++ } } if (c) S[l] = [...h.values()].sort((x, y) => x.ts - y.ts); return c };
  const mainOf = () => { const {tests, talks, ...m} = S; return JSON.stringify(m) };

  const work = async full => { if (who !== 'main' || !me) return; const u = me.uid, same = () => who === 'main' && me?.uid === u, halt = () => { if (!same()) throw {code: 'left'} }; if (!full && !waiting()) return state('ok'); state('busy'); const was = full && mainOf(); let c = 0;
    try { if (full) { const x = await Cloud.user(); halt(); if (!x || x.uid !== u) { state('out'); return dispatchEvent(new Event('viva-out')) } if (x.name && x.name !== me.name) { me.name = x.name; put(localStorage, 'viva-user', JSON.stringify(me)); dispatchEvent(new Event('viva-state')) } }
      if (full || D.m) { const m = D.m, rev = Math.random().toString(36).slice(2); let wrote = false, seen = D.rev; await Cloud.main(u, r => { halt(); if (r && r.rev !== D.rev) { merge(JSON.parse(r.j)); seen = r.rev } wrote = !!m || !r; return wrote ? {j: mainOf(), rev} : null }); halt(); D.rev = wrote ? rev : seen; if (D.m === m) D.m = 0 }
      if (full) for (const l of L) { const a = await Cloud.list(u, l, D.since[l]); halt(); c += join(l, a.map(x => JSON.parse(x.j))); const t = Math.max(0, ...a.map(x => x.at)); if (t) D.since[l] = Math.max(D.since[l] || 0, t - 12e4) }
      for (const l of L) for (const [id, k] of Object.entries(D[l])) { const x = S[l].find(y => y.id === id); await (x ? Cloud.put(u, l, id, JSON.stringify(x)) : Cloud.del(u, l, id)); halt(); if (D[l][id] === k) delete D[l][id] }
      if (full) pulled = Date.now(); local(); warned = false; state(waiting() ? 'busy' : 'ok'); if (waiting()) later(); if (full && (c || was !== mainOf())) dispatchEvent(new Event('viva-sync'))
    } catch (e) { if (e?.code === 'left' || !same()) return; local(); const k = String(e?.code || ''); if (!k) console.error(e); state(/permission/.test(k) ? 'denied' : /exhausted/.test(k) ? 'full' : 'wait'); if (!warned) { warned = true; toast(WHY[st]) } later(st === 'wait' ? 2e4 : 3e5) } };
  const WHY = {wait: 'No internet right now. Your work is kept on this device and will be sent later.', denied: 'This Google account is not on the allowed list. Your work is kept on this device.', full: 'The free daily limit is used up. Your work is kept on this device and will be sent tomorrow.'};
  const sync = full => job = job.then(() => work(full)), flush = () => { clearTimeout(tm); return who === 'main' && waiting() ? sync() : job };
  const open = u => { who = 'main'; me = u; const v = read(localStorage, kS()); S = up(v); D = v ? {...clean(), ...read(localStorage, kD())} : clean(); n = Date.now(); st = 'ok'; pulled = 0; put(localStorage, 'viva-user', JSON.stringify(u)); drop(sessionStorage, 'viva-who'); return Promise.race([sync(true), wait(6000)]) };
  const day = () => S.days[dayKey()] ||= [0, 0, 0], ended = id => { S.runs[id] = {end: 1, up: Date.now()} };
  addEventListener('online', () => who === 'main' && sync(true)); addEventListener('pagehide', () => flush()); document.addEventListener('visibilitychange', () => { if (who !== 'main') return; if (document.hidden) flush(); else if (Date.now() - pulled > 15e3) sync(true) });

  return {get s() { return S }, get who() { return who }, get email() { return me?.email || '' }, get name() { return firstName(me?.name, me?.email) }, get state() { return st }, save, flush, sync: () => sync(true), gaps: GAP,
    get where() { return st === 'ok' ? 'Saved online' : st === 'busy' ? 'Saving' : WHY[st] || '' },
    async login() { const {fresh, ...u} = await Cloud.google(); let ok = true; try { ok = await Cloud.allowed(u.uid) } catch {} if (!ok) { await Cloud.refuse(fresh).catch(() => {}); throw {code: 'not-allowed', email: u.email} } return open(u) },
    guest(again) { who = 'guest'; me = null; S = up(again ? read(sessionStorage, GKEY) : null); D = clean(); st = 'ok'; put(sessionStorage, 'viva-who', 'guest'); local() },
    async resume() { if ((() => { try { return sessionStorage.getItem('viva-who') } catch {} })() === 'guest') return this.guest(true); const u = read(localStorage, 'viva-user'); if (u?.uid) await open(u) },
    /* the copy on this device is removed at log out, unless something still has to be sent */
    async logout(quick) { const w = who; let left = false; if (w === 'main') { if (!quick) await Promise.race([flush(), wait(5000)]); left = waiting(); if (!left) drop(localStorage, kS(), kD()); drop(localStorage, 'viva-user') } else drop(sessionStorage, GKEY); clearTimeout(tm); who = null; me = null; S = blank(); D = clean(); drop(sessionStorage, 'viva-who', 'viva-plan'); if (w === 'main') await Promise.race([Cloud.logout().catch(() => {}), wait(3000)]); return left },
    wipe() { for (const l of L) for (const x of S[l]) D[l][x.id] = ++n; S = {...blank(), set: S.set, reset: Date.now()}; save(); flush() },
    mark(id, ok) { const o = S.q[id] || [0, 0, 0, 0, 0]; S.q[id] = [o[0] + 1, o[1] + (ok ? 1 : 0), Date.now(), ok ? Math.min(5, o[3] + 1) : 0, ok ? 1 : 0]; const d = day(); d[0]++; d[1] = (d[1] || 0) + (ok ? 1 : 0); save() },
    known: id => S.q[id]?.[4] === 1, tried: id => !!S.q[id], due: () => Object.entries(S.q).filter(([, v]) => !v[4] || v[3] < 5 && Date.now() - v[2] >= GAP[v[3]] * DAY - DAY / 4).map(([k]) => k),
    /* Bites, the learning cards: n = the furthest card finished in a module, r = how many times the whole set was finished, s = when it was last started again.
       With two devices the latest start wins, and after the same start the furthest card wins */
    bite: k => { const v = S.bites[k]; return {n: v?.n || 0, r: v?.r || 0} }, keepBite(k, {n: c, r}, fresh) { S.bites[k] = {n: c, r, s: fresh ? Date.now() : S.bites[k]?.s || 0}; save(); later(5000) },
    star(id) { const on = !S.saved[id]; if (on) { S.saved[id] = Date.now(); delete S.un[id] } else { delete S.saved[id]; S.un[id] = Date.now() } save(); return on },
    /* lessons and tests that are not finished yet, newest first */
    get runs() { return Object.entries(S.runs).filter(([, r]) => !r.end).map(([id, r]) => ({id, ...r})).sort((a, b) => b.up - a.up) }, run: id => { const r = S.runs[id]; return r && !r.end ? plain({id, ...r}) : null },
    keepRun(id, r) { S.runs[id] = {...plain(r), up: Date.now()}; for (const x of this.runs.slice(12)) ended(x.id); for (const [k, x] of Object.entries(S.runs)) if (x.end && Date.now() - x.up > 30 * DAY) delete S.runs[k]; save() }, endRun(id) { if (S.runs[id] && !S.runs[id].end) { ended(id); save() } },
    addTest(x) { x.up = Date.now(); S.tests.push(x); D.tests[x.id] = ++n; save() }, dropTest(id) { S.tests = S.tests.filter(x => x.id !== id); S.gone[id] = 1; D.tests[id] = ++n; save() },
    putTalk(x) { x.up = Date.now(); const i = S.talks.findIndex(y => y.id === x.id); if (i < 0) { S.talks.push(x); day()[2]++ } else S.talks[i] = x; D.talks[x.id] = ++n; save() },
    dropTalk(id) { const t = S.talks.find(x => x.id === id); if (!t) return; if (t.draft) day()[2] = Math.max(0, day()[2] - 1); S.talks = S.talks.filter(x => x.id !== id); S.gone[id] = 1; D.talks[id] = ++n; save() },
    streak() { let c = 0; const d = new Date(); if (!S.days[dayKey(d)]) d.setDate(d.getDate() - 1); while (S.days[dayKey(d)]) { c++; d.setDate(d.getDate() - 1) } return c } } })();
