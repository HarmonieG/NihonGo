// État persistant : XP, niveau, série de jours, leçons terminées, révision espacée.
const KEY = 'nihongo-v1';
const DAY = 86400000;
// Intervalles de révision (en jours) par « boîte » de Leitner
const INTERVALS = [0, 0.5, 1, 3, 7, 14, 30, 60];

const defaults = () => ({
  xp: 0,
  streak: { count: 0, last: null, best: 0 },
  daily: { date: null, xp: 0 },
  goal: 30,
  lessons: {},
  srs: {},
  mnemos: {},
  settings: { sound: true, romaji: true, theme: 'papier', petName: 'Mochi' },
});

let state = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw) return { ...defaults(), ...raw, settings: { ...defaults().settings, ...raw.settings } };
  } catch (e) { /* stockage indisponible */ }
  return defaults();
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}
export const get = () => state;
export function replace(s) { state = { ...defaults(), ...s }; save(); }
export function reset() { state = defaults(); save(); }

// ── Dates ──
export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function yesterday() { return today(new Date(Date.now() - DAY)); }

// La série est « vivante » si la dernière activité date d'aujourd'hui ou d'hier
export function currentStreak() {
  const { count, last } = state.streak;
  return last === today() || last === yesterday() ? count : 0;
}
export function dailyXp() { return state.daily.date === today() ? state.daily.xp : 0; }

// ── XP et niveaux ──
// Niveau n atteint à 25·n·(n-1) XP : 0, 50, 150, 300, 500…
export function levelInfo(xp = state.xp) {
  let lvl = 1;
  while (xp >= 25 * (lvl + 1) * lvl) lvl++;
  const from = 25 * lvl * (lvl - 1), to = 25 * (lvl + 1) * lvl;
  return { lvl, from, to, pct: (xp - from) / (to - from) };
}

export function addXp(n) {
  const t = today();
  const before = levelInfo().lvl;
  state.xp += n;
  if (state.daily.date !== t) state.daily = { date: t, xp: 0 };
  state.daily.xp += n;
  let streakUp = false;
  if (state.streak.last !== t) {
    state.streak.count = state.streak.last === yesterday() ? state.streak.count + 1 : 1;
    state.streak.last = t;
    state.streak.best = Math.max(state.streak.best || 0, state.streak.count);
    streakUp = true;
  }
  save();
  return { levelUp: levelInfo().lvl > before, streakUp };
}

// ── Mnémos personnels ──
export const myMnemo = k => state.mnemos?.[k] || '';
export function setMnemo(k, text) {
  state.mnemos = state.mnemos || {};
  if (text.trim()) state.mnemos[k] = text.trim(); else delete state.mnemos[k];
  save();
}

// ── Leçons ──
export const isDone = id => !!state.lessons[id]?.done;
export function completeLesson(id, stars) {
  const prev = state.lessons[id];
  state.lessons[id] = { done: true, stars: Math.max(stars, prev?.stars || 0) };
  save();
}

// ── Révision espacée (Leitner) ──
// id : « k:あ » pour un kana, « v:ねこ » pour un mot
export function grade(id, ok) {
  const now = Date.now();
  const it = state.srs[id] || { box: 0, due: now, ok: 0, ko: 0 };
  if (ok) { it.box = Math.min(it.box + 1, INTERVALS.length - 1); it.ok++; }
  else { it.box = 1; it.ko++; }
  it.due = now + INTERVALS[it.box] * DAY;
  state.srs[id] = it;
  save();
}
export function dueItems(now = Date.now()) {
  return Object.entries(state.srs).filter(([, it]) => it.due <= now)
    .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due).map(([id]) => id);
}
// Maîtrise d'un élément entre 0 et 1, pour colorer le tableau des kana
export function mastery(id) {
  const it = state.srs[id];
  return it ? Math.min(it.box / 5, 1) : null;
}
