'use strict';
const APP_VERSION = '30-12-2026 · 1';
/* =========================================================
   Flashcards — app web instalable (PWA)
   Los datos se guardan en IndexedDB, dentro del propio dispositivo.
   ========================================================= */

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const MIN = 6e4, DAY = 864e5;
const now = () => Date.now();
const dayStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clone = o => JSON.parse(JSON.stringify(o));
const plural = (n, s, p = s + 's') => `${n} ${n === 1 ? s : p}`;
const INP = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';
const splitAlts = s => String(s || '').split(/[,;\/]/).map(x => x.trim()).filter(Boolean);
const stripTags = s => String(s || '').replace(/<[^>]+>/g, '');
// Convierte el HTML de una pregunta en texto plano (los huecos se muestran como ___)
function plainText(html) {
  const el = document.createElement('div');
  el.innerHTML = String(html || '').replace(/<span class="blank">.*?<\/span>/g, '___');
  return el.textContent.replace(/\s+/g, ' ').trim();
}

// Normaliza una respuesta para compararla (comillas tipográficas de iOS, acentos, mayúsculas, puntuación)
function normA(s, o = {}) {
  let x = String(s ?? '').replace(/[’‘`´]/g, "'").trim().replace(/[.!?¿¡,;:"“”«»]/g, '').replace(/\s+/g, ' ');
  if (o.ignoreCase !== false) x = x.toLowerCase();
  if (o.ignoreAccents !== false) x = x.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return x;
}
function lev(a, b) {
  if (!a.length) return b.length; if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function matches(given, answers, o = {}) {
  const g = normA(given, o);
  if (!g) return false;
  return answers.some(a => { const t = normA(a, o); return t === g || (o.typo && t.length > 3 && lev(t, g) <= 1); });
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800);
}

/* ---------- Idiomas ---------- */
const LANGS = {
  'en-US': { n: 'Inglés', f: '🇬🇧', p: ['I', 'You', 'He/She/It', 'We', 'They'] },
  'fr-FR': { n: 'Francés', f: '🇫🇷', p: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'] },
  'de-DE': { n: 'Alemán', f: '🇩🇪', p: ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'] },
  'it-IT': { n: 'Italiano', f: '🇮🇹', p: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'] },
  'pt-PT': { n: 'Portugués', f: '🇵🇹', p: ['eu', 'tu', 'ele/ela', 'nós', 'vós', 'eles/elas'] },
  'ja-JP': { n: 'Japonés', f: '🇯🇵', p: ['私', 'あなた', '彼/彼女', '私たち', '彼ら'] },
  'es-ES': { n: 'Español', f: '🇪🇸', p: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos/ellas'] },
  'other': { n: 'Otro', f: '🌐', p: ['1ª sg', '2ª sg', '3ª sg', '1ª pl', '2ª pl', '3ª pl'] },
};
const langOf = d => LANGS[d?.lang] || LANGS.other;

function tts(text, lang, rate = 1) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (lang && lang !== 'other') u.lang = lang;
    u.rate = rate;
    speechSynthesis.speak(u);
  } catch (_) { toast('Tu dispositivo no puede leer en voz alta'); }
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

/* ---------- Sonidos (sintetizados con Web Audio, sin archivos) ---------- */
const sfx = (() => {
  let ctx = null;
  const ac = () => {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function tone(freq, start, dur, { type = 'sine', vol = 0.16, to = null } = {}) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  const SOUNDS = {
    ok: () => { tone(880, 0, 0.12, { type: 'triangle' }); tone(1318.5, 0.09, 0.24, { type: 'triangle' }); },
    ko: () => { tone(233, 0, 0.3, { type: 'sawtooth', vol: 0.06, to: 150 }); tone(175, 0.06, 0.32, { type: 'square', vol: 0.035, to: 110 }); },
    flip: () => tone(420, 0, 0.1, { vol: 0.07, to: 900 }),
    tap: () => tone(1250, 0, 0.04, { vol: 0.05 }),
    pair: () => tone(1046.5, 0, 0.13, { type: 'triangle', vol: 0.12 }),
    hint: () => { tone(1568, 0, 0.16, { vol: 0.07 }); tone(2093, 0.08, 0.22, { vol: 0.05 }); },
    save: () => { tone(660, 0, 0.08, { vol: 0.08 }); tone(990, 0.06, 0.14, { vol: 0.08 }); },
    win: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, i === 3 ? 0.5 : 0.16, { type: 'triangle', vol: 0.15 })),
    lose: () => [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.17, i === 3 ? 0.55 : 0.2, { type: 'triangle', vol: 0.11 })),
  };
  return {
    play(name) { if (db.settings?.sound === false) return; try { SOUNDS[name]?.(); } catch (_) {} },
    unlock() { try { ac(); } catch (_) {} },
  };
})();

/* ---------- Almacenamiento (IndexedDB con respaldo en localStorage) ---------- */
const kv = (() => {
  let dbp = null, useLS = false;
  const open = () => dbp ??= new Promise((res, rej) => {
    try {
      const r = indexedDB.open('flashcards', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
  const tx = (mode, fn) => open().then(d => new Promise((res, rej) => {
    const t = d.transaction('kv', mode);
    const q = fn(t.objectStore('kv'));
    t.oncomplete = () => res(q && q.result);
    t.onerror = t.onabort = () => rej(t.error);
  }));
  const ls = {
    get: k => JSON.parse(localStorage.getItem('fc:' + k) || 'null'),
    set: (k, v) => localStorage.setItem('fc:' + k, JSON.stringify(v)),
    del: k => localStorage.removeItem('fc:' + k),
    keys: () => Object.keys(localStorage).filter(k => k.startsWith('fc:')).map(k => k.slice(3)),
  };
  const ops = {
    get: k => tx('readonly', s => s.get(k)),
    set: (k, v) => tx('readwrite', s => s.put(v, k)),
    del: k => tx('readwrite', s => s.delete(k)),
    keys: () => tx('readonly', s => s.getAllKeys()),
  };
  const wrap = name => async (...a) => {
    if (!useLS) {
      try { return await ops[name](...a); }
      catch (e) { console.warn('IndexedDB no disponible, uso localStorage', e); useLS = true; }
    }
    return ls[name](...a);
  };
  return { get: wrap('get'), set: wrap('set'), del: wrap('del'), keys: wrap('keys') };
})();

const freshDB = () => ({ v: 1, decks: [], cards: [], log: [], settings: { newPerDay: 20 }, created: now() });
let db = freshDB();
let saving = Promise.resolve();
function save() {
  const snap = clone(db);
  saving = saving.then(() => kv.set('db', snap)).catch(e => { console.error(e); toast('⚠️ No se pudo guardar'); });
  return saving;
}
const imgCache = {};
async function getImg(id) {
  if (!id) return null;
  if (!(id in imgCache)) imgCache[id] = await kv.get('img:' + id);
  return imgCache[id];
}
async function putImg(id, data) { imgCache[id] = data; await kv.set('img:' + id, data); }
const usedImages = () => [...db.cards.flatMap(c => [c.img, c.d.imgId]), ...(db.writings || []).flatMap(w => w.photos)].filter(Boolean);
async function cleanImages() {
  const used = new Set(usedImages());
  for (const k of await kv.keys()) if (String(k).startsWith('img:') && !used.has(k.slice(4))) { await kv.del(k); delete imgCache[k.slice(4)]; }
}
function readImage(file, max = 1200, q = 0.82) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, max / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        res(cv.toDataURL('image/jpeg', q));
      };
      im.onerror = rej; im.src = fr.result;
    };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}

/* ---------- Datos ---------- */
const deckById = id => db.decks.find(d => d.id === id);
const cardById = id => db.cards.find(c => c.id === id);
const deckCards = id => db.cards.filter(c => c.deckId === id);
const newCard = (deckId, type, d, tags = [], hint = '', img = null) => ({
  id: uid(), deckId, type, d, tags, hint, img, created: now(),
  srs: { due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 }, last: null,
});

/* ---------- Repetición espaciada (tipo SM-2) ---------- */
// r: 0 = otra vez, 1 = difícil, 2 = bien, 3 = fácil
function schedule(c, r) {
  const s = c.srs, learning = s.ivl === 0;
  if (r === 0) {
    if (!learning) { s.lapses++; s.ease = Math.max(1.3, s.ease - 0.2); }
    s.ivl = 0; s.due = now() + MIN;
  } else if (learning) {
    if (r === 1) s.due = now() + 6 * MIN;
    else { s.ivl = r === 2 ? 1 : 4; s.due = dayStart(now() + s.ivl * DAY); }
  } else {
    if (r === 1) { s.ivl = Math.max(1, Math.round(s.ivl * 1.2)); s.ease = Math.max(1.3, s.ease - 0.15); }
    else if (r === 2) s.ivl = Math.max(s.ivl + 1, Math.round(s.ivl * s.ease));
    else { s.ivl = Math.max(s.ivl + 2, Math.round(s.ivl * s.ease * 1.3)); s.ease += 0.15; }
    s.due = dayStart(now() + s.ivl * DAY);
  }
  s.reps++;
  c.last = r === 0 ? 'ko' : 'ok';
}
function ivlLabel(c, r) {
  const cl = clone(c); schedule(cl, r);
  if (cl.srs.ivl > 0) return cl.srs.ivl >= 60 ? Math.round(cl.srs.ivl / 30) + ' meses' : plural(cl.srs.ivl, 'día');
  return Math.max(1, Math.round((cl.srs.due - now()) / MIN)) + ' min';
}
function status(c) {
  if (c.srs.reps === 0) return 'nueva';
  if (c.last === 'ko') return 'fallada';
  if (c.srs.due <= now()) return 'repasar';
  if (c.srs.ivl >= 21) return 'dominada';
  return 'aprendiendo';
}
const ST = {
  nueva: ['Nuevas', 'var(--blue)'], fallada: ['Falladas', 'var(--red)'], repasar: ['Para repasar', 'var(--orange)'],
  aprendiendo: ['Aprendiendo', 'var(--accent2)'], dominada: ['Dominadas', 'var(--green)'],
};
const newToday = () => { const s = dayStart(now()); return db.log.filter(l => l.n && l.t >= s).length; };
function dueInfo(deckId) {
  const pool = db.cards.filter(c => !deckId || c.deckId === deckId);
  const due = pool.filter(c => c.srs.reps > 0 && c.srs.due <= now()).length;
  const fresh = Math.min(pool.filter(c => c.srs.reps === 0).length, Math.max(0, db.settings.newPerDay - newToday()));
  return { due, fresh, total: due + fresh };
}
function buildQueue(deckId) {
  const pool = db.cards.filter(c => !deckId || c.deckId === deckId);
  const due = pool.filter(c => c.srs.reps > 0 && c.srs.due <= now()).sort((a, b) => a.srs.due - b.srs.due);
  const left = Math.max(0, db.settings.newPerDay - newToday());
  const fresh = pool.filter(c => c.srs.reps === 0).sort((a, b) => a.created - b.created).slice(0, left);
  return [...due, ...fresh].map(c => c.id);
}
function streak() {
  const days = new Set(db.log.map(l => dayKey(l.t)));
  let s = 0, t = now();
  if (!days.has(dayKey(t))) t -= DAY;
  while (days.has(dayKey(t))) { s++; t -= DAY; }
  return s;
}

/* ---------- Tipos de tarjeta ---------- */
const F = {
  text: (k, label, ph, rows = 0) => `<div class="field"><label>${label}</label>${rows
    ? `<textarea data-k="${k}" rows="${rows}" placeholder="${esc(ph)}"></textarea>`
    : `<input data-k="${k}" placeholder="${esc(ph)}" ${INP}>`}</div>`,
  seg: (k, label, opts, def) => `<div class="field"><label>${label}</label><div class="seg" data-k="${k}">${opts.map(([v, l], i) =>
    `<button type="button" data-v="${v}" class="${(def === undefined ? i === 0 : String(def) === String(v)) ? 'on' : ''}">${l}</button>`).join('')}</div></div>`,
  tgs: list => `<div class="tgs">${list.map(([k, l, on]) => `<div class="tg ${on ? 'on' : ''}" data-k="${k}"><span>${l}</span><i></i></div>`).join('')}</div>`,
};
function readForm(root) {
  const o = {};
  $$('input[data-k], textarea[data-k], select[data-k]', root).forEach(e => o[e.dataset.k] = e.value.trim());
  $$('.seg[data-k]', root).forEach(s => o[s.dataset.k] = s.querySelector('.on')?.dataset.v);
  $$('.tg[data-k]', root).forEach(t => o[t.dataset.k] = t.classList.contains('on'));
  return o;
}
function fillForm(root, o) {
  for (const [k, v] of Object.entries(o || {})) {
    const el = root.querySelector(`[data-k="${k}"]`);
    if (!el) continue;
    if (el.classList.contains('seg')) $$('button', el).forEach(b => b.classList.toggle('on', b.dataset.v === String(v)));
    else if (el.classList.contains('tg')) el.classList.toggle('on', !!v);
    else el.value = v ?? '';
  }
}
const ROW = {
  opt: (v = '', on = false) => `<div class="optrow"><span class="radio ${on ? 'on' : ''}" data-act="radio"></span><input value="${esc(v)}" placeholder="Opción" ${INP}><button class="x" data-act="rmRow" aria-label="Quitar">✕</button></div>`,
  pair: (a = '', b = '') => `<div class="pair"><input value="${esc(a)}" placeholder="Palabra" ${INP}><span>↔</span><input value="${esc(b)}" placeholder="Pareja" ${INP}><button class="x" data-act="rmRow" aria-label="Quitar">✕</button></div>`,
  conj: (p = '', v = '') => `<div class="pair"><input class="pers" value="${esc(p)}" placeholder="persona" ${INP}><input value="${esc(v)}" placeholder="forma" ${INP}><button class="x" data-act="rmRow" aria-label="Quitar">✕</button></div>`,
};
const need = (cond, msg) => { if (!cond) throw new Error(msg); };
const editingNew = () => !S.edit?.cardId;

const TYPES = [
  {
    id: 'classic', ic: '🃏', n: 'Clásica', d: 'Frente y reverso. Volteas la tarjeta y te autoevalúas.',
    form: () => F.text('front', 'Frente', 'Palabra o pregunta', 2) + F.text('back', 'Reverso', 'Respuesta o definición', 3) +
      F.text('example', 'Ejemplo (opcional)', 'Frase de ejemplo') + (editingNew() ? F.tgs([['reverse', 'Crear también la tarjeta inversa', false]]) : ''),
    fill: (root, d) => fillForm(root, d),
    collect: (root, v) => {
      need(v.front && v.back, 'Rellena el frente y el reverso');
      const out = [{ front: v.front, back: v.back, example: v.example }];
      if (v.reverse) out.push({ front: v.back, back: v.front, example: v.example });
      return out;
    },
    label: d => [d.front, d.back],
  },
  {
    id: 'mc', ic: '🔘', n: 'Opción múltiple', d: 'Eliges la respuesta correcta entre varias. Toca el círculo para marcar la correcta.',
    form: () => F.text('q', 'Pregunta', '¿Cómo se dice “sin embargo”?', 2) +
      `<div class="field"><label>Opciones</label><div id="optList">${[0, 1, 2, 3].map(i => ROW.opt('', i === 0)).join('')}</div>
       <div class="addrow"><span class="add" data-act="addRow" data-row="opt" data-into="optList">+ Añadir opción</span><span class="add" data-act="mcFill">✨ Rellenar con el mazo</span></div></div>` +
      F.tgs([['shuffle', 'Mezclar el orden de las opciones', true]]) +
      F.text('expl', 'Explicación (opcional, se muestra al responder)', 'Por qué es la correcta', 2),
    fill: (root, d) => { fillForm(root, { q: d.q, shuffle: d.shuffle !== false, expl: d.expl || '' }); $('#optList', root).innerHTML = d.opts.map((o, i) => ROW.opt(o, i === d.a)).join(''); },
    collect: (root, v) => {
      const opts = []; let a = -1;
      $$('#optList .optrow', root).forEach(r => { const t = r.querySelector('input').value.trim(); if (t) { if (r.querySelector('.radio.on')) a = opts.length; opts.push(t); } });
      need(v.q, 'Escribe la pregunta'); need(opts.length >= 2, 'Añade al menos 2 opciones'); need(a >= 0, 'Marca cuál es la opción correcta');
      return [{ q: v.q, opts, a, shuffle: v.shuffle, ...(v.expl?.trim() ? { expl: v.expl.trim() } : {}) }];
    },
    label: d => [d.q, d.opts[d.a]],
  },
  {
    id: 'write', ic: '⌨️', n: 'Escribir', d: 'Escribes la palabra en el otro idioma. Se corrige automáticamente.',
    form: deck => { const L = langOf(deck); return F.text('es', '🇪🇸 Español', 'minucioso') + F.text('fo', `${L.f} ${L.n}`, 'thorough') +
      F.seg('dir', 'Preguntar', [['a2b', `ES → ${L.f}`], ['b2a', `${L.f} → ES`], ['both', 'Ambas']], 'both') +
      F.text('alts', `Otras respuestas válidas en ${L.n.toLowerCase()} (separadas por comas)`, 'meticulous, careful') +
      F.tgs([['ignoreAccents', 'Ignorar acentos', true], ['ignoreCase', 'Ignorar mayúsculas', true], ['firstLetter', 'Pista: mostrar la primera letra', false], ['typo', 'Aceptar pequeños errores de escritura', false]]); },
    fill: (root, d) => fillForm(root, d),
    collect: (root, v) => { need(v.es && v.fo, 'Rellena la palabra en los dos idiomas'); return [{ es: v.es, fo: v.fo, dir: v.dir, alts: v.alts, ignoreAccents: v.ignoreAccents, ignoreCase: v.ignoreCase, firstLetter: v.firstLetter, typo: v.typo }]; },
    label: d => [d.fo, d.es],
  },
  {
    id: 'conj', ic: '🔤', n: 'Conjugación', d: 'Tabla de un verbo: hay que escribir la forma de cada persona en un tiempo verbal.',
    form: deck => F.text('verb', 'Verbo', 'to be') +
      `<div class="field"><label>Tiempo verbal</label><input data-k="tense" list="tenses" placeholder="Presente" ${INP}><datalist id="tenses">${['Presente', 'Pasado', 'Pretérito imperfecto', 'Futuro', 'Condicional', 'Presente perfecto', 'Pasado perfecto', 'Subjuntivo', 'Imperativo'].map(t => `<option value="${t}">`).join('')}</datalist></div>` +
      `<div class="field"><label>Formas</label><div id="conjList">${langOf(deck).p.map(p => ROW.conj(p, '')).join('')}</div><span class="add" data-act="addRow" data-row="conj" data-into="conjList">+ Añadir persona</span></div>`,
    fill: (root, d) => { fillForm(root, { verb: d.verb, tense: d.tense }); $('#conjList', root).innerHTML = d.rows.map(r => ROW.conj(r[0], r[1])).join(''); },
    collect: (root, v) => {
      const rows = $$('#conjList .pair', root).map(r => $$('input', r).map(i => i.value.trim())).filter(([p, f]) => p || f);
      need(v.verb, 'Escribe el verbo');
      need(rows.every(([p, f]) => p && f), 'Completa todas las formas (o borra las filas vacías)');
      need(rows.length >= 2, 'Añade al menos 2 personas');
      return [{ verb: v.verb, tense: v.tense, rows }];
    },
    label: d => [d.verb + (d.tense ? ' · ' + d.tense : ''), d.rows.map(r => r[1]).join(', ')],
  },
  {
    id: 'cloze', ic: '✍️', n: 'Completar', d: 'Rellenas el hueco de una frase. Ideal para gramática y verbos.',
    form: () => F.text('text', 'Frase', 'She {{came}} up with a great idea.', 3) +
      `<div class="note">Pon entre <code>{{ }}</code> lo que se ocultará. Si hay varios huecos se crea una tarjeta por cada uno. Para aceptar varias respuestas: <code>{{came|come}}</code></div>` +
      F.tgs([['ignoreAccents', 'Ignorar acentos', true], ['typo', 'Aceptar pequeños errores de escritura', false]]),
    fill: (root, d) => fillForm(root, d),
    collect: (root, v) => {
      const n = (v.text.match(/\{\{(.+?)\}\}/g) || []).length;
      need(n > 0, 'Marca al menos una palabra con {{ }}');
      return Array.from({ length: n }, (_, idx) => ({ text: v.text, idx, ignoreAccents: v.ignoreAccents, typo: v.typo }));
    },
    label: d => { let i = 0; return [d.text.replace(/\{\{(.+?)\}\}/g, (m, a) => i++ === d.idx ? '___' : a.split('|')[0]), (d.text.match(/\{\{(.+?)\}\}/g) || [])[d.idx]?.slice(2, -2).split('|')[0] || '']; },
  },
  {
    id: 'tf', ic: '✅', n: 'Verdadero / Falso', d: 'Una afirmación que hay que marcar como verdadera o falsa.',
    form: () => F.text('q', 'Afirmación', '“To put off” significa posponer', 2) + F.seg('a', 'Respuesta correcta', [['true', 'Verdadero'], ['false', 'Falso']], 'true') +
      F.text('expl', 'Explicación (se muestra al responder)', 'Phrasal verb: to put off = to postpone', 2),
    fill: (root, d) => fillForm(root, { ...d, a: String(d.a) }),
    collect: (root, v) => { need(v.q, 'Escribe la afirmación'); return [{ q: v.q, a: v.a === 'true', expl: v.expl }]; },
    label: d => [d.q, d.a ? 'Verdadero' : 'Falso'],
  },
  {
    id: 'match', ic: '🔗', n: 'Emparejar', d: 'Unes cada palabra con su pareja. Un mini-juego con varios pares.',
    form: () => `<div class="field"><label>Pares</label><div id="pairList">${[0, 1, 2, 3].map(() => ROW.pair()).join('')}</div><span class="add" data-act="addRow" data-row="pair" data-into="pairList">+ Añadir par</span></div>`,
    fill: (root, d) => { $('#pairList', root).innerHTML = d.pairs.map(p => ROW.pair(p[0], p[1])).join(''); },
    collect: root => {
      const pairs = $$('#pairList .pair', root).map(r => $$('input', r).map(i => i.value.trim())).filter(([a, b]) => a || b);
      need(pairs.every(([a, b]) => a && b), 'Completa los dos lados de cada par (o borra las filas vacías)');
      need(pairs.length >= 2, 'Añade al menos 2 pares');
      return [{ pairs }];
    },
    label: d => [d.pairs.map(p => p[0]).join(', '), plural(d.pairs.length, 'par', 'pares')],
  },
  {
    id: 'listen', ic: '🎧', n: 'Escuchar', d: 'Oyes la palabra con la voz del dispositivo y la escribes. Entrena el oído.',
    form: () => F.text('text', 'Texto que se escuchará', 'Nevertheless') + F.text('trans', 'Traducción (se muestra al responder)', 'Sin embargo') +
      F.seg('rate', 'Velocidad', [['0.6', 'Lenta'], ['0.85', 'Normal'], ['1', 'Rápida']], '0.85') +
      `<button class="btn2 small" data-act="testVoice">🔊 Probar voz</button>`,
    fill: (root, d) => fillForm(root, d),
    collect: (root, v) => { need(v.text, 'Escribe el texto que se escuchará'); return [{ text: v.text, trans: v.trans, rate: v.rate }]; },
    label: d => ['🔊 ' + d.text, d.trans],
  },
  {
    id: 'order', ic: '🧩', n: 'Ordenar', d: 'Las palabras de la frase aparecen desordenadas y hay que colocarlas.',
    form: () => F.text('text', 'Frase correcta', "Don't put off your homework", 2) + F.text('trans', 'Traducción (se muestra arriba)', 'No pospongas tus deberes') +
      F.tgs([['traps', 'Añadir palabras trampa', false]]),
    fill: (root, d) => fillForm(root, d),
    collect: (root, v) => { need(v.text.split(/\s+/).filter(Boolean).length >= 2, 'La frase necesita al menos 2 palabras'); return [{ text: v.text.replace(/\s+/g, ' '), trans: v.trans, traps: v.traps }]; },
    label: d => [d.text, d.trans],
  },
  {
    id: 'image', ic: '🖼️', n: 'Imagen', d: 'Tapas zonas de una imagen (mapas, anatomía, diagramas). Cada zona es una tarjeta.',
    form: () => `<div class="field"><label>Imagen y zonas</label><div id="ioEd"></div></div>` +
      F.seg('mode', 'Al estudiar una zona', [['one', 'Mostrar las demás'], ['all', 'Tapar todas']], 'one'),
    fill: (root, d) => fillForm(root, { mode: d.mode }),
    collect: (root, v) => {
      const io = S.edit.io;
      need(io?.data, 'Sube una imagen');
      need(io.boxes.length, 'Toca la imagen para tapar al menos una zona');
      need(io.boxes.every(b => b.label.trim()), 'Escribe qué hay en cada zona');
      return io.boxes.map((_, idx) => ({ imgId: io.imgId, boxes: clone(io.boxes), idx, mode: v.mode }));
    },
    label: d => [d.boxes[d.idx]?.label || '', `Imagen · zona ${d.idx + 1} de ${d.boxes.length}`],
  },
  {
    id: 'speak', ic: '🗣️', n: 'Pronunciar', d: 'Dices la palabra en voz alta y el reconocimiento de voz te corrige.',
    form: () => F.text('text', 'Palabra o frase', 'Thorough') + F.text('trans', 'Traducción', 'Minucioso') +
      `<div class="note">${SR ? 'Usa el micrófono del dispositivo.' : 'Este navegador no reconoce la voz: la tarjeta se mostrará para que te autoevalúes.'}</div>`,
    fill: (root, d) => fillForm(root, d),
    collect: (root, v) => { need(v.text, 'Escribe la palabra o frase'); return [{ text: v.text, trans: v.trans }]; },
    label: d => ['🗣️ ' + d.text, d.trans],
  },
];
const TYPE = Object.fromEntries(TYPES.map(t => [t.id, t]));
const cardLabel = c => TYPE[c.type].label(c.d).map(x => stripTags(x));

/* ---------- Preguntas (estudio y examen) ---------- */
function clozeParts(text) { const ans = []; text.replace(/\{\{(.+?)\}\}/g, (m, a) => { ans.push(a); return m; }); return ans; }

async function toQ(c, exam) {
  const deck = deckById(c.deckId) || { lang: 'en-US' };
  const L = langOf(deck), d = c.d;
  const base = { id: c.id, img: c.img ? await getImg(c.img) : null, hint: c.hint };
  switch (c.type) {
    case 'classic':
      if (exam) return { ...base, k: 'text', tag: 'Escribe la respuesta', promptHTML: esc(d.front), answers: [d.back, ...splitAlts(d.back)], opts: { typo: true } };
      return { ...base, k: 'flip', front: d.front, back: d.back, example: d.example };
    case 'mc': {
      let order = d.opts.map((_, i) => i);
      if (d.shuffle !== false) order = shuffle(order);
      return { ...base, k: 'mc', tag: 'Opción múltiple', promptHTML: esc(d.q), opts: order.map(i => d.opts[i]), a: order.indexOf(d.a), after: d.expl ? esc(d.expl) : '' };
    }
    case 'tf':
      return { ...base, k: 'tf', tag: 'Verdadero o falso', promptHTML: esc(d.q), a: !!d.a, after: d.expl ? esc(d.expl) : '' };
    case 'write': {
      const dir = d.dir === 'both' ? (Math.random() < 0.5 ? 'a2b' : 'b2a') : (d.dir || 'a2b');
      const toFo = dir === 'a2b';
      const answers = toFo ? [d.fo, ...splitAlts(d.fo), ...splitAlts(d.alts)] : [d.es, ...splitAlts(d.es)];
      const o = { ignoreAccents: d.ignoreAccents !== false, ignoreCase: d.ignoreCase !== false, typo: !!d.typo };
      return {
        ...base, k: 'text', tag: toFo ? `Escribe en ${L.n.toLowerCase()}` : 'Escribe en español',
        promptHTML: esc(toFo ? d.es : d.fo), answers, opts: o,
        ph: d.firstLetter && !exam ? `Empieza por “${answers[0][0]}”…` : '',
        speak: toFo ? { text: d.fo, lang: deck.lang } : null,
      };
    }
    case 'cloze': {
      const ans = clozeParts(d.text), idx = Math.min(d.idx || 0, ans.length - 1);
      let i = 0;
      const promptHTML = esc(d.text).replace(/\{\{(.+?)\}\}/g, (m, a) => i++ === idx ? '<span class="blank">&nbsp;</span>' : a.split('|')[0]);
      i = 0;
      const full = esc(d.text).replace(/\{\{(.+?)\}\}/g, (m, a) => i++ === idx ? `<b>${a.split('|')[0]}</b>` : a.split('|')[0]);
      return { ...base, k: 'text', tag: 'Completa la frase', promptHTML, answers: ans[idx].split('|'), opts: { ignoreAccents: d.ignoreAccents !== false, typo: !!d.typo }, after: full };
    }
    case 'conj':
      return { ...base, k: 'conj', tag: 'Conjugación', promptHTML: esc(d.verb) + (d.tense ? ' — ' + esc(d.tense) : ''), rows: d.rows, opts: {} };
    case 'match':
      return { ...base, k: 'match', tag: 'Empareja', promptHTML: '<span class="qsub">Toca una palabra y luego su pareja</span>', pairs: d.pairs, left: shuffle(d.pairs.map((_, i) => i)), right: shuffle(d.pairs.map((_, i) => i)) };
    case 'listen':
      return { ...base, k: 'text', tag: 'Escucha y escribe', promptHTML: '<div class="qsub">Toca el altavoz para escucharlo otra vez</div>', audio: { text: d.text, lang: deck.lang, rate: +d.rate || 0.85 }, answers: [d.text], opts: {}, after: `<b>${esc(d.text)}</b>${d.trans ? ' — ' + esc(d.trans) : ''}` };
    case 'order': {
      const words = d.text.split(/\s+/).filter(Boolean);
      let pool = words.slice();
      if (d.traps) {
        const lw = words.map(w => w.toLowerCase());
        const others = db.cards.filter(x => x.deckId === c.deckId && x.id !== c.id && x.type === 'order').flatMap(x => x.d.text.split(/\s+/));
        const extra = shuffle([...new Set([...others, 'not', 'very', 'the', 'is', 'to', 'do'])].filter(w => !lw.includes(w.toLowerCase()))).slice(0, 2);
        pool.push(...extra);
      }
      return { ...base, k: 'order', tag: 'Ordena la frase', promptHTML: d.trans ? esc(d.trans) : '<span class="qsub">Ordena las palabras</span>', words: shuffle(pool), answer: words.join(' ') };
    }
    case 'image': {
      const data = await getImg(d.imgId);
      const box = (b, i) => {
        const target = i === d.idx, cover = target || d.mode === 'all';
        return `<b class="box ${target ? 'target' : cover ? '' : 'shown'}" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%">${target ? '?' : cover ? '' : esc(b.label)}</b>`;
      };
      return {
        ...base, k: 'text', tag: '¿Qué hay en la zona marcada?',
        promptHTML: `<div class="imgbox">${data ? `<img src="${data}" alt="">` : ''}${d.boxes.map(box).join('')}</div>`,
        answers: [d.boxes[d.idx].label, ...splitAlts(d.boxes[d.idx].label)], opts: { typo: true },
      };
    }
    case 'speak':
      if (!SR) return { ...base, k: 'flip', tagF: 'Pronuncia en voz alta', front: d.text, back: d.trans || d.text, example: d.trans ? d.text : '' };
      return { ...base, k: 'speak', tag: 'Pronuncia en voz alta', promptHTML: esc(d.text), text: d.text, trans: d.trans, lang: deck.lang };
  }
}
const EXAM_OK = { classic: 'write', write: 'write', mc: 'mc', tf: 'tf', cloze: 'cloze', conj: 'conj', listen: 'listen', order: 'order', image: 'image' };

function qHTML(q, mode) {
  const exam = mode === 'exam';
  const img = q.img ? `<img class="qimg" src="${q.img}" alt="">` : '';
  const hint = q.hint && !exam ? `<button class="hintBtn" data-act="hint">💡 Ver pista</button><div class="hintTxt" hidden>${esc(q.hint)}</div>` : '';
  const check = exam ? '' : `<button class="primary" data-act="check">Comprobar</button>`;
  if (q.k === 'flip') {
    const sz = t => t.length > 60 ? 'xlong' : t.length > 18 ? 'long' : '';
    return `<div class="flip" data-act="flip"><div class="inner">
      <div class="face">${img}<span class="tag">${esc(q.tagF || 'Pregunta')}</span><div class="word ${sz(q.front)}">${esc(q.front)}</div><span class="tap">Toca para voltear</span></div>
      <div class="face backf"><span class="tag">Respuesta</span><div class="word ${sz(q.back)}">${esc(q.back)}</div>${q.example ? `<div class="sub">${esc(q.example)}</div>` : ''}</div>
    </div></div>${hint}<div class="rate" id="rate">${[['Otra vez', 'red'], ['Difícil', 'orange'], ['Bien', 'green'], ['Fácil', 'blue']].map(([n, col], r) =>
      `<button style="background:var(--${col})" data-act="rate" data-r="${r}">${n}<small>${ivlLabel(cardById(q.id), r)}</small></button>`).join('')}</div>`;
  }
  const head = `<div class="qcard"><span class="tag">${esc(q.tag)}</span>${img}${q.audio ? `<button class="bigAudio" data-act="play" aria-label="Escuchar">🔊</button>` : ''}<div class="qtext">${q.promptHTML}</div></div>${hint}`;
  let body = '';
  switch (q.k) {
    case 'mc': body = `<div class="opts">${q.opts.map((o, i) => `<button class="opt" data-act="pick" data-k="${i}">${esc(o)}</button>`).join('')}</div>`; break;
    case 'tf': body = `<div class="opts two"><button class="opt" data-act="pick" data-k="true">✓ Verdadero</button><button class="opt" data-act="pick" data-k="false">✗ Falso</button></div>`; break;
    case 'text': body = `<input class="answer" data-enter="ans" placeholder="${esc(q.ph || 'Escribe tu respuesta')}" ${INP}>${check}`; break;
    case 'conj': body = `<div class="conj">${q.rows.map(([p]) => `<span>${esc(p)}</span><input data-enter="ans" ${INP}>`).join('')}</div>${check}`; break;
    case 'order': body = `<div class="oline" id="oline"></div><div class="opool" id="opool">${q.words.map(w => `<button class="ochip" data-act="ochip">${esc(w)}</button>`).join('')}</div>${check}`; break;
    case 'match': body = `<div class="match"><div>${q.left.map(i => `<button class="mi" data-act="mpick" data-side="a" data-i="${i}">${esc(q.pairs[i][0])}</button>`).join('')}</div><div>${q.right.map(i => `<button class="mi" data-act="mpick" data-side="b" data-i="${i}">${esc(q.pairs[i][1])}</button>`).join('')}</div></div>`; break;
    case 'speak': body = `<div class="speakBtns"><button class="btn2" data-act="speakModel">🔊 Escuchar cómo se dice</button><button class="primary" data-act="speakRec" id="recBtn">🎙️ Pulsa y habla</button><button class="btn2" data-act="speakSkip">No puedo hablar ahora</button></div><div class="heard" id="heard"></div>`; break;
  }
  return head + body + `<div class="fb" id="fb"></div>`;
}

function grade(q, root, picked) {
  switch (q.k) {
    case 'mc': return { ok: picked != null && +picked === q.a, sol: q.opts[q.a], given: picked != null ? q.opts[picked] : '—' };
    case 'tf': { const L = v => v ? 'Verdadero' : 'Falso'; return { ok: picked != null && (picked === 'true') === q.a, sol: L(q.a), given: picked == null ? '—' : L(picked === 'true') }; }
    case 'text': { const v = $('.answer', root).value; return { ok: matches(v, q.answers, q.opts), sol: q.answers[0], given: v || '—' }; }
    case 'conj': {
      const ins = $$('.conj input', root);
      const oks = ins.map((x, i) => matches(x.value, [q.rows[i][1]], q.opts));
      return { ok: oks.every(Boolean), oks, sol: q.rows.map(r => r[1]).join(' · '), given: ins.map(x => x.value || '—').join(' · ') };
    }
    case 'order': { const v = $$('#oline .ochip', root).map(x => x.textContent).join(' '); return { ok: normA(v) === normA(q.answer), sol: q.answer, given: v || '—' }; }
  }
  return { ok: false, sol: '', given: '—' };
}
function solOf(q) {
  return q.k === 'mc' ? q.opts[q.a] : q.k === 'tf' ? (q.a ? 'Verdadero' : 'Falso') : q.k === 'conj' ? q.rows.map(r => r[1]).join(' · ') : q.k === 'order' ? q.answer : (q.answers || [''])[0];
}
function markGrade(q, root, picked, r) {
  if (q.k === 'mc' || q.k === 'tf') {
    root.querySelector(`.opt[data-k="${q.k === 'mc' ? q.a : String(q.a)}"]`)?.classList.add('right');
    if (!r.ok && picked != null) root.querySelector(`.opt[data-k="${picked}"]`)?.classList.add('wrong');
  } else if (q.k === 'text') $('.answer', root).classList.add(r.ok ? 'right' : 'wrong');
  else if (q.k === 'conj') $$('.conj input', root).forEach((x, i) => x.classList.add(r.oks[i] ? 'right' : 'wrong'));
  else if (q.k === 'order') $('#oline', root)?.classList.add(r.ok ? 'right' : 'wrong');
}

/* ---------- Estado y navegación ---------- */
const S = { view: 'home', deckId: null, filters: { st: 'all', tags: new Set(), q: '' }, edit: null, study: null, exam: null, examTags: new Set(), lastType: 'classic' };
const curQ = () => S.view === 'exam' ? S.exam.qs[S.exam.i] : S.study?.q;

function go(view, opts = {}) {
  if (S.view === 'exam' && view !== 'exam') clearInterval(S.examTimer);
  Object.assign(S, opts);
  S.view = view;
  render();
}
function render() {
  const v = VIEWS[S.view];
  const el = $('#view');
  el.innerHTML = v.html();
  el.scrollTop = 0;
  const tabFor = { home: 'home', deck: 'home', settings: 'home', library: 'home', examSetup: 'home', examResult: 'home', stats: 'stats', editor: 'create', study: 'today', summary: 'today', writing: 'writing', writingResult: 'writing' };
  $$('#tabbar .tab').forEach(t => t.classList.toggle('on', t.dataset.v === tabFor[S.view]));
  $('#tabbar').hidden = ['study', 'exam', 'editor', 'deckEdit', 'writingNew', 'writingWait', 'writingManual'].includes(S.view);
  v.after?.();
}

/* ---------- Vistas ---------- */
const EMOJIS = ['🇬🇧', '🇺🇸', '🇫🇷', '🇩🇪', '🇮🇹', '🇵🇹', '🇯🇵', '📚', '🧬', '🏛️', '💻', '⚗️', '🧮', '🎵', '🌍', '🩺', '⚖️', '🧠'];
const COLORS = ['#5e5ce6', '#bf5af2', '#ff375f', '#ff453a', '#ff9f0a', '#30d158', '#0a84ff', '#64d2ff'];

function deckGrid(q) {
  const list = db.decks.filter(d => !q || normA(d.name).includes(normA(q)));
  return list.map(d => {
    const cs = deckCards(d.id), n = cs.length;
    const pct = n ? Math.round(cs.filter(c => c.srs.ivl >= 1).length / n * 100) : 0;
    const due = dueInfo(d.id).total;
    return `<div class="deck" data-act="openDeck" data-id="${d.id}"><div class="em" style="background:${d.color}22">${esc(d.emoji)}</div>
      <h3>${esc(d.name)}</h3><p>${plural(n, 'tarjeta')}${due ? ` · <span style="color:var(--orange)">${due} hoy</span>` : ''}</p>
      <div class="bar"><i style="width:${pct}%;background:${d.color}"></i></div></div>`;
  }).join('') + (q ? '' : `<div class="deck add" data-act="newDeck">＋<br>Nuevo mazo</div>`);
}

const VIEWS = {
  home: {
    html() {
      const head = `<div class="largeTitle">Mis mazos <span class="hbtns"><button class="iconbtn gray" data-act="go" data-v="library" aria-label="Biblioteca de mazos">📚</button><button class="iconbtn gray" data-act="go" data-v="settings" aria-label="Ajustes">⚙︎</button><button class="iconbtn" data-act="newDeck" aria-label="Nuevo mazo">+</button></span></div>`;
      if (!db.decks.length) return head + `<div class="emptyState"><div class="big">🗂️</div><h2>Aún no tienes mazos</h2>
        <p>Crea tu primer mazo, añade uno listo de la biblioteca o carga uno de ejemplo para probar todos los tipos de tarjeta.</p>
        <button class="primary" data-act="newDeck">Crear mazo</button><button class="btn2" data-act="go" data-v="library">📚 Biblioteca de mazos</button><button class="btn2" data-act="loadSample">Cargar mazo de ejemplo</button></div>`;
      const di = dueInfo(null), st = streak();
      return head + `<div class="search">🔍 <input data-inp="homeSearch" placeholder="Buscar mazos" ${INP}></div>
        <div class="streak"><div><small>🔥 ${st ? `Racha de ${plural(st, 'día')}` : 'Empieza tu racha hoy'}</small><b>${plural(di.total, 'tarjeta')}</b>
        <small>${di.total ? `pendientes hoy · ~${Math.max(1, Math.round(di.total * 0.3))} min` : '¡Todo al día! 🎉'}</small></div>
        ${di.total ? `<button class="go" data-act="studyAll">Estudiar</button>` : ''}</div>
        <div class="sectionH">Mazos</div><div class="decks" id="deckGrid">${deckGrid('')}</div>`;
    },
  },

  library: {
    html: () => `<div class="navrow"><button class="back" data-act="go" data-v="home">‹ Mazos</button></div>
      <div class="largeTitle">Biblioteca</div>
      <p class="info">Mazos listos para estudiar. Se añaden a los tuyos sin borrar nada.</p>
      <div id="libList"><div class="list"><div class="empty">Cargando…</div></div></div>`,
    async after() {
      try {
        const list = await fetch('decks/index.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
        if (S.view !== 'library') return;
        // Para los mazos que ya tiene, mirar cuántas tarjetas nuevas hay
        const extra = {};
        await Promise.all(list.map(async x => {
          if (!db.decks.some(d => d.name === x.name)) return;
          try { const pack = await fetch('decks/' + x.file, { cache: 'no-store' }).then(r => r.json()); extra[x.file] = libDiff(ownedDeck(pack), pack); } catch (_) { extra[x.file] = { add: [], hints: [] }; }
        }));
        if (S.view !== 'library') return;
        $('#libList').innerHTML = `<div class="list">${list.map(x => {
          const have = x.file in extra, n = have ? extra[x.file].add.length : 0, h = have ? extra[x.file].hints.length : 0;
          const label = !have ? 'Añadir' : n ? `+${n} nuevas` : h ? 'Actualizar' : '✓ Al día';
          return `<div class="crow" data-act="addLib" data-file="${esc(x.file)}"><span class="tic" style="font-size:28px;width:40px">${esc(x.emoji)}</span>
            <div class="w"><b>${esc(x.name)}</b><span>${plural(x.count, 'tarjeta')} · ${esc(x.desc)}</span></div>
            <span class="add" style="padding:0;white-space:nowrap${have && !n && !h ? ';color:var(--green)' : ''}">${label}</span></div>`;
        }).join('')}</div>`;
      } catch (_) {
        if (S.view === 'library') $('#libList').innerHTML = `<div class="list"><div class="empty">No se pudo cargar la biblioteca. Comprueba tu conexión a internet.</div></div>`;
      }
    },
  },

  deckEdit: {
    html() {
      const D = S.deckDraft, editing = !!D.id;
      return `<div class="navbar"><button class="back" data-act="cancelDeck">Cancelar</button><b>${editing ? 'Editar mazo' : 'Nuevo mazo'}</b><button class="back strong" data-act="saveDeck">Guardar</button></div>
        <div class="field"><label>Nombre</label><input id="deckName" value="${esc(D.name)}" placeholder="Ej. Inglés B2" ${INP} autocapitalize="sentences"></div>
        <div class="field"><label>Icono</label><div class="emojis">${EMOJIS.map(e => `<button class="${e === D.emoji ? 'on' : ''}" data-act="pickEmoji" data-v="${e}">${e}</button>`).join('')}</div>
          <input id="deckEmoji" value="${esc(D.emoji)}" maxlength="8" placeholder="O escribe un emoji" style="margin-top:10px"></div>
        <div class="field"><label>Color</label><div class="colors">${COLORS.map(c => `<button class="${c === D.color ? 'on' : ''}" style="background:${c}" data-act="pickColor" data-v="${c}" aria-label="Color"></button>`).join('')}</div></div>
        <div class="field"><label>Idioma que estudias</label><select id="deckLang">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}" ${k === D.lang ? 'selected' : ''}>${l.f} ${l.n}</option>`).join('')}</select></div>
        <p class="info">El idioma se usa para la voz, el diccionario y las personas de las conjugaciones.</p>
        ${editing ? `<button class="danger" data-act="deleteDeck">Eliminar mazo</button>` : ''}`;
    },
  },

  deck: {
    html() {
      const d = deckById(S.deckId);
      if (!d) { setTimeout(() => go('home')); return ''; }
      const cs = deckCards(d.id), L = langOf(d), di = dueInfo(d.id);
      const nNew = cs.filter(c => c.srs.reps === 0).length, nDom = cs.filter(c => status(c) === 'dominada').length;
      return `<div class="navrow"><button class="back" data-act="go" data-v="home">‹ Mazos</button><button class="back" data-act="editDeck">Editar</button></div>
        <div class="hero"><div class="em" style="background:${d.color}22">${esc(d.emoji)}</div><h2>${esc(d.name)}</h2><p>${L.f} ${L.n} · ${plural(cs.length, 'tarjeta')}</p></div>
        <div class="stats3"><div class="stat"><b style="color:var(--blue)">${nNew}</b><small>Nuevas</small></div>
          <div class="stat"><b style="color:var(--orange)">${di.due}</b><small>Para repasar</small></div>
          <div class="stat"><b style="color:var(--green)">${nDom}</b><small>Dominadas</small></div></div>
        <button class="primary" data-act="studyDeck" id="studyBtn" ${cs.length ? '' : 'disabled'}>Estudiar</button>
        <div class="row2"><button class="btn2" data-act="newCard">＋ Añadir tarjeta</button><button class="btn2" data-act="examSetup" ${cs.length ? '' : 'disabled'}>📝 Examen</button></div>
        <div class="sectionH">Tarjetas</div>
        ${cs.length ? `<div class="search">🔍 <input data-inp="deckSearch" value="${esc(S.filters.q)}" placeholder="Buscar en este mazo" ${INP}></div>
          <div class="fchips" id="fState"></div><div class="fchips" id="fTags"></div>
          <div class="listHead"><span id="fCount"></span><button data-act="fClear" id="fClear">Limpiar filtros</button></div>
          <div class="list" id="cardList"></div>` : `<div class="list"><div class="empty">Este mazo está vacío.<br>Toca «Añadir tarjeta» para crear la primera.</div></div>`}`;
    },
    after: () => renderDeckList(),
  },

  editor: {
    html() {
      const E = S.edit, T = TYPE[E.type], deck = deckById(E.deckId);
      return `<div class="navbar"><button class="back" data-act="cancelEdit">Cancelar</button><b>${E.cardId ? 'Editar tarjeta' : 'Nueva tarjeta'}</b><button class="back strong" data-act="saveCard">Guardar</button></div>
        <div class="field"><label>Mazo</label><select data-chg="edDeck">${db.decks.map(d => `<option value="${d.id}" ${d.id === E.deckId ? 'selected' : ''}>${esc(d.emoji)} ${esc(d.name)}</option>`).join('')}</select></div>
        <div class="dict"><div class="search">📖 <input id="dictIn" data-inp="dict" data-enter="dict" placeholder="Buscar en el diccionario (${langOf(deck).n.toLowerCase()})" ${INP}></div><div id="dictRes"></div></div>
        ${E.cardId ? '' : `<div class="lbl">Tipo de tarjeta</div><div class="types" id="types">${TYPES.map(t => `<button class="type ${t.id === E.type ? 'on' : ''}" data-act="setType" data-v="${t.id}"><span>${t.ic}</span><small>${t.n}</small></button>`).join('')}</div>`}
        <div class="typeDesc">${T.ic} ${T.d}</div>
        <div id="form">${T.form(deck)}</div>
        <div class="field"><label>Etiquetas</label><div class="tagsel" id="tagSel"></div></div>
        ${E.type !== 'image' ? `<div class="lbl">Extras (opcional)</div>${E.type !== 'match' ? F.text('hint', '💡 Pista', 'Solo se muestra si la pides') : ''}
          <div class="field"><label>📷 Imagen</label><div id="exImg"></div></div>` : ''}
        ${E.cardId ? `<button class="danger" data-act="deleteCard">Eliminar tarjeta</button>` : ''}`;
    },
    after() {
      const E = S.edit, root = $('#form');
      if (E.d) TYPE[E.type].fill(root, E.d);
      const h = $('[data-k=hint]'); if (h) h.value = E.hint || '';
      renderTags(); renderExImg();
      if (E.type === 'image') renderIO();
      $('#types .type.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
    },
  },

  study: {
    html: () => `<div class="studyTop"><button class="close" data-act="exitStudy" aria-label="Salir">✕</button><div class="prog"><i id="progBar"></i></div><span class="count" id="count"></span></div><div id="qarea"></div>`,
    after: () => showNext(),
  },

  summary: {
    html() {
      const r = S.summary, pct = r.done ? Math.round(r.good / r.done * 100) : 0, left = dueInfo(r.deckId).total;
      return `<div class="done">
        <svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--sep)" stroke-width="10"/>
          <circle cx="50" cy="50" r="42" fill="none" stroke="var(--green)" stroke-width="10" stroke-linecap="round" stroke-dasharray="264" stroke-dashoffset="${264 - 264 * pct / 100}" transform="rotate(-90 50 50)"/>
          <text x="50" y="57" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">${pct}%</text></svg>
        <h2>¡Sesión completada! 🎉</h2>
        <p>${plural(r.cards, 'tarjeta')} · ${plural(r.good, 'acierto')} · ${r.min} min</p>
        <div class="stats3"><div class="stat"><b>🔥 ${streak()}</b><small>Racha</small></div><div class="stat"><b>${r.done}</b><small>Repasos</small></div><div class="stat"><b>${left}</b><small>Pendientes</small></div></div>
        ${left ? `<button class="primary" data-act="studyMore">Seguir estudiando</button>` : ''}
        <button class="btn2" data-act="go" data-v="${r.back}">${r.back === 'deck' ? 'Volver al mazo' : 'Volver al inicio'}</button></div>`;
    },
  },

  stats: {
    html() {
      const L = db.log, st = streak();
      const m30 = L.filter(l => l.t > now() - 30 * DAY);
      const acc = m30.length ? Math.round(m30.filter(l => l.ok).length / m30.length * 100) : 0;
      const days = [...Array(7)].map((_, i) => { const t = dayStart(now()) - (6 - i) * DAY; return { t, n: L.filter(l => l.t >= t && l.t < t + DAY).length }; });
      const mx = Math.max(1, ...days.map(d => d.n)), WD = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
      const counts = {}; L.forEach(l => { const k = dayKey(l.t); counts[k] = (counts[k] || 0) + 1; });
      const heat = [...Array(91)].map((_, i) => { const n = counts[dayKey(now() - (90 - i) * DAY)] || 0; return `<i style="opacity:${n === 0 ? 0.08 : n < 5 ? 0.3 : n < 15 ? 0.55 : n < 30 ? 0.8 : 1}"></i>`; }).join('');
      const dom = db.cards.filter(c => status(c) === 'dominada').length;
      const deckRows = db.decks.map(d => {
        const ids = new Set(deckCards(d.id).map(c => c.id)), dl = L.filter(l => ids.has(l.c));
        return `<div class="rowbtn" data-act="openDeck" data-id="${d.id}"><span>${esc(d.emoji)} ${esc(d.name)}</span><span>${dl.length ? Math.round(dl.filter(l => l.ok).length / dl.length * 100) + '% aciertos' : 'Sin repasos'}</span></div>`;
      }).join('');
      return `<div class="largeTitle">Progreso</div>
        <div class="stats3"><div class="stat"><b>🔥${st}</b><small>Racha</small></div><div class="stat"><b>${acc}%</b><small>Aciertos (30 d)</small></div><div class="stat"><b>${L.length}</b><small>Repasos</small></div></div>
        <div class="chart"><h4>Repasos de los últimos 7 días</h4><div class="bars">${days.map(d => `<div><em>${d.n || ''}</em><i style="height:${d.n / mx * 100}%"></i>${WD[new Date(d.t).getDay()]}</div>`).join('')}</div></div>
        <div class="chart"><h4>Actividad · últimos 3 meses</h4><div class="heat">${heat}</div></div>
        <div class="stats3"><div class="stat"><b>${db.cards.length}</b><small>Tarjetas</small></div><div class="stat"><b style="color:var(--green)">${dom}</b><small>Dominadas</small></div><div class="stat"><b>${db.decks.length}</b><small>Mazos</small></div></div>
        ${deckRows ? `<div class="sectionH">Por mazo</div><div class="list">${deckRows}</div>` : ''}`;
    },
  },

  settings: {
    html() {
      return `<div class="navrow"><button class="back" data-act="go" data-v="home">‹ Mazos</button></div>
        <div class="largeTitle">Ajustes</div>
        ${F.seg('newPerDay', 'Tarjetas nuevas por día', [[5, '5'], [10, '10'], [20, '20'], [50, '50'], [9999, 'Todas']], db.settings.newPerDay)}
        ${F.tgs([['sound', '🔊 Sonidos (aciertos, fallos…)', db.settings.sound !== false]])}
        <p class="info" style="margin-top:-6px">Con el iPhone en modo silencio no se oyen. No cortan tu música.</p>
        <div class="lbl">Corrección de writings</div>
        <div id="wKeyBox"></div>
        <p class="info">Sin clave puedes corregir gratis pasando por la app de Claude. Con tu clave es automático, pero lo pagas tú: se crea en platform.claude.com, y conviene ponerle caducidad y un límite de gasto. Se guarda solo en este dispositivo y no va en la copia de seguridad. Al corregir, tu foto o tu texto, el enunciado y el vocabulario de tus mazos se envían a Claude (Anthropic).</p>
        <div class="lbl">Copia de seguridad</div>
        <div class="list"><button class="rowbtn" data-act="exportData"><span>📤 Exportar copia</span><span>›</span></button>
          <label class="rowbtn"><span>📥 Importar copia</span><span>›</span><input type="file" accept=".json,application/json" hidden data-chg="importData"></label></div>
        <p class="info">Tus datos se guardan solo en este dispositivo. Exporta una copia de vez en cuando y guárdala en Archivos o iCloud Drive: si borras la app o cambias de móvil, podrás recuperarlo todo con «Importar copia».</p>
        <div class="lbl">Datos</div>
        <div class="list"><div class="rowbtn"><span>Mazos</span><span>${db.decks.length}</span></div><div class="rowbtn"><span>Tarjetas</span><span>${db.cards.length}</span></div><div class="rowbtn"><span>Repasos</span><span>${db.log.length}</span></div><div class="rowbtn"><span>Espacio usado</span><span id="usage">…</span></div></div>
        <div class="lbl">App</div>
        <div class="list"><div class="rowbtn"><span>Versión</span><span>${APP_VERSION}</span></div>
          <button class="rowbtn" data-act="forceUpdate"><span>🔄 Buscar actualización</span><span>›</span></button></div>
        <p class="info">Tus mazos y tu progreso no se borran al actualizar.</p>
        <p class="info">El diccionario consulta servicios gratuitos en internet (dictionaryapi.dev y MyMemory) solo con la palabra que buscas.</p>
        <button class="danger" data-act="wipe">Borrar todos los datos</button>`;
    },
    async after() {
      wKeyBox();
      try { const e = await navigator.storage.estimate(); $('#usage').textContent = (e.usage / 1048576).toFixed(1) + ' MB'; } catch (_) { $('#usage').textContent = '—'; }
    },
  },

  examSetup: {
    html() {
      const d = deckById(S.deckId), tags = [...new Set(deckCards(d.id).flatMap(c => c.tags))].sort();
      return `<button class="back" data-act="go" data-v="deck">‹ ${esc(d.name)}</button>
        <div class="hero"><div class="em" style="background:${d.color}22">📝</div><h2>Modo examen</h2><p>Sin pistas ni correcciones hasta el final</p></div>
        <div id="exOpts">
          ${F.seg('n', 'Número de preguntas', [['5', '5'], ['10', '10'], ['20', '20'], ['all', 'Todas']], '10')}
          ${F.seg('time', 'Tiempo límite', [['0', 'Sin límite'], ['120', '2 min'], ['300', '5 min'], ['600', '10 min']], '0')}
          <div class="lbl">Tipos de pregunta</div>
          ${F.tgs([['write', 'Escribir (incluye las clásicas)', true], ['mc', 'Opción múltiple', true], ['cloze', 'Completar frase', true], ['conj', 'Conjugación', true], ['tf', 'Verdadero / Falso', true], ['listen', 'Escuchar', true], ['order', 'Ordenar', true], ['image', 'Imagen', true]])}
          <div class="lbl">Contenido</div>
          ${F.seg('content', 'Preguntar sobre', [['all', 'Todo el mazo'], ['failed', 'Solo falladas'], ['tag', 'Por etiqueta']], 'all')}
          ${tags.length ? `<div class="fchips" style="margin-top:-4px;margin-bottom:12px">${tags.map(t => `<button class="fchip tag ${S.examTags.has(t) ? 'on' : ''}" data-act="examTag" data-v="${esc(t)}"># ${esc(t)}</button>`).join('')}</div>` : ''}
          ${F.tgs([['shuffle', 'Mezclar preguntas', true], ['corrections', 'Ver correcciones al final', true]])}
        </div>
        <button class="primary" data-act="startExam">Empezar examen</button>`;
    },
  },

  exam: {
    html: () => `<div class="examTop"><button class="close" data-act="exitExam" aria-label="Salir">✕</button><span class="qnum" id="qnum"></span><span class="timer" id="timer"></span></div>
      <div class="dots" id="dots"></div><div id="qarea"></div><button class="primary" data-act="examNext" id="examNext" style="margin-top:14px">Siguiente</button>`,
    after() { showExamQ(); clearInterval(S.examTimer); S.examTimer = setInterval(examTick, 250); examTick(); },
  },

  examResult: {
    html() {
      const R = S.examRes, nota = R.ok / R.n * 10;
      const msg = nota >= 9 ? '¡Sobresaliente! 🏆' : nota >= 7 ? 'Notable 💪' : nota >= 5 ? 'Aprobado 👍' : 'Hay que repasar 📚';
      return `<div class="grade"><div class="big" style="color:${nota >= 5 ? 'var(--green)' : 'var(--red)'}">${nota.toFixed(1)}</div><p>${msg}</p></div>
        <div class="stats3"><div class="stat"><b style="color:var(--green)">${R.ok}</b><small>Correctas</small></div><div class="stat"><b style="color:var(--red)">${R.n - R.ok}</b><small>Falladas</small></div><div class="stat"><b>${R.time}</b><small>Tiempo</small></div></div>
        ${R.corrections ? `<div class="sectionH">Correcciones</div><div class="list">${R.res.map((r, k) => `<div class="rrow"><b><span class="${r.ok ? 'ok' : 'ko'}">${r.ok ? '✓' : '✗'}</span> ${k + 1}. ${esc(r.prompt)}</b>Tu respuesta: ${esc(r.given)}${r.ok ? '' : `<br>Correcta: <span class="ok">${esc(r.sol)}</span>`}</div>`).join('')}</div>` : ''}
        <div style="height:18px"></div>
        ${R.failed.length ? `<button class="primary" data-act="studyFailed">Repasar las falladas (${R.failed.length})</button>` : ''}
        <button class="btn2" data-act="go" data-v="deck">Volver al mazo</button>`;
    },
  },
};

/* ---------- Lista del mazo con filtros ---------- */
const isFiltered = () => S.filters.st !== 'all' || S.filters.tags.size > 0 || !!S.filters.q;
function filtered(cs) {
  const F2 = S.filters;
  return cs.filter(c => (F2.st === 'all' || status(c) === F2.st) && (!F2.tags.size || c.tags.some(t => F2.tags.has(t))) &&
    (!F2.q || normA(cardLabel(c).join(' ') + ' ' + c.tags.join(' ')).includes(normA(F2.q))));
}
function renderDeckList() {
  const d = deckById(S.deckId);
  if (!d || !$('#cardList')) return;
  const F2 = S.filters, cs = deckCards(d.id);
  const tags = [...new Set(cs.flatMap(c => c.tags))].sort();
  F2.tags.forEach(t => { if (!tags.includes(t)) F2.tags.delete(t); });
  $('#fState').innerHTML = `<button class="fchip ${F2.st === 'all' ? 'on' : ''}" data-act="fSt" data-v="all">Todas</button>` +
    Object.keys(ST).map(k => { const n = cs.filter(c => status(c) === k).length; return n || F2.st === k ? `<button class="fchip ${F2.st === k ? 'on' : ''}" data-act="fSt" data-v="${k}"><i class="dot" style="background:${ST[k][1]}"></i>${ST[k][0]} <span class="n">${n}</span></button>` : ''; }).join('');
  $('#fTags').innerHTML = tags.map(t => `<button class="fchip tag ${F2.tags.has(t) ? 'on' : ''}" data-act="fTag" data-v="${esc(t)}"># ${esc(t)}</button>`).join('');
  $('#fTags').hidden = !tags.length;
  const list = filtered(cs);
  $('#fCount').textContent = plural(list.length, 'tarjeta');
  $('#fClear').style.visibility = isFiltered() ? 'visible' : 'hidden';
  $('#cardList').innerHTML = list.length ? list.map(c => {
    const [a, b] = cardLabel(c);
    return `<div class="crow" data-act="editCard" data-id="${c.id}"><i class="dot" style="background:${ST[status(c)][1]}"></i><span class="tic">${TYPE[c.type].ic}</span>
      <div class="w"><b>${esc(a)}</b><span>${esc(b)}</span></div>${c.tags.slice(0, 1).map(t => `<span class="pill">${esc(t)}</span>`).join('')}<span class="chev">›</span></div>`;
  }).join('') : `<div class="empty">Ninguna tarjeta coincide con estos filtros</div>`;
  const di = dueInfo(d.id), btn = $('#studyBtn');
  btn.textContent = isFiltered() ? (list.length === 1 ? 'Estudiar esta tarjeta' : `Estudiar estas ${list.length} tarjetas`) : di.total ? `Estudiar · ${plural(di.total, 'pendiente')}` : 'Repasar todo el mazo';
  btn.disabled = !list.length;
}

/* ---------- Editor: etiquetas, imagen extra, imagen con zonas ---------- */
const allTags = () => [...new Set([...db.cards.flatMap(c => c.tags), ...S.edit.tags])].sort();
function renderTags() {
  $('#tagSel').innerHTML = allTags().map(t => `<button class="fchip ${S.edit.tags.has(t) ? 'on' : ''}" data-act="edTag" data-v="${esc(t)}"># ${esc(t)}</button>`).join('') +
    `<input class="tagIn" data-enter="tag" placeholder="+ nueva etiqueta" ${INP}>`;
}
function renderExImg() {
  const el = $('#exImg'); if (!el) return;
  const E = S.edit, src = E.imgData || (E.img && imgCache[E.img]);
  el.innerHTML = src ? `<div class="thumb"><img src="${src}" alt=""><button data-act="rmExImg" aria-label="Quitar imagen">✕</button></div>`
    : `<label class="filebtn">Añadir imagen<input type="file" accept="image/*" hidden data-chg="exImg"></label>`;
}
const BOX = { s: [16, 7], m: [24, 9], l: [34, 12] };
function renderIO() {
  const io = S.edit.io ??= { imgId: null, data: null, boxes: [], size: 'm', pending: false, sel: -1 };
  const el = $('#ioEd');
  if (!io.data) { el.innerHTML = `<label class="filebtn">📷 Subir imagen o hacer foto<input type="file" accept="image/*" hidden data-chg="ioFile"></label>`; return; }
  el.innerHTML = `<div class="imgbox" data-act="ioTap"><img src="${io.data}" alt="">${io.boxes.map((b, i) => `<b class="box ${i === io.sel ? 'sel' : ''}" data-act="ioSel" data-i="${i}" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%">${i + 1}</b>`).join('')}</div>
    <div class="note" style="margin:8px 0">Toca la imagen para tapar una zona. Toca una zona para seleccionarla.</div>
    <div class="seg" data-k="iosize">${[['s', 'Zona pequeña'], ['m', 'Mediana'], ['l', 'Grande']].map(([v, l]) => `<button data-act="ioSize" data-v="${v}" class="${io.size === v ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div style="margin-top:10px">${io.boxes.map((b, i) => `<div class="pair"><span style="width:22px;text-align:center;font-weight:700;color:var(--accent)">${i + 1}</span><input data-inp="ioLabel" data-i="${i}" value="${esc(b.label)}" placeholder="¿Qué hay en la zona ${i + 1}?" ${INP}><button class="x" data-act="ioRm" data-i="${i}" aria-label="Quitar">✕</button></div>`).join('')}</div>
    <label class="filebtn">Cambiar imagen<input type="file" accept="image/*" hidden data-chg="ioFile"></label>`;
}

/* ---------- Diccionario ---------- */
const POS = { noun: 'sustantivo', verb: 'verbo', adjective: 'adjetivo', adverb: 'adverbio', pronoun: 'pronombre', preposition: 'preposición', conjunction: 'conjunción', interjection: 'interjección', 'phrasal verb': 'phrasal verb' };
let dictT = 0, dictSeq = 0;
function dictSearch(q) {
  clearTimeout(dictT);
  if (q.trim().length < 2) { $('#dictRes').innerHTML = ''; return; }
  $('#dictRes').innerHTML = `<div class="dres"><div class="empty">Buscando…</div></div>`;
  dictT = setTimeout(() => doDict(q.trim()), 500);
}
async function doDict(q) {
  const seq = ++dictSeq;
  const deck = deckById(S.edit.deckId), lang = deck?.lang || 'en-US', lc = lang.slice(0, 2);
  const getJSON = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
  const [t, d] = await Promise.all([
    lc === 'es' || lang === 'other' ? null : getJSON(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${lc}|es`),
    lc === 'en' ? getJSON(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(q)}`) : null,
  ]);
  if (seq !== dictSeq || !$('#dictRes')) return;
  const tr = [];
  if (t && t.responseStatus == 200) {
    [t.responseData?.translatedText, ...(t.matches || []).map(m => m.translation)].forEach(x => {
      const v = String(x || '').trim().replace(/[.]$/, '');
      if (v && v.length < 60 && normA(v) !== normA(q) && !/[A-Z]{4,}/.test(v) && !tr.some(y => normA(y) === normA(v))) tr.push(v.toLowerCase() === v ? v : v.charAt(0).toLowerCase() + v.slice(1));
    });
  }
  const e = { word: q, tr: tr.slice(0, 3), ph: '', pos: '', def: '', ex: '', syn: [], audio: '' };
  if (Array.isArray(d) && d[0]) {
    const en = d[0];
    e.word = en.word || q;
    e.ph = en.phonetic || en.phonetics?.find(p => p.text)?.text || '';
    e.audio = en.phonetics?.find(p => p.audio)?.audio || '';
    // El significado más habitual suele ser el que tiene más definiciones
    const m = d.flatMap(x => x.meanings || []).sort((a, b) => (b.definitions?.length || 0) - (a.definitions?.length || 0));
    e.pos = POS[m[0]?.partOfSpeech] || m[0]?.partOfSpeech || '';
    e.def = m[0]?.definitions?.[0]?.definition || '';
    e.ex = m.flatMap(x => x.definitions || []).find(x => x.example)?.example || '';
    e.syn = [...new Set(m.flatMap(x => [...(x.synonyms || []), ...(x.definitions || []).flatMap(y => y.synonyms || [])]))].slice(0, 4);
  }
  S.edit.dict = e;
  if (!e.tr.length && !e.def) { $('#dictRes').innerHTML = `<div class="dres"><div class="empty">No se encontró nada. Revisa la palabra o tu conexión a internet.</div></div>`; return; }
  $('#dictRes').innerHTML = `<div class="dres"><div class="dent">
    <div class="top"><b>${esc(e.word)}</b>${e.ph ? `<span class="ph">${esc(e.ph)}</span>` : ''}${e.pos ? `<span class="pos">${esc(e.pos)}</span>` : ''}</div>
    ${e.tr.length ? `<div class="tr">🇪🇸 ${esc(e.tr.join(', '))}</div>` : ''}
    ${e.def ? `<div class="def">${esc(e.def)}</div>` : ''}
    ${e.ex ? `<div class="exs">“${esc(e.ex)}”</div>` : ''}
    ${e.syn.length ? `<div class="syn">Sinónimos: ${esc(e.syn.join(', '))}</div>` : ''}
    <div class="acts"><button data-act="dictSay">🔊 Escuchar</button><button class="use" data-act="dictUse">Usar en la tarjeta</button></div></div></div>`;
}
function dictUse() {
  const E = S.edit, e = E.dict; if (!e) return;
  const keep = ['write', 'listen', 'speak', 'mc', 'conj'];
  if (!keep.includes(E.type)) { if (E.type !== 'classic') { E.type = 'classic'; S.lastType = 'classic'; E.hint = $('[data-k=hint]')?.value || ''; render(); } }
  const f = $('#form'), set = (k, v) => { const el = f.querySelector(`[data-k="${k}"]`); if (el) el.value = v; };
  const tr = e.tr.join(', ');
  switch (E.type) {
    case 'write': set('es', e.tr[0] || ''); set('fo', e.word); break;
    case 'listen': case 'speak': set('text', e.word); set('trans', tr); break;
    case 'conj': set('verb', e.word); break;
    case 'mc': {
      set('q', `¿Qué significa “${e.word}”?`);
      const r = $$('#optList .optrow', f)[0];
      if (r && e.tr[0]) { r.querySelector('input').value = e.tr[0]; $$('#optList .radio', f).forEach(x => x.classList.toggle('on', x === r.querySelector('.radio'))); }
      break;
    }
    default: set('front', e.word); set('back', tr || e.def); set('example', e.ex);
  }
  const posTag = { adjetivo: 'adjetivos', verbo: 'verbos', sustantivo: 'sustantivos', adverbio: 'adverbios' }[e.pos];
  if (posTag && allTags().includes(posTag)) { E.tags.add(posTag); renderTags(); }
  $('#dictRes').innerHTML = ''; $('#dictIn').value = '';
  toast('Rellenado desde el diccionario 📖');
}

/* ---------- Estudio ---------- */
function startStudy({ deckId = null, ids = null, back = 'home' } = {}) {
  const queue = ids ? shuffle(ids) : buildQueue(deckId);
  if (!queue.length) { toast('¡Todo al día! 🎉 No hay tarjetas pendientes'); return; }
  S.study = { queue, done: 0, good: 0, t0: now(), back, deckId, seen: new Set(), cram: !!ids };
  go('study');
}
async function showNext() {
  const st = S.study;
  if (!st.queue.length) return finishStudy();
  const c = cardById(st.queue[0]);
  if (!c) { st.queue.shift(); return showNext(); }
  st.card = c; st.answered = false;
  st.q = await toQ(c, false);
  if (S.view !== 'study') return;
  const tot = st.done + st.queue.length;
  $('#progBar').style.width = (st.done / tot * 100) + '%';
  $('#count').textContent = `${Math.min(st.done + 1, tot)}/${tot}`;
  $('#qarea').innerHTML = qHTML(st.q, 'study');
  $('#view').scrollTop = 0;
  const a = st.q.audio, q = st.q;
  if (a) setTimeout(() => { if (S.study?.q === q) tts(a.text, a.lang, a.rate); }, 300);
}
function studyAnswered(r) {
  const st = S.study, q = st.q;
  st.answered = true; st.lastOk = r.ok;
  sfx.play(r.ok ? 'ok' : 'ko');
  $$('#qarea .opt, #qarea input, #qarea .ochip, #qarea .mi').forEach(b => b.disabled = true);
  $$('#qarea [data-act=check], #qarea .speakBtns').forEach(b => b.remove());
  const msg = r.ok ? (r.msgOk || '¡Correcto! 🎉') : (r.msg || 'Respuesta correcta: <b>' + esc(r.sol) + '</b>');
  $('#fb').innerHTML = `<div class="${r.ok ? 'ok' : 'ko'}">${msg}</div>${q.after ? `<div class="after">${q.after}</div>` : ''}<button class="primary" data-act="rateAuto">Continuar</button>`;
  if (r.ok && q.speak) tts(q.speak.text, q.speak.lang);
  setTimeout(() => $('#fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
}
function applyRating(r) {
  const st = S.study, c = st.card;
  if (!c) return;
  const wasNew = c.srs.reps === 0;
  schedule(c, r);
  db.log.push({ t: now(), c: c.id, ok: r > 0, n: wasNew });
  st.queue.shift(); st.done++; st.seen.add(c.id);
  if (r > 0) st.good++;
  if (c.srs.ivl === 0 && !st.queue.includes(c.id)) st.queue.push(c.id); // se repite en esta sesión hasta acertarla
  st.card = null;
  save();
  showNext();
}
function finishStudy() {
  const st = S.study;
  S.summary = { done: st.done, good: st.good, cards: st.seen.size, min: Math.max(1, Math.round((now() - st.t0) / MIN)), deckId: st.deckId, back: st.back };
  go('summary');
  setTimeout(() => sfx.play('win'), 150);
}

/* ---------- Examen ---------- */
async function startExam() {
  const v = readForm($('#exOpts')), d = deckById(S.deckId);
  let pool = deckCards(d.id);
  if (v.content === 'failed') pool = pool.filter(c => c.last === 'ko');
  if (v.content === 'tag') {
    if (!S.examTags.size) return toast('Elige al menos una etiqueta');
    pool = pool.filter(c => c.tags.some(t => S.examTags.has(t)));
  }
  pool = pool.filter(c => EXAM_OK[c.type] && v[EXAM_OK[c.type]]);
  if (v.shuffle) pool = shuffle(pool);
  if (v.n !== 'all') pool = pool.slice(0, +v.n);
  if (!pool.length) return toast('No hay tarjetas que encajen con estas opciones');
  const qs = [];
  for (const c of pool) qs.push(await toQ(c, true));
  S.exam = { qs, i: 0, res: [], t0: now(), limit: +v.time, picked: null, corrections: v.corrections };
  go('exam');
}
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function examTick() {
  const ex = S.exam; if (!ex || S.view !== 'exam') return;
  const el = (now() - ex.t0) / 1000, left = ex.limit - el;
  $('#timer').textContent = '⏱ ' + fmt(ex.limit ? Math.max(0, left) : el);
  $('#timer').classList.toggle('low', !!ex.limit && left < 30);
  if (ex.limit && left <= 0) finishExam();
}
function showExamQ() {
  const ex = S.exam, q = ex.qs[ex.i];
  ex.picked = null;
  $('#qnum').textContent = `Pregunta ${ex.i + 1} de ${ex.qs.length}`;
  $('#dots').innerHTML = ex.qs.map((_, k) => `<i class="${k < ex.i ? 'past' : k === ex.i ? 'cur' : ''}"></i>`).join('');
  $('#qarea').innerHTML = qHTML(q, 'exam');
  $('#examNext').textContent = ex.i === ex.qs.length - 1 ? 'Terminar examen' : 'Siguiente';
  $('#view').scrollTop = 0;
  if (q.audio) setTimeout(() => tts(q.audio.text, q.audio.lang, q.audio.rate), 300);
}
function examNext() {
  const ex = S.exam, q = ex.qs[ex.i];
  const r = grade(q, $('#qarea'), ex.picked);
  ex.res.push({ id: q.id, prompt: plainText(q.promptHTML) || q.tag, ok: r.ok, sol: r.sol, given: r.given });
  if (++ex.i >= ex.qs.length) finishExam(); else showExamQ();
}
function finishExam() {
  const ex = S.exam;
  clearInterval(S.examTimer);
  while (ex.res.length < ex.qs.length) { const q = ex.qs[ex.res.length]; ex.res.push({ id: q.id, prompt: plainText(q.promptHTML) || q.tag, ok: false, sol: solOf(q), given: 'Sin responder (tiempo agotado)' }); }
  ex.res.forEach(r => {
    const c = cardById(r.id); if (!c) return;
    db.log.push({ t: now(), c: c.id, ok: r.ok, n: false, x: 1 });
    if (!r.ok) { c.last = 'ko'; if (c.srs.reps > 0) c.srs.due = Math.min(c.srs.due, now()); }
  });
  save();
  const ok = ex.res.filter(r => r.ok).length;
  setTimeout(() => sfx.play(ok / ex.res.length >= 0.5 ? 'win' : 'lose'), 150);
  S.examRes = { ok, n: ex.res.length, time: fmt((now() - ex.t0) / 1000), res: ex.res, corrections: ex.corrections, failed: [...new Set(ex.res.filter(r => !r.ok).map(r => r.id))] };
  go('examResult');
}

/* ---------- Copia de seguridad ---------- */
async function exportData() {
  const images = {};
  for (const id of new Set(usedImages())) images[id] = await getImg(id);
  const json = JSON.stringify({ app: 'flashcards', v: 1, date: new Date().toISOString(), db, images });
  const name = `flashcards-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Copia de Flashcards' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast('Copia descargada');
}
async function importData(input) {
  const f = input.files?.[0]; input.value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.app !== 'flashcards' || !Array.isArray(data.db?.decks) || !Array.isArray(data.db?.cards)) throw new Error('formato');
    if (!confirm(`Esta copia tiene ${plural(data.db.decks.length, 'mazo')} y ${plural(data.db.cards.length, 'tarjeta')}.\n\nSe reemplazarán TODOS los datos actuales. ¿Continuar?`)) return;
    db = { ...freshDB(), ...data.db };
    db.settings = { newPerDay: 20, ...(data.db.settings || {}) };
    for (const [id, img] of Object.entries(data.images || {})) if (img) await putImg(id, img);
    await save();
    toast('Copia importada ✓');
    go('home');
  } catch (e) { console.error(e); toast('Ese archivo no es una copia válida'); }
}

/* ---------- Biblioteca: qué tarjetas de un mazo publicado le faltan a la usuaria ---------- */
// add: tarjetas que le faltan · hints: tarjetas suyas que pueden recibir la pista nueva
function libDiff(deck, pack) {
  const mine = deckCards(deck.id);
  const byLid = new Map(mine.filter(c => c.lid).map(c => [c.lid, c]));
  const bySig = new Map(mine.map(c => [c.type + JSON.stringify(c.d), c]));
  const add = [], hints = [];
  for (const c of pack.cards) {
    if (!TYPE[c.type]) continue;
    const m = byLid.get(c.lid) || bySig.get(c.type + JSON.stringify(c.d));
    if (!m) add.push(c);
    // Solo se pone la pista si la tarjeta no tiene una escrita por la usuaria
    else if (c.hint && m.hint !== c.hint && (!m.hint || m.libHint)) hints.push([m, c]);
  }
  return { add, hints };
}
const missingCards = (deck, pack) => libDiff(deck, pack).add;
// Entre los mazos con el mismo nombre, el que más tarjetas comparte con el publicado
function ownedDeck(pack) {
  const same = db.decks.filter(d => d.name === pack.name);
  if (!same.length) return null;
  return same.map(d => ({ d, miss: missingCards(d, pack).length })).sort((a, b) => a.miss - b.miss)[0].d;
}

/* ---------- Mazo de ejemplo ---------- */
function loadSample() {
  const dk = { id: uid(), name: 'Inglés B2', emoji: '🇬🇧', color: '#5e5ce6', lang: 'en-US', created: now() };
  db.decks.push(dk);
  const add = (type, d, tags) => db.cards.push(newCard(dk.id, type, d, tags));
  add('classic', { front: 'Overwhelmed', back: 'Abrumado, agobiado', example: 'I felt overwhelmed by the work.' }, ['adjetivos']);
  add('classic', { front: 'To come up with', back: 'Idear, ocurrírsele', example: 'She came up with a great idea.' }, ['phrasal verbs']);
  add('mc', { q: '¿Cómo se dice «sin embargo» en inglés?', opts: ['Although', 'Nevertheless', 'Therefore', 'Meanwhile'], a: 1, shuffle: true }, ['conectores']);
  add('write', { es: 'minucioso', fo: 'thorough', dir: 'both', alts: 'meticulous', ignoreAccents: true, ignoreCase: true, firstLetter: false, typo: false }, ['adjetivos']);
  add('cloze', { text: "Don't {{put off}} your homework until tomorrow.", idx: 0, ignoreAccents: true, typo: false }, ['phrasal verbs']);
  add('tf', { q: '«Although» significa «por lo tanto».', a: false, expl: '«Although» significa «aunque». «Por lo tanto» es «therefore».' }, ['conectores']);
  add('conj', { verb: 'to be', tense: 'Presente', rows: [['I', 'am'], ['You', 'are'], ['He/She/It', 'is'], ['We', 'are'], ['They', 'are']] }, ['verbos']);
  add('match', { pairs: [['Dog', 'Perro'], ['Cat', 'Gato'], ['Bird', 'Pájaro'], ['Fish', 'Pez']] }, ['vocabulario']);
  add('listen', { text: 'Nevertheless', trans: 'Sin embargo', rate: '0.85' }, ['conectores']);
  add('order', { text: 'She came up with a great idea', trans: 'A ella se le ocurrió una gran idea', traps: false }, ['phrasal verbs']);
  add('speak', { text: 'Thorough', trans: 'Minucioso' }, ['adjetivos']);
  save();
  S.filters = { st: 'all', tags: new Set(), q: '' };
  go('deck', { deckId: dk.id });
  toast('Mazo de ejemplo cargado');
}

/* ---------- Editor: abrir y guardar ---------- */
async function openEditor(cardId = null, deckId = null) {
  if (!db.decks.length) return openDeckEditor();
  if (cardId) {
    const c = cardById(cardId);
    S.edit = { cardId, deckId: c.deckId, type: c.type, d: clone(c.d), tags: new Set(c.tags), hint: c.hint || '', img: c.img || null, imgData: null, idx: c.d.idx || 0 };
    if (c.img) await getImg(c.img);
    if (c.type === 'image') S.edit.io = { imgId: c.d.imgId, data: await getImg(c.d.imgId), boxes: clone(c.d.boxes), size: 'm', pending: false, sel: c.d.idx };
  } else {
    const dk = deckById(deckId) ? deckId : deckById(S.deckId) ? S.deckId : db.decks[0].id;
    S.edit = { cardId: null, deckId: dk, type: S.lastType || 'classic', d: null, tags: new Set(), hint: '', img: null, imgData: null };
  }
  go('editor');
}
async function saveCard() {
  const E = S.edit, T = TYPE[E.type];
  let res;
  try { res = T.collect($('#form'), readForm($('#form'))); } catch (e) { return toast(e.message); }
  const hint = $('[data-k=hint]')?.value.trim() || '';
  const tags = [...E.tags];
  if (E.type === 'image' && E.io.pending) { await putImg(E.io.imgId, E.io.data); E.io.pending = false; }
  if (E.imgData) { await putImg(E.img, E.imgData); E.imgData = null; }
  if (E.cardId) {
    const c = cardById(E.cardId);
    c.d = res[Math.min(E.idx || 0, res.length - 1)];
    if (hint !== (c.hint || '')) c.libHint = false; // pista escrita por la usuaria: la Biblioteca no la cambia
    Object.assign(c, { tags, hint, img: E.img, deckId: E.deckId });
    toast('Cambios guardados ✓');
    sfx.play('save');
  } else {
    res.forEach(d => db.cards.push(newCard(E.deckId, E.type, d, tags, hint, E.img)));
    toast(res.length > 1 ? `${res.length} tarjetas creadas ✓` : 'Tarjeta guardada ✓');
    sfx.play('save');
  }
  await save();
  cleanImages().catch(() => {});
  if (E.cardId) return go('deck', { deckId: E.deckId });
  // Tarjeta nueva: el formulario se queda abierto para añadir otra
  S.edit = { cardId: null, deckId: E.deckId, type: E.type, d: null, tags: E.tags, hint: '', img: null, imgData: null };
  render();
}
function openDeckEditor(id = null) {
  const d = id ? deckById(id) : null;
  S.deckDraft = d ? { id: d.id, name: d.name, emoji: d.emoji, color: d.color, lang: d.lang } : { id: null, name: '', emoji: '📚', color: COLORS[db.decks.length % COLORS.length], lang: 'en-US' };
  S.deckBack = S.view;
  go('deckEdit');
}

/* ---------- Acciones (clics) ---------- */
const ACT = {
  go: el => go(el.dataset.v),
  tab(el) {
    const v = el.dataset.v;
    if (v === 'home') go('home');
    else if (v === 'stats') go('stats');
    else if (v === 'writing') go('writing');
    else if (v === 'today') { if (!db.cards.length) return toast('Primero crea un mazo con tarjetas'); startStudy({ back: 'home' }); }
    else if (v === 'create') openEditor();
  },
  openDeck: el => { if (S.deckId !== el.dataset.id) S.filters = { st: 'all', tags: new Set(), q: '' }; go('deck', { deckId: el.dataset.id }); },
  newDeck: () => openDeckEditor(),
  editDeck: () => openDeckEditor(S.deckId),
  loadSample,
  async addLib(el) {
    if (el.dataset.busy) return;
    el.dataset.busy = '1';
    try {
      const pack = await fetch('decks/' + el.dataset.file, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
      const existing = ownedDeck(pack);
      S.filters = { st: 'all', tags: new Set(), q: '' };
      if (existing) {
        // Ya tiene el mazo: añadir solo las tarjetas que le faltan, sin tocar su progreso
        const { add, hints } = libDiff(existing, pack);
        if (!add.length && !hints.length) { toast('Ya tienes todas las tarjetas de este mazo ✓'); return go('deck', { deckId: existing.id }); }
        const parts = [];
        if (add.length) parts.push(plural(add.length, 'tarjeta nueva', 'tarjetas nuevas'));
        if (hints.length) parts.push(`pistas para ${plural(hints.length, 'tarjeta')}`);
        if (!confirm(`Hay ${parts.join(' y ')} para tu mazo «${pack.name}».\n\n¿Añadirlas? Tu progreso no se toca.`)) return;
        add.forEach(c => db.cards.push({ ...newCard(existing.id, c.type, c.d, c.tags || [], c.hint || ''), lid: c.lid, libHint: !!c.hint }));
        hints.forEach(([m, c]) => { m.hint = c.hint; m.libHint = true; });
        await save();
        sfx.play('save');
        toast(`Mazo actualizado: ${parts.join(' y ')} ✓`);
        return go('deck', { deckId: existing.id });
      }
      const dk = { id: uid(), name: pack.name, emoji: pack.emoji || '📚', color: pack.color || COLORS[0], lang: pack.lang || 'en-US', created: now() };
      db.decks.push(dk);
      pack.cards.forEach(c => { if (TYPE[c.type]) db.cards.push({ ...newCard(dk.id, c.type, c.d, c.tags || [], c.hint || ''), lid: c.lid, libHint: !!c.hint }); });
      await save();
      sfx.play('save');
      toast(`Mazo añadido: ${plural(pack.cards.length, 'tarjeta')} ✓`);
      go('deck', { deckId: dk.id });
    } catch (_) { toast('No se pudo descargar el mazo. Comprueba tu conexión.'); }
    finally { delete el.dataset.busy; }
  },
  pickEmoji: el => { S.deckDraft.emoji = el.dataset.v; $('#deckEmoji').value = el.dataset.v; $$('.emojis button').forEach(b => b.classList.toggle('on', b === el)); },
  pickColor: el => { S.deckDraft.color = el.dataset.v; $$('.colors button').forEach(b => b.classList.toggle('on', b === el)); },
  cancelDeck: () => S.deckDraft.id ? go('deck') : go(db.decks.length ? 'home' : 'home'),
  saveDeck() {
    const D = S.deckDraft, name = $('#deckName').value.trim();
    if (!name) return toast('Ponle un nombre al mazo');
    const vals = { name, emoji: $('#deckEmoji').value.trim() || '📚', color: D.color, lang: $('#deckLang').value };
    if (D.id) Object.assign(deckById(D.id), vals);
    else { D.id = uid(); db.decks.push({ id: D.id, created: now(), ...vals }); S.filters = { st: 'all', tags: new Set(), q: '' }; }
    save(); go('deck', { deckId: D.id });
  },
  deleteDeck() {
    const d = deckById(S.deckDraft.id), n = deckCards(d.id).length;
    if (!confirm(`¿Eliminar el mazo «${d.name}» y sus ${plural(n, 'tarjeta')}? No se puede deshacer.`)) return;
    db.decks = db.decks.filter(x => x.id !== d.id);
    db.cards = db.cards.filter(c => c.deckId !== d.id);
    save(); cleanImages().catch(() => {}); toast('Mazo eliminado'); go('home');
  },
  studyAll: () => startStudy({ back: 'home' }),
  studyDeck() {
    const d = deckById(S.deckId), cs = deckCards(d.id);
    if (!cs.length) return toast('Añade tarjetas primero');
    if (isFiltered()) return startStudy({ ids: filtered(cs).map(c => c.id), back: 'deck', deckId: d.id });
    if (dueInfo(d.id).total) return startStudy({ deckId: d.id, back: 'deck' });
    startStudy({ ids: cs.map(c => c.id), back: 'deck', deckId: d.id });
  },
  studyMore: () => startStudy({ deckId: S.summary.deckId, back: S.summary.back }),
  studyFailed: () => startStudy({ ids: S.examRes.failed, back: 'deck', deckId: S.deckId }),
  exitStudy() { const st = S.study; if (st.done) finishStudy(); else go(st.back); },
  newCard: () => openEditor(null, S.deckId),
  editCard: el => openEditor(el.dataset.id),
  fSt: el => { S.filters.st = el.dataset.v; renderDeckList(); },
  fTag: el => { const t = el.dataset.v, s = S.filters.tags; s.has(t) ? s.delete(t) : s.add(t); renderDeckList(); },
  fClear: () => { S.filters = { st: 'all', tags: new Set(), q: '' }; const i = $('[data-inp=deckSearch]'); if (i) i.value = ''; renderDeckList(); },

  // Editor
  setType(el) { const E = S.edit; E.type = el.dataset.v; S.lastType = E.type; E.d = null; E.hint = $('[data-k=hint]')?.value || ''; render(); },
  cancelEdit: () => go(S.deckId && deckById(S.deckId) ? 'deck' : 'home'),
  saveCard,
  deleteCard() {
    if (!confirm('¿Eliminar esta tarjeta? No se puede deshacer.')) return;
    db.cards = db.cards.filter(c => c.id !== S.edit.cardId);
    save(); cleanImages().catch(() => {}); toast('Tarjeta eliminada'); go('deck', { deckId: S.edit.deckId });
  },
  radio: el => $$('.radio', el.closest('.field')).forEach(x => x.classList.toggle('on', x === el)),
  rmRow: el => el.closest('.optrow, .pair').remove(),
  addRow(el) {
    const box = $('#' + el.dataset.into);
    box.insertAdjacentHTML('beforeend', ROW[el.dataset.row]());
    box.lastElementChild.querySelector('input:not(.pers)')?.focus();
  },
  mcFill() {
    const E = S.edit, inputs = $$('#optList .optrow input').filter(i => !i.value.trim());
    const have = new Set($$('#optList .optrow input').map(i => normA(i.value)).filter(Boolean));
    const cand = shuffle([...new Set(deckCards(E.deckId).flatMap(c => c.type === 'classic' ? [c.d.back] : c.type === 'write' ? [c.d.es, c.d.fo] : c.type === 'listen' || c.type === 'speak' ? [c.d.trans] : c.type === 'mc' ? c.d.opts : []).filter(Boolean))].filter(x => !have.has(normA(x))));
    if (!inputs.length) return toast('No hay opciones vacías que rellenar');
    if (!cand.length) return toast('Añade más tarjetas al mazo para usar esto');
    inputs.forEach((i, k) => { if (cand[k]) i.value = cand[k]; });
  },
  testVoice() { const v = readForm($('#form')); if (!v.text) return toast('Escribe primero el texto'); tts(v.text, deckById(S.edit.deckId)?.lang, +v.rate || 0.85); },
  edTag: el => { const t = el.dataset.v, s = S.edit.tags; s.has(t) ? s.delete(t) : s.add(t); el.classList.toggle('on'); },
  rmExImg: () => { S.edit.img = null; S.edit.imgData = null; renderExImg(); },
  ioTap(el, e) {
    const io = S.edit.io, r = el.getBoundingClientRect(), [w, h] = BOX[io.size];
    const x = Math.max(0, Math.min(100 - w, (e.clientX - r.left) / r.width * 100 - w / 2));
    const y = Math.max(0, Math.min(100 - h, (e.clientY - r.top) / r.height * 100 - h / 2));
    io.boxes.push({ x: +x.toFixed(1), y: +y.toFixed(1), w, h, label: '' });
    io.sel = io.boxes.length - 1;
    renderIO();
    $(`[data-inp=ioLabel][data-i="${io.sel}"]`)?.focus();
  },
  ioSel(el) { const io = S.edit.io; io.sel = +el.dataset.i; renderIO(); $(`[data-inp=ioLabel][data-i="${io.sel}"]`)?.focus(); },
  ioRm(el) { const io = S.edit.io; io.boxes.splice(+el.dataset.i, 1); io.sel = -1; renderIO(); },
  ioSize(el) { S.edit.io.size = el.dataset.v; },
  dictSay() { const e = S.edit.dict; if (e?.audio) new Audio(e.audio).play().catch(() => tts(e.word, deckById(S.edit.deckId)?.lang)); else tts(e.word, deckById(S.edit.deckId)?.lang); },
  dictUse,

  // Estudio
  flip(el) { sfx.play('flip'); el.classList.toggle('flipped'); $('#rate')?.classList.toggle('on', el.classList.contains('flipped')); },
  rate: el => { const r = +el.dataset.r; sfx.play(r === 0 ? 'ko' : 'ok'); applyRating(r); },
  rateAuto: () => applyRating(S.study.lastOk ? 2 : 0),
  hint: el => { sfx.play('hint'); el.nextElementSibling.hidden = false; el.remove(); },
  play: () => { const q = curQ(); if (q?.audio) tts(q.audio.text, q.audio.lang, q.audio.rate); },
  pick(el) {
    if (S.view === 'exam') { sfx.play('tap'); $$('#qarea .opt').forEach(x => x.classList.toggle('sel', x === el)); S.exam.picked = el.dataset.k; return; }
    if (S.study.answered) return;
    const q = S.study.q, r = grade(q, $('#qarea'), el.dataset.k);
    markGrade(q, $('#qarea'), el.dataset.k, r); studyAnswered(r);
  },
  check() {
    if (S.study.answered) return;
    const q = S.study.q, r = grade(q, $('#qarea'));
    markGrade(q, $('#qarea'), null, r); studyAnswered(r);
  },
  ochip(el) {
    if (S.view === 'study' && S.study.answered) return;
    sfx.play('tap');
    (el.parentElement.id === 'opool' ? $('#oline') : $('#opool')).appendChild(el);
  },
  mpick(el) {
    const q = curQ(), ms = q.ms ??= { sel: null, done: 0, err: 0 };
    if (el.classList.contains('right') || S.study?.answered) return;
    if (!ms.sel || ms.sel.dataset.side === el.dataset.side) { $$('#qarea .mi').forEach(x => x.classList.toggle('sel', x === el)); ms.sel = el; return; }
    if (ms.sel.dataset.i === el.dataset.i) {
      [ms.sel, el].forEach(x => { x.classList.remove('sel'); x.classList.add('right'); });
      ms.sel = null;
      if (ms.done + 1 < q.pairs.length) sfx.play('pair');
      if (++ms.done === q.pairs.length) studyAnswered({ ok: ms.err === 0, msgOk: '¡Perfecto, sin errores! 🎉', msg: `Completado con ${plural(ms.err, 'error', 'errores')}` });
    } else {
      ms.err++;
      sfx.play('ko');
      const pair = [ms.sel, el]; ms.sel = null;
      pair.forEach(x => x.classList.add('wrong'));
      setTimeout(() => pair.forEach(x => x.classList.remove('wrong', 'sel')), 450);
    }
  },
  speakModel: () => { const q = curQ(); tts(q.text, q.lang); },
  speakRec(el) {
    const q = curQ();
    let rec;
    try { rec = new SR(); } catch (_) { return ACT.speakSkip(); }
    rec.lang = q.lang !== 'other' ? q.lang : 'en-US'; rec.interimResults = false; rec.maxAlternatives = 4;
    el.textContent = '👂 Escuchando…'; el.disabled = true;
    rec.onresult = e => {
      const alts = [...e.results[0]].map(a => a.transcript);
      const ok = alts.some(a => matches(a, [q.text], { typo: true }));
      $('#heard').textContent = `He oído: «${alts[0]}»`;
      studyAnswered({ ok, sol: q.text, msg: `Casi. Se dice: <b>${esc(q.text)}</b>` });
    };
    rec.onerror = ev => { el.textContent = '🎙️ Pulsa y habla'; el.disabled = false; toast(ev.error === 'not-allowed' ? 'Permite el micrófono para usar esta tarjeta' : 'No te he oído bien. Inténtalo otra vez'); };
    rec.onend = () => { if (!S.study.answered) { el.textContent = '🎙️ Pulsa y habla'; el.disabled = false; } };
    rec.start();
  },
  speakSkip() {
    const q = curQ();
    $('.speakBtns')?.remove();
    $('#fb').innerHTML = `<div class="after"><b>${esc(q.text)}</b>${q.trans ? ' — ' + esc(q.trans) : ''}</div><div class="row2"><button class="btn2" style="color:var(--red)" data-act="rate" data-r="0">No lo sabía</button><button class="btn2" style="color:var(--green)" data-act="rate" data-r="2">Lo sabía</button></div>`;
  },

  // Examen
  examSetup: () => { S.examTags = new Set(); go('examSetup'); },
  examTag: el => { const t = el.dataset.v, s = S.examTags; s.has(t) ? s.delete(t) : s.add(t); el.classList.toggle('on'); $('#exOpts [data-k=content] [data-v=tag]')?.click(); },
  startExam,
  examNext,
  exitExam: () => { if (confirm('¿Salir del examen? Se perderán las respuestas.')) { clearInterval(S.examTimer); go('examSetup'); } },

  // Ajustes
  exportData,
  forceUpdate,
  wipe() {
    if (!confirm('¿Borrar TODOS los mazos, tarjetas, writings y estadísticas? No se puede deshacer.')) return;
    if (!confirm('¿Seguro? Si no tienes una copia exportada, se perderá todo.')) return;
    db = freshDB(); S.wr = null; save(); kv.del('apikey'); cleanImages().catch(() => {}); toast('Datos borrados'); go('home');
  },
};

/* ---------- Eventos ---------- */
document.addEventListener('click', e => {
  const sb = e.target.closest('.seg button');
  if (sb) {
    $$('button', sb.parentNode).forEach(b => b.classList.toggle('on', b === sb));
    if (sb.parentNode.dataset.k === 'newPerDay') { db.settings.newPerDay = +sb.dataset.v; save(); toast('Guardado'); }
  }
  const tg = e.target.closest('.tg');
  if (tg) {
    tg.classList.toggle('on');
    if (tg.dataset.k === 'sound') { db.settings.sound = tg.classList.contains('on'); save(); sfx.play('ok'); }
  }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act];
  if (fn) fn(el, e);
});
const INPUT = {
  homeSearch: el => { $('#deckGrid').innerHTML = deckGrid(el.value); },
  deckSearch: el => { S.filters.q = el.value; renderDeckList(); },
  dict: el => dictSearch(el.value),
  ioLabel: el => { S.edit.io.boxes[+el.dataset.i].label = el.value; },
};
document.addEventListener('input', e => { const k = e.target.dataset?.inp; if (k && INPUT[k]) INPUT[k](e.target, e); });
const CHANGE = {
  edDeck(el) {
    const E = S.edit; E.deckId = el.value;
    if (['write', 'conj'].includes(E.type)) { const keep = readForm($('#form')); E.hint = $('[data-k=hint]')?.value || ''; render(); fillForm($('#form'), keep); }
  },
  async exImg(el) { const f = el.files?.[0]; if (!f) return; try { S.edit.imgData = await readImage(f); S.edit.img = uid(); renderExImg(); } catch (_) { toast('No se pudo leer la imagen'); } },
  async ioFile(el) {
    const f = el.files?.[0]; if (!f) return;
    try { const data = await readImage(f); const io = S.edit.io; Object.assign(io, { imgId: uid(), data, pending: true }); renderIO(); }
    catch (_) { toast('No se pudo leer la imagen'); }
  },
  importData: el => importData(el),
};
document.addEventListener('change', e => { const k = e.target.dataset?.chg; if (k && CHANGE[k]) CHANGE[k](e.target, e); });
const ENTER = {
  ans(el) {
    const ins = $$('#qarea .answer, #qarea .conj input'), k = ins.indexOf(el);
    if (k >= 0 && k < ins.length - 1) return ins[k + 1].focus();
    if (S.view === 'exam') examNext(); else if (!S.study.answered) ACT.check();
  },
  tag(el) {
    const t = el.value.trim().toLowerCase().replace(/^#/, '');
    if (!t) return;
    S.edit.tags.add(t); renderTags(); $('.tagIn')?.focus();
  },
  dict(el) { clearTimeout(dictT); if (el.value.trim().length >= 2) doDict(el.value.trim()); },
};
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  const k = e.target.dataset?.enter;
  if (k && ENTER[k]) { e.preventDefault(); ENTER[k](e.target, e); }
});

/* ---------- Actualizaciones de la app ---------- */
// Busca versión nueva al abrir la app y cada vez que vuelve a primer plano; si la hay, recarga sola
// (salvo si estás estudiando, haciendo un examen o editando: entonces espera a la próxima vez).
function setupUpdates() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading || ['study', 'exam', 'editor', 'deckEdit', 'writingNew', 'writingWait', 'writingManual'].includes(S.view)) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
}
async function forceUpdate() {
  toast('Buscando la última versión…');
  try {
    for (const k of await caches.keys()) await caches.delete(k);
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.update().catch(() => {});
  } catch (_) {}
  setTimeout(() => location.reload(), 600);
}

/* ---------- Arranque ---------- */
(async function init() {
  try { const saved = await kv.get('db'); if (saved?.decks) db = saved; } catch (e) { console.error(e); }
  db.settings = { newPerDay: 20, ...(db.settings || {}) };
  db.log ??= [];
  render();
  // Sonidos: modo "ambient" en iOS = respeta el modo silencio y no corta la música que estés escuchando
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (_) {}
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, () => sfx.unlock(), { once: true, passive: true }));
  setupUpdates();
  try { navigator.storage?.persist?.(); } catch (_) {}
})();
