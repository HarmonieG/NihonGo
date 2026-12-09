// Le compagnon : un chat qui grandit avec ton niveau et dont l'humeur suit ta régularité
// (inspiré du dauphin du Flipper Zero).
import { LAYERS, OVERLAYS } from './data/neko-sprites.js';
import * as S from './store.js';
import { speak } from './audio.js';

export const STAGES = [
  { min: 1, key: 'kitten', name: 'Chaton' },
  { min: 4, key: 'cat', name: 'Chat' },
  { min: 8, key: 'maneki', name: 'Maneki-neko' },
];
export const stageOf = lvl => [...STAGES].reverse().find(s => lvl >= s.min);
export const nextStage = lvl => STAGES.find(s => s.min > lvl);
export const petName = () => S.get().settings.petName || 'Mochi';

const pick = a => a[Math.floor(Math.random() * a.length)];

// Humeur du jour : dépend de l'activité, de l'objectif et de la série
export function mood() {
  const s = S.get(), dx = S.dailyXp(), goal = s.goal, st = S.currentStreak();
  const h = new Date().getHours(), name = petName();
  const due = S.dueItems().length;
  const lastDays = s.streak.last ? Math.round((new Date(S.today()) - new Date(s.streak.last)) / 86400000) : null;
  if (lastDays === null) return { key: 'new', eyes: 'open', mouth: 'smile', text: `にゃ！ Moi c'est ${name}. On apprend les hiragana ensemble ?` };
  if (dx >= goal) return { key: 'joy', eyes: 'happy', mouth: 'open', cheeks: true, text: pick(['Objectif du jour atteint ! すごい！', `Série de ${st} jour${st > 1 ? 's' : ''} 🔥 Je suis fier de toi !`, 'Repos bien mérité… ou encore une leçon ?']) };
  if ((h >= 23 || h < 7) && dx === 0) return { key: 'sleep', eyes: 'sleep', mouth: 'neutral', text: 'Zzz… おやすみ…' };
  if (dx > 0) return { key: 'happy', eyes: 'open', mouth: 'smile', cheeks: true, text: pick([`Encore ${goal - dx} XP pour l'objectif du jour !`, 'がんばって！ Courage !', due ? `${due} révision${due > 1 ? 's' : ''} t'attend${due > 1 ? 'ent' : ''}.` : 'On continue ?']) };
  if (lastDays === 1) return { key: 'wait', eyes: 'open', mouth: 'neutral', text: pick([`Une leçon pour garder ta série de ${st} jour${st > 1 ? 's' : ''} ?`, 'Je t\'attendais ! On s\'y met ?']) };
  return { key: 'sad', eyes: 'sad', mouth: 'sad', text: pick(['Tu m\'as manqué… にゃ…', 'On reprend doucement ? Juste une leçon.']) };
}

function palette() {
  const cs = getComputedStyle(document.documentElement);
  return [null, ...[1, 2, 3, 4].map(i => cs.getPropertyValue('--px' + i).trim())];
}

// Dessine le chat dans un canvas 32×32 (agrandi en CSS, pixels nets)
export function drawNeko(canvas, { stage = 'kitten', eyes = 'open', mouth = 'neutral', cheeks = false, tail = false } = {}) {
  const base = stage === 'maneki' ? (tail ? 'manekiTail' : 'manekiBase') : (tail ? 'baseTail' : 'base');
  const grid = LAYERS[base].map(r => [...r]);
  const ov = [`eyes_${eyes}`, `mouth_${mouth}`];
  if (cheeks) ov.push('cheeks');
  if (stage !== 'kitten') ov.push('collar', 'bell');
  for (const o of ov) for (const [x, y, v] of OVERLAYS[o] || []) grid[y][x] = String(v);
  const ctx = canvas.getContext('2d'), pal = palette();
  canvas.width = canvas.height = 32;
  ctx.clearRect(0, 0, 32, 32);
  grid.forEach((row, y) => row.forEach((c, x) => {
    if (c === '.' || !pal[+c]) return;
    ctx.fillStyle = pal[+c]; ctx.fillRect(x, y, 1, 1);
  }));
}

// Compagnon animé : clignement, queue qui bouge, réaction au toucher
export function mountNeko(host, opts = {}) {
  const lvl = S.levelInfo().lvl, st = stageOf(lvl);
  const m = opts.mood || mood();
  host.innerHTML = `<div class="neko ${st.key} m-${m.key}"><canvas width="32" height="32"></canvas>${m.key === 'sleep' ? '<span class="zz">z<i>z</i></span>' : ''}</div>`;
  const wrap = host.firstChild, cv = wrap.querySelector('canvas');
  let state = { stage: st.key, eyes: m.eyes, mouth: m.mouth, cheeks: m.cheeks, tail: false };
  const draw = () => drawNeko(cv, state);
  draw();
  const timers = [];
  if (m.key !== 'sleep') {
    timers.push(setInterval(() => { state.tail = !state.tail; draw(); }, m.key === 'sad' ? 1400 : 650));
    const blink = () => {
      if (state.eyes === 'open') { state.eyes = 'blink'; draw(); setTimeout(() => { state.eyes = m.eyes; draw(); }, 140); }
      timers.push(setTimeout(blink, 2500 + Math.random() * 3000));
    };
    timers.push(setTimeout(blink, 1800));
  }
  wrap.onclick = () => {
    state = { ...state, eyes: 'happy', mouth: 'open', cheeks: true };
    draw(); wrap.classList.remove('hop'); void wrap.offsetWidth; wrap.classList.add('hop');
    speak('にゃ', 1.1);
    opts.onPet?.();
    setTimeout(() => { state = { ...state, eyes: m.eyes, mouth: m.mouth, cheeks: m.cheeks }; draw(); }, 900);
  };
  return { stop: () => timers.forEach(t => { clearInterval(t); clearTimeout(t); }), mood: m, stage: st };
}
