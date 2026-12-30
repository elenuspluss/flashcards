'use strict';
/* =========================================================
   Writing — revisión de textos en inglés dentro de la app, gratis y sin IA
   · Gramática y ortografía: LanguageTool (languagetool.org), servicio público gratuito
     al que se envía solo el texto, más reglas propias de fallos típicos del español.
   · Sugerencias con lo estudiado: tabla propia de equivalencias (W_SYN), solo con lo
     que está en los mazos de inglés de quien usa la app.
   · Lo que pide el examen B2 First: comprobaciones de forma (longitud, párrafos, registro…).
   · Nota orientativa sobre 20: Language, Organisation y Communicative Achievement salen de
     lo que se puede medir (variedad, control, cohesión y formato); Content lo valora quien escribe,
     porque ninguna de estas comprobaciones entiende el contenido.
   ========================================================= */
const W_TASKS = {
  essay: ['Essay', 'Parte 1 (obligatoria). Registro neutro o formal. Hay que tratar las dos ideas dadas y añadir una tercera propia.'],
  article: ['Article', 'Parte 2. Para una revista o web: título, tono cercano y que enganche.'],
  informal: ['Email informal', 'Parte 2. A un amigo: saludo, tono cercano, contracciones y despedida.'],
  formal: ['Email formal', 'Parte 2. Registro formal, sin contracciones, saludo y despedida adecuados.'],
  report: ['Report', 'Parte 2. Con apartados y títulos, impersonal y con recomendaciones.'],
  review: ['Review', 'Parte 2. Describir, opinar y recomendar (o no).'],
};
const W_CRIT = [['content', 'Content'], ['communicative', 'Communicative Achievement'], ['organisation', 'Organisation'], ['language', 'Language']];
const W_ERR = { grammar: 'Gramática', vocabulary: 'Vocabulario', spelling: 'Ortografía', punctuation: 'Puntuación', register: 'Registro', word_order: 'Orden', linking: 'Conectores' };
const wFormal = task => ['essay', 'formal', 'report'].includes(task);

/* ---------- Fallos típicos de hispanohablantes ----------
   [expresión, corrección (texto o función), tipo, explicación] */
const PRON = '(I|you|he|she|it|we|they)';
const UNC = { informations: 'information', advices: 'advice', furnitures: 'furniture', homeworks: 'homework', equipments: 'equipment', luggages: 'luggage', knowledges: 'knowledge', researches: 'research', transports: 'transport', traffics: 'traffic' };
const NUMW = '(\\d{1,2}|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty(?:[- ]\\w+)?|thirty(?:[- ]\\w+)?|forty(?:[- ]\\w+)?|fifty)';
const BE = { i: 'am', he: 'is', she: 'is', it: 'is', we: 'are', you: 'are', they: 'are' };
const W_RULES = [
  [/\bin the other hand\b/, 'on the other hand', 'linking', 'Se dice «on the other hand».'],
  [/\bin the one hand\b/, 'on the one hand', 'linking', 'Se dice «on the one hand».'],
  [/\bin my point of view\b/, 'from my point of view', 'linking', 'Se dice «from my point of view» o «in my opinion».'],
  [/\baccording to me\b/, 'in my opinion', 'linking', '«According to» solo se usa con la opinión de otras personas.'],
  [/\bfor finish\b|\bto finish,/, m => m.endsWith(',') ? 'to conclude,' : 'to conclude', 'linking', 'Para cerrar un texto se usa «to conclude» o «in conclusion».'],
  [/\bpeoples? (uses|thinks|likes|wants|needs|goes|has|does|says|works|lives|knows|believes|prefers|spends|buys|makes|takes|travels|feels|tries|enjoys|loves|hates|eats|plays|visits)\b/, (m, v) => 'people ' + ({ goes: 'go', has: 'have', does: 'do', tries: 'try' }[v.toLowerCase()] || v.slice(0, -1)), 'grammar', '«People» es plural y no lleva -s: el verbo tampoco lleva la -s de he/she/it.'],
  [/\bpeople (is|was)\b/, function (m, v) { return /(^|[.!?,\n]|\b(because|that|and|but|when|if|many|the)) *$/i.test(this.text.slice(0, this.i)) && !/\bof (the )?$/i.test(this.text.slice(0, this.i)) ? 'people ' + (v.toLowerCase() === 'is' ? 'are' : 'were') : m; }, 'grammar', '«People» es plural: el verbo va en plural.'],
  [/\b(he|she|it) (dont|don't|don’t)(?=\W|$)/, (m, p) => p + " doesn't", 'grammar', 'Con «he/she/it» la negación es «doesn\'t».'],
  [/\b(it|he|she|that|this) depends? (of|in|from)\b/, (m, p) => p + ' depends on', 'grammar', 'Con «he/she/it» el verbo lleva -s, y «depend» va con «on».'],
  [/\b(arrive|arrives|arrived|arriving) to (?=(the |my |our |this |that )?(city|town|village|country|spain|england|london|madrid|barcelona|malaga|paris)\b)/, (m, v) => v + ' in ', 'grammar', '«Arrive» nunca va con «to»: con ciudades y países es «arrive in».'],
  [/\bpeoples\b/, 'people', 'grammar', '«People» ya es plural: no lleva -s.'],
  [/\bchildrens\b/, 'children', 'grammar', '«Children» ya es plural: no lleva -s.'],
  [new RegExp(`\\b(${Object.keys(UNC).join('|')})\\b`), m => UNC[m.toLowerCase()], 'grammar', 'Es un nombre incontable: no tiene plural. Va con verbo en singular.'],
  [/\ban? (information|advice|furniture|homework|equipment|luggage|news)\b/, (m, a) => 'some ' + a, 'grammar', 'Es un nombre incontable: no lleva «a/an». Usa «some» o «a piece of».'],
  [new RegExp(`\\b${PRON} (have|has|had) ${NUMW} years(?: old)?(?= *[.,;!?]| and| but|$)`), (m, p, v, n) => `${p} ${v.toLowerCase() === 'had' ? (/^(i|he|she|it)$/i.test(p) ? 'was' : 'were') : BE[p.toLowerCase()]} ${n} years old`, 'grammar', 'La edad se dice con «be», no con «have».'],
  [/\b(must|can|could|should|may|might) to (?=[a-z])/, (m, v) => v + ' ', 'grammar', 'Después de un verbo modal va el infinitivo sin «to».'],
  [/\b(did ?n[o']?t|did not) (went|saw|had|was|were|made|took|came|got|gave|bought|knew|thought|told|said|found|left|ate|liked|wanted|worked)\b/, (m, d, v) => `didn't ${({ went: 'go', saw: 'see', had: 'have', was: 'be', were: 'be', made: 'make', took: 'take', came: 'come', got: 'get', gave: 'give', bought: 'buy', knew: 'know', thought: 'think', told: 'tell', said: 'say', found: 'find', left: 'leave', ate: 'eat', liked: 'like', wanted: 'want', worked: 'work' })[v.toLowerCase()]}`, 'grammar', 'Con «didn\'t» el verbo va en infinitivo: el pasado ya lo marca «did».'],
  [/\b(arrive|arrives|arrived|arriving) to (?=home\b)/, (m, v) => v + ' ', 'grammar', 'Con «home» no se usa preposición: «arrive home».'],
  [/\b(arrive|arrives|arrived|arriving) to\b/, (m, v) => v + ' at', 'grammar', '«Arrive» nunca va con «to»: «at» para sitios concretos e «in» para ciudades y países.'],
  [/\b(listen|listens|listened|listening) (?=(the )?(music|songs?|radio|podcasts?|me|him|her|them|us)\b)/, (m, v) => v + ' to ', 'grammar', '«Listen» necesita «to»: «listen to music».'],
  [/\b(everybody|everyone|nobody|somebody|someone|anybody|anyone|everything|nothing) (are|were|have)\b/, (m, p, v) => `${p} ${{ are: 'is', were: 'was', have: 'has' }[v.toLowerCase()]}`, 'grammar', 'Estas palabras llevan el verbo en singular en inglés.'],
  [/\b(this|that|my|your|his|her|our|the) (city|town|country|school|family|house|brother|sister|mother|father|friend|teacher|government|film|book|problem) have\b/, (m, a, b) => `${a} ${b} has`, 'grammar', 'Sujeto en singular: «has», no «have».'],
  [/\bis (?=(a|an|the|very|so|important|necessary|possible|good|better|true|difficult|easy)\b)/, function (m) {
    const pre = this.text.slice(0, this.i), rest = this.text.slice(this.i).match(/^[^.!?\n]*[.!?]?/)[0];
    return /\b(because|but) $/i.test(pre) ? 'it is ' : /(^|[.!?\n])\s*$/.test(pre) && !rest.endsWith('?') ? 'It is ' : m;
  }, 'grammar', 'En inglés la frase necesita sujeto: «It is…».'],
  [/\b(discuss|discusses|discussed|discussing) about\b/, (m, v) => v, 'grammar', '«Discuss» va sin preposición.'],
  [/\b(enter|enters|entered) (in|to|into) (?=(the|a|my|our|his|her)\b)/, (m, v) => v + ' ', 'grammar', '«Enter» va sin preposición: «enter the room».'],
  [/\b(assist|assists|assisted|assisting) to\b/, (m, v) => ({ assist: 'attend', assists: 'attends', assisted: 'attended', assisting: 'attending' })[v.toLowerCase()], 'vocabulary', 'Falso amigo: «assist» es ayudar. Asistir a algo es «attend».'],
  [/\b(do|does|did|doing|make|makes|made|making) (a |the )?(party|parties)\b/, (m, v, a, p) => `${{ do: 'have', does: 'has', did: 'had', doing: 'having', make: 'have', makes: 'has', made: 'had', making: 'having' }[v.toLowerCase()]} ${a || ''}${p}`, 'vocabulary', 'Se dice «have a party».'],
  [/\b(do|does|did|done|doing) (a |an |the |some |many )?(mistakes?|decisions?|effort|noise|friends)\b/, (m, v, a, n) => `${{ do: 'make', does: 'makes', did: 'made', done: 'made', doing: 'making' }[v.toLowerCase()]} ${a || ''}${n}`, 'vocabulary', 'Con esta palabra se usa «make», no «do».'],
  [/\b(make|makes|made|making) (my |your |his |her |our |their |the |some )?(homework|exercise|sports?|housework|shopping)\b/, (m, v, a, n) => `${{ make: 'do', makes: 'does', made: 'did', making: 'doing' }[v.toLowerCase()]} ${a || ''}${n}`, 'vocabulary', 'Con esta palabra se usa «do», no «make».'],
  [/\b(make|makes|made|making|do|did|doing) (a |some |many |lots of )?(photos?|pictures?)\b/, (m, v, a, n) => `${{ make: 'take', makes: 'takes', made: 'took', making: 'taking', do: 'take', did: 'took', doing: 'taking' }[v.toLowerCase()]} ${a || ''}${n}`, 'vocabulary', 'Hacer fotos es «take photos».'],
  [/\bfor to (?=[a-z])/, 'to ', 'grammar', 'La finalidad se expresa solo con «to» + infinitivo.'],
  [/\bfor (?=(learn|improve|get|find|help|make|go|see|buy|have|be|do|protect|reduce|avoid|save) (a|an|the|my|your|our|more|to|better|money|it|them)\b)/, 'to ', 'grammar', 'La finalidad se expresa con «to» + infinitivo, no con «for».'],
  [/\beconomical (problems?|crisis|situation|growth|reasons?)\b/, (m, n) => 'economic ' + n, 'vocabulary', '«Economical» es barato, que ahorra. De la economía es «economic».'],
  [/\b(manifestation)(s?)\b/, (m, a, s) => 'demonstration' + s, 'vocabulary', 'Falso amigo: una manifestación en la calle es «demonstration».'],
  [/\b(lose|loses|lost|losing) (the |my |our |your |their )?time\b/, (m, v, a) => `${{ lose: 'waste', loses: 'wastes', lost: 'wasted', losing: 'wasting' }[v.toLowerCase()]} ${/the/i.test(a || '') ? '' : a || ''}time`, 'vocabulary', 'Perder el tiempo es «waste time».'],
  [/\b(although|though|even though)\b([^.!?\n]{5,90}), but\b/, (m, a, b) => `${a}${b},`, 'linking', '«Although» y «but» no van juntos en la misma frase.'],
  [/\bthe most of (?=(the )?[a-z]+s?\b)/, 'most ', 'grammar', 'La mayoría es «most» o «most of the», sin «the» delante.'],
];

/* ---------- Explicaciones en español de las reglas más comunes de LanguageTool ---------- */
const W_ES = {
  I_AM_VB: 'Sobra «am» o el verbo va en otra forma. «Agree», por ejemplo, ya es un verbo: «I agree».',
  DEPEND_ON: '«Depend» va con «on».', EXPLAIN_TO: '«Explain» necesita «to» delante de la persona: «explain to me».',
  PERFECT_TENSE_SINCE: 'Algo que empezó en el pasado y sigue ahora va en present perfect: «I have lived here for…».',
  SINCE_FOR: '«For» con una cantidad de tiempo (for five years); «since» con el momento en que empezó (since 2020).',
  PEOPLE_VBZ: '«People» es plural: el verbo va en plural.', MOST_COMPARATIVE: 'Comparativo doble: usa «-er» o «more», nunca los dos.',
  EN_CONTRACTION_SPELLING: 'A la contracción le falta el apóstrofo.', WANT_THAT_I: 'Se dice «want + persona + to + verbo»: «I want you to come».',
  CONDITIONAL_CLAUSE: 'En la parte con «if» no va «would»: «If I had…, I would…».', ADMIT_ENJOY_VB: 'Después de esta expresión el verbo va en -ing.',
  DESPITE_OF: 'Es «despite» o «in spite of», sin mezclarlos.', EN_A_VS_AN: '«An» delante de sonido de vocal y «a» delante de sonido de consonante.',
  MARRY_WITH: '«Married» va con «to».', MOST_SOME_OF_NNS: 'Se dice «most people» o «most of the people».', EVERY_EACH_SINGULAR: 'Después de «every» y «each» el nombre va en singular.',
  HE_VERB_AGR: 'Con «he/she/it» el verbo lleva -s en presente.', I_LOWERCASE: '«I» (yo) siempre va en mayúscula.', UPPERCASE_SENTENCE_START: 'La frase empieza con mayúscula.',
  DOES_NP_VBZ: 'Con «does» el verbo va en infinitivo.', DID_BASEFORM: 'Con «did» el verbo va en infinitivo.', ENGLISH_WORD_REPEAT_RULE: 'Has repetido la palabra.',
};
const wEs = m => {
  const id = m.rule.id, cat = m.rule.category.id;
  if (W_ES[id]) return W_ES[id];
  if (id.startsWith('MORFOLOGIK') || m.rule.issueType === 'misspelling' && cat === 'TYPOS') return 'Esta palabra no está bien escrita.';
  return m.message; // en inglés, tal como lo explica LanguageTool
};
const W_CAT = { TYPOS: 'spelling', CASING: 'spelling', COMPOUNDING: 'spelling', PUNCTUATION: 'punctuation', CONFUSED_WORDS: 'vocabulary', COLLOCATIONS: 'vocabulary', FALSE_FRIENDS: 'vocabulary', SEMANTICS: 'vocabulary', NONSTANDARD_PHRASES: 'vocabulary' };

/* ---------- Lo estudiado: vocabulario de los mazos de inglés ---------- */
function wVocab() {
  const ids = new Set(db.decks.filter(d => d.lang === 'en-US').map(d => d.id));
  const map = new Map();
  const add = (en, es) => { en = stripTags(en).trim(); const k = normA(en); if (k && !map.has(k)) map.set(k, { en, es: stripTags(es).trim() }); };
  for (const c of db.cards) {
    if (!ids.has(c.deckId)) continue;
    const d = c.d;
    if (c.type === 'classic') add(d.front, d.back);
    else if (c.type === 'write') add(d.fo, d.es);
    else if (c.type === 'listen' || c.type === 'speak') add(d.text, d.trans);
    else if (c.type === 'match') d.pairs.forEach(p => add(p[0], p[1]));
  }
  return map;
}

/* ---------- Equivalencias: lo que se escribe → lo que se ha estudiado ----------
   v: tarjeta del mazo · inf: demasiado informal para essay, report y email formal
   Verbos: formas base, -s, pasado, participio, -ing */
const PP = /\b(have|has|had|having|been|be|is|are|was|were|being|'ve|'s)( not| never| already| just| also)? $/i;
const wVerb = (v, from, to, after = '', opt = {}) => {
  const a = from.split(','), b = to.split(',');
  return { v, re: new RegExp(`\\b(${[...new Set(a)].sort((x, y) => y.length - x.length).join('|')})\\b${after}`, 'gi'), ...opt,
    to: (m, i, text) => { const w = m[1].toLowerCase(), pre = text.slice(Math.max(0, i - 24), i); let k = a.indexOf(w); if (a[2] === w && a[3] === w && PP.test(pre)) k = 3; return b[k] + m[0].slice(m[1].length); } };
};
const wSwap = (v, re, to, opt = {}) => ({ v, re: new RegExp(re, 'gi'), to: m => typeof to === 'function' ? to(...m) : to, ...opt });
const DET = '(?= (?:a|an|the|this|that|these|those|my|your|his|her|our|their|new|some|many|more|all|any) )';
const AM = { am: 'am', is: 'is', are: 'are', was: 'was', were: 'were' };
const W_SYN = [
  wVerb('carry on', 'continue,continues,continued,continued,continuing', 'carry on,carries on,carried on,carried on,carrying on', '(?= (?:\\w+ing|with)\\b)', { inf: 1 }),
  wVerb('give up', 'quit,quits,quit,quit,quitting', 'give up,gives up,gave up,given up,giving up', '', { inf: 1 }),
  wVerb('give up', 'abandon,abandons,abandoned,abandoned,abandoning', 'give up,gives up,gave up,given up,giving up', DET),
  wVerb('give up', 'stop,stops,stopped,stopped,stopping', 'give up,gives up,gave up,given up,giving up', '(?= (?:smoking|drinking|eating|playing|studying|working|using|buying) )'),
  wVerb('set off', 'depart,departs,departed,departed,departing', 'set off,sets off,set off,set off,setting off', '', { inf: 1 }),
  wVerb('get back', 'return,returns,returned,returned,returning', 'get back,gets back,got back,got back,getting back', '(?= (?:to|home|from)\\b)', { inf: 1 }),
  wVerb('put out', 'extinguish,extinguishes,extinguished,extinguished,extinguishing', 'put out,puts out,put out,put out,putting out'),
  wVerb('call off', 'cancel,cancels,cancelled,cancelled,cancelling', 'call off,calls off,called off,called off,calling off'),
  wVerb('face up to', 'confront,confronts,confronted,confronted,confronting', 'face up to,faces up to,faced up to,faced up to,facing up to', DET),
  wVerb('face up to', 'face,faces,faced,faced,facing', 'face up to,faces up to,faced up to,faced up to,facing up to', DET),
  wVerb('tear down', 'demolish,demolishes,demolished,demolished,demolishing', 'tear down,tears down,tore down,torn down,tearing down'),
  wVerb('call for (calling for)', 'require,requires,required,required,requiring', 'call for,calls for,called for,called for,calling for', DET),
  wVerb('do up', 'renovate,renovates,renovated,renovated,renovating', 'do up,does up,did up,done up,doing up', '', { inf: 1 }),
  wVerb('stand for', 'represent,represents,represented,represented,representing', 'stand for,stands for,stood for,stood for,standing for', DET),
  wVerb('look up to sb', 'admire,admires,admired,admired,admiring', 'look up to,looks up to,looked up to,looked up to,looking up to'),
  wVerb('turn up (for sth)', 'arrive,arrives,arrived,arrived,arriving', 'turn up,turns up,turned up,turned up,turning up', '(?= (?:late|early|unexpectedly)\\b)', { inf: 1 }),
  wVerb('turn out', 'prove,proves,proved,proved,proving', 'turn out,turns out,turned out,turned out,turning out', '(?= to be\\b)'),
  wVerb('try out', 'test,tests,tested,tested,testing', 'try out,tries out,tried out,tried out,trying out', DET, { inf: 1 }),
  wVerb('try out', 'try,tries,tried,tried,trying', 'try out,tries out,tried out,tried out,trying out', '(?= (?:new|a new|some new|different|other) )'),
  wVerb('come up', 'arise,arises,arose,arisen,arising', 'come up,comes up,came up,come up,coming up'),
  wVerb('stick to', 'follow,follows,followed,followed,following', 'stick to,sticks to,stuck to,stuck to,sticking to', '(?= (?:a|the|my|your|our|their|this) (?:\\w+ )?(?:plan|diet|rules?|routine|schedule)\\b)'),
  wVerb('leave out', 'omit,omits,omitted,omitted,omitting', 'leave out,leaves out,left out,left out,leaving out'),
  wVerb('join in / join us', 'participate in,participates in,participated in,participated in,participating in', 'join in,joins in,joined in,joined in,joining in', '', { inf: 1 }),
  wVerb('broaden', 'expand,expands,expanded,expanded,expanding', 'broaden,broadens,broadened,broadened,broadening', DET),
  wVerb('broaden', 'open,opens,opened,opened,opening', 'broaden,broadens,broadened,broadened,broadening', '(?= (?:my|your|our|their|his|her|the) minds?\\b)'),
  wVerb('make for (= contribuir a)', 'contribute to,contributes to,contributed to,contributed to,contributing to', 'make for,makes for,made for,made for,making for'),
  wSwap('take up', '\\b(start|starts|started|starting) (?:playing|practising|practicing|doing) (?=\\w+)', (m, v) => ({ start: 'take up', starts: 'takes up', started: 'took up', starting: 'taking up' })[v.toLowerCase()] + ' '),
  wSwap('get sb down', '\\b(depress|depresses|depressed) (me|you|him|her|us|them)\\b', (m, v, p) => `${{ depress: 'get', depresses: 'gets', depressed: 'got' }[v.toLowerCase()]} ${p} down`, { inf: 1 }),
  wSwap('put sb off / turn sb off', '\\b(discourage|discourages|discouraged) (me|you|him|her|us|them)\\b', (m, v, p) => `${{ discourage: 'put', discourages: 'puts', discouraged: 'put' }[v.toLowerCase()]} ${p} off`),
  wSwap('run into sb', '\\b(meet|met) ((?:my |a |an |the )?(?:old )?\\w+) by chance\\b', (m, v, o) => `${v.toLowerCase() === 'met' ? 'ran' : 'run'} into ${o}`),
  wSwap('eat out', '\\b(eat|eats|ate|eating|have dinner|had dinner|have lunch|had lunch) (?:in|at) (?:a |the )?restaurants?\\b', (m, v) => ({ eats: 'eats out', ate: 'ate out', eating: 'eating out', 'had dinner': 'ate out', 'had lunch': 'ate out' })[v.toLowerCase()] || 'eat out'),
  wSwap('stay in a hotel', '\\b(sleep|sleeps|slept|sleeping) (?=(?:in|at) (?:a|an|the|our|my)(?: \\w+)? (?:hotel|hostel)\\b)', (m, v) => ({ sleep: 'stay ', sleeps: 'stays ', slept: 'stayed ', sleeping: 'staying ' })[v.toLowerCase()]),
  wSwap('reach your destination', '\\b(arrive|arrives|arrived|arriving) (?:at|to|in) (?=(?:my|our|your|their|the|his|her) destination\\b)', (m, v) => ({ arrive: 'reach ', arrives: 'reaches ', arrived: 'reached ', arriving: 'reaching ' })[v.toLowerCase()]),
  wSwap('go sightseeing', '\\b(visit|visited|visiting|do|did|doing|make|made|making) (?:the |some |many )?(?:monuments|sights|tourism)\\b', (m, v) => /ed$|did|made/i.test(v) ? 'went sightseeing' : /ing$/i.test(v) ? 'going sightseeing' : 'go sightseeing'),
  wSwap('differ from', '\\b(is|are|was|were) (?:very |really |quite )?different (?:from|to|than)\\b', (m, v) => ({ is: 'differs from', are: 'differ from' })[v.toLowerCase()] || 'differed from'),
  wSwap('can afford (to)', "\\b(don't |do not |didn't |did not |doesn't |does not )?(have|has|had) enough money to\\b", (m, n, v) => (/did/i.test(n || '') || /had/i.test(v) ? 'could' : 'can') + (n ? 'not' : '') + ' afford to'),
  wSwap('in advance', '\\b(?:beforehand|before time|with anticipation|with time)\\b', 'in advance'),
  wSwap('keen on + sth / -ing', '\\b(am|is|are|was|were) (?:very |really )?(?:interested in|fond of)\\b', (m, v) => v + ' keen on'),
  wSwap('keen to + infinitivo', '\\b(I|you|we|they) really want to\\b', (m, p) => `${p} ${BE[p.toLowerCase()]} keen to`),
  wSwap('above all', '\\b(?:most importantly|over all)\\b', 'above all'),
  wSwap('handy', '\\bvery useful\\b', 'very handy', { inf: 1 }),
  wSwap('amusing', '\\bfunny\\b', 'amusing'),
  wSwap('loads (of)', '\\ba lot of\\b', 'loads of', { inf: 1 }),
  wSwap('wonder', '\\b(ask|asked|asking) (?:myself|yourself|himself|herself|themselves|ourselves)\\b', (m, v) => ({ ask: 'wonder', asked: 'wondered', asking: 'wondering' })[v.toLowerCase()]),
  wSwap('freezing', '\\b(?:very|really|extremely|so) cold\\b', 'freezing'),
  wSwap('pouring / heavy rain', '\\braining (?:a lot|very hard|heavily|very much)\\b', 'pouring'),
  wSwap('pouring / heavy rain', '\\bstrong rains?\\b', 'heavy rain'),
  wSwap('under the weather', '\\b(?:a bit|a little|slightly) (?:ill|sick|unwell)\\b', 'under the weather', { inf: 1 }),
  wSwap('take a long time to', '\\b(need|needs|needed) (?:a lot of|much|long) time to\\b', (m, v) => ({ need: 'take', needs: 'takes', needed: 'took' })[v.toLowerCase()] + ' a long time to'),
  wSwap('a waste of time', '\\b(?:a )?loss of time\\b', 'a waste of time'),
  wSwap('come to an end', '\\bfinally (ended|finished)(?= *[.,;!])', 'finally came to an end'),
  wSwap('have a good / bad effect on', '\\b(is|are|was|were) (?:very |really )?(bad|harmful|good|beneficial) (?:for|to)\\b', (m, v, a) => `${{ is: 'has', are: 'have' }[v.toLowerCase()] || 'had'} a ${/bad|harm/i.test(a) ? 'bad' : 'good'} effect on`),
  wSwap('have a good / bad effect on', '\\b(?:negatively (affects?|affected)|(affects?|affected) negatively)\\b', (m, a, b) => ({ affect: 'have', affects: 'has', affected: 'had' })[(a || b).toLowerCase()] + ' a bad effect on'),
  wSwap('run over', '\\bhit by a (car|bus|lorry|truck|motorbike)\\b', (m, c) => `run over by a ${c}`),
  wSwap('keep up (with)', '\\b(follow|followed|following) the (?:rhythm|pace)(?: of)?\\b', (m, v) => ({ follow: 'keep up with', followed: 'kept up with', following: 'keeping up with' })[v.toLowerCase()]),
  wSwap('get on (with sb)', '\\b(have|has|had) a (?:very )?good relationship with\\b', (m, v) => ({ have: 'get', has: 'gets', had: 'got' })[v.toLowerCase()] + ' on well with', { inf: 1 }),
  wSwap('surrounding areas', '\\b(?:nearby areas|areas nearby|near areas)\\b', 'surrounding areas'),
  wSwap('litter', '\\b(?:rubbish|garbage|trash) (?=(?:in|on) (?:the |our )?(?:streets?|parks?|beach(?:es)?|ground|floor)\\b)', 'litter '),
  wSwap('rubbish', '\\b(?:garbage|trash)\\b', 'rubbish'),
  wSwap('industrial waste', '\\b(?:waste|rubbish) from (?:the )?factories\\b', 'industrial waste'),
  wSwap('bargain', '\\b(is|was) (?:very|really|so) cheap\\b', (m, v) => v + ' a bargain'),
  wSwap('pull over', '\\b(stop|stopped) the car\\b', (m, v) => /ed$/i.test(v) ? 'pulled over' : 'pull over'),
  wSwap('drop sb off', '\\b(leave|left) (me|us|him|her|them) at (?=(?:the|my|our|school|home)\\b)', (m, v, p) => `${/left/i.test(v) ? 'dropped' : 'drop'} ${p} off at `),
  wSwap('see sb off', '\\b(say|said) goodbye to (me|you|him|her|us|them)\\b', (m, v, p) => `${/said/i.test(v) ? 'saw' : 'see'} ${p} off`),
  wSwap('come round', "\\b(come|came) to my (?:house|home|place)\\b", (m, v) => v + ' round', { inf: 1 }),
  wSwap('fare', '\\b(?:the )?(?:price of the (?:bus |train )?ticket|(?:bus|train) (?:ticket )?price)\\b', 'the fare'),
  wSwap('flooded', '\\binundated\\b', 'flooded'),
  wSwap('weather forecast', '\\bweather predictions?\\b', 'weather forecast'),
  wSwap('shallow', '\\bnot (?:very )?deep\\b', 'shallow'),
  wSwap('write down', '\\b(take|took|taking) note of\\b', (m, v) => ({ take: 'write down', took: 'wrote down', taking: 'writing down' })[v.toLowerCase()]),
];
const wCase = (from, to) => /^\p{Lu}/u.test(from) && !/^I\b/.test(from) ? to.charAt(0).toUpperCase() + to.slice(1) : to;
const wHits = (a, spots) => spots.some(p => a.i < p.e && a.e > p.i);
function wSuggest(text, task, errors) {
  const vocab = wVocab(), out = [], seen = new Set();
  for (const s of W_SYN) {
    const v = vocab.get(normA(s.v));
    if (!v || (s.inf && wFormal(task))) continue;
    for (const m of text.matchAll(s.re)) {
      const raw = wCase(m[0], s.to(m, m.index, text)), end = m[0].length - (m[0].length - m[0].trimEnd().length);
      const hit = { i: m.index, e: m.index + end, o: m[0].trimEnd(), c: raw.trimEnd(), v };
      if (wHits(hit, errors) || wHits(hit, out)) continue;
      const k = normA(v.en) + '|' + normA(hit.o);
      if (seen.has(k)) continue; // la misma idea, una sola vez
      seen.add(k); out.push(hit); break;
    }
  }
  return out.sort((a, b) => a.i - b.i);
}

// Qué cosas estudiadas ya aparecen en el texto
const W_IRR = { bring: 'brought', catch: 'caught', come: 'came', cut: 'cut', do: 'did|done|does', drop: 'dropped|dropping', eat: 'ate|eaten', get: 'got|getting', give: 'gave|given|giving', go: 'went|gone|goes', have: 'has|had|having', keep: 'kept', leave: 'left|leaving', lend: 'lent', lose: 'lost|losing', make: 'made|making', put: 'put|putting', run: 'ran|running', see: 'saw|seen', set: 'set|setting', stand: 'stood', stick: 'stuck', take: 'took|taken|taking', tear: 'tore|torn', write: 'wrote|written|writing', carry: 'carried|carries', try: 'tried|tries', be: 'is|are|am|was|were|been|being', freeze: 'froze|frozen', stir: 'stirred|stirring', chop: 'chopped|chopping', rip: 'ripped|ripping' };
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wForms = w => `(?:${[w, W_IRR[w] || `${w.replace(/e$/, '')}(?:e?s|e?d|ing)`].join('|')})`;
function wUsed(text) {
  const out = [];
  for (const { en } of wVocab().values()) {
    const hit = en.split(/\s*\/\s*/).some(alt => {
      const p = alt.replace(/\(.*?\)|\+.*$|\b(sb|sth|your|my)\b/g, m => /^(sb|sth|your|my)$/.test(m) ? '…' : '').replace(/^(to|it's) /i, '').trim();
      const words = p.split(/\s+/).filter(Boolean);
      if (!words.length || (words.length === 1 && words[0].length < 5) || words[0] === '…' || words.length > 6) return false;
      const re = words.map((w, i) => w === '…' ? '(?:\\w+ ?){1,3}?' : i ? reEsc(w) : wForms(reEsc(w.toLowerCase()))).join('\\s*');
      return new RegExp(`(^|[^\\p{L}])${re}(?![\\p{L}])`, 'iu').test(text);
    });
    if (hit) out.push(en);
  }
  return out;
}

/* ---------- Lo que pide el examen (solo la forma) ---------- */
const wWords = t => (String(t || '').match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
const W_LINK = ['however', 'moreover', 'furthermore', 'in addition', 'besides', 'therefore', 'as a result', 'consequently', 'although', 'even though', 'despite', 'in spite of', 'whereas', 'while', 'on the one hand', 'on the other hand', 'for example', 'for instance', 'such as', 'firstly', 'first of all', 'to begin with', 'secondly', 'finally', 'in conclusion', 'to conclude', 'to sum up', 'on the whole', 'above all', 'in my opinion', 'from my point of view', 'because', 'since', 'so that', 'in order to', 'unless', 'as well as', 'not only', 'what is more', 'anyway', 'by the way'];
const W_GRAM = [
  ['pasiva', /\b(is|are|was|were|been|being|be) (?:not )?(?:\w+ly )?(?:\w{3,}ed|paid|made|done|built|given|taken|seen|known|written|spoken|found|held|sold|told|shown)\b/i],
  ['condicionales', /\bif\b[^.!?]*\b(would|could|might|will|can|should)\b|\b(would|could|might|will)\b[^.!?]*\b(if|unless)\b/i],
  ['relativos', /\b(which|who|whose|where)\b(?![^.!?]*\?)/i],
  ['present o past perfect', /\b(have|has|had|'ve) (?:\w+ )?(?:\w{3,}ed|been|gone|done|made|seen|taken|had|become|given|found|written|got|known)\b/i],
  ['comparativos o superlativos', /\b(more \w+ than|\w+er than|the most \w+|the \w{2,}est|as \w+ as)\b/i],
  ['modales', /\b(should|must|might|may|could|ought to|have to)\b/i],
];
const W_STOP = new Set('about after again also another because been before being between both could does doing down during each even every from have having here into just like many more most much only other over people really same should some such than that their them then there these they thing things this those through very want were what when where which while will with would your make made think good because'.split(' '));
function wExam(text, w) {
  const out = [], add = (ok, t, x = '', k = 'format', n = 0) => out.push({ ok, t, x, k, n });
  const n = wWords(text), paras = text.split(/\n\s*\n|\n/).map(p => p.trim()).filter(Boolean), low = text.toLowerCase().replace(/’/g, "'");
  const mail = w.task === 'informal' || w.task === 'formal', first = paras[0] || '', last2 = paras.slice(-3).join(' ');
  add(n >= 140 && n <= 190, `${n} palabras`, n < 140 ? `Faltan ${140 - n} para el mínimo de 140.` : n > 190 ? `Te pasas en ${n - 190}: el máximo es 190.` : 'Entre 140 y 190, como pide el examen.', 'words', n);
  const body = paras.filter(p => wWords(p) >= 12).length;
  add(body >= 3, plural(body, 'párrafo'), body >= 3 ? 'Bien repartido.' : 'Separa el texto en 3 o 4 párrafos, uno por idea.', 'paras', body);
  const links = W_LINK.filter(l => new RegExp(`\\b${l}\\b`).test(low));
  add(links.length >= 5, plural(links.length, 'conector distinto', 'conectores distintos'), links.length ? `Has usado: ${links.join(', ')}.${links.length < 5 ? ` Prueba con: ${(wFormal(w.task) ? ['however', 'in addition', 'therefore', 'whereas', 'for instance'] : ['besides', 'although', 'for example', 'above all', 'anyway']).filter(l => !links.includes(l)).join(', ')}.` : ''}` : 'Usa conectores para unir las ideas: however, in addition, for example…', 'links', links.length);
  const gram = W_GRAM.filter(g => g[1].test(text)).map(g => g[0]), miss = W_GRAM.filter(g => !g[1].test(text)).map(g => g[0]);
  add(gram.length >= 4, 'Gramática variada', `${gram.length ? `Aparecen: ${gram.join(', ')}. ` : ''}${miss.length ? `No veo: ${miss.join(', ')}.` : ''}`, 'gram', gram.length);
  const con = [...new Set((low.match(/\b(?:\w+n't|i'm|\w+'(?:re|ve|ll|d)|it's|that's|he's|she's|there's|let's)\b/g) || []))];
  if (wFormal(w.task)) {
    const col = [...new Set(low.match(/\b(yeah|yep|gonna|wanna|gotta|kinda|stuff|guys|cool|awesome|ok|okay|lol|btw)\b/g) || [])];
    add(!col.length, 'Registro', col.length ? `Demasiado coloquial: ${col.join(', ')}.` : 'No veo palabras coloquiales.');
    add(!con.length, 'Sin contracciones', con.length ? `Mejor enteras en un texto formal: ${con.join(', ')}.` : '', w.task === 'formal' ? 'format' : 'extra');
  }
  if (w.task === 'informal') add(con.length > 0, 'Tono cercano', con.length ? 'Usas contracciones, como toca.' : 'En un email a un amigo usa contracciones: I\'m, don\'t, it\'s…');
  if (mail) {
    const inf = w.task === 'informal';
    add(/^(dear|hi|hello|hey)\b/i.test(first), 'Saludo', /^(dear|hi|hello|hey)\b/i.test(first) ? '' : `Empieza con «${inf ? 'Hi Tom,' : 'Dear Sir or Madam,'}».`);
    const bye = inf ? /\b(best wishes|love|lots of love|see you|take care|all the best|write soon|bye)\b/i : /\b(yours (sincerely|faithfully)|kind regards|best regards|regards)\b/i;
    add(bye.test(last2), 'Despedida', bye.test(last2) ? '' : `Termina con «${inf ? 'Best wishes,' : 'Yours faithfully,'}» y tu nombre.`);
  }
  if (['article', 'report', 'review'].includes(w.task)) { const ok = wWords(first) <= 12 && !/[.,]$/.test(first) && paras.length > 1; add(ok, 'Título', ok ? '' : 'Pon un título corto en la primera línea, sin punto.', w.task === 'report' ? 'format' : 'extra'); }
  if (w.task === 'report') { const h = paras.slice(1).filter(p => wWords(p) <= 6 && !/[.,!?]$/.test(p)).length; add(h >= 2, 'Apartados con título', h >= 2 ? '' : 'Divide el report con títulos: Introduction, Findings, Recommendations.'); }
  if (w.task === 'essay') { const ok = paras.length > 1 && /\b(in conclusion|to conclude|to sum up|all in all|on the whole|overall|in my opinion|i (?:do |strongly |personally |truly )?(?:think|believe)|so(?=,)|therefore|we (?:must|should|can))\b/i.test(paras[paras.length - 1]); add(ok, 'Conclusión', ok ? '' : 'Cierra con «In conclusion,» o «To sum up,».'); }
  if (['report', 'review'].includes(w.task)) { const ok = /\b(recommend|suggest|advis|should|worth)\w*/i.test(last2); add(ok, 'Recomendación', ok ? '' : 'Termina recomendando algo: «I would recommend…».'); }
  const freq = {}; (low.match(/[a-z]{4,}/g) || []).forEach(x => { if (!W_STOP.has(x) && !normA(w.prompt).includes(x)) freq[x] = (freq[x] || 0) + 1; });
  const rep = Object.entries(freq).filter(x => x[1] >= 5).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (rep.length) add(false, 'Palabras muy repetidas', `${rep.map(([x, k]) => `${x} (${k} veces)`).join(', ')}. Busca sinónimos.`, 'repeat');
  return out;
}

/* ---------- Revisión ---------- */
class WErr extends Error {}
// Une las líneas sueltas que deja «Escanear texto», respetando párrafos, saludo y títulos
function wTidy(t) {
  return t.replace(/\r/g, '').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n')
    .replace(/([^\n]+)\n(?=\p{Ll})/gu, (m, a) => /^(dear|hi|hello|hey)\b.{0,40}$/i.test(a) ? m : a.endsWith('-') ? a.slice(0, -1) : a + ' ').trim();
}
const wLocal = text => {
  const out = [];
  for (const [re, to, t, x] of W_RULES) for (const m of text.matchAll(new RegExp(re.source, 'gi'))) {
    let c = typeof to === 'function' ? to.apply({ i: m.index, text }, m) : to;
    const o = m[0].trimEnd(), hit = { i: m.index, e: m.index + o.length, o, c: wCase(o, c.trimEnd()), t, x };
    if (hit.c !== o && !wHits(hit, out)) out.push(hit);
  }
  return out;
};
async function wPass(text, variant, signal) {
  let res;
  try {
    res = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', signal, body: new URLSearchParams({ text, language: variant, motherTongue: 'es' }) });
  } catch (e) { if (signal.aborted) throw e; throw new WErr('No hay conexión con el corrector. Comprueba tu internet y prueba otra vez.'); }
  if (res.status === 429) throw new WErr('Has hecho muchas revisiones seguidas. Espera un minuto y prueba otra vez.');
  if (!res.ok) throw new WErr('El corrector gratuito no responde ahora mismo. Prueba dentro de un rato.');
  const data = await res.json();
  const out = wLocal(text);
  for (const m of data.matches || []) {
    if (m.rule.category.id === 'TYPOGRAPHY' || m.rule.category.id === 'STYLE' || ['style', 'whitespace', 'typographical'].includes(m.rule.issueType) && m.rule.category.id !== 'CASING' || m.rule.id.startsWith('COMMA_COMPOUND')) continue;
    const o = text.slice(m.offset, m.offset + m.length), spell = m.rule.id.startsWith('MORFOLOGIK');
    if (spell && /^\p{Lu}/u.test(o) && m.offset > 0 && !/[.!?\n]\s*$/.test(text.slice(0, m.offset))) continue; // nombre propio
    const hit = { i: m.offset, e: m.offset + m.length, o, c: m.replacements[0]?.value ?? '', t: W_CAT[m.rule.category.id] || (spell ? 'spelling' : 'grammar'), x: wEs(m), fix: m.replacements.length > 0 };
    // Un verbo mal concordado con «informations» deja de estarlo al corregir el nombre
    if (/AGREEMENT/.test(m.rule.id) && out.some(p => /incontable/.test(p.x) && hit.i - p.e >= 0 && hit.i - p.e < 3)) continue;
    if (!wHits(hit, out)) out.push(hit);
  }
  return out.sort((a, b) => a.i - b.i);
}
// Segunda pasada sobre el texto ya corregido: unos fallos tapan a otros («peoples uses» → «people uses»)
async function wCheck(text, variant, signal) {
  const first = await wPass(text, variant, signal);
  if (!first.length) return first;
  let more = [];
  try { more = await wPass(wFixed(text, first), variant, signal); } catch (e) { if (signal.aborted) throw e; }
  // Lleva cada posición del texto corregido al original; descarta lo que toque algo ya corregido
  const back = p => {
    let shift = 0;
    for (const e of first) {
      const len = (e.fix === false ? e.o : e.c).length, start = e.i + shift;
      if (p.e <= start) break;
      if (p.i < start + len) return null;
      shift += len - (e.e - e.i);
    }
    return { ...p, i: p.i - shift, e: p.e - shift };
  };
  return [...first, ...more.map(back).filter(p => p && text.slice(p.i, p.e) === p.o)].sort((a, b) => a.i - b.i);
}
const wFixed = (text, errors) => { let out = '', at = 0; for (const e of errors) { out += text.slice(at, e.i) + (e.fix === false ? e.o : e.c); at = e.e; } return out + text.slice(at); };

/* ---------- Nota según la escala de B2 First ----------
   Descriptores: «Assessment scale» del B2 First Handbook (Cambridge). Las bandas 4 y 2 comparten
   rasgos con las vecinas. Como un examinador, se parte de la 3 y se sube o baja según variedad,
   control y cohesión; no se resta por fallo. Los cortes numéricos NO son de Cambridge: están
   ajustados con las 12 respuestas de ejemplo puntuadas del Handbook. */
const W_BAND = {
  content: { 5: 'Todo es relevante y quien lee queda completamente informado.', 3: 'Puede faltar o sobrar algo menor; quien lee queda informado en general.', 1: 'Hay partes irrelevantes o que no responden a la tarea; quien lee queda poco informado.', 0: 'No responde a la tarea.' },
  communicative: { 5: 'Usa las convenciones del texto con eficacia y comunica ideas sencillas y complejas.', 3: 'Usa las convenciones del texto y comunica ideas sencillas.', 1: 'Usa las convenciones de forma solo aceptable.' },
  organisation: { 5: 'Bien organizado, con variedad de recursos para unir las ideas.', 3: 'Organizado en general, con conectores variados.', 1: 'Conectado con enlaces básicos y pocos recursos.' },
  language: { 5: 'Vocabulario amplio, también menos común, y gramática sencilla y compleja con control. Fallos ocasionales.', 3: 'Vocabulario cotidiano adecuado y algo de gramática compleja. Los fallos no impiden entender.', 1: 'Vocabulario cotidiano y gramática sencilla. Se notan los fallos, pero se entiende.' },
};
const wBand = (k, m) => W_BAND[k][m] || (m === 4 ? 'Entre las bandas 3 y 5.' : m === 2 ? 'Entre las bandas 1 y 3.' : 'Por debajo de la banda 1.');
const W_BASIC = 'and|but|because|so|also|then|when|or|if|first of all|firstly|secondly|finally|to begin with|after that|for example'.split('|');
const W_COH = 'however|moreover|furthermore|in addition|besides|therefore|as a result|consequently|thus|although|even though|though|despite|in spite of|whereas|while|nevertheless|on (?:the )?one hand|[oi]n the other hand|instead|otherwise|for instance|such as|in conclusion|to conclude|to sum up|all in all|on the whole|above all|most of all|in my opinion|from my point of view|according to|because of|thanks to|due to|in order to|so that|as well as|not only|apart from|needless to say|what is more|unless|until|since|later on|once|surprisingly|unfortunately|in this context|depending on|even more|what about|neither'.split('|');
const W_REF = [/\b(this|these|that|those|such)(?: an?)? (?!is|are|was|were|will|can|the|i|we|you|they|he|she|it|a)\w{3,}/gi, /\b(which|who|whose|whom|where)\b/gi, /\b(it|they|them|he|she|him|its|their|one|ones|there)\b/gi];
// Estructuras complejas según el glosario del Handbook
const W_CPX = [['relativas',/\b(\w+,? (?:which|who|whose)|(?:the|a|an) \w+ (?:that|where)) (?!is that)\w+/gi],['pasiva',/\b(is|are|was|were|been|being|be) (?:not |also |\w+ly )?(?:\w{3,}ed|paid|made|done|built|given|taken|seen|known|written|spoken|found|held|sold|told|shown|born|put|worn)\b/gi],['condicional',/\bif\b/gi],['subordinadas',/\b(although|even though|though|while|whereas|unless|until|since|so that|in order to|because|when|before|after \w+ing)\b/gi],['ing',/(?:^|[,.;] |\bby |\bof |\bfor |\bwithout |\bin )\w{2,}ing\b/gim],['perfecto',/\b(have|has|had|'ve|’ve) (?:\w+ )?(?:\w{3,}ed|been|gone|done|made|seen|taken|become|given|found|written|got|known|heard|learnt)\b/gi],['modalperf',/\b(would|could|might|should|ought to|must)\b/gi],['noun',/\b(think|believe|say|says|said|know|claim|claimed|mean|find|found|told|understand|remember|agree|glad|sure|clear|fact|what|how) (?:that|what|how|why|whether)\b|\b(what|how|whether) \w+ (?:\w+ )?(?:is|are|can|to|like|we|they|i)\b/gi],['obj+inf',/\b(allow|help|ask|make|let|encourage|force|want|enable|expect)\w* (?:\w+ ){1,2}(?:to )?\w+/gi],['inversion',/\b(not only (?:is|are|do|does)|neither|such .{3,40} that|so \w+ that)\b/gi]];
const W_SELF = ['¿Tratas todos los puntos que pide el enunciado?', '¿Todo lo que cuentas tiene que ver con la tarea?', '¿Quien lo lea se queda con toda la información, con motivos o ejemplos?'];
const W_ANS = ['No', 'A medias', 'Sí'];
function wMeasure(text, errors) {
  const t = text.replace(/’/g, "'"), w = t.toLowerCase().match(/[a-z']+/g) || [], n = Math.max(w.length, 1);
  const bad = new Set(errors.flatMap(e => e.o.toLowerCase().split(/\W+/)));
  const hits = re => (t.match(re) || []).length, has = k => new RegExp(`\\b${k}\\b`, 'i').test(t);
  return {
    n,
    err: new Set(errors.map(e => e.o.toLowerCase() + '|' + e.c.toLowerCase())).size, // un mismo fallo repetido cuenta una vez
    lexis: [...new Set(w)].filter(x => x.length >= 8 && !bad.has(x)).length,
    kinds: W_CPX.filter(c => hits(c[1])).length, complex: W_CPX.reduce((a, c) => a + hits(c[1]), 0),
    coh: W_COH.filter(has).length, basic: W_BASIC.filter(has).length, ref: W_REF.map(hits),
  };
}
function wMarks(d, self) {
  const m = wMeasure(d.text, d.errors), per = x => x / m.n * 100, get = k => d.exam.find(e => e.k === k);
  // Un texto muy corto no puede mostrar variedad suficiente
  const max = m.n < 50 ? 2 : m.n < 100 ? 3 : 5, short = max < 5 ? ' Es demasiado corto para mostrar más variedad.' : '';
  const e = per(m.err), lex = per(m.lexis), cx = per(m.complex), paras = get('paras').n;
  let language = 3;
  if (e <= .75 && lex >= 11 && m.kinds >= 7) language = 5;
  else if (e <= 2.5 && lex >= 10 && m.kinds >= 7) language = 4;
  else if (e > 20) language = 0;
  else if (e > 12 || (e > 8 && cx < 6.5)) language = 1;
  else if (e > 8 || (e >= 3 && cx < 6.5)) language = 2;
  const refs = m.ref[0] + m.ref[1] + m.ref[2];
  let organisation = 3;
  if (m.coh >= 8 && m.ref[0] + m.ref[1] >= 6 && paras >= 3) organisation = 5;
  else if (m.coh >= 5 && paras >= 3) organisation = 4;
  else if (m.coh + m.basic < 3) organisation = 1;
  else if (per(refs) < 4 || (m.coh === 0 && paras < 2)) organisation = 2;
  const form = d.exam.filter(x => x.k === 'format'), ok = form.filter(x => x.ok).length, share = form.length ? ok / form.length : 1;
  let communicative = share === 1 ? Math.max(3, language) : share >= .5 ? Math.max(3, language - 1) : 2;
  if (language <= 1) communicative = Math.min(communicative, 2);
  language = Math.min(language, max); organisation = Math.min(organisation, max); communicative = Math.min(communicative, max);
  const done = Array.isArray(self) && W_SELF.every((_, i) => self[i] != null);
  const content = done ? [0, 1, 1, 2, 3, 4, 5][self[0] + self[1] + self[2]] : null;
  const say = (k, mark, why) => ({ mark, reason: `${wBand(k, mark)} ${why}`.trim() });
  return {
    content: done ? say('content', content, 'Según tus respuestas de abajo.') : { mark: null, reason: 'Responde a las 3 preguntas de abajo para completarla.' },
    communicative: say('communicative', communicative, (form.length ? `En tu texto: ${ok} de ${form.length} convenciones de este tipo de texto.` : '') + short),
    organisation: say('organisation', organisation, `En tu texto: ${plural(paras, 'párrafo')}, ${plural(m.basic, 'enlace básico', 'enlaces básicos')}, ${plural(m.coh, 'conector más elaborado', 'conectores más elaborados')} y ${plural(refs, 'referencia')} (it, this, which…).${short}`),
    language: say('language', language, `En tu texto: ${plural(m.err, 'fallo distinto', 'fallos distintos')}, ${plural(m.kinds, 'tipo')} de estructura compleja de ${W_CPX.length} y ${plural(m.lexis, 'palabra larga o menos común', 'palabras largas o menos comunes')}.${short}`),
  };
}
function wTotal(marks) {
  const m = Object.values(marks).map(x => x.mark).filter(x => x != null);
  return { sum: m.reduce((a, b) => a + b, 0), of: m.length * 5 };
}
const W_TIP = {
  grammar: 'Gramática: repasa las correcciones y mira primero que cada verbo concuerde con su sujeto.', spelling: 'Ortografía: guarda un minuto al final para releer solo cómo están escritas las palabras.',
  vocabulary: 'Vocabulario: apunta la expresión entera (have a party, take photos), no la palabra suelta.', punctuation: 'Puntuación: relee en voz baja y revisa comas, puntos y apóstrofos.', linking: 'Conectores: aprende cada uno con una frase de ejemplo.',
};
const W_EX = [['pasiva', 'The museum was built in 1990.'], ['condicionales', 'If I had more time, I would travel more.'], ['relativos', 'It is a place which I visit every year.'], ['present o past perfect', 'I have never been there.'], ['comparativos o superlativos', 'It is one of the best films I have seen.']];
function wTips(d, w) {
  const out = [], n = d.exam.find(e => e.k === 'words').n, count = {};
  if (n < 140) out.push(`Alarga el texto hasta 140 palabras: añade un ejemplo o un motivo a cada idea.`);
  if (n > 190) out.push('Recorta hasta 190 palabras: quita lo que repita una idea ya dicha.');
  d.errors.forEach(e => { count[e.t] = (count[e.t] || 0) + 1; });
  const top = Object.entries(count).filter(x => W_TIP[x[0]]).sort((a, b) => b[1] - a[1])[0];
  if (top) out.push(`Lo que más fallas (${top[1]}). ${W_TIP[top[0]]}`);
  const no = W_EX.filter(([name]) => !W_GRAM.find(g => g[0] === name)[1].test(d.text)).slice(0, 2);
  if (no.length) out.push(`Enseña más gramática. Por ejemplo: ${no.map(([a, b]) => `${a} («${b}»)`).join(' y ')}.`);
  if (d.sugg.length) out.push(`Usa lo que has estudiado: ${d.sugg.slice(0, 3).map(e => `«${e.c}» en vez de «${e.o}»`).join(', ')}.`);
  d.exam.filter(e => !e.ok && e.x && ['format', 'extra', 'paras', 'links'].includes(e.k)).slice(0, 3).forEach(e => out.push(`${e.t}. ${e.x}`));
  return out;
}
// Tu texto con los fallos corregidos y, marcadas, las sugerencias aplicadas
function wImproved(d) {
  let out = '', at = 0;
  for (const p of [...d.errors, ...d.sugg.map(e => ({ ...e, s: 1 }))].sort((a, b) => a.i - b.i)) {
    if (p.i < at) continue;
    out += esc(d.text.slice(at, p.i)) + (p.s ? `<mark class="wsug">${esc(p.c)}</mark>` : esc(p.fix === false ? p.o : p.c)); at = p.e;
  }
  return out + esc(d.text.slice(at));
}

/* ---------- Mostrar ---------- */
function wMarked(text, spots) {
  let out = '', at = 0;
  for (const p of spots.slice().sort((a, b) => a.i - b.i)) {
    if (p.i < at) continue;
    out += esc(text.slice(at, p.i)) + `<mark class="${p.cls}">${esc(text.slice(p.i, p.e))}</mark>`; at = p.e;
  }
  return out + esc(text.slice(at));
}
// Las correcciones de la versión anterior de la app (campo r) se siguen pudiendo abrir
const wOld = r => {
  const at = list => list.map(e => { const i = e.o ? r.text.indexOf(e.o) : -1; return { ...e, i: i < 0 ? 0 : i, e: i < 0 ? 0 : i + e.o.length }; });
  return { text: r.text, errors: at(r.errors), sugg: at(r.sugg), exam: [], used: [], fixed: r.improved, marks: r.marks };
};
const wData = x => {
  if (x.r) return wOld(x.r);
  const d = { ...x, exam: wExam(x.text, x) };
  return { ...d, marks: wMarks(d, x.self) };
};
const wColor = t => t.sum / t.of >= .6 ? 'var(--green)' : t.sum / t.of >= .4 ? 'var(--accent)' : 'var(--red)';
const wById = id => (db.writings || []).find(x => x.id === id);
const wDraft = () => S.wr ??= { task: 'essay', prompt: '', text: '', variant: 'en-GB', from: null };
function wKeep() { try { S.wr ? localStorage.setItem('fc:wdraft', JSON.stringify(S.wr)) : localStorage.removeItem('fc:wdraft'); } catch (_) {} }
try { const w = JSON.parse(localStorage.getItem('fc:wdraft')); if (w && W_TASKS[w.task]) S.wr = w; } catch (_) {}
let wAbort = null;

Object.assign(VIEWS, {
  writing: {
    html() {
      const L = db.writings || [];
      return `<div class="largeTitle">Writing</div>
        <p class="info" style="margin-top:-6px">Escanea o pega tu writing y lo reviso aquí mismo: fallos, lo que pide el B2 First y cómo usar lo que has estudiado.</p>
        <button class="primary" data-act="wNew">✏️ Revisar un writing</button>
        ${L.length ? `<div class="sectionH" style="margin-top:10px">Tus writings</div><div class="list">${L.map(x => {
          const d = wData(x), n = d.errors.length, t = wTotal(d.marks);
          return `<div class="crow" data-act="wOpen" data-id="${x.id}"><span class="wscore" style="color:${wColor(t)}">${t.sum}<small>de ${t.of}</small></span>
            <div class="w"><b>${esc(W_TASKS[x.task][0])}${x.prompt ? ' · ' + esc(x.prompt) : ''}</b><span>${new Date(x.t).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })} · ${plural(wWords(d.text), 'palabra')} · ${plural(n, 'fallo')}</span></div><span class="chev">›</span></div>`;
        }).join('')}</div>` : `<div class="list"><div class="empty">Aquí aparecerán tus writings revisados.</div></div>`}`;
    },
  },

  writingNew: {
    html() {
      const w = wDraft();
      return `<div class="navbar"><button class="back" data-act="go" data-v="writing">Cancelar</button><b>Revisar writing</b><span style="width:64px"></span></div>
        <div class="field"><label>Tipo de texto</label><select data-chg="wTask">${Object.entries(W_TASKS).map(([k, t]) => `<option value="${k}" ${k === w.task ? 'selected' : ''}>${t[0]}</option>`).join('')}</select></div>
        <p class="note" id="wTaskInfo">${W_TASKS[w.task][1]} 140–190 palabras.</p>
        <div class="field"><label>Enunciado (opcional)</label><textarea data-inp="wPrompt" rows="2" placeholder="Para recordar qué pedía el ejercicio">${esc(w.prompt)}</textarea></div>
        <div class="field"><label>Tu writing <span id="wCount">${wWords(w.text) ? '· ' + plural(wWords(w.text), 'palabra') : ''}</span></label><textarea id="wText" data-inp="wText" rows="12" placeholder="Escribe, pega o escanea tu texto" ${INP}>${esc(w.text)}</textarea></div>
        <p class="note">📷 <b>¿Lo tienes en papel?</b> Mantén pulsado dentro del cuadro, toca «Escanear texto» (o Autorrelleno › Escanear texto) y apunta con la cámara. Repasa lo que haya leído antes de seguir.</p>
        <div class="field"><label>Inglés</label><select data-chg="wVariant"><option value="en-GB" ${w.variant !== 'en-US' ? 'selected' : ''}>Británico</option><option value="en-US" ${w.variant === 'en-US' ? 'selected' : ''}>Americano</option></select></div>
        <button class="primary" data-act="wGo">Revisar</button>
        <p class="info">Gratis y sin cuenta. Al revisar, tu texto se envía a LanguageTool, un corrector de internet; el enunciado no.</p>`;
    },
  },

  writingWait: {
    html: () => `<div class="done" style="padding-top:22vh"><div class="wspin"></div><h2>Revisando…</h2><p>Suele tardar unos segundos.</p>
      <button class="btn2" data-act="wCancel">Cancelar</button></div>`,
  },

  writingResult: {
    html() {
      const x = wById(S.wrId);
      if (!x) { setTimeout(() => go('writing')); return ''; }
      const d = wData(x), n = d.errors.length, bad = d.exam.filter(e => !e.ok).length, t = wTotal(d.marks), tips = x.r ? [] : wTips(d, x);
      const diff = x.before == null ? '' : n < x.before ? `Antes tenías ${x.before}: vas mejorando.` : n > x.before ? `Antes tenías ${x.before}.` : 'Los mismos que antes.';
      return `<div class="navrow"><button class="back" data-act="go" data-v="writing">‹ Writing</button><span style="color:var(--muted);font-size:15px">${esc(W_TASKS[x.task][0])}</span></div>
        <div class="grade"><div class="big" style="color:${wColor(t)}">${t.sum}<small style="font-size:32px;letter-spacing:0"> /${t.of}</small></div><p>${t.of < 20 ? 'Falta Content para la nota sobre 20' : 'Nota orientativa'} · ${plural(wWords(d.text), 'palabra')} · ${plural(n, 'fallo')}${diff ? '<br>' + diff : ''}</p></div>
        <div class="list">${W_CRIT.map(([k, name]) => `<div class="wcrit"><div class="top"><b>${name}</b><span>${d.marks[k].mark ?? '–'}/5</span></div><p>${esc(d.marks[k].reason)}</p></div>`).join('')}</div>
        <p class="info">En las pruebas oficiales, el nivel B2 en Writing son 24 de 40 puntos entre los dos textos: unos 12 en cada uno.</p>
        ${x.r ? '' : `<div class="sectionH" style="margin-top:18px">Content: valóralo tú</div>${x.prompt ? `<p class="info">Enunciado: ${esc(x.prompt)}</p>` : ''}
          ${W_SELF.map((q, i) => `<div class="field"><label style="text-transform:none;letter-spacing:0">${q}</label><select data-chg="wSelf" data-i="${i}"><option value="" ${x.self?.[i] == null ? 'selected' : ''} disabled>Elige…</option>${[2, 1, 0].map(v => `<option value="${v}" ${x.self?.[i] === v ? 'selected' : ''}>${W_ANS[v]}</option>`).join('')}</select></div>`).join('')}`}
        <div class="sectionH">Tu texto</div>
        <div class="wbox wtext">${wMarked(d.text, [...d.errors.map(e => ({ ...e, cls: 'werr' })), ...d.sugg.map(e => ({ ...e, cls: 'wsug' }))])}</div>
        <p class="info"><mark class="werr">Fallos</mark> &nbsp; <mark class="wsug">Se puede decir con lo que has estudiado</mark></p>
        <button class="btn2" data-act="wRedo">✏️ Arreglar el texto y revisar otra vez</button>
        <div class="sectionH">Correcciones (${n})</div>
        <div class="list">${n ? d.errors.map(e => `<div class="rrow"><b>${e.o ? `<span class="ko"><s>${esc(e.o)}</s></span>` : ''}${e.fix === false ? '' : ` → <span class="ok">${esc(e.c || '(quitar)')}</span>`}</b><span class="pill">${W_ERR[e.t]}</span> ${esc(e.x)}</div>`).join('') : '<div class="empty">No he encontrado fallos 🎉</div>'}</div>
        <div class="sectionH" style="margin-top:18px">Con lo que has estudiado (${d.sugg.length})</div>
        <div class="list">${d.sugg.length ? d.sugg.map(e => `<div class="rrow"><b>${esc(e.o)} → <span style="color:var(--accent2)">${esc(e.c)}</span></b><span class="pill">📚 ${esc(e.v.en)}</span> ${esc(e.x || e.v.es)}</div>`).join('') : '<div class="empty">No he visto cambios claros con el vocabulario de tus mazos.</div>'}</div>
        ${d.used.length ? `<p class="info">👏 Ya usas: ${d.used.map(esc).join(' · ')}.</p>` : ''}
        ${d.exam.length ? `<div class="sectionH" style="margin-top:18px">Lo que pide el examen${bad ? ` (${bad} por mejorar)` : ''}</div>
          <div class="list">${d.exam.map(e => `<div class="rrow"><b>${e.ok ? '✅' : '🟠'} ${esc(e.t)}</b>${e.x ? `<br>${esc(e.x)}` : ''}</div>`).join('')}</div>` : ''}
        ${tips.length ? `<div class="sectionH" style="margin-top:18px">Para mejorar</div><div class="wbox"><ul>${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
        ${x.r ? `<div class="sectionH" style="margin-top:18px">Versión mejorada</div><div class="wbox wtext">${esc(d.fixed)}</div>` : n || d.sugg.length ? `<div class="sectionH" style="margin-top:18px">Versión mejorada</div><div class="wbox wtext">${wImproved(d)}</div>
          <p class="info">Tu texto con los fallos corregidos y, en morado, lo que has estudiado. Comprueba que cada cambio encaja en la frase.</p>` : ''}
        <p class="info">Revisión automática: puede saltarse fallos o equivocarse, y las sugerencias dependen del contexto. La nota usa los cuatro apartados y las bandas de 0 a 5 de la escala oficial de B2 First, pero la estima un programa que no entiende lo que lees: no es la de un examinador. Corrector: <a href="https://languagetool.org" target="_blank" rel="noopener">LanguageTool</a>.</p>
        <button class="danger" data-act="wDelete">Eliminar este writing</button>`;
    },
  },
});

Object.assign(ACT, {
  wNew: () => go('writingNew'),
  wOpen: el => go('writingResult', { wrId: el.dataset.id }),
  async wGo() {
    if (wAbort) return;
    const w = { ...wDraft() }, text = wTidy(w.text);
    if (wWords(text) < 10) return toast('Escribe, pega o escanea tu texto');
    if (text.length > 15000) return toast('El texto es demasiado largo');
    const ctl = wAbort = new AbortController(), t = setTimeout(() => ctl.abort('lento'), 30000);
    go('writingWait');
    try {
      const errors = await wCheck(text, w.variant || 'en-GB', ctl.signal);
      if (ctl.signal.aborted) return;
      const prev = wById(w.from);
      const rec = { id: uid(), t: now(), task: w.task, prompt: w.prompt, photos: [], text, errors, sugg: wSuggest(text, w.task, errors), used: wUsed(text), before: prev ? wData(prev).errors.length : null };
      (db.writings ??= []).unshift(rec);
      await save();
      S.wr = null; wKeep(); S.wrId = rec.id;
      sfx.play(errors.length <= 3 ? 'win' : 'save');
      go('writingResult');
    } catch (e) {
      if (ctl.signal.aborted && ctl.signal.reason !== 'lento') return;
      console.error(e); go('writingNew');
      alert(e instanceof WErr ? e.message : ctl.signal.aborted ? 'El corrector está tardando demasiado. Prueba otra vez.' : 'Algo ha fallado. Inténtalo otra vez.');
    } finally { clearTimeout(t); if (wAbort === ctl) wAbort = null; }
  },
  wCancel() { wAbort?.abort('cancelado'); wAbort = null; go('writingNew'); },
  wRedo() {
    const x = wById(S.wrId);
    S.wr = { task: x.task, prompt: x.prompt, text: wData(x).text, variant: x.variant || 'en-GB', from: x.id }; wKeep();
    go('writingNew');
  },
  async wDelete() {
    if (!confirm('¿Eliminar este writing y su revisión? No se puede deshacer.')) return;
    db.writings = db.writings.filter(x => x.id !== S.wrId);
    await save(); cleanImages().catch(() => {}); toast('Writing eliminado'); go('writing');
  },
});
Object.assign(INPUT, {
  wPrompt: el => { wDraft().prompt = el.value; wKeep(); },
  wText: el => { wDraft().text = el.value; wKeep(); const n = wWords(el.value); $('#wCount').textContent = n ? '· ' + plural(n, 'palabra') : ''; },
});
Object.assign(CHANGE, {
  async wSelf(el) {
    const x = wById(S.wrId), y = $('#view').scrollTop;
    (x.self ??= [null, null, null])[el.dataset.i] = +el.value;
    await save(); render(); $('#view').scrollTop = y;
  },
  wTask: el => { wDraft().task = el.value; wKeep(); $('#wTaskInfo').textContent = W_TASKS[el.value][1] + ' 140–190 palabras.'; },
  wVariant: el => { wDraft().variant = el.value; wKeep(); },
});
