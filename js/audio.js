// Prononciation via la synthèse vocale du système (voix japonaise) + petits sons d'interface.
import { get } from './store.js';

let jaVoice = null;
function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  jaVoice = voices.find(v => /^ja[-_]/i.test(v.lang) && /kyoko|otoya|google/i.test(v.name))
    || voices.find(v => /^ja/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}
export const hasVoice = () => !!jaVoice;

export function speak(text, rate = 0.8) {
  if (!get().settings.sound || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  if (jaVoice) u.voice = jaVoice;
  u.rate = rate;
  speechSynthesis.speak(u);
}

let ac;
function tone(freqs, dur = 0.12, type = 'sine', vol = 0.08) {
  if (!get().settings.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    let t = ac.currentTime;
    for (const f of freqs) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
      t += dur * 0.8;
    }
  } catch (e) { /* pas d'audio */ }
}
export const sfx = {
  good: () => tone([660, 880], 0.11),
  bad: () => tone([220, 180], 0.16, 'triangle', 0.07),
  done: () => tone([523, 659, 784, 1046], 0.13),
};
