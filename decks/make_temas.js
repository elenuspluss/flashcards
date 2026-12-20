// Genera los mazos «Examen Cisco · Tema 5» y «Examen Cisco · Temas 4 y 5» a partir de src/tema4.txt y src/tema5.txt
// (preguntas del PDF «Preguntas Temas 4 y 5 revisadas»).
// Formato de los .txt: una pregunta por bloque separado por una línea en blanco; la primera línea es el enunciado,
// la opción correcta empieza por «*» y una línea que empieza por «>» es la aclaración que se muestra al responder.
// No cambies el texto de preguntas ya publicadas: su identificador (lid) depende de él.
const fs = require('fs');
const crypto = require('crypto');
const out = process.argv[2] || '.';

function load(file, tag) {
  const txt = fs.readFileSync(__dirname + '/src/' + file, 'utf8');
  return txt.trim().split(/\n\s*\n/).map(block => {
    const lines = block.split('\n').map(s => s.trim()).filter(Boolean);
    const q = lines.shift();
    const expl = lines.filter(l => l.startsWith('>')).map(l => l.slice(1).trim()).join(' ');
    const optLines = lines.filter(l => !l.startsWith('>'));
    const a = optLines.findIndex(l => l.startsWith('*'));
    const opts = optLines.map(l => l.replace(/^\*/, ''));
    if (a < 0 || optLines.filter(l => l.startsWith('*')).length !== 1 || opts.length < 3) throw new Error(file + ': pregunta mal formada: ' + q);
    // «Todas…» tiene que quedarse al final, así que esas no se barajan
    const shuffle = !opts.some(o => /^Todas /i.test(o));
    const d = { q, opts, a, shuffle };
    if (expl) d.expl = expl;
    return { type: 'mc', d, tags: [tag] };
  });
}

const t4 = load('tema4.txt', 'tema 4');
const t5 = load('tema5.txt', 'tema 5');

const idxFile = out + '/index.json';
const idx = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : [];
function write(file, name, emoji, color, desc, cards) {
  cards = cards.map(c => ({ ...c, lid: crypto.createHash('md5').update(c.type + JSON.stringify(c.d)).digest('hex').slice(0, 12) }));
  const lids = new Set(cards.map(c => c.lid));
  if (lids.size !== cards.length) throw new Error(file + ': hay preguntas repetidas');
  fs.writeFileSync(out + '/' + file, JSON.stringify({ app: 'flashcards-deck', v: 1, name, emoji, color, lang: 'es-ES', cards }, null, 1));
  const entry = { file, name, emoji, desc, count: cards.length };
  const i = idx.findIndex(x => x.file === file);
  if (i >= 0) idx[i] = entry; else idx.push(entry);
  console.log(name + ':', cards.length, 'preguntas,', cards.filter(c => c.d.expl).length, 'con aclaración,', cards.filter(c => !c.d.shuffle).length, 'sin barajar');
}
write('examen-cisco-tema5.json', 'Examen Cisco · Tema 5', '📗', '#30d158', 'Tema 5 · Educación inclusiva · tipo test', t5);
write('examen-cisco-temas-4-5.json', 'Examen Cisco · Temas 4 y 5', '📚', '#ff9f0a', 'Temas 4 y 5 juntos · versión revisada · tipo test', [...t4, ...t5]);
fs.writeFileSync(idxFile, JSON.stringify(idx, null, 1));
