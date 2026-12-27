'use strict';
// ===================== EMPIRE CLANDESTIN — DONNÉES DU JEU =====================
// Tout est fictif : gangs, quartiers, personnages. Les prix sont des estimations pour le jeu.
const VERSION = 1, START_YEAR = window.MEGA ? MEGA.y0 : 2027, NSLOT = 3;
const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const SEASON = [0.93, 0.94, 0.98, 1, 1.03, 1.07, 1.09, 1.07, 1, 1, 0.98, 1.06];

// ---------- Les produits ----------
// t = panier moyen (€), f = part du prix d'achat, pk = clients servis avec un kilo, h = chaleur, r = grade minimum, dg = danger pour les clients
const PRODS = {
  shit:  {n: 'Shit',  e: '🟫', c: '#8a5a34', t: 30, f: 0.40, pk: 200,  h: 0.9, r: 0, dg: 0.1, d: 'Le classique. Petite marge, grosse file d’attente.'},
  beuh:  {n: 'Beuh',  e: '🌿', c: '#4f9a4a', t: 35, f: 0.44, pk: 240,  h: 0.9, r: 0, dg: 0.1, d: 'Les clients sont prêts à payer un peu plus. Et à discuter beaucoup plus.'},
  cbd:   {n: 'CBD',   e: '🍃', c: '#86b86a', t: 18, f: 0.42, pk: 260,  h: 0,   r: 0, dg: 0,   d: 'Légal. Oui, légal. Personne n’y croit, surtout pas Vasseur.'},
  champi:{n: 'Champis', e: '🍄', c: '#c98d5a', t: 32, f: 0.34, pk: 420, h: 0.7, r: 1, dg: 0.5, d: 'Artistes, randonneurs, étudiants en philo. Ils reviennent changés.'},
  proto: {n: 'Proto', e: '🎈', c: '#e8b04a', t: 25, f: 0.36, pk: 90,   h: 0.8, r: 1, dg: 1.1, d: 'Des ballons, des rires, et des jambes qui ne suivent plus.'},
  ecsta: {n: 'Ecsta', e: '💊', c: '#e0559a', t: 30, f: 0.29, pk: 800,  h: 1.0, r: 1, dg: 1.0, d: 'Le week-end, les festivals, les soirées. Et parfois les pompiers.'},
  coke:  {n: 'Coke',  e: '❄️', c: '#9db4c8', t: 60, f: 0.46, pk: 1000, h: 1.3, r: 2, dg: 0.9, d: 'Le plus gros billet. Les plus gros ennuis aussi.'},
  keta:  {n: 'Kéta',  e: '🐴', c: '#6f8fd6', t: 40, f: 0.35, pk: 700,  h: 1.0, r: 2, dg: 1.2, d: 'Clientèle de soirée, malaises réguliers.'},
  mmc:   {n: '3-MMC', e: '🧪', c: '#b07ad6', t: 38, f: 0.30, pk: 900,  h: 1.1, r: 2, dg: 1.5, d: 'Un chiffre, trois lettres, et des gens qui ne dorment plus.'},
  hero:  {n: 'Héro',  e: '🕳️', c: '#6b4a3a', t: 40, f: 0.40, pk: 800,  h: 1.6, r: 3, dg: 2.4, d: 'Ça rapporte et ça détruit. Même tes gars baissent les yeux.'},
  maison:{n: 'Création maison', e: '✨', c: '#f07a24', t: 44, f: 0.30, pk: 600, h: 1.2, r: 2, dg: 1.2, d: 'Sortie de ton labo. Personne d’autre n’en a. Personne ne sait trop ce que c’est.'}
};
const PKEYS = Object.keys(PRODS);
const NEWP = ['cbd', 'champi', 'proto', 'mmc', 'maison'];   // une carte trop longue divise un peu la file
// nom d’un produit au milieu d’une phrase : « du shit », mais « du CBD »
const pn = k => /[A-Z]{2}/.test(PRODS[k].n) || k === 'maison' ? PRODS[k].n : PRODS[k].n.toLowerCase();
const PRIXS = [[0.8, 'Cassé'], [0.9, 'Bas'], [1, 'Normal'], [1.15, 'Haut'], [1.3, 'Salé']];
const COUPES = [
  {n: 'Pure', d: 'Clients fidèles, bonnes notes.', q: 0, v: 1},
  {n: 'Allongée', d: '+25 % de quantité, mais ça se sent.', q: -14, v: 1.25},
  {n: 'Charcutée', d: '+60 % de quantité. Des clients vont finir à l’hôpital.', q: -32, v: 1.6}
];

// ---------- Les terrains ----------
// base = clients/mois, cap = capacité max, crew = petites mains, p = mise de départ, fx = frais, x = exposition aux flics, bk = panier
const KINDS = {
  coin:  {n: 'Coin de rue',            e: '🚏', base: 215,   cap: 300,   crew: 2,  p: 4000,   fx: 150,   x: 0.6,  bk: 1,    r: 0, d: 'Un banc, une sacoche, deux gars. Tout le monde a commencé là.',
          mix: {shit: 0.6, beuh: 0.42, ecsta: 0.05, coke: 0.05, keta: 0.02, hero: 0.02, cbd: 0.1, champi: 0.03, proto: 0.06, mmc: 0.01, maison: 0.04}},
  hall:  {n: 'Hall d’immeuble',        e: '🏢', base: 900,   cap: 1250,  crew: 6,  p: 22000,  fx: 900,   x: 1,    bk: 1,    r: 1, d: 'Chaises pliantes, digicode cassé, odeur de grec.',
          mix: {shit: 0.5, beuh: 0.36, ecsta: 0.07, coke: 0.2, keta: 0.04, hero: 0.09, cbd: 0.08, champi: 0.05, proto: 0.09, mmc: 0.03, maison: 0.05}},
  livr:  {n: 'Centrale de livraison',  e: '🛵', base: 1350,  cap: 1900,  crew: 8,  p: 65000,  fx: 2500,  x: 0.55, bk: 1.12, r: 1, d: 'Des téléphones qui sonnent et des scooters partout. Peu visible, bons paniers.',
          mix: {shit: 0.28, beuh: 0.4, ecsta: 0.12, coke: 0.36, keta: 0.1, hero: 0.02, cbd: 0.07, champi: 0.09, proto: 0.06, mmc: 0.09, maison: 0.09}},
  soir:  {n: 'Réseau de soirées',      e: '🪩', base: 720,   cap: 1000,  crew: 5,  p: 125000,  fx: 4000,  x: 0.5,  bk: 1.55, r: 2, d: 'Clubs, villas, vestiaires VIP. Des clients qui ne regardent pas les prix.',
          mix: {shit: 0.05, beuh: 0.12, ecsta: 0.5, coke: 0.55, keta: 0.28, hero: 0, cbd: 0.01, champi: 0.12, proto: 0.22, mmc: 0.24, maison: 0.24}},
  four:  {n: 'Gros four',              e: '🏰', base: 4800,  cap: 6600,  crew: 26, p: 400000, fx: 7000,  x: 1.7,  bk: 1,    r: 2, d: 'File d’attente, barrage de caddies, menu peint sur le mur. Une vraie boutique.',
          mix: {shit: 0.46, beuh: 0.32, ecsta: 0.06, coke: 0.24, keta: 0.04, hero: 0.13, cbd: 0.05, champi: 0.04, proto: 0.09, mmc: 0.04, maison: 0.06}},
  super: {n: 'Supermarché',            e: '🏬', base: 14000, cap: 19000, crew: 70, p: 2600000, fx: 24000, x: 2.7,  bk: 1.02, r: 4, d: 'Trois files, un drive, un parking. Les flics ont leur propre place.',
          mix: {shit: 0.44, beuh: 0.32, ecsta: 0.08, coke: 0.26, keta: 0.05, hero: 0.12, cbd: 0.06, champi: 0.05, proto: 0.08, mmc: 0.05, maison: 0.06}}
};
const KIND_ORDER = ['coin', 'hall', 'livr', 'soir', 'four', 'super'];

// ---------- Les villes (p = clientèle, pol = pression des flics) et leurs quartiers inventés ----------
const CITIES = {
  paris:      {n: 'Paris',            p: 1.45, pol: 1.25, q: ['Les Tours Molles', 'La Dalle Cosmique', 'Cité Jupiter', 'Le Clos Pantoufle', 'Les Trois Caddies', 'La Grande Équerre', 'Le Canal Mort', 'La Porte des Brumes']},
  marseille:  {n: 'Marseille',        p: 1.4,  pol: 1.2,  q: ['Les Boulons', 'La Crevette', 'Les Soucoupes', 'Le Cabanon Rouge', 'Cité Cosmonaute', 'La Butte aux Mouettes', 'Les Ricochets']},
  lyon:       {n: 'Lyon',             p: 1.2,  pol: 1.05, q: ['Les Escargots', 'La Tour Penchée', 'Le Cube', 'Les Passages', 'La Friche']},
  toulouse:   {n: 'Toulouse',         p: 1.12, pol: 1,    q: ['Le Grille-Pain', 'Les Violettes Grises', 'La Piste 7', 'Le Patio']},
  lille:      {n: 'Lille',            p: 1.15, pol: 1.05, q: ['Les Dominos', 'La Brique', 'Le Hangar à Moules', 'Les Terrils']},
  bordeaux:   {n: 'Bordeaux',         p: 1.08, pol: 0.98, q: ['Les Bouchons', 'Le Quai aux Chats', 'La Cuve', 'Les Arpèges']},
  nice:       {n: 'Nice',             p: 1.08, pol: 1.1,  q: ['Les Pamplemousses', 'Le Palmier Tordu', 'La Corniche Basse', 'Les Transats']},
  nantes:     {n: 'Nantes',           p: 1.05, pol: 0.98, q: ['L’Éléphant Gris', 'La Marelle', 'Les Caisses Vides']},
  strasbourg: {n: 'Strasbourg',       p: 1,    pol: 1,    q: ['Les Cigognes Noires', 'La Passerelle', 'Les Écluses']},
  montpellier:{n: 'Montpellier',      p: 1.05, pol: 0.98, q: ['Les Toboggans', 'La Fausse Plage', 'Les Cerfs-Volants']},
  rennes:     {n: 'Rennes',           p: 0.98, pol: 0.95, q: ['Le Parapluie', 'La Rotonde Cassée', 'Les Marées']},
  grenoble:   {n: 'Grenoble',         p: 1,    pol: 1.02, q: ['Le Téléphérique', 'Les Marmottes', 'La Cuvette']},
  dijon:      {n: 'Dijon',            p: 0.86, pol: 0.92, q: ['La Moutarderie', 'Le Petit Rempart']},
  clermont:   {n: 'Clermont-Ferrand', p: 0.86, pol: 0.9,  q: ['Les Pneus', 'Le Volcan Éteint', 'La Fontaine']},
  valence:    {n: 'Valence',          p: 0.82, pol: 0.88, q: ['Le Nougat Dur', 'Les Abricotiers', 'La Gare Routière']},
  lehavre:    {n: 'Le Havre',         p: 0.92, pol: 1,    q: ['Les Conteneurs', 'La Jetée', 'Le Phare Éteint']}
};
const CKEYS = Object.keys(CITIES);

// ---------- Les gangs rivaux ----------
const GANGS = {
  turbo:   {n: 'Les Cousins Turbo',         c: 'les Cousins Turbo',       e: '🛵', col: '#e0701a', pow: 52, ci: ['marseille', 'montpellier'],            d: 'Huit cousins, neuf scooters. Personne ne pose la question.'},
  bonne:   {n: 'La Famille Bonnemaison',    c: 'la Famille Bonnemaison',  e: '🫖', col: '#a8324a', pow: 58, ci: ['lyon', 'valence'],                     d: 'Vieille famille, nappes blanches. On sort les petits-fours, puis les menaces.'},
  syndic:  {n: 'Le Syndicat',               c: 'le Syndicat',             e: '📋', col: '#c23b2e', pow: 64, ci: ['paris', 'lehavre'],                    d: 'Congés payés, tickets resto, mutuelle. Personne ne démissionne jamais.'},
  marq:    {n: 'La Marquise',               c: 'la Marquise',             e: '💅', col: '#c2409a', pow: 60, ci: ['paris', 'nice'],                       d: 'Elle a commencé avec un salon de beauté. Elle a toujours le salon.'},
  huitre:  {n: 'Le Cartel des Huîtres',     c: 'le Cartel des Huîtres',   e: '🦪', col: '#4d8a94', pow: 46, ci: ['bordeaux', 'nantes'],                  d: 'Des ostréiculteurs qui ont élargi leur gamme.'},
  jumeaux: {n: 'Les Jumeaux Carillon',      c: 'les Jumeaux Carillon',    e: '🔔', col: '#b8860b', pow: 50, ci: ['lille'],                               d: 'Ils ne sont d’accord sur rien, sauf sur toi.'},
  fantom:  {n: 'Les Fantômes du 13ᵉ étage', c: 'les Fantômes',            e: '👻', col: '#6f7585', pow: 48, ci: ['strasbourg', 'paris'],                 d: 'Personne n’a jamais vu leur chef. Eux non plus.'},
  zen:     {n: 'Le Cercle Zen',             c: 'le Cercle Zen',           e: '🧘', col: '#3f9a7a', pow: 45, ci: ['toulouse', 'montpellier'],             d: 'Un prof de yoga et quarante élèves très, très loyaux.'},
  dock:    {n: 'Les Dockers',               c: 'les Dockers',             e: '⚓', col: '#2f6fae', pow: 56, ci: ['lehavre', 'marseille', 'nantes'],      d: 'Le port, c’est chez eux. Le reste, c’est en projet.'},
  chasse:  {n: 'Les Chasseurs du Dimanche', c: 'les Chasseurs',           e: '🦌', col: '#7a8a2e', pow: 40, ci: ['clermont', 'dijon'],                   d: 'Gilets orange, 4x4 et barbecue obligatoire.'},
  karao:   {n: 'La Bande à Karaoké',        c: 'la Bande à Karaoké',      e: '🎤', col: '#8a55c0', pow: 42, ci: ['rennes', 'lille'],                     d: 'Ils chantent avant chaque embrouille. Faux.'},
  papys:   {n: 'Le Gang des Papys',         c: 'le Gang des Papys',       e: '🧓', col: '#8b7560', pow: 44, ci: ['nice', 'grenoble'],                    d: 'Moyenne d’âge 74 ans. Ils ont tout leur temps et plus rien à perdre.'},
  edel:    {n: 'Les Edelweiss',             c: 'les Edelweiss',           e: '🏔️', col: '#5a7fb8', pow: 43, ci: ['grenoble', 'valence', 'strasbourg'],   d: 'Ils bloquent les routes au chasse-neige.'}
};
const GKEYS = Object.keys(GANGS);

// ---------- Les fournisseurs ----------
// x = prix, q = qualité, max = kilos par mois, r = grade minimum
const SUPS = {
  josette: {n: 'Mamie Josette',         e: '👵', g: 'f', p: ['beuh', 'cbd'],           x: 0.95, q: 66, max: 5,    r: 0, d: '72 ans, une véranda, la main verte. Te paie en confiture aussi.'},
  loulou:  {n: 'Loulou la Valise',      e: '🧳', g: 'h', p: ['shit', 'beuh', 'cbd'],   x: 1.02, q: 52, max: 30,   r: 0, d: 'Toujours pressé, toujours en retard.'},
  morue:   {n: 'Le Capitaine Morue',    e: '⚓', g: 'h', p: ['shit', 'beuh', 'proto'], x: 0.86, q: 60, max: 250,  r: 1, d: 'Ancien pêcheur. Le bateau sent toujours le poisson, et c’est voulu.'},
  cachou:  {n: 'DJ Cachou',             e: '🎧', g: 'h', p: ['ecsta', 'keta', 'mmc'],  x: 1,    q: 64, max: 20,   r: 1, d: 'Parle très fort. Même au téléphone. Surtout au téléphone.'},
  bergere: {n: 'Bérengère la Bergère',  e: '🐑', g: 'f', p: ['champi', 'cbd'],         x: 0.96, q: 74, max: 40,   r: 1, d: 'Douze moutons, un alpage, et des cueillettes dont elle ne parle pas.'},
  gege:    {n: 'Gégé Ballon',           e: '🎈', g: 'h', p: ['proto'],                 x: 0.95, q: 60, max: 400,  r: 1, d: 'Ancien animateur d’anniversaires. Il sait encore faire le caniche.'},
  baronne: {n: 'La Baronne',            e: '🎩', g: 'f', p: ['coke'],                  x: 1,    q: 80, max: 40,   r: 2, d: 'Un titre de noblesse, des dettes de jeu et un avion privé.'},
  sourire: {n: 'Docteur Sourire',       e: '🦷', g: 'h', p: ['keta', 'hero', 'ecsta', 'mmc'], x: 0.94, q: 70, max: 60,   r: 3, d: 'Ancien dentiste. Il sourit tout le temps, c’est ça le problème.'},
  brouil:  {n: 'Monsieur Brouillard',   e: '🌫️', g: 'h', p: PKEYS.filter(k => k !== 'maison'), x: 0.74, q: 84, max: 6000, r: 4, d: 'Personne n’a jamais vu son visage. Il connaît le tien.'}
};

// ---------- Les planques ----------
const STASH = [
  {n: 'Sous ton lit',             e: '🛏️', cap: 4,     p: 0,       r: 0},
  {n: 'Une cave',                 e: '🚪', cap: 30,    p: 4000,    r: 0},
  {n: 'Un box au fond d’un parking', e: '🅿️', cap: 150, p: 22000,  r: 1},
  {n: 'Un appart sans histoire',  e: '🏠', cap: 700,   p: 95000,   r: 2},
  {n: 'Un entrepôt',              e: '🏭', cap: 5000,  p: 480000,  r: 3},
  {n: 'Le bunker',                e: '🛡️', cap: 60000, p: 3500000, r: 4}
];

// ---------- L'équipe proche ----------
const ROLES = {
  ger:    {n: 'Gérant',              nf: 'Gérante',               e: '🗂️', sal: 900,  d: 'Tient un terrain à ta place : meilleures notes, moins de pertes'},
  guet:   {n: 'Chef des guetteurs',  nf: 'Cheffe des guetteurs',  e: '👀', sal: 1700, d: 'Moins de descentes, et une alerte avant qu’elles tombent'},
  secu:   {n: 'Gros bras',           nf: 'Garde du corps',        e: '🥊', sal: 1900, d: 'Ta force : quartiers, embrouilles, protection'},
  chauf:  {n: 'Pilote',              nf: 'Pilote',                e: '🏎️', sal: 2000, d: 'Tes convois passent mieux'},
  compta: {n: 'Comptable',           nf: 'Comptable',             e: '🧮', sal: 2600, d: 'Blanchit plus, prend moins au passage'},
  nego:   {n: 'Négociateur',         nf: 'Négociatrice',          e: '🗣️', sal: 2100, d: 'Fournisseurs moins chers, gangs plus calmes'},
  nourr:  {n: 'Nourrice',            nf: 'Nourrice',              e: '🗝️', sal: 1500, d: 'Garde la planque : tu perds beaucoup moins en cas de perquisition'},
  atel:   {n: 'Chef d’atelier',      nf: 'Cheffe d’atelier',      e: '🧑‍🌾', sal: 2300, d: 'Fait tourner la serre et le labo : meilleure qualité, moins de pannes'}
};
const RKEYS = Object.keys(ROLES);

// ---------- Les grades du patron (r = respect) ----------
const RG = [
  {n: 'Petit dealer',      e: '🧢', r: 0},
  {n: 'Dealer installé',   e: '👟', r: 60},
  {n: 'Chef de quartier',  e: '📿', r: 230},
  {n: 'Caïd',              e: '😎', r: 750},
  {n: 'Baron',             e: '🎩', r: 2200},
  {n: 'Parrain',           e: '👑', r: 5600},
  {n: 'Légende',           e: '🗿', r: 14000}
];
const RG_UP = ['', 'les halls, les centrales de livraison, l’ecsta et les embrouilles de quartier', 'les gros fours, les soirées, la coke, les alliances et les façades sérieuses', 'l’héro, les pays étrangers et un ami à la mairie', 'les supermarchés, la vente en gros, Monsieur Brouillard et ton propre cartel', 'les gangs qui bossent pour toi, les sociétés géantes et la banque privée', 'plus rien. Au-dessus, il ne reste que Don Aurelio'];

// ---------- Monter dans un réseau (s = paye en liquide, min = mois au poste d'avant, rel = confiance du boss) ----------
const RANKS = [
  {n: 'Guetteur',        nf: 'Guetteuse',       e: '👀', s: 1500,  min: 0,  sk: 0,  rel: 0,  d: 'Tu regardes. Tu cries. Tu recommences.'},
  {n: 'Rabatteur',       nf: 'Rabatteuse',      e: '👋', s: 2000,  min: 3,  sk: 9,  rel: 45, d: 'Tu guides les clients et tu gères la file.'},
  {n: 'Charbonneur',     nf: 'Charbonneuse',    e: '💼', s: 3200,  min: 4,  sk: 15, rel: 50, d: 'La sacoche, c’est toi. Les risques aussi.'},
  {n: 'Ravitailleur',    nf: 'Ravitailleuse',   e: '🎒', s: 4600,  min: 5,  sk: 22, rel: 55, d: 'Tu ne dois jamais être en retard. Jamais.'},
  {n: 'Gérant de four',  nf: 'Gérante de four', e: '🗂️', s: 7500,  min: 6,  sk: 31, rel: 60, d: 'Planning, caisse, embrouilles : tout remonte à toi.'},
  {n: 'Lieutenant',      nf: 'Lieutenante',     e: '🎖️', s: 14500, min: 8,  sk: 42, rel: 66, d: 'Plusieurs terrains, et des gens qui se taisent quand tu parles.'},
  {n: 'Bras droit',      nf: 'Bras droit',      e: '🤝', s: 30000, min: 10, sk: 54, rel: 74, d: 'Juste derrière le boss. Assez près pour voir la sortie.'}
];

// ---------- Les façades (cap = argent blanchi par mois, com = commission, inc = bénéfice légal) ----------
const FRONTS = {
  barber: {n: 'Barber shop',                    e: '💈', p: 25000,    cap: 7000,    inc: 700,    r: 0, d: 'Douze fauteuils, deux clients, une caisse pleine.'},
  cbd:    {n: 'Boutique de CBD',                e: '🍃', p: 38000,    cap: 10500,   inc: 1000,   r: 0, d: 'Tout est légal dedans. C’est ça qui rend Vasseur folle.'},
  epic:   {n: 'Épicerie de nuit',               e: '🏪', p: 55000,    cap: 15000,   inc: 1500,   r: 1, d: 'Ouverte quand tout est fermé. Pratique.'},
  kebab:  {n: 'Kebab',                          e: '🥙', p: 80000,    cap: 21000,   inc: 2400,   r: 1, d: 'Officiellement, tu vends 900 kebabs par jour.'},
  lavage: {n: 'Station de lavage',              e: '🚿', p: 130000,   cap: 36000,   inc: 3600,   r: 1, d: 'Même quand il pleut, le carnet est complet.'},
  salle:  {n: 'Salle de boxe',                  e: '🥊', p: 240000,   cap: 65000,   inc: 5500,   r: 2, d: 'Ça occupe les jeunes, et ça occupe la caisse.'},
  label:  {n: 'Label de rap',                   e: '🎙️', p: 420000,   cap: 110000,  inc: 9000,   r: 2, d: 'Un disque d’or, trois disques de plomb.'},
  boite:  {n: 'Boîte de nuit',                  e: '🪩', p: 750000,   cap: 200000,  inc: 17000,  r: 3, d: 'Beaucoup de liquide, très peu de lumière.'},
  burger: {n: 'Resto « Empire Fast-Food »',     e: '🍔', p: 1100000,  cap: 290000,  inc: 30000,  r: 3, d: 'Le burger est très bon. Personne ne regarde les comptes.'},
  hotel:  {n: 'Hôtel',                          e: '🏨', p: 3200000,  cap: 800000,  inc: 75000,  r: 4, d: 'Complet toute l’année. Demande aux chambres vides.'},
  foot:   {n: 'Club de foot de National',       e: '⚽', p: 7500000,  cap: 1900000, inc: 90000,  r: 4, d: 'La buvette fait 40 000 € par match. Ils sont 200 au stade.'},
  immo:   {n: 'Groupe immobilier',              e: '🏗️', p: 16000000, cap: 4200000, inc: 330000, r: 5, d: 'Tu rénoves les tours où tu as grandi.'},
  banque: {n: 'Banque privée « Empire Bancaire »', e: '🏦', p: 60000000, cap: 18000000, inc: 1300000, r: 5, d: 'Le guichet le plus discret du pays. Il est à toi.'}
};
const LAVN = [[0, 'Rien'], [0.5, 'Un peu'], [1, 'Normal'], [1.6, 'À fond']];

// ---------- Améliorations du réseau ----------
const UPG = {
  compt:  {n: 'Compteuses à billets',     e: '🧾', p: 9000,    r: 0, d: 'Moins d’argent qui s’évapore entre la sacoche et toi.'},
  cams:   {n: 'Des yeux partout',         e: '📹', p: 45000,   r: 1, d: 'Descentes −25 %.'},
  tel:    {n: 'Messagerie maison',        e: '📵', p: 80000,   r: 1, d: 'Le dossier monte 15 % moins vite.'},
  scoot:  {n: 'Flotte de scooters',       e: '🛵', p: 140000,  r: 2, d: 'Livraison et soirées : +15 % de clients.'},
  ecran:  {n: 'Sociétés écrans',          e: '🗄️', p: 320000,  r: 2, d: 'Dossier −25 %, façades +30 % de capacité.'},
  clini:  {n: 'Une clinique amie',        e: '🩺', p: 550000,  r: 3, d: 'Risque de mort divisé par deux, tes gars reviennent plus vite.'},
  quai:   {n: 'Un quai au port',          e: '🚢', p: 2600000, r: 4, d: 'Produits −12 %, convois deux fois plus gros.'},
  studio: {n: 'Un média à toi',           e: '📺', p: 5000000, r: 5, d: 'La chaleur retombe 30 % plus vite. C’est fou comme on parle peu de toi.'}
};

// ---------- L'étranger (cost = ticket d'entrée, pot = points de vente max, rate = prix, pol = flics, ch = produit moins cher) ----------
const COUNTRIES = {
  be: {n: 'Belgique',        e: '🇧🇪', m: 'eu', cost: 260000,   pot: 34,  rate: 1,    pol: 0.9,  op: 'La Confrérie des Parasols', oe: '⛱️'},
  nl: {n: 'Pays-Bas',        e: '🇳🇱', m: 'eu', cost: 420000,   pot: 40,  rate: 0.95, pol: 1,    ch: 'ecsta', op: 'Les Tulipes Noires', oe: '🌷'},
  es: {n: 'Espagne',         e: '🇪🇸', m: 'eu', cost: 550000,   pot: 65,  rate: 0.92, pol: 0.95, ch: 'beuh', op: 'Los Flamencos', oe: '🦩'},
  ma: {n: 'Maroc',           e: '🇲🇦', m: 'eu', cost: 650000,   pot: 38,  rate: 0.6,  pol: 1.25, ch: 'shit', op: 'Les Gants Blancs', oe: '🧤'},
  it: {n: 'Italie',          e: '🇮🇹', m: 'eu', cost: 850000,   pot: 68,  rate: 0.98, pol: 1.05, op: 'I Gondolieri', oe: '🛶'},
  de: {n: 'Allemagne',       e: '🇩🇪', m: 'eu', cost: 1100000,  pot: 90,  rate: 1.05, pol: 1.05, op: 'L’Équipe de Nuit', oe: '🌙'},
  uk: {n: 'Royaume-Uni',     e: '🇬🇧', m: 'eu', cost: 1600000,  pot: 90,  rate: 1.28, pol: 1.1,  op: 'The Umbrella Club', oe: '☂️'},
  co: {n: 'Colombie',        e: '🇨🇴', m: 'wo', cost: 3000000,  pot: 36,  rate: 0.55, pol: 1.1,  ch: 'coke', op: 'Los Colibríes', oe: '🐦'},
  ae: {n: 'Émirats',         e: '🇦🇪', m: 'wo', cost: 3500000,  pot: 22,  rate: 2.3,  pol: 1.6,  op: 'Le Club des Tours', oe: '🏙️'},
  us: {n: 'États-Unis',      e: '🇺🇸', m: 'wo', cost: 8000000,  pot: 260, rate: 1.5,  pol: 1.35, op: 'The Parking Lot Boys', oe: '🅿️'},
  jp: {n: 'Japon',           e: '🇯🇵', m: 'wo', cost: 6500000,  pot: 55,  rate: 2.4,  pol: 1.7,  op: 'Les Grues de Papier', oe: '🕊️'},
  au: {n: 'Australie',       e: '🇦🇺', m: 'wo', cost: 9000000,  pot: 60,  rate: 2.7,  pol: 1.5,  op: 'Les Koalas de Nuit', oe: '🐨'}
};

// ---------- Vie perso ----------
const HOMES = {
  mere:    {n: 'Chez ta mère',         e: '🏠', r: 0,     buy: 0,        h: 0},
  coloc:   {n: 'Coloc',                e: '🛋️', r: 480,   buy: 0,        h: 1},
  studio:  {n: 'Studio',               e: '🏢', r: 650,   buy: 115000,   h: 1.5},
  t3:      {n: 'Appart T3',            e: '🏬', r: 1150,  buy: 265000,   h: 2.5},
  maison:  {n: 'Pavillon avec jardin', e: '🏡', r: 1900,  buy: 420000,   h: 3.5},
  villa:   {n: 'Villa avec piscine',   e: '🏝️', r: 5200,  buy: 1400000,  h: 5},
  pent:    {n: 'Penthouse',            e: '🌆', r: 14000, buy: 5500000,  h: 6},
  chateau: {n: 'Château à la campagne', e: '🏰', r: 32000, buy: 14000000, h: 7}
};
const HOME_ORDER = Object.keys(HOMES);
// fl = ça se voit (chaleur)
const CARS = {
  pied:     {n: 'À pied et en bus',          e: '🚌', p: 0,      u: 30,   r: 0,  fl: 0},
  scoot:    {n: 'Scooter',                   e: '🛵', p: 2200,   u: 60,   r: 1,  fl: 0},
  cab:      {n: 'Citadine cabossée',         e: '🚗', p: 3800,   u: 130,  r: 1,  fl: 0},
  compacte: {n: 'Compacte allemande',        e: '🚘', p: 32000,  u: 330,  r: 3,  fl: 1},
  suv:      {n: 'SUV aux vitres teintées',   e: '🚙', p: 78000,  u: 620,  r: 5,  fl: 2},
  berline:  {n: 'Berline noire',             e: '🚘', p: 135000, u: 950,  r: 7,  fl: 2},
  sport:    {n: 'Sportive',                  e: '🏎️', p: 230000, u: 1500, r: 10, fl: 4},
  super:    {n: 'Supercar jaune poussin',    e: '🐥', p: 560000, u: 3000, r: 14, fl: 6}
};
const CAR_ORDER = Object.keys(CARS);
const LUX = {
  chaine:  {n: 'Chaîne en or',            e: '📿', p: 6000,     u: 0,      r: 2,  fl: 1},
  montre:  {n: 'Montre hors de prix',     e: '⌚', p: 18000,    u: 0,      r: 3,  fl: 1},
  tigre:   {n: 'Un tigre nommé Câlin',    e: '🐅', p: 90000,    u: 2600,   r: 6,  fl: 4},
  tableau: {n: 'Tableau de maître',       e: '🖼️', p: 260000,   u: 300,    r: 5,  fl: 0},
  yacht:   {n: 'Yacht',                   e: '🛥️', p: 3400000,  u: 30000,  r: 12, fl: 5},
  jet:     {n: 'Jet privé',               e: '✈️', p: 19000000, u: 150000, r: 18, fl: 6}
};
const VACS = [
  {n: 'Camping avec les potes d’enfance', e: '⛺', p: 600,   s: 18},
  {n: 'Une semaine au bled ou au village', e: '🧺', p: 1500, s: 26},
  {n: 'Deux semaines sous les cocotiers', e: '🌴', p: 5500,  s: 36},
  {n: 'Palace, chaussons et silence',     e: '🏙️', p: 15000, s: 42},
  {n: 'Île privée, téléphone éteint',     e: '🏝️', p: 95000, s: 55}
];
const EDU = {
  bac:   {n: 'Le bac en candidat libre',         e: '📗', p: 200,  m: 9,  mal: 7,  d: 'Ta mère l’encadre avant même les résultats.'},
  bts:   {n: 'BTS MCO',                          e: '🎓', p: 900,  m: 20, mal: 12, req: 'bac', d: 'Marges, stocks, clients : tu connais déjà la moitié du programme.'},
  droit: {n: 'Licence de droit à distance',      e: '⚖️', p: 1200, m: 24, mal: 12, req: 'bac', d: 'Au tribunal, ta défense gagne 15 points.'},
  educ:  {n: 'Diplôme d’éducateur',              e: '🧡', p: 600,  m: 14, mal: 8,  d: 'Une vraie porte de sortie, si un jour tu la veux.'}
};
const LEGIT = [
  {k: 'burger', n: 'Équipier chez Empire Fast-Food', e: '🍔', s: 1450, d: 'Tablier rouge, casquette jaune, conscience tranquille.'},
  {k: 'livre',  n: 'Livreur (de vraies pizzas)',     e: '🍕', s: 1500, d: 'Les clients ouvrent sans regarder par le judas.'},
  {k: 'salle',  n: 'Coach en salle de boxe',         e: '🥊', s: 1800, d: 'Tu apprends aux autres à se tenir droit.'},
  {k: 'educ',   n: 'Éducateur de quartier',          e: '🧡', s: 2050, need: 'educ', d: 'Tu repères les petits qui traînent. Tu sais à quoi ça ressemble.'},
  {k: 'mco',    n: 'Manager dans le commerce',       e: '📊', s: 2600, need: 'bts',  d: 'Les stocks, les plannings, les ventes. Légalement, cette fois.'},
  {k: 'droit',  n: 'Juriste dans une association',   e: '⚖️', s: 2700, need: 'droit', d: 'Tu défends des gens qui te ressemblent.'}
];

// ---------- Les avocats ----------
const LAWS = [
  {n: 'Un commis d’office',        s: 0,     t: 18, d: 'Il a 41 dossiers et une cravate de travers.'},
  {n: 'Maître Pluvier',            s: 1500,  t: 40, d: 'Consciencieuse. Lit vraiment les pages.'},
  {n: 'Maître Ovide Lerouge',      s: 6000,  t: 62, d: 'Trouve des vices de forme dans une recette de cuisine.'},
  {n: 'Cabinet Tempête & Fils',    s: 25000, t: 84, d: 'Quand ils entrent, le procureur range ses affaires.'}
];

// ---------- L'enquête ----------
const DST = [
  {n: 'Inconnu au bataillon',       d: 'La brigade ne sait même pas que tu existes.', v: 0},
  {n: 'Un nom dans un carnet',      d: 'On a parlé de toi. Rien de concret.', v: 15},
  {n: 'Surveillance',               d: 'Une camionnette « Plomberie Express » est garée en bas depuis neuf jours.', v: 34},
  {n: 'Sur écoute',                 d: 'Ton téléphone fait un petit clic bizarre.', v: 52},
  {n: 'Perquisition imminente',     d: 'La juge a signé des papiers. Ça sent le bélier.', v: 70},
  {n: 'Mandat d’arrêt',             d: 'Ils arrivent.', v: 87}
];

// ---------- Noms, visages, caractères ----------
const PRENOMS_H = ['Yanis','Kévin','Enzo','Bryan','Karim','Hugo','Nathan','Moussa','Théo','Rayan','Jordan','Sofiane','Maxime','Ibrahim','Dylan','Adam','Florian','Samir','Loïc','Ethan','Bilal','Tony','Steven','Marius','Ruben','Gaël','Ismaël','Victor','Antoine','Malik','Johan','Sacha'];
const PRENOMS_F = ['Samia','Inès','Léa','Chloé','Sarah','Jessica','Manon','Yasmine','Camille','Nadia','Océane','Emma','Lina','Aïcha','Clara','Kenza','Laura','Mélissa','Fatou','Julie','Sabrina','Anaïs','Zoé','Cindy','Assia','Marion','Leïla','Morgane','Solène','Tiphaine'];
const NOMS = ['Martin','Benali','Dubois','Diallo','Moreau','Haddad','Petit','Lefebvre','Traoré','Garcia','Roux','Mercier','Bensaïd','Fontaine','Leroy','Nguyen','Barbier','Kaci','Lambert','Rousseau','Faure','Da Silva','Cissé','Girard','Morel','Sanchez','Le Goff','Vasseur-Petit','Marchand','Belkacem'];
const SURNOMS = ['le Muet','Bricolage','Double-Mètre','la Fusée','Ticket','Pantoufle','le Notaire','Mayo','Boussole','Tonnerre','la Puce','Gyrophare','Casse-Noix','Wi-Fi','le Prof','Moquette','Turbulence','Café-Crème','le Chat','Virgule','Bagarre','Cousin','Radar','Chausson'];
const FACES_H = ['👨🏻','👨🏽','👨🏾','👨🏿','🧔🏻','🧔🏽','👱🏼‍♂️','👨🏼'];
const FACES_F = ['👩🏻','👩🏽','👩🏾','👩🏿','👱🏼‍♀️','👩🏼','👩🏻‍🦰','👩🏽‍🦱'];
// like : ce qui marche avec eux, dans l'ordre [humour, écoute, franchise, motivation]
const TRAITS = [
  {k: 'muet',    n: 'Le discret',         nf: 'La discrète',         d: 'Trois mots par jour. Les flics détestent ça.', like: [-1, 1, 1, 0], dos: -0.35},
  {k: 'bavard',  n: 'Le bavard',          nf: 'La bavarde',          d: 'Raconte tout, à tout le monde, avec les mains.', like: [2, 1, -2, 0], dos: 0.5},
  {k: 'fetard',  n: 'Le fêtard',          nf: 'La fêtarde',          d: 'Connaît tous les videurs par leur prénom.', like: [2, 0, -2, 1], loy: -0.2},
  {k: 'nerveux', n: 'Le nerveux',         nf: 'La nerveuse',         d: 'Démarre au quart de tour. Parfois avant.', like: [0, 2, -2, 1], force: 4, heat: 0.5},
  {k: 'malin',   n: 'Le malin',           nf: 'La maligne',          d: 'A toujours une idée d’avance, et un œil sur la porte.', like: [1, -1, 2, 0]},
  {k: 'fidele',  n: 'Le fidèle',          nf: 'La fidèle',           d: 'Ferait n’importe quoi pour toi. C’est émouvant et inquiétant.', like: [0, 2, 1, 1], loy: 0.7},
  {k: 'flambeur',n: 'Le flambeur',        nf: 'La flambeuse',        d: 'Première paye, première montre. Fausse.', like: [2, -1, -1, 1], heat: 0.8},
  {k: 'gourmand',n: 'Le gratteur',        nf: 'La gratteuse',        d: 'Il manque toujours un billet de vingt.', like: [1, 0, -2, 0], skim: 1},
  {k: 'maman',   n: 'Le fils à sa maman', nf: 'La fille à sa maman', d: 'Rentre à 19 h pour le dîner, quoi qu’il arrive.', like: [0, 2, -1, 1], loy: 0.2},
  {k: 'philo',   n: 'Le philosophe',      nf: 'La philosophe',       d: 'Se demande si la came existe vraiment.', like: [1, 2, 1, -1]},
  {k: 'supers',  n: 'Le superstitieux',   nf: 'La superstitieuse',   d: 'Ne bosse pas les vendredis 13, ni à côté d’un chat.', like: [0, 1, -1, 2]},
  {k: 'parano',  n: 'Le parano',          nf: 'La parano',           d: 'Voit des flics partout. Une fois sur trois, à raison.', like: [-2, 2, 1, 0], raid: -0.05},
  {k: 'coeur',   n: 'Le cœur tendre',     nf: 'Le cœur tendre',      d: 'Un mètre quatre-vingt-quinze et pleure devant les dessins animés.', like: [1, 2, -1, 1], loy: 0.3},
  {k: 'influ',   n: 'L’influenceur',      nf: 'L’influenceuse',      d: 'Filme tout. TOUT.', like: [1, 0, -1, 2], dos: 0.3, heat: 0.4},
  {k: 'ambi',    n: 'L’ambitieux',        nf: 'L’ambitieuse',        d: 'Veut ta place. Le dit en souriant.', like: [-1, 0, 2, 1], loy: -0.4},
  {k: 'pro',     n: 'Le carré',           nf: 'La carrée',           d: 'Tableurs, étiquettes, ponctualité. Un trésor.', like: [-1, 0, 2, 1], loy: 0.1}
];
const HOBS = {foot: ['le foot', '⚽'], manga: ['les mangas', '📚'], rap: ['écrire des textes', '🎤'], muscu: ['la muscu', '🏋️'], cuisine: ['la cuisine', '👨‍🍳'], jeux: ['les jeux vidéo', '🎮'], moto: ['les motos', '🏍️'], peche: ['la pêche', '🎣'], tricot: ['le tricot', '🧶'], echecs: ['les échecs', '♟️'], chiens: ['les chiens', '🐕'], plantes: ['les plantes vertes', '🪴']};
const DREAMS = {maison: ['acheter une maison à sa mère', '🏡'], resto: ['ouvrir un vrai resto', '🍽️'], loin: ['partir très loin', '🌍'], famille: ['fonder une famille', '👶'], argent: ['ne plus jamais compter', '💸'], etudes: ['reprendre ses études', '🎓'], calme: ['dormir une nuit entière', '😴'], respect: ['qu’on retienne son nom', '🏆']};

// ---------- Actus ----------
const SHOCKS = [
  {t: 'Saisie record dans un port : quatre tonnes de coke partent en fumée. Littéralement.', f: () => mkShock('coke', 1.4, 5)},
  {t: 'La pluie ravage les récoltes : le shit se fait rare, les prix grimpent.', f: () => mkShock('shit', 1.32, 5)},
  {t: 'Un été sans nuages : la beuh déborde de partout, les prix s’écroulent.', f: () => mkShock('beuh', 0.72, 5)},
  {t: 'Festival géant tout l’été : la demande d’ecsta explose.', f: () => { mkShock('ecsta', 1.12, 4); S.mk.ecsta.dem = 1.45; }},
  {t: 'Surproduction mondiale : la coke n’a jamais été aussi peu chère.', f: () => mkShock('coke', 0.7, 6)},
  {t: 'Opération « Place nette » : des cars de CRS dans toutes les grandes villes.', f: () => { S.eco.crs = 3; S.heat = clamp(S.heat + 10); }},
  {t: 'Le nouveau ministre promet « la fin du trafic en 90 jours ». Le précédent avait dit 60.', f: () => { S.eco.crs = 2; }},
  {t: 'Grève dans la police : les commissariats tournent au ralenti.', f: () => { S.eco.grv = 3; }},
  {t: 'La crise frappe fort : les paniers des clients maigrissent.', f: () => { S.eco.conf = clamp(S.eco.conf - 0.1, 0.8, 1.2); }},
  {t: 'La France gagne la Coupe du monde : trois semaines de fête sans dormir.', f: () => { S.eco.conf = clamp(S.eco.conf + 0.12, 0.8, 1.2); }},
  {t: 'La kéta fait la une après une vague de malaises en club : contrôles partout.', f: () => { mkShock('keta', 1.25, 4); S.mk.keta.dem = 0.75; }},
  {t: 'Un réseau rival démantelé à l’étranger : le shit voyage mal, tout le monde attend.', f: () => mkShock('shit', 1.2, 3)}
];
const NEWS = [
  'Un guetteur s’endort sur sa chaise : la brigade passe devant lui, le salue, et repart avec tout.',
  'Une mamie de 81 ans fait fuir un gang entier à coups de cabas.',
  'Un dealer oublie son téléphone au commissariat. Il revient le chercher.',
  'Le mur du quartier repeint pour la 14ᵉ fois : « on commence à avoir la technique », dit la mairie.',
  'Un chien des stups prend sa retraite. Il aurait refusé la médaille.',
  'Les huissiers saisissent une supercar jaune poussin : « on la voyait de loin ».',
  'Une série sur les réseaux de drogue renouvelée pour une 9ᵉ saison. Les vrais jugent ça « pas crédible ».',
  'Des centaines de caddies disparaissent chaque mois. Les supermarchés savent où, mais n’osent pas.',
  'Un maire promet des bancs neufs. Le lendemain, ils sont occupés jusqu’à 3 h du matin.',
  'Un livreur livre la mauvaise commande au juge du 4ᵉ étage. Procès lundi.',
  'Une étude rappelle que la plupart des petits vendeurs gagnent moins que le SMIC une fois leurs dettes payées.',
  'Les urgences alertent : les malaises liés à des produits coupés ont doublé cette année.',
  'Trois frères s’associent, se fâchent, se dénoncent. La mère demande qu’on les mette dans la même cellule.',
  'Une épicerie de nuit déclare vendre 6 000 paquets de chewing-gum par jour. Le fisc mâche l’info.',
  'Un ancien caïd devenu boulanger : « le réveil est le même, mais je dors mieux ».',
  'Une association ouvre un local de boxe au pied des tours : 90 inscrits le premier soir.',
  'La brigade des stups recrute : horaires impossibles, café froid, « ambiance familiale ».',
  'Un touriste demande son chemin à un guetteur. Il est accompagné jusqu’à son hôtel.',
  'Un rappeur affirme dans une chanson avoir tout arrêté. Les enquêteurs l’écoutent en boucle.',
  'Un drone de surveillance abattu par une pantoufle. L’enquête piétine.'
];

// ---------- Avis des clients (note, texte) ----------
const AVIS = {
  5: ['Accueil au top, file fluide, je recommande.', 'Le gérant m’a tenu la porte de l’ascenseur. L’ascenseur marche !', 'Rapide, poli, discret. On se croirait à la pharmacie.', 'Ils ont une carte de fidélité. UNE CARTE DE FIDÉLITÉ.', 'Le guetteur m’a dit bonne soirée. J’ai failli pleurer.'],
  4: ['Bon produit, chaise un peu bancale.', 'Très pro. Musique trop forte.', 'Bien, mais mettez une poubelle.', 'Service nickel, vendeur un peu bavard.', 'Rien à dire, sauf l’odeur du hall.'],
  3: ['Correct. Sans plus. Comme ma vie.', 'Vingt minutes d’attente sous la pluie.', 'Le parasol, c’est pour les clients ou pour vous ?', 'Ça dépanne.', 'On m’a appelé « chef » onze fois.'],
  2: ['J’ai connu mieux en face.', 'La qualité baisse, le prix non.', 'Le vendeur mangeait un grec pendant la transaction.', 'File interminable, zéro sourire.', 'Même le chien avait l’air déçu.'],
  1: ['Arnaque. J’ai payé pour de l’origan.', 'Je suis tombé malade. Plus jamais.', 'Fermé par la police pendant que j’étais dedans.', 'On m’a rendu la monnaie en jetons de caddie.', 'Zéro étoile si je pouvais.']
};

// ---------- Succès ----------
const ACH = [
  ['paie', '💶', 'Première enveloppe', 'Toucher ta première paye'], ['monte', '⬆️', 'Un étage au-dessus', 'Monter en grade dans un réseau'], ['gerant', '🗂️', 'Les clés du four', 'Devenir gérant de four'],
  ['bras', '🤝', 'Dans l’ombre du boss', 'Devenir bras droit'], ['trone', '🪑', 'La chaise est à toi', 'Prendre la place de ton boss'], ['boss', '🧢', 'Ton propre nom', 'Créer ton réseau'],
  ['t3', '🏢', 'Trois adresses', 'Tenir 3 terrains'], ['t10', '🏙️', 'Ça s’étend', 'Tenir 10 terrains'], ['t25', '🌃', 'Partout à la fois', 'Tenir 25 terrains'], ['four', '🏰', 'Grande surface', 'Ouvrir un gros four'], ['super', '🏬', 'Promo sur tout', 'Ouvrir un supermarché'],
  ['ville', '🗺️', 'Maire de l’ombre', 'Contrôler tous les quartiers d’une ville'], ['gang', '🏳️', 'Il n’en reste qu’un', 'Faire tomber un gang rival'], ['paix', '🕊️', 'La paix des braves', 'Mettre fin à une guerre en négociant'], ['allie', '🤜', 'Main dans la main', 'Conclure une alliance'],
  ['etr', '🌍', 'Passeport tamponné', 'T’implanter à l’étranger'], ['monde', '🛰️', 'Fuseaux horaires', 'Être présent dans 6 pays'], ['gros', '📦', 'Grossiste', 'Lancer la vente en gros'],
  ['lave', '🧼', 'Plus blanc que blanc', 'Blanchir ton premier argent'], ['clin', '🍔', 'Univers étendu', 'Posséder « Empire Fast-Food »'], ['banque', '🏦', 'La boucle est bouclée', 'Posséder « Empire Bancaire »'],
  ['m1', '💰', 'Millionnaire', 'Fortune de 1 M€'], ['m100', '💎', 'Trop riche pour dormir', 'Fortune de 100 M€'], ['b1', '🤑', 'Milliardaire', 'Fortune de 1 Md€'],
  ['caid', '😎', 'Caïd', 'Atteindre le grade de caïd'], ['parrain', '👑', 'Parrain', 'Atteindre le grade de parrain'], ['legende', '🗿', 'Légende', 'Atteindre le grade ultime'],
  ['prison', '🔒', 'Ombre et béton', 'Faire un séjour en prison'], ['relaxe', '⚖️', 'Relaxé', 'Gagner ton procès'], ['evade', '🌙', 'La belle', 'T’évader'], ['cavale', '🏃', 'Courant d’air', 'Survivre à une cavale'],
  ['guet', '👀', 'Œil de lynx', 'Faire 90 ou plus au guet'], ['gofast', '🏎️', 'Pied au plancher', 'Finir un convoi sans une rayure'], ['avis', '⭐', 'Cinq étoiles', 'Un terrain noté 4,6 ou plus'],
  ['samu', '🚑', 'Quelqu’un de bien', 'Rester auprès d’un client en danger'], ['mere', '🌷', 'Bon fils, bonne fille', 'Relation avec ta mère à 95'], ['petit', '🎒', 'Pas lui', 'Éloigner un gamin du hall'],
  ['love', '💘', 'Cœur pris', 'Être en couple'], ['mariage', '💍', 'Oui, je le veux', 'Te marier'], ['parent', '👶', 'Parent', 'Avoir un enfant'], ['tigre', '🐅', 'Câlin', 'Adopter un tigre. Mauvaise idée.'], ['bac', '📗', 'Mention passable', 'Avoir ton bac'],
  ['range', '🌅', 'Rangé des voitures', 'Quitter le milieu'], ['clean', '🧡', 'La vraie vie', 'Tenir deux ans rangé'], ['heir', '🧬', 'Dynastie', 'Continuer avec ton héritier'], ['kevin', '🫂', 'Client numéro un', 'Aider Kévin à s’en sortir'], ['disque', '🎙️', 'Disque d’or', 'Produire un album qui cartonne'],
  ['marque', '🏷️', 'Marque déposée', 'Lancer ta première marque'], ['atelier', '🌱', 'Fait maison', 'Ouvrir ta serre ou ton labo'], ['creation', '✨', 'Signé toi', 'Sortir ta propre création du labo'], ['client', '🧡', 'Un client en moins', 'Aider un habitué à s’en sortir'],
  ['marin', '⚓', 'Pied marin', 'Finir un convoi en mer sans un choc'], ['lacets', '🏔️', 'Roi des lacets', 'Finir la montagne sans toucher la barrière'], ['soiree', '🌙', 'Physionomiste', 'Faire 90 ou plus à la soirée'], ['voisins', '🪴', 'Voisin de l’année', 'Un terrain à 90 de voisinage'],
  ['nego', '🤝', 'Langue d’or', 'Un accord à 90 ou plus avec un chef'], ['manches', '🥊', 'Trois à zéro', 'Gagner une guerre sans perdre une manche'], ['judas', '🗡️', 'Trente deniers', 'Trahir un allié'], ['infil', '🕵️', 'Six mois sous un faux nom', 'Garder un infiltré six mois chez un rival'],
  ['bras', '🤝', 'Deuxième téléphone', 'Nommer un bras droit'], ['razzia', '🏴', 'Table rase', 'Prendre cinq quartiers d’un seul coup'], ['valise', '🧳', 'La grosse valise', 'Racheter un gang entier'], ['cles', '🗝️', 'Clés en main', 'Ouvrir plusieurs terrains d’un seul coup'], ['nuit', '🌃', 'La grande nuit', 'Prendre tout le pays en une nuit'],
  ['clan', '🃏', 'Ton banc dans la cour', 'Rejoindre un clan en prison'], ['nouilles', '🍜', 'Baron des nouilles', 'Avoir 100 paquets de nouilles'],
  ['cartel', '👑', 'Une clairière et un âne', 'Fonder ton cartel'], ['tonne', '⚖️', 'Ça commence à peser', 'Vendre une tonne en un mois'], ['moitie', '🌓', 'Un gramme sur deux', 'Tenir la moitié du marché mondial'], ['monde80', '🌍', 'La planète entière', 'Tenir 80 % du marché mondial'],
  ['paysE', '🏴', 'Un pays dans la poche', 'Avoir un pays entier à toi'], ['pays5', '🗺️', 'Collectionneur', 'Avoir cinq pays entiers à toi'], ['vassal', '👊', '« Patron »', 'Un gang bosse pour toi'], ['couronne', '🦜', 'Le genou à terre', 'Un cartel bosse pour toi'], ['seul', '♟️', 'Seul au sommet', 'Les cinq cartels bossent pour toi'],
  ['chats', '🐈', 'Brigade féline', 'Engager quarante chats'], ['chasseur', '🐀', 'Dératiseur', 'Faire 90 ou plus à la chasse aux rats'], ['geant', '🏢', 'Conseil d’administration', 'Acheter une société géante'], ['holding', '🏙️', 'Tout est légal', 'Posséder toutes les sociétés géantes'],
  ['folie', '🎡', 'Personne n’en a besoin', 'Faire une première folie'], ['hippo', '🦛', 'Il a un avocat', 'Ouvrir ton zoo'], ['xanadu', '🏛️', 'Trop, c’est bien', 'Faire huit folies'], ['mecene', '💛', 'Ruban coupé', 'Financer un grand chantier'], ['dette', '💶', 'Un petit virement', 'Payer une part de la dette du pays'],
  ['elu', '🎗️', 'Mains serrées', 'Gagner une élection'], ['presid', '🦚', 'Chers compatriotes', 'Devenir président ou présidente'], ['classe', '📈', 'Dans le classement', 'Entrer chez les plus riches du milieu'], ['podium', '🥉', 'Sur le podium', 'Entrer dans les trois premiers'],
  ['mois18', '💸', 'Comme en 1989', 'Brasser 1,8 milliard en un mois'], ['legende30', '🌹', 'Adieu, Jardinier', 'Dépasser la fortune de Don Aurelio'],
  ['mono', '🎯', 'Monomaniaque', 'Ne plus vendre qu’une seule came'], ['refer', '🏅', 'Je vais chez toi', 'Devenir la référence d’une came'], ['roispe', '👑', 'Une seule chose, mais bien', 'Devenir roi ou reine de ta came'], ['tisane', '🍃', 'Infusion royale', 'Devenir roi ou reine du CBD'],
  ['nemvu', '🕯️', 'Un visage, enfin', 'Découvrir qui t’en veut'], ['nemruin', '💥', 'Table rase', 'Ruiner ton grand ennemi'], ['nemtaule', '🔒', 'Tout sauf ton nom', 'Envoyer ton grand ennemi en taule'], ['nemasso', '🤝', 'Deux chaises', 'T’associer avec ton grand ennemi'],
  ['taupe', '🕳️', 'Bien vu', 'Démasquer une taupe dans ton équipe'], ['unani', '🙌', 'Cinq mains levées', 'Convaincre tout le jury'],
  ['jackpot', '🎰', 'Le seul stand ouvert', 'Fournir tout le monde pendant une pénurie'], ['celnul', '🔎', 'Affaire classée', 'Faire retomber une cellule de 60 à presque rien'], ['veste', '🧥', 'Retourner sa veste', 'Changer de spécialité']
];
