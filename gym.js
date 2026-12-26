/* Sample gym records shared by the member app and the staff dashboard.
   Kept in this browser only, and started afresh each day. A real version needs a server. */
window.Gym = (() => {
  const KEY = 'wpf-preview-1', MIN = 6e4, DAY = 864e5, ME = 14;
  const PACKS = {
    '1': { name: '1 month, Basic', months: 1, price: 2000 },
    '2': { name: '2 months, Basic', months: 2, price: 3000 },
    '2p': { name: '2 months with Pilates', months: 2, price: 6500 },
    '3': { name: '3 months, Basic', months: 3, price: 4000 },
    '3p': { name: '3 months with Pilates', months: 3, price: 9000 },
    '6': { name: '6 months, Basic', months: 6, price: 6500 },
    '6p': { name: '6 months with Pilates', months: 6, price: 15000 },
    '12': { name: '12 months, VIP', months: 12, price: 32000 }
  };
  const midnight = t => new Date(t).setHours(0, 0, 0, 0);
  const plusDays = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); };
  const plusMonths = (t, n) => { const d = new Date(t), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d.getTime(); };
  const time = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  const date = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  const when = t => { const n = Math.round((midnight(Date.now()) - midnight(t)) / DAY); return n === 0 || Date.now() - t < DAY / 2 ? time(t) : n === 1 ? 'Yesterday' : date(t); };
  const taka = n => n.toLocaleString('en-US') + ' taka';
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const stay = ms => { const m = Math.max(1, Math.round(ms / MIN)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' hr' + (m % 60 ? ' ' + m % 60 + ' min' : ''); };
  let S;

  function seed() {
    const now = Date.now(), ago = m => now - m * MIN;
    const people = [
      [14, 'Nusrat Jahan', '6', 3], [21, 'Farhana Akter', '3p', 41, 18], [8, 'Sadia Rahman', '12', 212, 37], [33, 'Tania Sultana', '1', -4, 52],
      [27, 'Mim Chowdhury', '2p', 26, 64], [5, 'Rumana Haque', '6p', 98], [39, 'Sharmin Islam', '1', 0], [17, 'Ayesha Siddiqua', '3', 6],
      [42, 'Jannatul Ferdous', '2', -11], [30, 'Lamia Karim', '6', 133], [11, 'Priya Das', '3p', 57], [24, 'Nabila Hossain', '1', 19]
    ];
    const s = { day: midnight(now), next: 1000, members: [], visits: [], pays: [], events: [], notes: [], deskSeen: ago(20), auto: { before7: true, before3: true, onday: true, after3: false }, prefs: { visits: true, pay: true, classes: true } };
    people.forEach(([id, name, pack, days, mins]) => s.members.push({ id, name, pack, end: plusDays(days), inAt: mins ? ago(mins) : null, reminded: null, cash: false }));
    const ev = (t, kind, m, text, warn) => s.events.push({ id: s.next++, t, kind, m, text, warn: !!warn });
    s.members.filter(m => m.inAt).forEach(m => ev(m.inAt, 'in', m.id, m.end < s.day ? 'Package ended ' + plural(Math.round((s.day - m.end) / DAY), 'day') + ' ago' : '', m.end < s.day));
    [[11, 95, 22], [30, 130, 71]].forEach(([m, a, b]) => { s.visits.push({ m, in: ago(a), out: ago(b) }); ev(ago(a), 'in', m, ''); ev(ago(b), 'out', m, 'Stayed ' + stay((a - b) * MIN)); });
    [[1, 72], [3, 65], [5, 88]].forEach(([d, len]) => { const t = plusDays(-d) + 17 * 60 * MIN + d * 7 * MIN; s.visits.push({ m: ME, in: t, out: t + len * MIN }); });
    [[24, '1', 'bKash', 48], [30, '6', 'Cash', 60 * 26], [11, '3p', 'Nagad', 60 * 24 * 5], [ME, '6', 'bKash', 60 * 24 * 180]].forEach(([m, pack, how, mins]) => {
      s.pays.push({ id: s.next++, m, pack, amount: PACKS[pack].price, how, t: ago(mins) });
      if (mins < 60) ev(ago(mins), 'pay', m, PACKS[pack].price.toLocaleString('en-US') + ' taka by ' + how);
    });
    const last = s.visits.find(v => v.m === ME);
    s.notes.push({ id: s.next++, to: ME, t: ago(9), kind: 'pay', title: 'Your package ends in 3 days', body: 'Renew for 6,500 taka to keep training without a break.', read: false });
    s.notes.push({ id: s.next++, to: ME, t: last.out, kind: 'out', title: 'You left at ' + time(last.out), body: 'You trained for ' + stay(last.out - last.in) + '.', read: true });
    s.notes.push({ id: s.next++, to: ME, t: last.in, kind: 'in', title: 'You entered at ' + time(last.in), body: 'Enjoy your workout.', read: true });
    return s;
  }
  const subs = [];
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.day === midnight(Date.now())) return s; } catch {} return null; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} subs.forEach(f => f()); };
  S = load() || seed();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) { S = load() || seed(); subs.forEach(f => f()); } });

  const member = id => S.members.find(m => m.id === id);
  const event = (kind, m, text, warn) => S.events.push({ id: S.next++, t: Date.now(), kind, m, text: text || '', warn: !!warn });
  const note = (to, kind, title, body) => {
    const group = { in: 'visits', out: 'visits', pay: 'pay', class: 'classes' }[kind];
    if (to === ME && group && !S.prefs[group]) return;
    S.notes.push({ id: S.next++, to, t: Date.now(), kind, title, body, read: false });
  };
  const daysLeft = m => Math.round((midnight(m.end) - midnight(Date.now())) / DAY);
  const status = m => { const d = daysLeft(m); return d < 0 ? 'over' : d <= 7 ? 'soon' : 'ok'; };
  const endText = m => { const d = daysLeft(m); return d < 0 ? 'Ended ' + plural(-d, 'day') + ' ago' : d === 0 ? 'Ends today' : d <= 7 ? 'Ends in ' + plural(d, 'day') : 'Ends ' + date(m.end); };
  const newest = list => [...list].sort((a, b) => b.t - a.t || b.id - a.id);
  function enter(id) {
    const m = member(id); if (m.inAt) return;
    m.inAt = Date.now(); const over = daysLeft(m) < 0;
    event('in', id, over ? 'Package ended ' + plural(-daysLeft(m), 'day') + ' ago' : '', over);
    note(id, 'in', 'You entered at ' + time(m.inAt), 'Enjoy your workout.'); save();
  }
  function leave(id) {
    const m = member(id); if (!m.inAt) return;
    const out = Date.now(), len = stay(out - m.inAt);
    S.visits.push({ m: id, in: m.inAt, out }); m.inAt = null;
    event('out', id, 'Stayed ' + len); note(id, 'out', 'You left at ' + time(out), 'You trained for ' + len + '.'); save();
  }
  function pay(id, pack, how) {
    const m = member(id), p = PACKS[pack], from = Math.max(midnight(m.end), midnight(Date.now()));
    m.pack = pack; m.end = plusMonths(from, p.months); m.cash = false; m.reminded = null;
    const r = { id: S.next++, m: id, pack, amount: p.price, how, t: Date.now() }; S.pays.push(r);
    event('pay', id, taka(p.price) + ' by ' + how);
    S.notes.push({ id: S.next++, to: id, t: Date.now(), kind: 'pay', title: 'Payment received', body: taka(p.price) + ' by ' + how + '. Your package now runs until ' + date(m.end) + '.', read: false });
    save(); return r;
  }
  function remind(ids) {
    ids.forEach(id => {
      const m = member(id), d = daysLeft(m);
      m.reminded = Date.now();
      note(id, 'pay', d < 0 ? 'Your package has ended' : d === 0 ? 'Your package ends today' : 'Your package ends in ' + plural(d, 'day'), 'Renew for ' + taka(PACKS[m.pack].price) + ' to keep training without a break.');
    }); save();
  }
  return {
    ME, PACKS, member, daysLeft, status, endText, enter, leave, pay, remind, time, date, when, taka, stay, plural,
    get data() { return S; },
    on: f => subs.push(f),
    today: t => midnight(t) === midnight(Date.now()),
    events: () => newest(S.events), pays: () => newest(S.pays), notesFor: id => newest(S.notes.filter(n => n.to === id)),
    visitsFor: id => S.visits.filter(v => v.m === id).sort((a, b) => b.in - a.in),
    payAtDesk(id) { member(id).cash = true; event('cash', id, 'Will pay ' + taka(PACKS[member(id).pack].price) + ' in cash'); save(); },
    booked(name, day, at) { event('class', ME, name + ', ' + day + ' at ' + at); note(ME, 'class', name + ' is booked', day + ' at ' + at + '.'); save(); },
    cancelled(name, day) { event('cancel', ME, name + ', ' + day); note(ME, 'class', name + ' is cancelled', 'Your place on ' + day + ' is free for someone else.'); save(); },
    notice(ids, title, body) { ids.forEach(id => note(id, 'notice', title, body)); event('notice', null, title + ', to ' + plural(ids.length, 'member')); save(); },
    readAll(id) { const un = S.notes.filter(n => n.to === id && !n.read); if (un.length) { un.forEach(n => n.read = true); save(); } },
    add(name, pack, how) { const id = Math.max(...S.members.map(m => m.id)) + 1; S.members.push({ id, name, pack, end: midnight(Date.now()), inAt: null, reminded: null, cash: false }); event('new', id, PACKS[pack].name); pay(id, pack, how); return id; },
    setPref(k) { S.prefs[k] = !S.prefs[k]; save(); }, setAuto(k) { S.auto[k] = !S.auto[k]; save(); },
    seen() { S.deskSeen = Date.now(); save(); },
    reset() { S = seed(); save(); }
  };
})();
