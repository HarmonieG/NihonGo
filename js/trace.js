// Composant de tracé : l'utilisateur dessine chaque trait au doigt, dans l'ordre.
// Le trait est comparé au modèle KanjiVG (position, forme, sens).
import { STROKES } from './data/strokes.js';

const NS = 'http://www.w3.org/2000/svg';
const N = 32; // points de rééchantillonnage
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function resample(pts, n = N) {
  if (pts.length < 2) return Array(n).fill(pts[0] || [0, 0]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const total = cum[cum.length - 1] || 1;
  const out = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const t = (total * i) / (n - 1);
    while (j < pts.length - 1 && cum[j] < t) j++;
    const seg = cum[j] - cum[j - 1] || 1;
    const f = Math.min(Math.max((t - cum[j - 1]) / seg, 0), 1);
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f]);
  }
  return out;
}
const pathLen = pts => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0);
const meanDist = (a, b) => a.reduce((s, p, i) => s + dist(p, b[i]), 0) / a.length;

/**
 * @param {HTMLElement} host
 * @param {string} char
 * @param {{mode?: 'guided'|'faint'|'view', onDone?: (mistakes:number)=>void, onMsg?: (msg:string, ok:boolean)=>void}} opts
 */
export function createTracer(host, char, opts = {}) {
  const mode = opts.mode || 'guided';
  const strokes = STROKES[char] || [];
  const wrap = document.createElement('div');
  wrap.className = 'tracer';
  const svg = el('svg', { viewBox: '0 0 109 109', class: 'tracer-svg' });
  wrap.appendChild(svg);
  // Quadrillage façon cahier d'écriture
  const grid = el('g', { class: 'grid' }, svg);
  el('rect', { x: 1, y: 1, width: 107, height: 107, rx: 6 }, grid);
  el('line', { x1: 54.5, y1: 4, x2: 54.5, y2: 105 }, grid);
  el('line', { x1: 4, y1: 54.5, x2: 105, y2: 54.5 }, grid);

  const ghost = el('g', { class: 'ghost' + (mode === 'faint' ? ' faint' : '') }, svg);
  const done = el('g', { class: 'done' }, svg);
  const hint = el('g', { class: 'hint' }, svg);
  const paths = strokes.map(d => el('path', { d }, ghost));
  const templates = paths.map(p => {
    const L = p.getTotalLength();
    const pts = [];
    for (let i = 0; i < N; i++) { const q = p.getPointAtLength((L * i) / (N - 1)); pts.push([q.x, q.y]); }
    return { pts, len: L };
  });

  const canvas = document.createElement('canvas');
  canvas.className = 'tracer-canvas';
  wrap.appendChild(canvas);
  host.appendChild(wrap);

  let cur = 0, fails = 0, mistakes = 0, drawing = null, finished = false, timers = [];
  const ctx = canvas.getContext('2d');

  function fit() {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    ctx.setTransform(dpr * r.width / 109, 0, 0, dpr * r.height / 109, 0, 0);
  }
  requestAnimationFrame(fit);
  const ro = new ResizeObserver(fit); ro.observe(canvas);

  function showCurrent() {
    hint.innerHTML = '';
    if (finished || mode === 'view') return;
    if (mode === 'guided' || fails >= 2) {
      el('path', { d: strokes[cur], class: 'next' }, hint);
      const [sx, sy] = templates[cur].pts[0];
      el('circle', { cx: sx, cy: sy, r: 4.2, class: 'start' }, hint);
      const t = el('text', { x: sx, y: sy + 1.6, class: 'start-num' }, hint);
      t.textContent = cur + 1;
    }
    if (mode === 'faint' && fails >= 2) animateStroke(cur, hint, 'demo');
  }

  function animateStroke(i, group, cls, delay = 0) {
    return new Promise(res => {
      const p = el('path', { d: strokes[i], class: cls }, group);
      const L = templates[i].len;
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      const dur = Math.max(300, L * 9);
      timers.push(setTimeout(() => {
        p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: dur, fill: 'forwards', easing: 'ease-in-out' });
        timers.push(setTimeout(res, dur));
      }, delay));
    });
  }

  // Démonstration animée de l'ordre des traits
  async function demo() {
    const g = el('g', { class: 'demo-layer' }, svg);
    done.style.opacity = 0; hint.style.opacity = 0;
    for (let i = 0; i < strokes.length; i++) await animateStroke(i, g, 'demo', i ? 150 : 0);
    timers.push(setTimeout(() => { g.remove(); done.style.opacity = 1; hint.style.opacity = 1; }, 700));
  }

  const toLocal = e => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 109, ((e.clientY - r.top) / r.height) * 109];
  };
  function clearInk() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore(); }

  canvas.addEventListener('pointerdown', e => {
    if (finished || mode === 'view') return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drawing = [toLocal(e)];
    clearInk();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    e.preventDefault();
    const p = toLocal(e), last = drawing[drawing.length - 1];
    if (dist(p, last) < 0.6) return;
    drawing.push(p);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#26364d'; ctx.lineWidth = 5; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
  });
  const end = () => {
    if (!drawing) return;
    const pts = drawing; drawing = null;
    check(pts);
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  function check(pts) {
    const tpl = templates[cur];
    const user = resample(pts);
    const len = pathLen(pts);
    const tol = mode === 'faint' ? 12 : 14;
    const d = meanDist(tpl.pts, user);
    const rev = meanDist(tpl.pts, [...user].reverse());
    const shortOk = tpl.len < 12 ? len > 1.5 : len > tpl.len * 0.4;
    const endsOk = dist(tpl.pts[0], user[0]) < tol * 1.6 && dist(tpl.pts[N - 1], user[N - 1]) < tol * 1.6;
    clearInk();
    if (d < tol && shortOk && endsOk) {
      // Trait validé : on « encre » le trait modèle
      el('path', { d: strokes[cur], class: 'ink' }, done);
      cur++; fails = 0;
      if (cur >= strokes.length) {
        finished = true; hint.innerHTML = '';
        wrap.classList.add('complete');
        opts.onDone?.(mistakes);
      } else {
        opts.onMsg?.(`Trait ${cur} ✓`, true);
        showCurrent();
      }
    } else {
      fails++; mistakes++;
      wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
      let msg = 'Pas tout à fait, réessaie.';
      if (rev < tol && d >= tol) msg = 'Bonne forme, mais dans le mauvais sens !';
      else if (dist(tpl.pts[0], user[0]) >= tol * 1.6) msg = `Le trait ${cur + 1} commence au point rouge.`;
      if (fails >= 2) msg += ' Regarde le modèle.';
      opts.onMsg?.(msg, false);
      showCurrent();
    }
  }

  showCurrent();

  return {
    demo,
    reset() { cur = 0; fails = 0; mistakes = 0; finished = false; done.innerHTML = ''; wrap.classList.remove('complete'); showCurrent(); },
    destroy() { timers.forEach(clearTimeout); ro.disconnect(); wrap.remove(); },
    get strokeCount() { return strokes.length; },
  };
}
