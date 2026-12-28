'use strict';
// ===================== MONTER EN GRADE, AU MÉRITE : les textes. Le même fichier dans tous les Empire =====================
// {R} le rival, {M} le mentor, {a|b} homme ou femme pour le joueur, [a/b] pour le rival
// bu : la convocation, en bas de l'échelle puis en haut. no : les surnoms, du premier grade au dernier
const MTX = {
  gens: {
    ff: {m: ['Josiane', 'f', 'trente ans de drive, connaît tout le monde'], r: ['Kylian', 'h', 'il repasse sa casquette']},
    cla: {m: ['Tonton Momo', 'h', 'il a vu passer six boss'], r: ['Sacha', 'h', 'il sourit avant de parler']},
    pla: {m: ['Solange', 'f', 'l’accueil de Monopole, donc le vrai pouvoir'], r: ['Côme', 'h', 'il dit « le game » en réunion']},
    noc: {m: ['Dédé', 'h', 'le vestiaire, depuis le disco'], r: ['Brandon', 'h', 'même ses biceps ont un agent']},
    ban: {m: ['Monsieur Delorme', 'h', 'il tutoie la moitié du siège'], r: ['Charles-Édouard', 'h', 'il a un porte-documents en réunion Zoom']},
    mec: {m: ['Marcelle', 'f', 'la compta, elle signe les chèques'], r: ['Steeve', 'h', 'il a sa propre visseuse, avec son nom']},
    sap: {m: ['Madame Berthe', 'f', 'les retouches, elle a cousu le tailleur de la DRH'], r: ['Ophélie', 'f', 'elle plie un pull en deux secondes']},
    agr: {m: ['Raymonde', 'f', 'la maire du village, elle joue aux cartes avec Gérard'], r: ['Tanguy', 'h', 'le neveu, il a un drone et des idées']},
    piz: {m: ['Nonna Pina', 'f', 'personne ne lui dit non'], r: ['Fabio', 'h', 'il s’appelle Fabien']},
    imm: {m: ['Maître Vasseur', 'h', 'le notaire, il sait qui vend avant tout le monde'], r: ['Jessica', 'f', 'elle sourit aussi au téléphone']},
    mma: {m: ['Rachid', 'h', 'il tient l’accueil et la vérité'], r: ['Tonio', 'h', 'il s’entraîne devant le miroir, surtout devant']},
    mil: {m: ['Perrin', 'h', 'le plus ancien de la compagnie, il connaît le colonel depuis le lycée'], r: ['Delmas', 'h', 'son père est général']}
  },
  bu: {
    ff: ['Le bureau du directeur sent la frite froide. Il a sorti la chaise qui ne grince pas. « Tes chiffres, je les ai lus deux fois. La deuxième, c’était pour le plaisir. »', 'Une salle de réunion, une vraie, avec des viennoiseries. Personne n’y touche. « On a regardé qui tenait la maison. On a trouvé un nom. »'],
    cla: ['On te fait monter au sixième, sans ascenseur. Le boss mange une clémentine. « T’es à l’heure, tu comptes juste, tu parles pas. J’ai cherché le piège. »', 'La table basse, le canapé en cuir, la télé sans le son. « Les autres me racontent des histoires. Toi, tu m’apportes des chiffres. »'],
    pla: ['Édouard de Saint-Flair t’a fait appeler. Par ton prénom. Le bon. « Asseyez-vous. Pas là. Là. »', 'Le dernier étage, la moquette qui étouffe tout. « Vos résultats font du bruit. Ici, c’est rare. »'],
    noc: ['Après la fermeture, les chaises sont sur les tables. Le patron en a descendu une pour toi. « Assieds-toi. C’est pas grave. Enfin, si. »', 'Le carré VIP, vide, lumières allumées. On voit toutes les taches. « Voilà ce que je vois, moi. Et je vois que tu tiens la boutique. »'],
    ban: ['Un bureau vitré, un dossier à ton nom. Il est mince, et tout est surligné en vert. « On ne surligne jamais en vert, ici. »', 'Trois costumes, une carafe d’eau, un silence cher. « Vos chiffres parlent. Nous avons donc décidé de nous taire. »'],
    mec: ['Le chef t’attend devant la vitre du bureau. Il s’essuie les mains depuis cinq minutes. Elles sont propres. « Tes voitures ne reviennent pas. J’ai vérifié. »', 'Un étage que l’ascenseur annonce avec une petite musique. « On a mis vos résultats au mur. Puis on a enlevé les autres. »'],
    sap: ['Derrière la réserve, entre deux portants. « Tes ventes, je les ai recomptées. J’espérais m’être trompée. J’avais juste. »', 'La grande table du siège, un croquis au milieu. « Il nous faut quelqu’un qui sache plier et décider. »'],
    agr: ['Gérard a éteint le tracteur. C’est sa façon de dire que c’est important.', 'La cuisine, la toile cirée, deux verres. Gérard a sorti le bon papier.'],
    piz: ['Le four ronronne. On t’a mis une assiette. Personne ne met jamais d’assiette pour quelqu’un, sauf pour annoncer quelque chose.', 'Une salle avec un écran, et sur l’écran, ta courbe. Elle monte. Quelqu’un a dessiné une petite pizza au bout.'],
    imm: ['Une table de chantier, ou de vente, c’est la même. Bancale. « Tu fais le boulot de deux personnes. On va te payer comme une et demie. »', 'Le plus bel appartement du catalogue. Il est vide. « On te reçoit ici pour que tu comprennes l’ambiance. »'],
    mma: ['Le patron est assis sur le bord du tapis, en chaussettes. « Depuis que t’es là, les gants sont rangés par paires. Tu te rends compte ? »', 'Le bureau au-dessus de la salle. On entend les sacs. « Tu l’entends, ce bruit ? C’est une salle pleine. C’est toi. »'],
    mil: ['« Entrez. Repos. » Le capitaine a ta fiche sous les yeux. Il la retourne, pour voir s’il y a un piège derrière.', 'Un couloir ciré, une porte double, un drapeau. « Votre dossier est ennuyeux. Tout y est excellent. »']
  },
  no: {
    ff: ['Zéro Rab', 'Le Chrono', 'Mille Couverts', 'La Pointeuse', 'Monsieur Drive|Madame Drive'],
    cla: ['Compte Rond', 'Pas de Vagues', 'La Montre', 'Le Coffre', 'Dernier Étage'],
    pla: ['Première Écoute', 'Bonne Oreille', 'Disque Dur', 'Le Métronome', 'Triple Platine'],
    noc: ['Première Ronde', 'L’Œil de la File', 'Carnet Plein', 'Minuit Pile', 'La Clé de la Nuit'],
    ban: ['Le Guichet Rapide', 'Virgule Juste', 'Taux Fixe', 'Le Coupon', 'Triple A'],
    mec: ['Zéro Retour', 'Clé de 10', 'Premier Tour', 'Le Banc d’Essai', 'Haut Régime'],
    sap: ['Pli Parfait', 'Le Bon Miroir', 'Cent Vingt pour Cent', 'Fil d’Or', 'Haute Couture'],
    agr: ['Lève-Tôt', 'Sillon Droit', 'Bonne Récolte', 'La Grande Moisson', 'Bras Droit de Gérard'],
    piz: ['Pâte Fine', 'Trente Minutes', 'Le Bon Four', 'Double Fournée', 'La Part du Lion'],
    imm: ['Clés en Main', 'Porte Ouverte', 'Gros Œuvre', 'Le Dernier Étage', 'Pierre de Taille'],
    mma: ['Gants Rangés', 'Premier Round', 'Garde Haute', 'Les Cinq Rounds', 'Coin Rouge'],
    mil: ['Lit au Carré', 'Pas Cadencé', 'Première Ligne', 'Tenue Impeccable', 'Plein Galon']
  },
  // le rival passe devant
  vol: [
    ['{R} a la place', 'Le nom de {R} est sur la porte. L’étiquette est encore chaude. Ses chiffres étaient meilleurs que les tiens. Tu as demandé à les voir. Ils étaient vraiment meilleurs.'],
    ['Un pot, sans toi', 'On trinque dans la salle du fond. {R} fait un discours. Tu es cité{|e} : « Merci à celles et ceux qui m’ont laissé passer. »'],
    ['Le mail de 18 h 02', '« Nous avons le plaisir de vous annoncer… » Tu lis jusqu’au nom. C’est {R}. [Il/Elle] avait la meilleure note. Tu fermes le mail. Tu le rouvres.']
  ],
  av: [
    ['Le petit bureau', '« Je ne vais pas te faire un dessin. » On te fait un dessin. C’est une courbe. Elle descend.'],
    ['Un mot dans ton casier', 'Pas de signature. Juste ta note, entourée en rouge, et un point d’interrogation. Il est grand.'],
    ['Entre deux portes', '« Tout va bien, chez toi ? » Ce n’est pas une question. C’est le dernier avertissement gentil.']
  ],
  ba: [
    ['Une marche plus bas', 'On t’a repris le badge avec beaucoup de délicatesse. L’ancien t’attendait dans un tiroir. Personne ne l’avait jeté.'],
    ['On réorganise', 'Il y a un nouvel organigramme. Ton nom a glissé d’une ligne. « C’est provisoire. » Le document est plastifié.']
  ],
  // le service à rendre au mentor
  dette: [
    ['{M} passe te voir. « Tu te souviens que je t’ai donné un coup de main ? » {M} a apporté une chaise. C’est long.', 'Son neveu cherche du travail. Le neveu attend derrière. Il a mis une cravate sur un pull.', ['Prendre le neveu sous ton aile', 'Il a cassé trois choses. Il a réparé la quatrième. {M} te sourit dans les couloirs.']],
    ['Un mot de {M}, plié en quatre : « C’est le moment. » Aucune autre explication.', '{M} déménage samedi. Cinquième étage. Le piano est « presque léger ».', ['Porter le piano', 'Il n’était pas léger. {M} a joué trois notes, en haut. Tu ne savais pas. Ça valait presque le dos.']],
    ['{M} t’attrape par la manche. « Il me faut quelqu’un de confiance. »', 'Il faut couvrir une petite erreur dans un vieux dossier. Rien de grave. {M} dit deux fois « rien de grave ».', ['Passer ta nuit à tout remettre d’équerre', 'À l’aube, le dossier était propre, et vrai. {M} n’en demandait pas tant.']]
  ]
};
if (typeof window !== 'undefined') window.MTX = MTX;
