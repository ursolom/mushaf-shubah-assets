// Deeban (Shu'bah): whole-surah mp3 from mp3quran, clipped per ayah with data/ayah_timings_deeban.json ([start_ms, end_ms]).
import { data } from './state.js';

const SPEEDS = [1, 1.25, 1.5, 2];
const audio = new Audio(); audio.preload = 'auto';
const surahUrl = s => `https://cdn.mp3quran.net/audio/ahmad-deeban/r2/${String(s).padStart(3, '0')}.mp3`;
let current = null, loadedSurah = null, speed = 0, listener = () => {};

/** `fn({ playing, error, ended })` is called whenever playback state changes; `ended` = the ayah clip reached its end. */
export const onAudioState = fn => { listener = fn; };
export const isPlaying = () => !audio.paused;

export function playAyah(s, a) {
  const t = (data.timings[s] || [])[a - 1];
  if (!t) { listener({ playing: false, error: 'لا يوجد توقيت لهذه الآية' }); return; }
  current = { start: t[0] / 1000, end: t[1] / 1000 };
  const go = () => { audio.currentTime = current.start; audio.playbackRate = SPEEDS[speed]; audio.play().catch(e => listener({ playing: false, error: 'تعذر التشغيل: ' + e.name })); };
  if (loadedSurah !== s) { loadedSurah = s; audio.src = surahUrl(s); audio.addEventListener('loadedmetadata', go, { once: true }); audio.load(); } else go();
}

export function pause() { audio.pause(); }
export function resume() { if (current) audio.play().catch(e => listener({ playing: false, error: 'تعذر التشغيل: ' + e.name })); }
export const hasClip = () => current !== null;

export function cycleSpeed() { speed = (speed + 1) % SPEEDS.length; audio.playbackRate = SPEEDS[speed]; return SPEEDS[speed]; }

const finish = () => { audio.pause(); current = null; listener({ playing: false, ended: true }); };
// timeupdate only fires about every 250 ms, which lets the clip run into the next ayah; check every frame while playing.
const tick = () => { if (audio.paused) return; if (current && audio.currentTime >= current.end - 0.02 * audio.playbackRate) finish(); else requestAnimationFrame(tick); };
audio.onplay = () => { listener({ playing: true }); requestAnimationFrame(tick); };
// Offline or a bad response: say so, and forget the broken source so the next press loads it again.
audio.onerror = () => { current = null; loadedSurah = null; listener({ playing: false, error: navigator.onLine ? 'تعذر تحميل الصوت' : 'لا يوجد اتصال بالإنترنت، تعذر تحميل الصوت' }); };
audio.onpause = () => listener({ playing: false });
audio.ontimeupdate = () => {
  if (current && audio.currentTime >= current.end) finish();
};
