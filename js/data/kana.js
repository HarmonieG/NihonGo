// Hiragana : lecture (romaji) + moyen mnémotechnique visuel.
// Les mnémos sont volontairement courts : une image à associer à la forme ET au son.

export const KANA = {
  // ── Voyelles ──
  'あ': { r: 'a', m: "Une croix plantée dans une grosse boucle : quelqu'un qui tombe à la renverse en criant « Aaah ! »." },
  'い': { r: 'i', m: "Deux petits traits côte à côte, comme deux « i » sans leur point." },
  'う': { r: 'u', m: "Un petit trait sur un ventre rond qui a mal : « Ouh ! » (u se prononce « ou »)." },
  'え': { r: 'e', m: "Un oiseau exotique avec une plume sur la tête qui lance : « Eh ! » (e se prononce « é »)." },
  'お': { r: 'o', m: "Comme あ, mais une petite goutte s'échappe à droite : « Oh ! Une fuite ! »." },
  // ── K ──
  'か': { r: 'ka', m: "Un coup de karaté : le bras tendu et un petit cri « Ka ! » qui jaillit à droite." },
  'き': { r: 'ki', m: "Une clé (« key » en anglais) : deux dents en haut et l'anneau arrondi en bas." },
  'く': { r: 'ku', m: "Le bec ouvert d'un coucou : « Kou-kou ! » (ku se prononce « kou »)." },
  'け': { r: 'ke', m: "Un tonneau de bière (« keg ») avec son robinet sur le côté gauche." },
  'こ': { r: 'ko', m: "Deux coquillettes couchées l'une au-dessus de l'autre." },
  // ── S ──
  'さ': { r: 'sa', m: "Un samouraï : la croix, c'est son sabre ; la courbe en dessous, sa main qui le tient." },
  'し': { r: 'shi', m: "Un hameçon : on pêche un poisson pour faire des su-SHI." },
  'す': { r: 'su', m: "Une cuillère qui tourne dans la soupe et fait un tourbillon : « Sou-pe » (su se prononce « sou »)." },
  'せ': { r: 'se', m: "Un visage de profil, bouche grande ouverte, qui dit « Say ! » (se)." },
  'そ': { r: 'so', m: "Un fil de couture qui zigzague : coudre se dit « sew » (prononcé « so »)." },
  // ── T ──
  'た': { r: 'ta', m: "Un « t » et un « a » collés l'un à l'autre : ta !" },
  'ち': { r: 'chi', m: "Un visage qui sourit pour la photo : « Cheese ! » (chi)." },
  'つ': { r: 'tsu', m: "Une grande vague qui déferle : un TSUnami." },
  'て': { r: 'te', m: "Un bras tendu, la main ouverte (« te » veut d'ailleurs dire « main »)." },
  'と': { r: 'to', m: "Un orteil (« toe ») avec une écharde plantée dedans. Aïe !" },
  // ── N ──
  'な': { r: 'na', m: "Une religieuse (« nun ») agenouillée qui prie devant une croix." },
  'に': { r: 'ni', m: "Un fil et une aiguille (« needle ») : le trait vertical est le fil, les deux petits traits l'aiguille." },
  'ぬ': { r: 'nu', m: "Des nouilles emmêlées sur des baguettes, avec une boucle au bout : « nou-illes » (nu)." },
  'ね': { r: 'ne', m: "Un chat (« neko ») couché, la queue enroulée en boucle." },
  'の': { r: 'no', m: "Un panneau d'interdiction barré : « NO ! »." },
  // ── H ──
  'は': { r: 'ha', m: "Un « H » et un petit « a » collés : « Ha ha ! ». Attention : comme particule, は se lit « wa »." },
  'ひ': { r: 'hi', m: "Un grand sourire en forme de bouche : « Hi hi hi ! »." },
  'ふ': { r: 'fu', m: "Le mont FUji, avec la neige qui tombe de chaque côté." },
  'へ': { r: 'he', m: "Une petite colline : « Hé ! On grimpe ? ». Comme particule, へ se lit « e »." },
  'ほ': { r: 'ho', m: "Comme は avec un trait de plus en haut : le bonnet du père Noël qui fait « Ho ho ho ! »." },
  // ── M ──
  'ま': { r: 'ma', m: "Un mât avec deux voiles et une ancre bouclée tout en bas : « MA-t »." },
  'み': { r: 'mi', m: "On dirait un « 21 » écrit en attaché : MI-nuit moins trois heures !" },
  'む': { r: 'mu', m: "Une vache qui fait « Meuh ! » (mu se prononce « mou »), avec sa corne à droite." },
  'め': { r: 'me', m: "Un œil (« me » veut dire « œil ») : une boucle comme ぬ, mais sans la petite queue." },
  'も': { r: 'mo', m: "Un hameçon avec deux appâts : encore plus de poissons, « more ! » (mo)." },
  // ── Y ──
  'や': { r: 'ya', m: "Un yak, avec sa corne qui pointe et sa tête de profil : « YA-k »." },
  'ゆ': { r: 'yu', m: "Un « U » traversé par un trait : « You ! » (yu)." },
  'よ': { r: 'yo', m: "Un yo-yo qui pend au bout de sa ficelle." },
  // ── R ──
  'ら': { r: 'ra', m: "Un rat assis, avec une oreille qui dépasse en haut." },
  'り': { r: 'ri', m: "Deux roseaux au bord de la RIvière." },
  'る': { r: 'ru', m: "Comme ろ avec une boucle en bas : la ROUe tourne encore (ru se prononce « rou »)." },
  'れ': { r: 're', m: "Quelqu'un qui pose un genou à terre pour REnouer son lacet." },
  'ろ': { r: 'ro', m: "Comme る sans la boucle : la ROute s'arrête net." },
  // ── W + N ──
  'わ': { r: 'wa', m: "Comme ね, mais sans la queue bouclée : la queue du chat a disparu, « Waouh ! »." },
  'を': { r: 'o', m: "Un plongeur qui saute dans l'eau : « Wo-oh ! ». Se prononce « o » et ne sert que de particule." },
  'ん': { r: 'n', m: "Un « n » minuscule écrit à la main, un peu penché." },
};

// Deuxième idée d'image, adaptée du cours de japonais de Wikibooks
// (https://fr.wikibooks.org/wiki/Japonais/Hiragana — licence CC BY-SA).
const ALT = {
  'あ': "Une paire d'abricots accrochés autour de leur tige.",
  'い': "« Identique » : les deux traits se ressemblent comme deux jumeaux.",
  'う': "Un « U » (ou un J) penché sur le côté.",
  'え': "« Exit » : une flèche de sortie dont un bout serait tombé.",
  'お': "« Oh ! Une vache ! » : les petits traits sont les yeux, la boucle le museau.",
  'か': "Un karatéka qui donne un coup de genou dans une planche.",
  'く': "Le bec d'un coucou, vu de profil.",
  'け': "Un tonneau de saké (sa-KE).",
  'こ': "Un coquillage entrouvert.",
  'し': "Une chicane de circuit vue du dessus : « SHI-cane ».",
  'せ': "« S'étaler » : ton pied (le trait courbé) se prend dans une barrière.",
  'そ': "Un symbole de solfège (un soupir) : « SO-lfège ».",
  'た': "Toi (la croix) devant une table ou une étagère à ranger.",
  'ち': "Un 5 un peu tordu : 5 €, c'est « cheap » (chi). Ou quelqu'un qui éternue : « Atchi ! ».",
  'つ': "Un « u » tombé sur le côté.",
  'と': "Les deux cornes d'un taureau (« to-ro »).",
  'な': "Toi (la croix) qui lances un bout de pain (le petit trait) à un canard.",
  'に': "Un tronc d'arbre et deux branches, idéales pour y faire un NId.",
  'ぬ': "Un nœud marin : « noue » (nu).",
  'ね': "Un NEz vu de profil, avec une large narine.",
  'の': "Un panneau de sens interdit : « NOn ! ».",
  'は': "Tu es la barre verticale, devant une tombe, et tu soupires « Haa… ».",
  'ひ': "La margelle d'un puits, vue de face.",
  'ふ': "Un point d'interrogation à l'envers : on devient « fou » (fu).",
  'へ': "On crie « Hé ! » au sommet de la montagne pour entendre l'écho.",
  'ほ': "« Hot » : il fait chaud, tu regardes le thermomètre à gauche.",
};
for (const [k, a] of Object.entries(ALT)) KANA[k].alt = a;

// Pour aller plus loin
export const RESOURCES = [
  { name: 'Wikibooks : leçons d\'hiragana (FR)', url: 'https://fr.wikibooks.org/wiki/Japonais/Hiragana/Le%C3%A7on_1', note: 'Tracés et moyens mnémotechniques en français, contenu libre.' },
  { name: 'Tofugu : Hiragana Mnemonics Chart (EN)', url: 'https://tofugu.com/japanese/hiragana-mnemonics-chart/', note: 'Le tableau d\'images mnémotechniques de référence, à imprimer.' },
  { name: 'Tofugu : sélection de tableaux (EN)', url: 'https://tofugu.com/japanese/hiragana-chart/', note: 'Plusieurs tableaux, dont ceux de Dr. Moku et de Stouth & Cowan.' },
  { name: 'Mindomax : les hiragana en bref (FR)', url: 'https://www.mindomax.com/fr/hiragana', note: 'Pourquoi fabriquer ses propres images marche mieux en français.' },
];

// Kana avec dakuten ゛ (son voisé) et handakuten ゜ (son p)
const DAKU = {
  'が': ['か', 'ga'], 'ぎ': ['き', 'gi'], 'ぐ': ['く', 'gu'], 'げ': ['け', 'ge'], 'ご': ['こ', 'go'],
  'ざ': ['さ', 'za'], 'じ': ['し', 'ji'], 'ず': ['す', 'zu'], 'ぜ': ['せ', 'ze'], 'ぞ': ['そ', 'zo'],
  'だ': ['た', 'da'], 'ぢ': ['ち', 'ji'], 'づ': ['つ', 'zu'], 'で': ['て', 'de'], 'ど': ['と', 'do'],
  'ば': ['は', 'ba'], 'び': ['ひ', 'bi'], 'ぶ': ['ふ', 'bu'], 'べ': ['へ', 'be'], 'ぼ': ['ほ', 'bo'],
  'ぱ': ['は', 'pa'], 'ぴ': ['ひ', 'pi'], 'ぷ': ['ふ', 'pu'], 'ぺ': ['へ', 'pe'], 'ぽ': ['ほ', 'po'],
};
for (const [k, [base, r]] of Object.entries(DAKU)) {
  const p = 'ぱぴぷぺぽ'.includes(k);
  KANA[k] = {
    r, base,
    m: p
      ? `${base} + le petit rond ゜ : le « h » devient un « p » qui éclate comme une bulle. ${base} (${KANA[base].r}) → ${k} (${r}).`
      : `${base} + les deux petits traits ゛ : le son devient « sonore », comme si on le disait en faisant vibrer la gorge. ${base} (${KANA[base].r}) → ${k} (${r}).`,
  };
}

export const UNITS = [
  { id: 'a', title: 'あ い う え お', name: 'Les voyelles', kana: [...'あいうえお'] },
  { id: 'k', title: 'か き く け こ', name: 'La ligne K', kana: [...'かきくけこ'] },
  { id: 's', title: 'さ し す せ そ', name: 'La ligne S', kana: [...'さしすせそ'] },
  { id: 't', title: 'た ち つ て と', name: 'La ligne T', kana: [...'たちつてと'] },
  { id: 'n', title: 'な に ぬ ね の', name: 'La ligne N', kana: [...'なにぬねの'] },
  { id: 'h', title: 'は ひ ふ へ ほ', name: 'La ligne H', kana: [...'はひふへほ'] },
  { id: 'm', title: 'ま み む め も', name: 'La ligne M', kana: [...'まみむめも'] },
  { id: 'y', title: 'や ゆ よ', name: 'La ligne Y', kana: [...'やゆよ'] },
  { id: 'r', title: 'ら り る れ ろ', name: 'La ligne R', kana: [...'らりるれろ'] },
  { id: 'w', title: 'わ を ん', name: 'W et N', kana: [...'わをん'] },
  { id: 'g', title: 'が ざ だ', name: 'Dakuten ゛ (G, Z, D)', kana: [...'がぎぐげござじずぜぞだぢづでど'],
    tip: "Deux petits traits ゛ en haut à droite (le dakuten) rendent le son « sonore » : K → G, S → Z, T → D. Pas de nouvelle forme à apprendre !" },
  { id: 'b', title: 'ば ぱ', name: 'B et P ゛゜', kana: [...'ばびぶべぼぱぴぷぺぽ'],
    tip: "Sur la ligne H : les deux traits ゛ donnent B, le petit rond ゜ (handakuten) donne P." },
];

export const ALL_KANA = UNITS.flatMap(u => u.kana);
export const unitOfKana = Object.fromEntries(UNITS.flatMap((u, i) => u.kana.map(k => [k, i])));
