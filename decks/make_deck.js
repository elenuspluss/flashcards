// Genera app/decks/ingles-b2.json con las palabras de la usuaria
const fs = require('fs');
const out = process.argv[2];
const cards = [];
const T = { pv: 'phrasal verbs', viaje: 'viajes', cocina: 'cocina', clima: 'clima', compras: 'compras', paisaje: 'paisaje', medio: 'medio ambiente', expr: 'expresiones', irr: 'verbos irregulares', conf: 'confusiones', vocab: 'vocabulario', clase: 'clase', social: 'vida social' };

const classic = (front, back, example, tags) => cards.push({ type: 'classic', d: { front, back, example }, tags });
const cloze = (text, tags) => cards.push({ type: 'cloze', d: { text, idx: 0, ignoreAccents: true, typo: true }, tags });
const mc = (q, opts, a, tags) => cards.push({ type: 'mc', d: { q, opts, a, shuffle: true }, tags });
const write = (es, fo, tags, alts = '') => cards.push({ type: 'write', d: { es, fo, dir: 'both', alts, ignoreAccents: true, ignoreCase: true, firstLetter: false, typo: true }, tags });
const tf = (q, a, expl, tags) => cards.push({ type: 'tf', d: { q, a, expl }, tags });
const forms = (verb, inf, past, part, tags = [T.irr]) => cards.push({ type: 'conj', d: { verb, tense: 'Formas irregulares', rows: [['Infinitivo', inf], ['Pasado', past], ['Participio', part]] }, tags });
const match = (pairs, tags) => cards.push({ type: 'match', d: { pairs }, tags });
const listen = (text, trans, tags) => cards.push({ type: 'listen', d: { text, trans, rate: '0.85' }, tags });
const order = (text, trans, tags) => cards.push({ type: 'order', d: { text, trans, traps: false }, tags });
const speak = (text, trans, tags) => cards.push({ type: 'speak', d: { text, trans }, tags });

/* ===== Viajes ===== */
classic('carry on', 'continuar, seguir', 'Sorry for interrupting — please carry on.', [T.pv]);
cloze('Sorry for interrupting — please {{carry on}} with your story.', [T.pv]);
cloze("I don't feel like cooking tonight. Let's {{eat out}}.", [T.pv, T.social]);
classic('eat out', 'comer / cenar fuera', 'We eat out every Friday.', [T.pv, T.social]);
classic('give up', 'rendirse; dejar (un hábito)', 'He gave up smoking last year.', [T.pv]);
cloze('He {{gave up}} smoking last year.', [T.pv]);
cloze('The children started singing and everyone {{joined in}}.', [T.pv, T.social]);
cloze("We're going for a coffee. Why don't you {{join us}}?", [T.pv, T.social]);
classic('join in / join us', 'participar, unirse (a una actividad) / acompañarnos', 'Why don’t you join us for dinner?', [T.pv, T.social]);
classic('send off (sent off)', 'expulsar (a un jugador); enviar (por correo)', 'The player was sent off for a bad foul.', [T.pv]);
cloze('The player was {{sent off}} after a second yellow card.', [T.pv]);
classic('take up', 'empezar (un hobby); ocupar (tiempo o espacio)', "I've decided to take up yoga.", [T.pv]);
cloze("I've decided to {{take up}} yoga this year.", [T.pv]);
classic('stay in a hotel', 'alojarse en un hotel', "We're staying in a small hotel near the beach.", [T.viaje]);
cloze("We're {{staying}} in a small hotel near the beach.", [T.viaje]);
cloze('After ten hours on the road, we finally {{reached}} our destination.', [T.viaje]);
classic('reach your destination', 'llegar a tu destino', 'We reached our destination at midnight.', [T.viaje]);
classic('tourist season', 'temporada turística', 'Prices go up during the tourist season.', [T.viaje]);
tf('«Tourist season» es la época del año con menos turistas.', false, 'Es la temporada turística, cuando hay MÁS turistas (temporada alta).', [T.viaje]);
write('hacer turismo', 'go sightseeing', [T.viaje], 'sightseeing');
cloze('We spent the whole day {{sightseeing}} in Rome.', [T.viaje]);
classic('take to (sb / sth / -ing)', 'coger cariño a; aficionarse a; empezar a hacer algo como costumbre', "I've taken to going for a walk every morning.", [T.pv]);
cloze("I have {{taken to}} going for a walk every morning.", [T.pv]);
cloze('The kids {{took to}} their new teacher immediately.', [T.pv]);
classic('bring back', 'traer (de vuelta); devolver; hacer recordar', 'This song brings back memories.', [T.pv, T.viaje]);
cloze('Can you {{bring back}} some souvenirs from Paris?', [T.pv, T.viaje]);
classic('fare', 'precio del billete, tarifa (de transporte)', 'The bus fare to the airport is €3.', [T.viaje, T.conf]);
classic('fee', 'cuota, tasa, honorarios (por un servicio)', 'The museum charges an entrance fee of €10.', [T.viaje, T.conf, T.compras]);
mc('The train ___ has gone up again.', ['fare', 'fee', 'fair', 'fine'], 0, [T.viaje, T.conf]);
mc('The university charges a ___ for late registration.', ['fee', 'fare', 'tip', 'fair'], 0, [T.conf, T.compras]);
classic('see sb off', 'despedir a alguien (en la estación, el aeropuerto…)', 'We went to the airport to see her off.', [T.pv, T.viaje]);
cloze('All the family came to the station to {{see him off}}.', [T.pv, T.viaje]);
classic('make for', 'dirigirse a / hacia', 'When it started raining, we made for the nearest café.', [T.pv, T.viaje]);
cloze('When it started to rain, we {{made for}} the nearest café.', [T.pv, T.viaje]);
classic('pull in', 'parar, detenerse (un vehículo); entrar (un tren) en la estación', 'The train pulled in on time.', [T.pv, T.viaje]);
classic('pull over', 'apartarse a un lado y parar (con el coche)', 'The police told me to pull over.', [T.pv, T.viaje]);
cloze('The police officer signalled to me to {{pull over}}.', [T.pv, T.viaje]);
cloze('The train {{pulled in}} to the station exactly on time.', [T.pv, T.viaje]);
classic('drop sb off', 'dejar a alguien (en coche) en un sitio', "I'll drop you off at the station.", [T.pv, T.viaje]);
cloze("I'll {{drop you off}} at the station on my way to work.", [T.pv, T.viaje]);
classic('have gone away', 'haberse ido (fuera / de viaje) y no haber vuelto todavía', "They've gone away for the weekend.", [T.viaje]);
mc("My parents ___ to Italy. They're back next Sunday.", ['have gone', 'have been', 'went away', 'are going'], 0, [T.viaje, T.conf]);
tf('«She has gone away» significa que ya ha vuelto de su viaje.', false, '«Has gone» = se ha ido y sigue fuera. «Has been» = ha ido y ya ha vuelto.', [T.viaje, T.conf]);
classic('catch up with', 'alcanzar a alguien; ponerse al día con', "Go ahead, I'll catch up with you later.", [T.pv]);
cloze("Go on ahead — I'll {{catch up with}} you in a minute.", [T.pv]);
classic('get back', 'volver, regresar; recuperar', 'What time did you get back last night?', [T.pv, T.viaje]);
cloze('What time did you {{get back}} from your trip?', [T.pv, T.viaje]);
classic('set off', 'salir, ponerse en camino (de viaje)', 'We set off at 6 a.m.', [T.pv, T.viaje]);
cloze('We {{set off}} early in the morning to avoid the traffic.', [T.pv, T.viaje]);
order('We set off early to avoid the traffic', 'Salimos temprano para evitar el tráfico', [T.pv, T.viaje]);
classic('turn around', 'dar la vuelta, girarse', 'We took the wrong road and had to turn around.', [T.pv, T.viaje]);
cloze('We took the wrong road and had to {{turn around}}.', [T.pv, T.viaje]);

/* ===== Expresiones ===== */
classic('be up to my eyes (in sth)', 'estar hasta arriba (de algo), muy ocupado/a', "I'm up to my eyes in work this week.", [T.expr]);
cloze("I can't go out tonight — I'm {{up to my eyes}} in work.", [T.expr]);
classic('in advance', 'con antelación, por adelantado', 'Book your tickets in advance.', [T.expr, T.viaje]);
cloze('You should book your tickets {{in advance}}.', [T.expr, T.viaje]);
order("Don't forget to book your tickets in advance", 'No olvides reservar las entradas con antelación', [T.expr, T.viaje]);
classic('keen on + sth / -ing', 'aficionado/a a, entusiasta de', "I'm very keen on photography.", [T.expr, T.conf]);
classic('keen to + infinitivo', 'con muchas ganas de hacer algo', "She's keen to learn Japanese.", [T.expr, T.conf]);
mc("I'm really keen ___ photography.", ['on', 'to', 'in', 'for'], 0, [T.expr, T.conf]);
mc("She's very keen ___ learn Japanese.", ['to', 'on', 'in', 'at'], 0, [T.expr, T.conf]);
classic('lend', 'prestar (dejar algo a alguien)', 'Can you lend me your pen?', [T.conf]);
classic('borrow', 'pedir / tomar prestado', 'Can I borrow your pen?', [T.conf]);
mc('Could you ___ me some money until Friday?', ['lend', 'borrow', 'lent', 'borrowed'], 0, [T.conf]);
mc('Can I ___ your umbrella? It’s raining.', ['borrow', 'lend', 'lent', 'owe'], 0, [T.conf]);
forms('to lend', 'lend', 'lent', 'lent');
classic('above all', 'sobre todo, ante todo', 'Above all, enjoy yourself!', [T.expr]);
cloze('{{Above all}}, remember to enjoy yourself.', [T.expr]);
classic('handy', 'práctico, útil; a mano', 'Keep a torch handy in case of a power cut.', [T.vocab]);
write('práctico, útil', 'handy', [T.vocab], 'useful');
cloze('Always keep a torch {{handy}} in case there is a power cut.', [T.vocab]);
classic('broaden', 'ampliar, ensanchar', 'Travelling broadens the mind.', [T.vocab]);
cloze('Travelling {{broadens}} the mind.', [T.vocab]);
classic('entrance', 'entrada (puerta, lugar por donde se entra)', "Let's meet at the main entrance.", [T.conf]);
classic('entry', 'entrada (acceso, permiso para entrar); inscripción', 'No entry!', [T.conf]);
mc("Let's meet at the main ___ of the museum.", ['entrance', 'entry', 'entering', 'enter'], 0, [T.conf]);
mc('The sign on the door said "No ___".', ['entry', 'entrance', 'enter', 'entering'], 0, [T.conf]);
classic('differ from', 'diferenciarse de, ser distinto de', 'British English differs from American English.', [T.vocab]);
cloze('British English {{differs from}} American English in many ways.', [T.vocab]);
classic('rip', 'rasgar, romper (tela, papel)', 'I ripped my jeans on a nail.', [T.vocab]);
cloze('I {{ripped}} my jeans on a nail.', [T.vocab]);
cloze("Let's take a ten-minute {{break}}.", [T.vocab]);
forms('to break', 'break', 'broke', 'broken');
classic('come up', 'surgir, salir (un tema, un problema)', 'Something has come up.', [T.pv]);
cloze("Something important has {{come up}}, so I can't make it tonight.", [T.pv]);
forms('to come', 'come', 'came', 'come');
classic('stick to', 'ceñirse a, mantener (un plan, una dieta…)', 'Stick to the plan!', [T.pv]);
cloze("If you {{stick to}} the plan, everything will be fine.", [T.pv]);
forms('to stick', 'stick', 'stuck', 'stuck');
classic('turn out', 'resultar', 'The film turned out to be great.', [T.pv]);
cloze('The film {{turned out}} to be much better than I expected.', [T.pv]);
classic('get the hang of it', 'pillarle el truco (a algo)', "It's hard at first, but you'll get the hang of it.", [T.expr]);
cloze("Driving is hard at first, but you'll soon {{get the hang of}} it.", [T.expr]);
classic('amusing', 'divertido, gracioso', 'He told an amusing story.', [T.vocab]);
tf('«Amusing» significa «asombroso».', false, '«Amusing» = divertido, gracioso. «Asombroso» = amazing.', [T.vocab, T.conf]);
classic('niece', 'sobrina (nephew = sobrino)', 'My niece is five years old.', [T.vocab]);
write('sobrina', 'niece', [T.vocab]);
listen('niece', 'sobrina', [T.vocab]);

/* ===== Cocina ===== */
match([['chop', 'picar, trocear'], ['slice', 'cortar en rodajas'], ['grate', 'rallar'], ['bake', 'hornear'], ['grill', 'asar a la parrilla']], [T.cocina]);
match([['fry', 'freír'], ['roast', 'asar (al horno)'], ['mix', 'mezclar'], ['stir', 'remover'], ['whisk', 'batir']], [T.cocina]);
write('rallar', 'grate', [T.cocina]);
write('remover', 'stir', [T.cocina]);
write('batir', 'whisk', [T.cocina]);
write('cortar en rodajas / lonchas', 'slice', [T.cocina]);
cloze('{{Chop}} the onions into small pieces.', [T.cocina]);
cloze('{{Grate}} some cheese over the pasta.', [T.cocina]);
cloze("Keep {{stirring}} the sauce so it doesn't burn.", [T.cocina]);
cloze('{{Whisk}} the eggs and sugar together until light and fluffy.', [T.cocina]);
cloze("I'm {{baking}} a chocolate cake for her birthday.", [T.cocina]);
cloze("We're having {{roast}} chicken with potatoes for Sunday lunch.", [T.cocina]);
match([['cooker', 'cocina (el aparato)'], ['hob', 'placa, fogones'], ['hood', 'campana extractora'], ['saucer', 'platillo (de la taza)'], ['oven', 'horno']], [T.cocina]);
tf('A «cooker» is a person who cooks.', false, '«Cooker» = la cocina (el aparato). La persona que cocina es «cook».', [T.cocina, T.conf]);
mc('My dad is a fantastic ___ — his paella is amazing.', ['cook', 'cooker', 'cooking', 'chef cooker'], 0, [T.cocina, T.conf]);
write('platillo', 'saucer', [T.cocina]);
write('campana extractora', 'hood', [T.cocina], 'cooker hood, extractor hood');
classic('frozen food', 'comida congelada', 'We always keep some frozen food in the freezer.', [T.cocina, T.conf]);
classic('freezing', 'helado, muy frío', 'The water is freezing!', [T.cocina, T.conf, T.clima]);
mc("Don't swim there — the water is ___!", ['freezing', 'frozen', 'freeze', 'froze'], 0, [T.conf, T.clima]);
mc('The supermarket has a big section of ___ food.', ['frozen', 'freezing', 'freeze', 'froze'], 0, [T.conf, T.cocina]);
forms('to freeze', 'freeze', 'froze', 'frozen');
classic('soft drink', 'refresco (sin alcohol)', 'Would you like a soft drink?', [T.cocina]);
classic('fizzy drink / soda', 'bebida con gas, refresco con gas', 'Fizzy drinks are full of sugar.', [T.cocina]);

/* ===== Vida social ===== */
classic('drop in (on sb)', 'pasarse a ver a alguien (sin avisar)', "I'll drop in on my grandma later.", [T.pv, T.social]);
cloze("I'll {{drop in on}} my grandma on the way home.", [T.pv, T.social]);
classic('get on (with sb)', 'llevarse bien (con alguien); ir, avanzar', 'I get on really well with my sister.', [T.pv, T.social]);
cloze('How are you {{getting on}} with your new flatmate?', [T.pv, T.social]);
classic('go off', 'estropearse (comida); dejar de gustar; sonar (una alarma)', 'The milk has gone off.', [T.pv, T.cocina]);
cloze("Don't drink that milk — it's {{gone off}}.", [T.pv, T.cocina]);
classic('come round', 'venir a casa (de visita); volver en sí', 'Come round for dinner on Saturday!', [T.pv, T.social]);
cloze("Why don't you {{come round}} for dinner on Saturday?", [T.pv, T.social]);
classic('leave out', 'omitir, dejar fuera', "You've left out a word.", [T.pv]);
cloze("You've {{left out}} a word in this sentence.", [T.pv]);
forms('to leave', 'leave', 'left', 'left');
classic('run into sb', 'encontrarse con alguien (por casualidad)', 'I ran into an old friend yesterday.', [T.pv, T.social]);
cloze('I {{ran into}} an old school friend at the supermarket.', [T.pv, T.social]);
forms('to run', 'run', 'ran', 'run');
classic('put sb off / turn sb off', 'quitarle las ganas a alguien, desanimar, dar asco', 'The smell put me off my food.', [T.pv]);
cloze('The smell of the fish {{put me off}} my dinner.', [T.pv]);
classic('try out', 'probar (algo nuevo)', "Let's try out the new restaurant.", [T.pv]);
cloze('I want to {{try out}} the new Italian restaurant.', [T.pv]);
classic('turn up (for sth)', 'aparecer, presentarse (a algo)', 'Only five people turned up for the meeting.', [T.pv, T.social]);
cloze('Only five people {{turned up}} for the meeting.', [T.pv, T.social]);
classic('loads (of)', 'un montón (de), montones', "We've got loads of time.", [T.expr]);
cloze("Relax, we've got {{loads}} of time.", [T.expr]);
classic('wise', 'sabio, sensato', "It's wise to save some money.", [T.vocab]);
write('sensato, sabio', 'wise', [T.vocab]);
classic('wonder', 'preguntarse; maravilla', 'I wonder where she is.', [T.vocab]);
cloze('I {{wonder}} why he never called me back.', [T.vocab]);
classic('look up to sb', 'admirar a alguien', "I've always looked up to my sister.", [T.pv]);
cloze("I've always {{looked up to}} my older sister.", [T.pv]);

/* ===== Clase ===== */
match([['cross out', 'tachar'], ['read out', 'leer en voz alta'], ['turn over', 'dar la vuelta (a la hoja)'], ['write down', 'apuntar, anotar'], ['look up', 'buscar (en el diccionario)']], [T.pv, T.clase]);
cloze('If you make a mistake, just {{cross it out}}.', [T.pv, T.clase]);
cloze('Can you {{read out}} your answer to the class?', [T.pv, T.clase]);
cloze("Please don't {{turn over}} the exam paper until I tell you.", [T.pv, T.clase]);
cloze('{{Write down}} the new words in your notebook.', [T.pv, T.clase]);
order('Write down the new words in your notebook', 'Apunta las palabras nuevas en tu cuaderno', [T.pv, T.clase]);

/* ===== Compras y dinero ===== */
classic('advertisement for', 'anuncio de', 'I saw an advertisement for a new phone.', [T.compras]);
cloze('I saw an {{advertisement}} for a new phone on TV.', [T.compras]);
listen('advertisement', 'anuncio', [T.compras]);
classic('can afford (to)', 'poder permitirse', "We can't afford to go on holiday.", [T.compras]);
cloze("We can't {{afford to}} go on holiday this year.", [T.compras]);
order("I can't afford to buy a new car", 'No me puedo permitir comprar un coche nuevo', [T.compras]);
classic('bargain', 'ganga, chollo', 'These shoes were a real bargain.', [T.compras]);
write('ganga, chollo', 'bargain', [T.compras]);
cloze('These shoes were a real {{bargain}} — only €10!', [T.compras]);
classic('demand to (do sth)', 'exigir (hacer algo)', 'He demanded to speak to the manager.', [T.compras]);
cloze('The angry customer {{demanded to}} speak to the manager.', [T.compras]);
classic('be worth a fortune', 'valer una fortuna', 'That painting is worth a fortune.', [T.compras, T.expr]);
cloze('That old painting is {{worth}} a fortune.', [T.compras, T.expr]);
classic('invest (money) in', 'invertir (dinero) en', 'She invested all her savings in property.', [T.compras]);
cloze('She {{invested}} all her savings in property.', [T.compras]);
classic('make a purchase', 'hacer / realizar una compra', 'You can make a purchase online.', [T.compras]);
mc('Which verb goes with "purchase"? You ___ a purchase.', ['make', 'do', 'take', 'have'], 0, [T.compras, T.conf]);
classic('receipt', 'recibo, ticket de compra (la «p» no se pronuncia)', 'Keep the receipt in case you need to return it.', [T.compras]);
write('recibo, ticket de compra', 'receipt', [T.compras]);
listen('receipt', 'recibo, ticket', [T.compras]);
speak('receipt', 'recibo, ticket', [T.compras]);
classic('inquiry / enquiry', 'consulta, petición de información; investigación', 'We received hundreds of inquiries.', [T.compras]);
listen('inquiry', 'consulta', [T.compras]);
classic('a sale on / be on sale', 'rebajas / estar de rebajas, a la venta', "There's a sale on at my favourite shop.", [T.compras]);
cloze("There's a {{sale}} on at my favourite shop — everything is half price.", [T.compras]);

/* ===== Clima ===== */
match([['puddle', 'charco'], ['reservoir', 'embalse'], ['thunder', 'trueno'], ['lightning', 'relámpago, rayo'], ['drizzle', 'llovizna']], [T.clima]);
write('charco', 'puddle', [T.clima]);
write('embalse', 'reservoir', [T.clima, T.paisaje]);
listen('reservoir', 'embalse', [T.clima, T.paisaje]);
speak('reservoir', 'embalse', [T.clima]);
write('trueno', 'thunder', [T.clima]);
write('relámpago, rayo', 'lightning', [T.clima]);
tf('«Lightning» y «lighting» significan lo mismo.', false, '«Lightning» = relámpago, rayo. «Lighting» = iluminación.', [T.clima, T.conf]);
cloze('After the storm, many streets were {{flooded}}.', [T.clima]);
classic('flooded', 'inundado', 'The village was flooded.', [T.clima]);
cloze("It's {{pouring}} with rain — take an umbrella!", [T.clima]);
classic('pouring / heavy rain', 'lluvia torrencial; llover a cántaros', "It's pouring (with rain).", [T.clima]);
cloze("It's only {{drizzling}} — we don't need an umbrella.", [T.clima]);
classic('drizzle', 'llovizna; lloviznar', "It's drizzling.", [T.clima]);
classic('the odd shower', 'algún que otro chubasco', 'Mostly sunny with the odd shower.', [T.clima]);
cloze('Sunny for most of the day, with the {{odd}} shower in the afternoon.', [T.clima]);
classic('weather forecast', 'pronóstico del tiempo', 'Have you seen the weather forecast?', [T.clima]);
cloze("According to the weather {{forecast}}, it'll be sunny tomorrow.", [T.clima]);

/* ===== Paisaje y medio ambiente ===== */
match([['plain', 'llanura'], ['field', 'campo, prado'], ['suburb', 'barrio residencial (a las afueras)'], ['rural area', 'zona rural'], ['urban area', 'zona urbana']], [T.paisaje]);
mc('A large, flat area of land is called a ___.', ['plain', 'field', 'hill', 'valley'], 0, [T.paisaje]);
write('llanura', 'plain', [T.paisaje]);
classic('suburb', 'barrio residencial a las afueras', 'They live in a quiet suburb of London.', [T.paisaje]);
classic('surrounding areas', 'alrededores, zonas de los alrededores', 'The city and the surrounding areas.', [T.paisaje]);
cloze('The festival attracts visitors from the city and the {{surrounding}} areas.', [T.paisaje]);
mc('People who live in the countryside live in a ___ area.', ['rural', 'urban', 'suburb', 'surrounding'], 0, [T.paisaje]);
classic('industrial waste', 'residuos industriales', 'Industrial waste pollutes rivers.', [T.medio]);
classic('rubbish', 'basura (en general)', 'Take the rubbish out, please.', [T.medio, T.conf]);
classic('litter', 'basura tirada en la calle o en lugares públicos', 'There was litter everywhere after the concert.', [T.medio, T.conf]);
mc('Please put your ___ in the bin, not on the beach.', ['litter', 'waste', 'reservoir', 'puddle'], 0, [T.medio, T.conf]);
tf('«Litter» es la basura que la gente tira en la calle o en sitios públicos.', true, 'Exacto. «Rubbish» es la basura en general (la de casa, por ejemplo).', [T.medio, T.conf]);

/* ===== Verbos irregulares de la lista ===== */
forms('to take', 'take', 'took', 'taken');
forms('to bring', 'bring', 'brought', 'brought');
forms('to catch', 'catch', 'caught', 'caught');
forms('to give', 'give', 'gave', 'given');
forms('to set', 'set', 'set', 'set');
forms('to see', 'see', 'saw', 'seen');
forms('to eat', 'eat', 'ate', 'eaten');
forms('to go', 'go', 'went', 'gone');
forms('to make', 'make', 'made', 'made');
forms('to write', 'write', 'wrote', 'written');

/* ===== Añadidas el 19-11-2026 ===== */
classic("it's getting on", 'se está haciendo tarde', "It's getting on — we should go home.", [T.pv, T.expr]);
cloze("We'd better go home now — it's {{getting on}}.", [T.pv, T.expr]);
mc('«It\'s getting on, I should go» — ¿qué significa aquí «getting on»?', ['hacerse tarde', 'llevarse bien', 'subirse (al bus)', 'avanzar en el trabajo'], 0, [T.pv, T.conf]);
mc('«I get on really well with my boss» — ¿qué significa aquí «get on»?', ['llevarse bien', 'hacerse tarde', 'subirse', 'hacerse mayor'], 0, [T.pv, T.conf]);
tf('«It\'s getting on» puede significar «se está haciendo tarde».', true, 'Sí. «Get on» también es «llevarse bien» (get on with sb) y «avanzar» (How are you getting on?).', [T.pv, T.conf]);
order("It takes time to get the hang of it", 'Lleva tiempo pillarle el truco', [T.expr]);

/* ===== Refuerzo (19-11-2026): palabras que solo salían en una tarjeta ===== */
cloze('{{Grill}} the fish for five minutes on each side.', [T.cocina]);
write('asar a la parrilla', 'grill', [T.cocina]);
cloze('{{Fry}} the onions in a little olive oil.', [T.cocina]);
write('freír', 'fry', [T.cocina]);
cloze('{{Mix}} the flour and the sugar in a large bowl.', [T.cocina]);
write('mezclar', 'mix', [T.cocina]);
classic('hob', 'placa, fogones (de la cocina)', 'Put the pan on the hob.', [T.cocina]);
cloze('Put the pan on the {{hob}} and heat the oil.', [T.cocina]);
write('placa, fogones', 'hob', [T.cocina]);
cloze("Would you like a {{soft drink}}? We've got cola and lemonade.", [T.cocina]);
mc('Which of these is a soft drink?', ['lemonade', 'beer', 'wine', 'whisky'], 0, [T.cocina]);
cloze("I don't like {{fizzy}} drinks — they're too sweet and full of gas.", [T.cocina]);
write('con gas (bebida)', 'fizzy', [T.cocina], 'sparkling');
cloze('The factory was fined for dumping industrial {{waste}} into the river.', [T.medio]);
write('residuos industriales', 'industrial waste', [T.medio]);

/* ===== Pistas sutiles para «Completar» (28-11-2026) =====
   Dan el significado y una pista gramatical, pero nunca la palabra en inglés.
   Van aparte (c.hint) para no cambiar el identificador de las tarjetas ya instaladas. */
const HINTS = {
  'Sorry for interrupting — please {{carry on}} with your story.': 'Dos palabras: «seguir, continuar».',
  "I don't feel like cooking tonight. Let's {{eat out}}.": 'Dos palabras: comer o cenar en un restaurante.',
  'He {{gave up}} smoking last year.': 'Dos palabras, en pasado: dejar un hábito.',
  'The children started singing and everyone {{joined in}}.': 'Dos palabras, en pasado: participar en lo que hacen los demás.',
  "We're going for a coffee. Why don't you {{join us}}?": 'Dos palabras: «¿por qué no te vienes con nosotros?».',
  'The player was {{sent off}} after a second yellow card.': 'Dos palabras, participio: lo que hace el árbitro con una roja.',
  "I've decided to {{take up}} yoga this year.": 'Dos palabras: empezar un hobby nuevo.',
  "We're {{staying}} in a small hotel near the beach.": 'Un verbo en -ing: alojarse.',
  'After ten hours on the road, we finally {{reached}} our destination.': 'Un verbo en pasado, sin preposición detrás: llegar a.',
  'We spent the whole day {{sightseeing}} in Rome.': 'Una palabra en -ing: hacer turismo, ver monumentos.',
  'I have {{taken to}} going for a walk every morning.': 'Dos palabras, participio: coger la costumbre de.',
  'The kids {{took to}} their new teacher immediately.': 'Dos palabras, en pasado: coger cariño a alguien.',
  'Can you {{bring back}} some souvenirs from Paris?': 'Dos palabras: traer de vuelta de un viaje.',
  'All the family came to the station to {{see him off}}.': 'Tres palabras, con «him» en medio: despedir a quien se va.',
  'When it started to rain, we {{made for}} the nearest café.': 'Dos palabras, en pasado: dirigirse hacia un sitio.',
  'The police officer signalled to me to {{pull over}}.': 'Dos palabras: apartarse con el coche y parar.',
  'The train {{pulled in}} to the station exactly on time.': 'Dos palabras, en pasado: un tren que llega y se detiene.',
  "I'll {{drop you off}} at the station on my way to work.": 'Tres palabras, con «you» en medio: dejar a alguien en coche.',
  "Go on ahead — I'll {{catch up with}} you in a minute.": 'Tres palabras: alcanzar a alguien que va delante.',
  'What time did you {{get back}} from your trip?': 'Dos palabras: volver, regresar.',
  'We {{set off}} early in the morning to avoid the traffic.': 'Dos palabras; el pasado es igual que el presente: salir de viaje.',
  'We took the wrong road and had to {{turn around}}.': 'Dos palabras: dar la vuelta.',
  "I can't go out tonight — I'm {{up to my eyes}} in work.": 'Expresión de cuatro palabras con una parte de la cara: estar hasta arriba.',
  'You should book your tickets {{in advance}}.': 'Dos palabras: con antelación.',
  '{{Above all}}, remember to enjoy yourself.': 'Dos palabras: sobre todo.',
  'Always keep a torch {{handy}} in case there is a power cut.': 'Un adjetivo: a mano, práctico.',
  'Travelling {{broadens}} the mind.': 'Un verbo con -s: ampliar, abrir (la mente).',
  'British English {{differs from}} American English in many ways.': 'Dos palabras, con -s: diferenciarse de.',
  'I {{ripped}} my jeans on a nail.': 'Un verbo en pasado (con doble consonante): rasgar una tela.',
  "Let's take a ten-minute {{break}}.": 'Un sustantivo: una pausa, un descanso.',
  "Something important has {{come up}}, so I can't make it tonight.": 'Dos palabras, participio: surgir un imprevisto.',
  'If you {{stick to}} the plan, everything will be fine.': 'Dos palabras: ceñirse a, no salirse de.',
  'The film {{turned out}} to be much better than I expected.': 'Dos palabras, en pasado: resultar.',
  "Driving is hard at first, but you'll soon {{get the hang of}} it.": 'Expresión de cuatro palabras: pillarle el truco a algo.',
  '{{Chop}} the onions into small pieces.': 'Una orden: picar, cortar en trocitos.',
  '{{Grate}} some cheese over the pasta.': 'Una orden: lo que haces con el queso y un rallador.',
  "Keep {{stirring}} the sauce so it doesn't burn.": 'Un verbo en -ing: mover la salsa con una cuchara.',
  '{{Whisk}} the eggs and sugar together until light and fluffy.': 'Una orden: batir.',
  "I'm {{baking}} a chocolate cake for her birthday.": 'Un verbo en -ing: hacer en el horno (pasteles, pan).',
  "We're having {{roast}} chicken with potatoes for Sunday lunch.": 'Una palabra: asado al horno.',
  "I'll {{drop in on}} my grandma on the way home.": 'Tres palabras: pasarse a ver a alguien sin avisar.',
  'How are you {{getting on}} with your new flatmate?': 'Dos palabras, en -ing: llevarse (bien o mal) con alguien.',
  "Don't drink that milk — it's {{gone off}}.": 'Dos palabras, participio: estropearse (la comida).',
  "Why don't you {{come round}} for dinner on Saturday?": 'Dos palabras: venir de visita a casa.',
  "You've {{left out}} a word in this sentence.": 'Dos palabras, participio: omitir, saltarse.',
  'I {{ran into}} an old school friend at the supermarket.': 'Dos palabras, en pasado: encontrarse con alguien por casualidad.',
  'The smell of the fish {{put me off}} my dinner.': 'Tres palabras, con «me» en medio: quitar las ganas.',
  'I want to {{try out}} the new Italian restaurant.': 'Dos palabras: probar algo nuevo.',
  'Only five people {{turned up}} for the meeting.': 'Dos palabras, en pasado: aparecer, presentarse.',
  "Relax, we've got {{loads}} of time.": 'Una palabra informal: un montón.',
  'I {{wonder}} why he never called me back.': 'Un verbo: preguntarse.',
  "I've always {{looked up to}} my older sister.": 'Tres palabras, participio: admirar a alguien.',
  'If you make a mistake, just {{cross it out}}.': 'Tres palabras, con «it» en medio: tachar.',
  'Can you {{read out}} your answer to the class?': 'Dos palabras: leer en voz alta.',
  "Please don't {{turn over}} the exam paper until I tell you.": 'Dos palabras: darle la vuelta a la hoja.',
  '{{Write down}} the new words in your notebook.': 'Dos palabras: apuntar, anotar.',
  'I saw an {{advertisement}} for a new phone on TV.': 'Un sustantivo largo: un anuncio.',
  "We can't {{afford to}} go on holiday this year.": 'Dos palabras: poder permitirse (por dinero).',
  'These shoes were a real {{bargain}} — only €10!': 'Un sustantivo: una ganga, un chollo.',
  'The angry customer {{demanded to}} speak to the manager.': 'Dos palabras, en pasado: exigir.',
  'That old painting is {{worth}} a fortune.': 'Una palabra: valer (algo vale mucho).',
  'She {{invested}} all her savings in property.': 'Un verbo en pasado: invertir dinero.',
  "There's a {{sale}} on at my favourite shop — everything is half price.": 'Un sustantivo: rebajas.',
  'After the storm, many streets were {{flooded}}.': 'Un participio: inundado.',
  "It's {{pouring}} with rain — take an umbrella!": 'Un verbo en -ing: llover a cántaros.',
  "It's only {{drizzling}} — we don't need an umbrella.": 'Un verbo en -ing: lloviznar.',
  'Sunny for most of the day, with the {{odd}} shower in the afternoon.': 'Una palabra corta: «algún que otro».',
  "According to the weather {{forecast}}, it'll be sunny tomorrow.": 'Un sustantivo: pronóstico.',
  'The festival attracts visitors from the city and the {{surrounding}} areas.': 'Un adjetivo en -ing: de los alrededores.',
  "We'd better go home now — it's {{getting on}}.": 'Dos palabras, en -ing: se está haciendo tarde.',
  '{{Grill}} the fish for five minutes on each side.': 'Una orden: asar a la parrilla.',
  '{{Fry}} the onions in a little olive oil.': 'Una orden: freír en aceite.',
  '{{Mix}} the flour and the sugar in a large bowl.': 'Una orden: mezclar.',
  'Put the pan on the {{hob}} and heat the oil.': 'Un sustantivo corto: la placa, los fogones.',
  "Would you like a {{soft drink}}? We've got cola and lemonade.": 'Dos palabras: una bebida sin alcohol.',
  "I don't like {{fizzy}} drinks — they're too sweet and full of gas.": 'Un adjetivo: con burbujas.',
  'The factory was fined for dumping industrial {{waste}} into the river.': 'Un sustantivo: residuos.',
};
/* ===== Palabras nuevas (28-11-2026) ===== */
const nueva = (front, back, example, sentence, hint, tags) => {
  classic(front, back, example, tags);
  cloze(sentence, tags);
  HINTS[sentence] = hint;
};
nueva('shallow', 'poco profundo; superficial', 'The river is quite shallow here.', "The children can swim here because the water is very {{shallow}}.", 'Un adjetivo: lo contrario de «profundo».', [T.vocab, T.paisaje]);
nueva('extinct', 'extinto, extinguido', 'Dinosaurs have been extinct for millions of years.', 'Many species could become {{extinct}} if we do nothing.', 'Un adjetivo: que ya no existe ningún ejemplar.', [T.medio, T.vocab]);
nueva('clear up (cleared up)', 'despejarse (el tiempo); aclarar; recoger', 'I hope the weather clears up.', 'It was cloudy in the morning, but it {{cleared up}} after lunch.', 'Dos palabras, en pasado: se despejó.', [T.pv, T.clima]);
nueva('die down', 'amainar, calmarse (viento, tormenta, ruido)', "Let's wait for the wind to die down.", "We'll go out when the storm begins to {{die down}}.", 'Dos palabras: amainar, perder fuerza.', [T.pv, T.clima]);
nueva('call for (calling for)', 'exigir, pedir; requerir', 'Protesters are calling for change.', 'Thousands of people are {{calling for}} a change in the law.', 'Dos palabras, en -ing: exigir públicamente.', [T.pv]);
nueva('face up to', 'afrontar, enfrentarse a (un problema)', "You have to face up to your responsibilities.", "It's time you {{faced up to}} your problems.", 'Tres palabras, en pasado: afrontar.', [T.pv]);
nueva('put out', 'apagar (un fuego, un cigarrillo)', 'Firefighters put out the fire.', 'It took the firefighters two hours to {{put out}} the fire.', 'Dos palabras: apagar las llamas.', [T.pv]);
nueva('call off', 'cancelar, suspender', 'The match was called off.', 'The match was {{called off}} because of the heavy rain.', 'Dos palabras, participio: cancelado.', [T.pv]);
nueva('demonstration', 'manifestación; demostración', 'Thousands joined the demonstration.', 'Thousands of students took part in the {{demonstration}} against the new law.', 'Un sustantivo largo: gente protestando en la calle.', [T.vocab]);
nueva('cut off', 'cortar (la luz, el agua, la llamada); aislar', 'Our electricity was cut off.', 'The village was {{cut off}} by the snow for three days.', 'Dos palabras: quedarse aislado (participio igual que el presente).', [T.pv]);
nueva('do up', 'reformar, arreglar (una casa); abrocharse', "They're doing up an old house.", "They bought an old cottage and they're going to {{do it up}}.", 'Tres palabras, con «it» en medio: reformarla.', [T.pv]);
nueva('get sb down', 'deprimir, desanimar a alguien', 'This weather gets me down.', 'All this grey weather is starting to {{get me down}}.', 'Tres palabras, con «me» en medio: deprimirme.', [T.pv]);
nueva('stand for', 'significar (unas siglas); representar; tolerar', 'What does UN stand for?', 'What do the letters BBC {{stand for}}?', 'Dos palabras: lo que significan unas siglas.', [T.pv]);
nueva('tear down', 'derribar, demoler', 'They tore down the old cinema.', "They're going to {{tear down}} the old factory and build flats.", 'Dos palabras: demoler un edificio.', [T.pv]);
nueva('set in', 'instalarse, empezar y durar (mal tiempo, invierno)', 'The rain has set in for the day.', 'It looks as if the rain has {{set in}} for the whole afternoon.', 'Dos palabras: ha llegado para quedarse.', [T.pv, T.clima]);
nueva('put sth down to', 'atribuir algo a', 'I put his mistakes down to tiredness.', 'She {{put her success down to}} hard work.', 'Cinco palabras, en pasado, con «her success» en medio: atribuir.', [T.pv]);
nueva('under the weather', 'pachucho, un poco enfermo', "I'm feeling under the weather.", "I won't go to work today; I'm feeling a bit {{under the weather}}.", 'Expresión de tres palabras relacionada con el tiempo: encontrarse mal.', [T.expr]);
nueva('have a good / bad effect on', 'tener un efecto bueno / malo en', 'Exercise has a good effect on your mood.', 'Lack of sleep can {{have a bad effect on}} your health.', 'Cinco palabras: perjudicar.', [T.expr]);
nueva('cause a bad / good effect on', 'causar un efecto malo / bueno en (lo más natural: «have an effect on»)', 'Pollution has a bad effect on wildlife.', 'Smoking has a very bad {{effect}} on your lungs.', 'Un sustantivo: «efecto» (ojo, no es el verbo «affect»).', [T.expr, T.conf]);
nueva('take / have a look (at)', 'echar un vistazo (a)', 'Can you have a look at this?', 'Could you {{have a look}} at my essay before I hand it in?', 'Tres palabras: echar un vistazo.', [T.expr]);
nueva('take a long time to', 'tardar mucho en', 'It took a long time to get there.', 'It {{took a long time}} to find a parking space.', 'Cuatro palabras, en pasado: se tardó mucho.', [T.expr]);
nueva('a waste of time', 'una pérdida de tiempo', 'That meeting was a waste of time.', 'Waiting for him was {{a waste of time}}; he never came.', 'Cuatro palabras: no sirvió para nada.', [T.expr]);
nueva('in sight of', 'a la vista de', 'We camped in sight of the sea.', 'At last we were {{in sight of}} the coast.', 'Tres palabras: ya se podía ver.', [T.expr]);
nueva('lose control of', 'perder el control de', 'He lost control of the car.', 'The driver {{lost control of}} the car on the icy road.', 'Tres palabras, en pasado: no pudo dominar el coche.', [T.expr]);
nueva('come to an end', 'llegar a su fin, terminar', 'All good things come to an end.', 'The summer holidays have {{come to an end}}.', 'Cuatro palabras, participio: terminar.', [T.expr]);
nueva('run over', 'atropellar', 'He was run over by a bus.', 'Be careful crossing the road or you could get {{run over}}.', 'Dos palabras: lo que puede hacerte un coche.', [T.pv]);
nueva('keep up (with)', 'seguir el ritmo; mantener', "Slow down, I can't keep up!", "You're walking so fast that I can't {{keep up}} with you.", 'Dos palabras: ir al mismo ritmo.', [T.pv]);
nueva('make for (= contribuir a)', 'contribuir a, dar como resultado (además de «dirigirse a»)', 'Good communication makes for a happy team.', 'Regular breaks {{make for}} better concentration.', 'Dos palabras: dar como resultado.', [T.pv]);

write('poco profundo', 'shallow', [T.vocab]);
write('extinto', 'extinct', [T.medio]);
write('manifestación', 'demonstration', [T.vocab], 'protest');
write('pachucho, un poco enfermo', 'under the weather', [T.expr]);
write('una pérdida de tiempo', 'a waste of time', [T.expr], 'waste of time');
mc('The concert was ___ because the singer was ill.', ['called off', 'called for', 'put out', 'cut off'], 0, [T.pv, T.conf]);
mc('«This job is getting me down» significa…', ['me está desanimando', 'me está despidiendo', 'me está cansando la espalda', 'me está gustando'], 0, [T.pv]);
mc('What does «call for» mean in «The report calls for urgent action»?', ['exige', 'cancela', 'telefonea', 'aplaza'], 0, [T.pv]);
match([['put out', 'apagar'], ['call off', 'cancelar'], ['tear down', 'derribar'], ['run over', 'atropellar'], ['keep up', 'seguir el ritmo']], [T.pv]);
match([['die down', 'amainar'], ['clear up', 'despejarse'], ['set in', 'instalarse (mal tiempo)'], ['cut off', 'cortar, aislar'], ['stand for', 'significar']], [T.pv]);
order('The meeting was a complete waste of time', 'La reunión fue una completa pérdida de tiempo', [T.expr]);
forms('to tear', 'tear', 'tore', 'torn');
forms('to stand', 'stand', 'stood', 'stood');
forms('to lose', 'lose', 'lost', 'lost');
forms('to cut', 'cut', 'cut', 'cut');
forms('to keep', 'keep', 'kept', 'kept');

for (const c of cards) if (c.type === 'cloze') {
  c.hint = HINTS[c.d.text];
  if (!c.hint) console.log('SIN PISTA:', c.d.text);
  const ans = c.d.text.match(/\{\{(.+?)\}\}/)[1].toLowerCase();
  if (ans.split(/\s+/).some(w => w.length > 2 && c.hint.toLowerCase().includes(w))) console.log('LA PISTA REVELA:', c.d.text, '→', c.hint);
}

// Identificador estable de cada tarjeta para poder añadir solo las nuevas a un mazo ya instalado
const crypto = require('crypto');
cards.forEach(c => { c.lid = crypto.createHash('md5').update(c.type + JSON.stringify(c.d)).digest('hex').slice(0, 12); });
const deck = { app: 'flashcards-deck', v: 1, name: 'Inglés B2', emoji: '🇬🇧', color: '#5e5ce6', lang: 'en-US', cards };
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/ingles-b2.json', JSON.stringify(deck, null, 1));
{ // actualiza solo la entrada de este mazo en el índice de la Biblioteca
  const idxFile = out + '/index.json';
  const idx = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : [];
  const entry = { file: 'ingles-b2.json', name: deck.name, emoji: deck.emoji, desc: 'Phrasal verbs, viajes, cocina, clima, compras…', count: cards.length };
  const i = idx.findIndex(x => x.file === entry.file);
  if (i >= 0) idx[i] = entry; else idx.push(entry);
  fs.writeFileSync(idxFile, JSON.stringify(idx, null, 1));
}
const byType = cards.reduce((a, c) => (a[c.type] = (a[c.type] || 0) + 1, a), {});
console.log(cards.length, JSON.stringify(byType));
// comprobaciones
for (const c of cards) {
  if (c.type === 'cloze' && (c.d.text.match(/\{\{/g) || []).length !== 1) console.log('CLOZE!', c.d.text);
  if (c.type === 'mc' && !(c.d.a >= 0 && c.d.a < c.d.opts.length)) console.log('MC!', c.d.q);
}
