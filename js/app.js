import * as S from './store.js';
import { KANA, UNITS, RESOURCES } from './data/kana.js';
import { COURSE, LESSONS, lessonById, buildLesson, buildReview, wordByKana, romaji, WORDS } from './course.js';
import { createTracer } from './trace.js';
import { speak, sfx, hasVoice } from './audio.js';
import { mountNeko, stageOf, nextStage, petName, drawNeko } from './neko.js';

// ── Thèmes ──
export const THEMES = { papier: 'Papier', gameboy: 'Game Boy', flipper: 'Flipper' };
function applyTheme() {
  const t = S.get().settings.theme || 'papier';
  document.documentElement.dataset.theme = t;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', bg);
}
applyTheme();
let pet = null;
const killPet = () => { pet?.stop(); pet = null; };

const $app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let tracer = null;

// Mnémos : l'image perso d'abord, puis la nôtre, puis l'« autre idée » (Wikibooks)
function mnemoHtml(k, full = true) {
  const mine = S.myMnemo(k), info = KANA[k];
  let h = mine ? `<div class="mnemo mine">✏️ <b>Mon image :</b> ${esc(mine)}</div>` : '';
  if (full || !mine) h += `<div class="mnemo">💡 ${esc(info.m)}</div>`;
  if (full && info.alt) h += `<div class="mnemo alt">🔁 <b>Autre idée :</b> ${esc(info.alt)}</div>`;
  return h;
}
const killTracer = () => { tracer?.destroy(); tracer = null; killPet(); };

// ── Progression ──
const lessonUnlocked = id => { const i = LESSONS.findIndex(l => l.id === id); return i === 0 || S.isDone(LESSONS[i - 1].id); };
const currentLesson = () => LESSONS.find(l => !S.isDone(l.id));
const maxUnitReached = () => { const c = currentLesson(); return c ? c.unit : UNITS.length - 1; };
const learnedKana = () => Object.keys(S.get().srs).filter(id => id.startsWith('k:')).length;
const learnedWords = () => Object.keys(S.get().srs).filter(id => id.startsWith('v:')).length;

// ── Barre du haut ──
function topBar() {
  const st = S.currentStreak(), li = S.levelInfo(), dx = S.dailyXp(), goal = S.get().goal;
  const pct = Math.min(dx / goal, 1);
  return `<header class="topbar">
    <div class="pill ${st ? 'fire' : 'cold'}" title="Série de jours">🔥 <b>${st}</b></div>
    <div class="pill lvl" title="Niveau"><span class="lvl-badge">Nv ${li.lvl}</span>
      <span class="bar"><i style="width:${li.pct * 100}%"></i></span></div>
    <div class="pill goal" title="Objectif du jour">
      <svg viewBox="0 0 36 36" class="ring"><circle cx="18" cy="18" r="15" class="bg"/><circle cx="18" cy="18" r="15" class="fg" style="stroke-dasharray:${pct * 94.2} 94.2"/></svg>
      <b>${dx}</b>/${goal}</div>
  </header>`;
}
function tabBar(active) {
  const t = (h, ic, lb) => `<a href="#/${h}" class="${active === h ? 'on' : ''}"><span>${ic}</span>${lb}</a>`;
  return `<nav class="tabbar">${t('', '🗺️', 'Parcours')}${t('kana', 'あ', 'Kana')}${t('mots', '💬', 'Mots')}${t('profil', '👤', 'Profil')}</nav>`;
}

// ── Écran parcours ──
function renderHome() {
  killTracer();
  const due = S.dueItems().length, cur = currentLesson();
  let html = topBar() + '<main class="home">';
  const li = S.levelInfo(), stg = stageOf(li.lvl), nx = nextStage(li.lvl);
  html += `<section class="pet-card"><div class="pet-host"></div><div class="pet-info">
    <div class="pet-name"><b>${esc(petName())}</b> <small>${stg.name} · Nv ${li.lvl}</small></div>
    <div class="bubble" id="bubble"></div>
    <div class="bar xp"><i style="width:${li.pct * 100}%"></i></div>
    <small class="muted">${S.get().xp - li.from}/${li.to - li.from} XP${nx ? ` · évolue au Nv ${nx.min}` : ''}</small>
  </div></section>`;
  if (due) html += `<button class="review-card" id="review"><span class="big">🔁</span><span><b>Révisions</b><br>${due} élément${due > 1 ? 's' : ''} à revoir</span><span class="go">›</span></button>`;
  for (const u of COURSE) {
    const doneCount = u.lessons.filter(l => S.isDone(l.id)).length;
    html += `<section class="unit u${u.index % 4}"><div class="unit-head"><div><small>Unité ${u.index + 1} · ${doneCount}/${u.lessons.length}</small><h2>${esc(u.name)}</h2></div><div class="unit-kana">${u.title}</div></div><div class="path">`;
    u.lessons.forEach((l, i) => {
      const done = S.isDone(l.id), open = lessonUnlocked(l.id), isCur = cur && cur.id === l.id;
      const stars = S.get().lessons[l.id]?.stars || 0;
      const off = [0, 1, 2, 1, 0, -1, -2, -1][i % 8] * 52;
      html += `<button class="node ${done ? 'done' : ''} ${isCur ? 'current' : ''} ${open ? '' : 'locked'}" data-l="${l.id}" style="--x:${off}px" ${open ? '' : 'disabled'}>
        ${isCur ? '<span class="start-tag">Commencer</span>' : ''}
        <span class="ic">${open ? l.icon : '🔒'}</span>
        <span class="lbl">${esc(l.label)}</span>
        ${done ? `<span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>` : ''}
      </button>`;
    });
    html += '</div></section>';
  }
  if (!cur) html += '<p class="center muted">🎉 Tu as terminé tout le parcours hiragana ! Continue les révisions pour tout garder en tête.</p>';
  html += '</main>' + tabBar('');
  $app.innerHTML = html;
  pet = mountNeko($app.querySelector('.pet-host'), { onPet: () => { document.getElementById('bubble').textContent = pick(['にゃ〜！', 'Ronron…', 'Encore ! にゃ！', 'すき！ (j\'aime !)']); } });
  document.getElementById('bubble').textContent = pet.mood.text;
  $app.querySelectorAll('.node:not(.locked)').forEach(b => b.onclick = () => startLesson(lessonById[b.dataset.l]));
  document.getElementById('review')?.addEventListener('click', startReview);
  const c = $app.querySelector('.node.current');
  if (c && !renderHome.scrolled) { renderHome.scrolled = true; c.scrollIntoView({ block: 'center' }); }
}

// ── Tableau des kana ──
function renderKana() {
  killTracer();
  let html = topBar() + '<main class="kana-page"><h1>Hiragana</h1><p class="muted">Touche un kana pour voir son moyen mnémotechnique et t\'entraîner à l\'écrire.</p>';
  for (const u of UNITS) {
    html += `<h3>${esc(u.name)}</h3><div class="kgrid">`;
    for (const k of u.kana) {
      const m = S.mastery('k:' + k);
      html += `<button class="kcell ${m === null ? 'new' : ''}" data-k="${k}" style="--m:${m ?? 0}"><span class="jp">${k}</span><small>${KANA[k].r}${S.myMnemo(k) ? ' ✏️' : ''}</small></button>`;
    }
    html += '</div>';
  }
  html += '<p class="muted small">Couleur : plus la case est verte, mieux le kana est maîtrisé. ✏️ = tu as ton image à toi.</p>';
  html += '<h3>Pour aller plus loin</h3><ul class="res">' + RESOURCES.map(r => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.name)}</a><br><small class="muted">${esc(r.note)}</small></li>`).join('') + '</ul>';
  html += '</main>' + tabBar('kana');
  $app.innerHTML = html;
  $app.querySelectorAll('.kcell').forEach(b => b.onclick = () => openKana(b.dataset.k));
}

function openKana(k) {
  killTracer();
  const info = KANA[k];
  const sheet = document.createElement('div');
  sheet.className = 'modal';
  sheet.innerHTML = `<div class="sheet">
    <button class="x" aria-label="Fermer">✕</button>
    <div class="kana-head"><span class="jp huge">${k}</span><div><div class="romaji">${info.r}</div><button class="sound">🔊 Écouter</button></div></div>
    <div class="mnemos">${mnemoHtml(k)}</div>
    <div class="trace-host"></div>
    <div class="trace-msg muted">Trace le kana au doigt, trait par trait.</div>
    <div class="row"><button class="btn ghost" id="demo">▶︎ Ordre des traits</button><button class="btn ghost" id="again">↺ Recommencer</button></div>
    <h3>Mon image à moi</h3>
    <p class="muted small">L'image la plus efficace est souvent celle qu'on invente soi-même. Elle s'affichera en premier dans les leçons.</p>
    <textarea id="mine" rows="2" maxlength="200" placeholder="Ex. : ça me fait penser à…">${esc(S.myMnemo(k))}</textarea>
    <div class="row"><button class="btn primary sm" id="saveMine">Enregistrer</button></div>
  </div>`;
  document.body.appendChild(sheet);
  const msg = sheet.querySelector('.trace-msg');
  const mk = () => { tracer?.destroy(); tracer = createTracer(sheet.querySelector('.trace-host'), k, { mode: 'guided', onMsg: (t, ok) => { msg.textContent = t; msg.className = 'trace-msg ' + (ok ? 'ok' : 'ko'); }, onDone: m => { msg.textContent = m ? `Terminé (${m} erreur${m > 1 ? 's' : ''})` : 'Parfait ! ✨'; msg.className = 'trace-msg ok'; sfx.good(); } }); };
  mk();
  speak(k);
  sheet.querySelector('.sound').onclick = () => speak(k);
  sheet.querySelector('#demo').onclick = () => tracer.demo();
  sheet.querySelector('#again').onclick = mk;
  sheet.querySelector('#saveMine').onclick = () => {
    S.setMnemo(k, sheet.querySelector('#mine').value);
    sheet.querySelector('.mnemos').innerHTML = mnemoHtml(k);
    toast(S.myMnemo(k) ? 'Image enregistrée ✓' : 'Image supprimée');
  };
  const close = () => { killTracer(); sheet.remove(); };
  sheet.querySelector('.x').onclick = close;
  sheet.onclick = e => { if (e.target === sheet) close(); };
}

// ── Liste des mots ──
function renderWords() {
  killTracer();
  const seen = new Set(Object.keys(S.get().srs).filter(i => i.startsWith('v:')).map(i => i.slice(2)));
  let html = topBar() + `<main class="kana-page"><h1>Vocabulaire</h1><p class="muted">${seen.size} mot${seen.size > 1 ? 's' : ''} appris sur ${WORDS.length}. Touche un mot pour l'écouter.</p><ul class="wlist">`;
  for (const v of WORDS) {
    const ok = seen.has(v.w);
    html += `<li class="${ok ? '' : 'locked'}" data-w="${v.w}"><span class="e">${ok ? v.e : '🔒'}</span><span class="jp">${ok ? v.w : '・・・'}</span><span class="r">${ok ? romaji(v) : ''}</span><span class="fr">${ok ? esc(v.fr) : `Unité ${v.unit + 1}`}</span></li>`;
  }
  html += '</ul></main>' + tabBar('mots');
  $app.innerHTML = html;
  $app.querySelectorAll('.wlist li:not(.locked)').forEach(li => li.onclick = () => speak(li.dataset.w));
}

// ── Profil & réglages ──
function renderProfile() {
  killTracer();
  const s = S.get(), li = S.levelInfo();
  const done = LESSONS.filter(l => S.isDone(l.id)).length;
  $app.innerHTML = topBar() + `<main class="profile">
    <h1>Profil</h1>
    <div class="stats">
      <div><b>${li.lvl}</b><small>Niveau</small></div>
      <div><b>${s.xp}</b><small>XP total</small></div>
      <div><b>${S.currentStreak()}</b><small>Série 🔥</small></div>
      <div><b>${s.streak.best || 0}</b><small>Record</small></div>
      <div><b>${learnedKana()}/71</b><small>Kana vus</small></div>
      <div><b>${learnedWords()}</b><small>Mots vus</small></div>
    </div>
    <p class="muted center">${done}/${LESSONS.length} leçons terminées · ${li.to - s.xp} XP avant le niveau ${li.lvl + 1}</p>
    <h3>Apparence</h3>
    <div class="themes">${Object.entries(THEMES).map(([k, n]) => `<button class="theme-btn ${(s.settings.theme || 'papier') === k ? 'on' : ''}" data-t="${k}"><span class="sw sw-${k}"><i></i><i></i><i></i><i></i></span>${n}</button>`).join('')}</div>
    <label class="set">Nom du chat <input type="text" id="petname" maxlength="16" value="${esc(petName())}"></label>
    <h3>Réglages</h3>
    <label class="set">Objectif quotidien
      <select id="goal">${[10, 20, 30, 50, 80].map(g => `<option ${g === s.goal ? 'selected' : ''} value="${g}">${g} XP</option>`).join('')}</select></label>
    <label class="set">Son et voix <input type="checkbox" id="sound" ${s.settings.sound ? 'checked' : ''}></label>
    <label class="set">Afficher le romaji des mots <input type="checkbox" id="romaji" ${s.settings.romaji ? 'checked' : ''}></label>
    ${hasVoice() ? '' : '<p class="muted small">⚠️ Aucune voix japonaise détectée sur cet appareil : les exercices d\'écoute sont remplacés. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › Japonais.</p>'}
    <h3>Sauvegarde</h3>
    <p class="muted small">La progression est enregistrée sur cet appareil. Tu peux l'exporter pour la transférer.</p>
    <div class="row"><button class="btn ghost" id="exp">⬇︎ Exporter</button><button class="btn ghost" id="imp">⬆︎ Importer</button><button class="btn danger" id="rst">Réinitialiser</button></div>
    <input type="file" id="file" accept="application/json" hidden>
    <p class="muted small center credits">Tracés : <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener">KanjiVG</a> (CC BY-SA 3.0) · Mnémos « autre idée » : <a href="https://fr.wikibooks.org/wiki/Japonais/Hiragana/Le%C3%A7on_1" target="_blank" rel="noopener">Wikibooks</a> (CC BY-SA) · <a href="https://github.com/HarmonieG/NihonGo" target="_blank" rel="noopener">Code source</a> · Harmonie Games</p>
  </main>` + tabBar('profil');
  const $ = id => document.getElementById(id);
  $app.querySelectorAll('.theme-btn').forEach(b => b.onclick = () => { s.settings.theme = b.dataset.t; S.save(); applyTheme(); renderProfile(); });
  $('petname').onchange = e => { s.settings.petName = e.target.value.trim() || 'Mochi'; S.save(); };
  $('goal').onchange = e => { s.goal = +e.target.value; S.save(); renderProfile(); };
  $('sound').onchange = e => { s.settings.sound = e.target.checked; S.save(); };
  $('romaji').onchange = e => { s.settings.romaji = e.target.checked; S.save(); };
  $('exp').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S.get(), null, 1)], { type: 'application/json' }));
    a.download = `nihongo-sauvegarde-${S.today()}.json`; a.click();
  };
  $('imp').onclick = () => $('file').click();
  $('file').onchange = async e => {
    try { const data = JSON.parse(await e.target.files[0].text()); if (typeof data.xp !== 'number') throw 0; S.replace(data); renderProfile(); toast('Progression importée ✓'); }
    catch { toast('Fichier invalide'); }
  };
  $('rst').onclick = () => { if (confirm('Effacer toute ta progression ?')) { S.reset(); renderProfile(); } };
}

function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2200);
}

// ── Session (leçon ou révision) ──
let ses = null;

function startLesson(lesson) {
  let ex = buildLesson(lesson);
  if (!hasVoice()) ex = ex.map(e => e.needsVoice ? { ...e, prompt: e.kana ? { romaji: KANA[e.kana].r } : { fr: wordByKana[e.word] }, q: e.kana ? 'Quel kana se lit ainsi ?' : 'Comment dit-on en japonais ?' } : e);
  ses = { lesson, queue: ex, i: 0, total: ex.filter(scorable).length, correct: 0, wrong: 0, retried: new Set() };
  renderStep();
}
function startReview() {
  const ids = S.dueItems();
  let ex = buildReview(ids, maxUnitReached());
  if (!hasVoice()) ex = ex.map(e => e.needsVoice ? { ...e, prompt: e.kana ? { romaji: KANA[e.kana].r } : { fr: wordByKana[e.word] }, q: e.kana ? 'Quel kana se lit ainsi ?' : 'Comment dit-on en japonais ?' } : e);
  if (!ex.length) return;
  ses = { review: true, queue: ex, i: 0, total: ex.length, correct: 0, wrong: 0, retried: new Set() };
  renderStep();
}
const scorable = e => ['mcq', 'build', 'trace'].includes(e.type);

function sessionShell(inner, footer = '') {
  const done = ses.queue.slice(0, ses.i).filter(scorable).length;
  const pct = Math.min(100, (done / Math.max(1, ses.queue.filter(scorable).length)) * 100);
  return `<div class="session">
    <div class="s-top"><button class="x" id="quit" aria-label="Quitter">✕</button><div class="progress"><i style="width:${pct}%"></i></div></div>
    <div class="s-body">${inner}</div>
    <div class="s-foot">${footer}</div>
  </div>`;
}

function renderStep() {
  killTracer();
  const e = ses.queue[ses.i];
  if (!e) return finish();
  const R = { tip: stepTip, introKana: stepIntroKana, introWord: stepIntroWord, mcq: stepMcq, build: stepBuild, trace: stepTrace }[e.type];
  R(e);
  document.getElementById('quit').onclick = () => { if (confirm('Quitter la leçon ? Ta progression dans cette leçon sera perdue.')) { ses = null; route(); } };
}
const next = () => { ses.i++; renderStep(); };

function stepTip(e) {
  $app.innerHTML = sessionShell(`<div class="label">Nouvelle notion</div><h2>${esc(e.title)}</h2><div class="mnemo big">💡 ${esc(e.text)}</div>`, '<button class="btn primary" id="go">Continuer</button>');
  document.getElementById('go').onclick = next;
}

function stepIntroKana(e) {
  const k = e.kana, info = KANA[k];
  $app.innerHTML = sessionShell(`<div class="label">✨ Nouveau kana</div>
    <div class="kana-head"><button class="jp huge tap" id="say">${k}</button><div><div class="romaji">${info.r}</div><button class="sound" id="say2">🔊 Écouter</button></div></div>
    ${mnemoHtml(k)}
    <div class="trace-host small"></div>
    <div class="center"><button class="btn ghost sm" id="demo">▶︎ Revoir l'ordre des traits</button></div>`,
    '<button class="btn primary" id="go">Je l\'essaie !</button>');
  tracer = createTracer($app.querySelector('.trace-host'), k, { mode: 'view' });
  setTimeout(() => tracer?.demo(), 400);
  speak(k);
  const say = () => speak(k);
  document.getElementById('say').onclick = say; document.getElementById('say2').onclick = say;
  document.getElementById('demo').onclick = () => tracer.demo();
  document.getElementById('go').onclick = next;
}

function stepIntroWord(e) {
  const v = wordByKana[e.word];
  $app.innerHTML = sessionShell(`<div class="label">✨ Nouveau mot</div>
    <div class="word-card"><div class="emoji">${v.e}</div><button class="jp word tap" id="say">${v.w}</button>
    <div class="romaji">${romaji(v)}</div><div class="fr">${esc(v.fr)}</div>${v.note ? `<div class="note">ℹ️ ${esc(v.note)}</div>` : ''}</div>
    <div class="center"><button class="sound" id="say2">🔊 Écouter</button></div>`,
    '<button class="btn primary" id="go">Continuer</button>');
  speak(v.w);
  document.getElementById('say').onclick = document.getElementById('say2').onclick = () => speak(v.w);
  document.getElementById('go').onclick = next;
}

function promptHtml(p) {
  const showR = S.get().settings.romaji;
  if (p.kana) return `<div class="prompt"><span class="jp huge">${p.kana}</span></div>`;
  if (p.romaji) return `<div class="prompt"><span class="romaji huge-r">${p.romaji}</span></div>`;
  if (p.audio) return `<div class="prompt"><button class="audio-btn" id="play">🔊</button><small class="muted">Touche pour réécouter</small></div>`;
  if (p.word) { const v = wordByKana[p.word]; return `<div class="prompt"><button class="jp word tap" id="play">${v.w}</button>${showR ? `<div class="romaji">${romaji(v)}</div>` : ''}</div>`; }
  if (p.fr) return `<div class="prompt"><div class="emoji">${p.fr.e}</div><div class="fr big">${esc(p.fr.fr)}</div></div>`;
  return '';
}

function stepMcq(e) {
  $app.innerHTML = sessionShell(`<div class="label">${esc(e.q)}</div>${promptHtml(e.prompt)}
    <div class="options ${e.options.some(o => o.jp) ? 'jp-opts' : ''}">${e.options.map((o, i) => `<button class="opt ${o.jp ? 'jp' : ''}" data-id="${o.id}"><kbd>${i + 1}</kbd>${esc(o.label)}</button>`).join('')}</div>`,
    '<button class="btn primary" id="check" disabled>Vérifier</button>');
  const audio = e.prompt.audio || e.prompt.word;
  if (audio) { const play = () => speak(audio); document.getElementById('play').onclick = play; if (e.prompt.audio) setTimeout(play, 250); }
  let sel = null;
  const check = document.getElementById('check');
  $app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    $app.querySelectorAll('.opt').forEach(x => x.classList.remove('sel'));
    b.classList.add('sel'); sel = b.dataset.id; check.disabled = false;
    if (e.options.find(o => o.id === sel)?.jp) speak(sel, 0.9);
  });
  check.onclick = () => {
    const ok = sel === e.answer;
    $app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.dataset.id === e.answer) x.classList.add('right'); else if (x.dataset.id === sel) x.classList.add('wrong'); });
    answer(e, ok, correctionFor(e));
  };
}

function correctionFor(e) {
  if (e.kana) return `<span class="jp">${e.kana}</span> se lit <b>${KANA[e.kana].r}</b><div class="sm-mnemo">${mnemoHtml(e.kana, false)}</div>`;
  const v = wordByKana[e.word];
  return `<span class="jp">${v.w}</span> (${romaji(v)}) = <b>${esc(v.fr)}</b> ${v.e}`;
}

function stepBuild(e) {
  const v = wordByKana[e.word];
  $app.innerHTML = sessionShell(`<div class="label">Écris le mot en hiragana</div>
    <div class="prompt"><div class="emoji">${v.e}</div><div class="fr big">${esc(v.fr)}</div></div>
    <div class="slots" id="slots"></div>
    <div class="tiles" id="tiles">${e.tiles.map((t, i) => `<button class="tile jp" data-i="${i}">${t}</button>`).join('')}</div>`,
    '<button class="btn primary" id="check" disabled>Vérifier</button>');
  const picked = [];
  const slots = document.getElementById('slots'), check = document.getElementById('check');
  const draw = () => {
    slots.innerHTML = picked.map((i, n) => `<button class="tile jp in" data-n="${n}">${e.tiles[i]}</button>`).join('') || '<span class="muted">Touche les kana dans l\'ordre…</span>';
    $app.querySelectorAll('#tiles .tile').forEach(b => b.classList.toggle('used', picked.includes(+b.dataset.i)));
    slots.querySelectorAll('.tile').forEach(b => b.onclick = () => { picked.splice(+b.dataset.n, 1); draw(); });
    check.disabled = !picked.length;
  };
  $app.querySelectorAll('#tiles .tile').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (picked.includes(i)) return; picked.push(i); speak(e.tiles[i], 0.9); draw(); });
  draw();
  check.onclick = () => {
    const ans = picked.map(i => e.tiles[i]).join('');
    const ok = ans === v.w;
    $app.querySelectorAll('.tile').forEach(b => b.disabled = true);
    answer(e, ok, correctionFor(e));
  };
}

function stepTrace(e) {
  const k = e.kana;
  $app.innerHTML = sessionShell(`<div class="label">${e.mode === 'guided' ? 'Trace le kana en suivant le modèle' : 'Trace le kana de mémoire'}</div>
    <div class="trace-title"><span class="romaji">${KANA[k].r}</span>${e.mode === 'guided' ? ` <span class="jp">${k}</span>` : ''}</div>
    <div class="trace-host"></div>
    <div class="trace-msg muted">${e.mode === 'guided' ? 'Commence au point rouge et suis le trait.' : 'Les contours sont très pâles : fais confiance à ta mémoire !'}</div>
    <div class="center"><button class="btn ghost sm" id="demo">▶︎ Voir le modèle</button></div>`,
    '<button class="btn ghost" id="skip">Passer</button>');
  const msg = $app.querySelector('.trace-msg');
  let peeked = false;
  tracer = createTracer($app.querySelector('.trace-host'), k, {
    mode: e.mode,
    onMsg: (t, ok) => { msg.textContent = t; msg.className = 'trace-msg ' + (ok ? 'ok' : 'ko'); if (!ok) sfx.bad(); },
    onDone: m => {
      const ok = m <= (e.mode === 'guided' ? 3 : 1) && !peeked;
      speak(k);
      answer(e, ok, ok ? (m ? `Bien tracé ! (${m} petite${m > 1 ? 's' : ''} erreur${m > 1 ? 's' : ''})` : 'Tracé parfait ✨') : `Tracé terminé, mais avec ${m} erreur${m > 1 ? 's' : ''}${peeked ? ' et un coup d\'œil au modèle' : ''}. On le refera.`, true);
    },
  });
  document.getElementById('demo').onclick = () => { if (e.mode !== 'guided') peeked = true; tracer.demo(); };
  document.getElementById('skip').onclick = () => answer(e, false, `<span class="jp">${k}</span> (${KANA[k].r}) — on le retravaillera plus tard.`);
}

// Feedback façon Duolingo + réinsertion des erreurs en fin de leçon
function answer(e, ok, html, isTrace = false) {
  if (e.item) S.grade(e.item, ok);
  if (ok) { ses.correct++; sfx.good(); if (!isTrace) speak(e.word || e.kana || '', 0.9); }
  else {
    ses.wrong++; if (!isTrace) sfx.bad();
    if (!e.retry && !ses.review) ses.queue.push({ ...e, retry: true });
  }
  const foot = $app.querySelector('.s-foot');
  foot.className = 's-foot ' + (ok ? 'good' : 'bad');
  foot.innerHTML = `<div class="fb"><div class="fb-title">${ok ? pick(['Bravo !', 'Excellent !', 'Parfait !', 'すごい！', 'Bien joué !']) : 'Pas tout à fait…'}</div>
    <div class="fb-body">${ok && !isTrace ? '' : html}</div></div><button class="btn ${ok ? 'primary' : 'danger'}" id="go">Continuer</button>`;
  document.getElementById('go').onclick = next;
  document.getElementById('go').focus();
}
const pick = a => a[Math.floor(Math.random() * a.length)];

function finish() {
  killTracer();
  const total = ses.correct + ses.wrong;
  const acc = total ? ses.correct / total : 1;
  let xp, stars = 0;
  if (ses.review) xp = 5 + ses.correct * 2;
  else {
    stars = acc >= 0.95 ? 3 : acc >= 0.8 ? 2 : 1;
    xp = 10 + (ses.wrong === 0 ? 5 : 0) + (S.isDone(ses.lesson.id) ? 0 : 5);
    S.completeLesson(ses.lesson.id, stars);
  }
  const stageBefore = stageOf(S.levelInfo().lvl);
  const { levelUp, streakUp } = S.addXp(xp);
  const stageAfter = stageOf(S.levelInfo().lvl);
  sfx.done();
  const li = S.levelInfo();
  $app.innerHTML = `<div class="finish">
    <div class="pet-host big"></div>
    <h1>${ses.review ? 'Révision terminée !' : 'Leçon terminée !'}</h1>
    ${stars ? `<div class="stars big">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : ''}
    <div class="stats">
      <div><b>+${xp}</b><small>XP</small></div>
      <div><b>${Math.round(acc * 100)}%</b><small>Précision</small></div>
      <div><b>🔥 ${S.currentStreak()}</b><small>Série</small></div>
    </div>
    ${stageAfter !== stageBefore ? `<div class="banner">✨ ${esc(petName())} a évolué : ${stageAfter.name} !</div>` : levelUp ? `<div class="banner">🎉 Niveau ${li.lvl} atteint !</div>` : ''}
    ${streakUp && S.currentStreak() > 1 ? `<div class="banner fire">🔥 ${S.currentStreak()} jours d'affilée !</div>` : ''}
    ${S.dailyXp() >= S.get().goal && S.dailyXp() - xp < S.get().goal ? '<div class="banner">🎯 Objectif du jour atteint !</div>' : ''}
    <button class="btn primary" id="go">Continuer</button></div>`;
  ses = null;
  pet = mountNeko($app.querySelector('.pet-host'), { mood: { key: 'joy', eyes: 'happy', mouth: 'open', cheeks: true, text: '' } });
  document.getElementById('go').onclick = () => { location.hash = '#/'; route(); };
}

// ── Routage ──
function route() {
  if (ses) return;
  document.querySelector('.modal')?.remove();
  const h = location.hash.replace('#/', '');
  ({ kana: renderKana, mots: renderWords, profil: renderProfile }[h] || renderHome)();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
// Raccourcis clavier (ordinateur) : 1-4 pour choisir, Entrée pour valider
window.addEventListener('keydown', ev => {
  if (!ses) return;
  if (/^[1-4]$/.test(ev.key)) $app.querySelectorAll('.opt')[+ev.key - 1]?.click();
  if (ev.key === 'Enter') { const b = document.getElementById('go') || document.getElementById('check'); if (b && !b.disabled) { ev.preventDefault(); b.click(); } }
});
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js');
