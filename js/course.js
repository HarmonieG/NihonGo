// Parcours de leçons et génération des exercices.
import { KANA, UNITS, unitOfKana } from './data/kana.js';
import { VOCAB } from './data/vocab.js';

export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const chunk = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; };

// Romaji d'un mot (kana par kana, sauf lecture forcée)
export const romaji = v => v.r || [...v.w].map(c => KANA[c]?.r ?? c).join('');

// Un mot est débloqué par l'unité de son kana le plus avancé
const unitOfWord = v => Math.max(...[...v.w].map(c => unitOfKana[c] ?? 99));
export const WORDS = VOCAB.map(v => ({ ...v, unit: unitOfWord(v) })).filter(v => v.unit < UNITS.length);
export const wordByKana = Object.fromEntries(WORDS.map(v => [v.w, v]));

// Kana qui se ressemblent : utilisés comme pièges dans les QCM
const LOOKALIKE = ['あおめぬ', 'ねれわ', 'はほま', 'るろ', 'さちき', 'いり', 'こい', 'しつ', 'くへ', 'たな', 'うら', 'すむ', 'けは', 'そろ', 'えん', 'もし'];
const lookalikes = k => LOOKALIKE.filter(g => g.includes(k)).join('').replace(new RegExp(k, 'g'), '');

// ── Construction du parcours ──
export const COURSE = UNITS.map((u, ui) => {
  const size = u.tip ? 5 : 3;
  const lessons = [];
  chunk(u.kana, size).forEach((ks, i) => lessons.push({ id: `${u.id}-d${i + 1}`, kind: 'discover', kana: ks, unit: ui, icon: '✍️', label: 'Découvrir ' + ks.join(' ') }));
  lessons.push({ id: `${u.id}-p`, kind: 'practice', kana: u.kana, unit: ui, icon: '🎯', label: 'Pratique' });
  const words = WORDS.filter(w => w.unit === ui);
  chunk(words, 6).forEach((ws, i) => lessons.push({ id: `${u.id}-w${i + 1}`, kind: 'words', words: ws.map(w => w.w), unit: ui, icon: '💬', label: 'Vocabulaire' }));
  return { ...u, index: ui, lessons };
});
export const LESSONS = COURSE.flatMap(u => u.lessons);
export const lessonById = Object.fromEntries(LESSONS.map(l => [l.id, l]));

const knownKana = ui => UNITS.slice(0, ui + 1).flatMap(u => u.kana);
const knownWords = ui => WORDS.filter(w => w.unit <= ui);

// ── Exercices ──
function kanaOptions(k, pool, n = 4) {
  const others = pool.filter(x => x !== k && KANA[x].r !== KANA[k].r);
  const tricky = shuffle([...lookalikes(k)].filter(x => others.includes(x))).slice(0, 1);
  const rest = shuffle(others.filter(x => !tricky.includes(x))).slice(0, n - 1 - tricky.length);
  return shuffle([k, ...tricky, ...rest]);
}
function wordOptions(v, pool, n = 4) {
  const others = shuffle(pool.filter(x => x.w !== v.w && x.fr !== v.fr)).slice(0, n - 1);
  return shuffle([v, ...others]);
}

// Exercices sur un kana
const kanaEx = {
  k2r: (k, pool) => ({ type: 'mcq', item: 'k:' + k, prompt: { kana: k }, q: 'Comment se lit ce kana ?', options: kanaOptions(k, pool).map(x => ({ id: x, label: KANA[x].r })), answer: k, kana: k }),
  r2k: (k, pool) => ({ type: 'mcq', item: 'k:' + k, prompt: { romaji: KANA[k].r }, q: 'Quel kana se lit ainsi ?', options: kanaOptions(k, pool).map(x => ({ id: x, label: x, jp: true })), answer: k, kana: k }),
  a2k: (k, pool) => ({ type: 'mcq', item: 'k:' + k, prompt: { audio: k }, q: 'Quel kana entends-tu ?', options: kanaOptions(k, pool).map(x => ({ id: x, label: x, jp: true })), answer: k, kana: k, needsVoice: true }),
  trace: (k, _p, mode = 'faint') => ({ type: 'trace', item: 'k:' + k, kana: k, mode }),
};
// Exercices sur un mot
const wordEx = {
  w2f: (v, pool) => ({ type: 'mcq', item: 'v:' + v.w, prompt: { word: v.w }, q: 'Que signifie ce mot ?', options: wordOptions(v, pool).map(x => ({ id: x.w, label: `${x.e} ${x.fr}` })), answer: v.w, word: v.w }),
  f2w: (v, pool) => ({ type: 'mcq', item: 'v:' + v.w, prompt: { fr: v }, q: 'Comment dit-on en japonais ?', options: wordOptions(v, pool).map(x => ({ id: x.w, label: x.w, jp: true })), answer: v.w, word: v.w }),
  build: (v, _pool, ui) => {
    const extra = shuffle(knownKana(ui).filter(k => !v.w.includes(k))).slice(0, Math.max(2, 6 - v.w.length));
    return { type: 'build', item: 'v:' + v.w, word: v.w, tiles: shuffle([...v.w, ...extra]) };
  },
  a2w: (v, pool) => ({ type: 'mcq', item: 'v:' + v.w, prompt: { audio: v.w }, q: 'Quel mot entends-tu ?', options: wordOptions(v, pool).map(x => ({ id: x.w, label: x.w, jp: true })), answer: v.w, word: v.w, needsVoice: true }),
};

// Évite que deux exercices de tracé se suivent
function spread(list) {
  const traces = list.filter(e => e.type === 'trace'), rest = list.filter(e => e.type !== 'trace');
  const step = Math.max(2, Math.floor(rest.length / (traces.length + 1)));
  traces.forEach((t, i) => rest.splice(Math.min(rest.length, (i + 1) * step + i), 0, t));
  return rest;
}

export function buildLesson(lesson) {
  const ui = lesson.unit;
  const pool = knownKana(ui);
  if (lesson.kind === 'discover') {
    const out = [];
    if (lesson.id.endsWith('-d1') && UNITS[ui].tip) out.push({ type: 'tip', text: UNITS[ui].tip, title: UNITS[ui].name });
    for (const k of lesson.kana) {
      out.push({ type: 'introKana', kana: k, item: 'k:' + k });
      out.push(kanaEx.trace(k, pool, 'guided'));
      out.push(kanaEx.k2r(k, pool));
    }
    for (const k of shuffle(lesson.kana)) out.push(pick([kanaEx.r2k, kanaEx.a2k])(k, pool));
    return out;
  }
  if (lesson.kind === 'practice') {
    const ex = [];
    for (const k of lesson.kana) {
      const kinds = shuffle([kanaEx.k2r, kanaEx.r2k, kanaEx.a2k]).slice(0, 2);
      kinds.forEach(f => ex.push(f(k, pool)));
    }
    const older = UNITS.slice(0, ui).flatMap(u => u.kana);
    shuffle(older).slice(0, 3).forEach(k => ex.push(pick([kanaEx.k2r, kanaEx.r2k])(k, pool)));
    shuffle(lesson.kana).slice(0, lesson.kana.length > 5 ? 3 : 2).forEach(k => ex.push(kanaEx.trace(k, pool, 'faint')));
    return spread(shuffle(ex));
  }
  // Vocabulaire
  const words = lesson.words.map(w => wordByKana[w]);
  const wpool = knownWords(ui);
  const out = [];
  words.forEach((v, i) => {
    out.push({ type: 'introWord', word: v.w, item: 'v:' + v.w });
    out.push(wordEx.w2f(v, wpool));
    if (i % 2 === 1) {
      out.push(wordEx.build(words[i - 1], wpool, ui));
      out.push(wordEx.f2w(v, wpool));
    }
  });
  if (words.length % 2 === 1) out.push(wordEx.build(words[words.length - 1], wpool, ui));
  shuffle(words).slice(0, 3).forEach(v => out.push(pick([wordEx.a2w, wordEx.f2w, wordEx.build])(v, wpool, ui)));
  return out;
}

// Session de révision à partir des éléments dus
export function buildReview(ids, maxUnit) {
  const pool = knownKana(maxUnit), wpool = knownWords(maxUnit);
  const ex = ids.slice(0, 15).map(id => {
    const [t, val] = [id[0], id.slice(2)];
    if (t === 'k') {
      if (!KANA[val]) return null;
      return Math.random() < 0.25 ? kanaEx.trace(val, pool, 'faint') : pick([kanaEx.k2r, kanaEx.r2k, kanaEx.a2k])(val, pool);
    }
    const v = wordByKana[val];
    if (!v) return null;
    return pick([wordEx.w2f, wordEx.f2w, wordEx.build, wordEx.a2w])(v, wpool, maxUnit);
  }).filter(Boolean);
  return spread(ex);
}
