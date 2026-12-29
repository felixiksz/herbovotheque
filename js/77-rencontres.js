// Les rencontres : de temps en temps (environ deux jours sur cinq), un animal des calanques passe sur
// la ferme ou dans un jardin, à sa vraie saison et à sa vraie heure. Il reste un moment, puis s'en va ;
// un clic, et il entre dans la collection. Rien ne le signale et rien n'est perdu : il reviendra.
(function () {
  const H = window.H;
  const PAL = {
    l: "#8f9b3a", t: "#d6c4a0", h: "#e4d6b4", z: "#8a6a4a", f: "#cbb690", k: "#23214a", w: "#f3f0dc", y: "#f6dc3a", Y: "#ffe9b8", o: "#ee8a3a", r: "#d8342c", n: "#9a6a3c", N: "#5a3a26", c: "#c98a4e",
    b: "#3d5ee8", B: "#7fb6e8", g: "#4aa63e", G: "#2f6b35", v: "#a8d070", m: "#8a98cc", M: "#5f6aa8", p: "#f4a3b8",
  };
  // mois : ceux où on le voit vraiment ici ; nuit : après le coucher du soleil ; vol : il volette
  const BETES = [
    { id: "flambe", nom: "Flambé", latin: "Iphiclides podalirius", mois: [3, 4, 5, 6, 7, 8, 9], vol: true, quand: "du printemps à la fin de l’été, le jour",
      fait: "Il plane longtemps entre deux battements d’ailes. Ses chenilles mangent les feuilles des pruniers, des amandiers et des aubépines.",
      d: ["..kk.......kk..", ".kYYkk...kkYYk.", "kYkYkYk.kYkYkYk", "kYkYkYYkYYkYkYk", ".kYkYkYkYkYkYk.", "..kYkYYkYYkYk..", "...kYYYkYYYk...", "..kYkYYkYYkYk..", "..kYYkYkYkYYk..", "..kbokk.kkobk..", "...kk.....kk...", "...k.......k..."] },
    { id: "citron", nom: "Citron de Provence", latin: "Gonepteryx cleopatra", mois: [2, 3, 4, 5, 6, 7, 8, 9, 10], vol: true, quand: "de février à octobre, le jour",
      fait: "Seul le mâle porte ces deux grandes taches orange. Ses chenilles vivent sur le nerprun alaterne, dans la garrigue.",
      d: ["..kk.......kk..", ".kyykk...kkyyk.", "kyooyyk.kyyooyk", "kyoooyykyyoooyk", "kyyoooykyoooyyk", ".kyyooykyooyyk.", "..kyyyykyyyyk..", ".kyyoyykyyoyyk.", ".kyyyyykyyyyyk.", "..kyyyk.kyyyk..", "...kkk...kkk..."] },
    { id: "moro-sphinx", nom: "Moro-sphinx", latin: "Macroglossum stellatarum", mois: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], vol: true, quand: "presque toute l’année, le jour",
      fait: "On dirait un colibri : il butine en vol, sans se poser, avec une trompe presque aussi longue que son corps.",
      d: ["..........kkkk.......", ".........kMMmmk......", ".........kMMMmmk.....", "..........kMMMmk.....", "..........kMooMk.....", "....kkk...kkookkk....", "...kNNNk.kNnnnnNkkk..", "kkkNkwNkkNnnnnnwkwkk.", "...kNNNnnnccccnkwkwk.", "....kkkkkkkkkkkkkkk.."] },
    { id: "paon-de-nuit", nom: "Grand paon de nuit", latin: "Saturnia pyri", mois: [4, 5, 6], nuit: true, vol: true, quand: "au printemps, la nuit",
      fait: "Le plus grand papillon d’Europe : environ quinze centimètres d’envergure. L’adulte ne mange pas, il ne vit que quelques jours.",
      d: ["..kkk.........kkk..", ".kmmmkk.....kkmmmk.", "kwnnnnnkk.kknnnnnwk", "kwnnkknnnknnnkknnwk", "kwnkowknnNnnkowknwk", ".kwnkknnnNnnnkknwk.", "..kwnnnnnNnnnnnwk..", ".kwnnkknnNnnkknnwk.", ".kwnkowknNnkowknwk.", "..kwnkknnNnnkknwk..", "...kwwwwkkkwwwwk...", "....kkkk...kkkk...."] },
    { id: "huppe", nom: "Huppe fasciée", latin: "Upupa epops", mois: [3, 4, 5, 6, 7, 8, 9], quand: "du printemps à la fin de l’été, le jour",
      fait: "Elle ouvre sa huppe quand elle se pose ou s’inquiète. Son chant, « oup-oup-oup », lui a donné son nom.",
      d: ["...k.k.k..........", "..kokokok.........", "...kokokok........", "....koooook.......", "kk.kooooook.......", "..kkkokoook.......", "....kooooook......", "....kooooowkk.....", "....kooooowkwkk...", ".....koooowkwkwkk.", "......koooowkwkkkk", ".......kkkkkkk.kwk", "........k.k.....kk", "........k.k......."] },
    { id: "guepier", nom: "Guêpier d’Europe", latin: "Merops apiaster", mois: [5, 6, 7, 8, 9], quand: "de mai à septembre, le jour",
      fait: "Il attrape les guêpes en vol, puis frotte leur dard contre une branche avant de les avaler. Il passe l’hiver en Afrique.",
      d: ["....kkkk..........", "..kknnnnk.........", "kkkkkrknnk........", "..kkkkknnnk.......", "...kyyyknnnk......", "...kkkkkynnnk.....", "...kBBBBvyynnk....", "...kBBBBBvvynnk...", "....kBBBBBvvgggk..", ".....kBBBBBgggggk.", "......kkBBBkkkgggk", "........kkk...kkgk", "........k.k.....kk"] },
    { id: "rougegorge", nom: "Rougegorge familier", latin: "Erithacus rubecula", mois: [10, 11, 12, 1, 2, 3], quand: "en automne et en hiver, le jour",
      fait: "Il chante même en hiver, mâle et femelle, chacun sur son petit territoire.",
      d: ["....kkkkk......", "...koonnnk.....", "kkkookonnnk....", "..kooooonnnk...", "..koooooonnnk..", "..kooooowmnnnk.", "..kwooowwmnnnnk", "...kwwwwwmmnnkk", "....kwwwwwkkk..", ".....kkkkk.....", "......k.k......", "......k.k......"] },
    { id: "petit-duc", nom: "Petit-duc scops", latin: "Otus scops", mois: [4, 5, 6, 7, 8, 9], nuit: true, quand: "du printemps à la fin de l’été, la nuit",
      fait: "Une seule note flûtée, toutes les trois secondes environ : c’est lui. Haut comme une main, il passe l’hiver en Afrique.",
      d: [".kk.......kk.", ".kckk...kkck.", ".kccckkkccck.", ".kcyyycyyyck.", ".kcykycykyck.", ".kcyyykyyyck.", ".kccckkkccck.", ".kcNccccNcck.", ".kNcwcNwcNck.", ".kccNwcwNcck.", ".kNcwcNwccNk.", "..kccNccNck..", "...kkkkkkk...", "....kk.kk...."] },
    { id: "lezard-ocelle", nom: "Lézard ocellé", latin: "Timon lepidus", mois: [3, 4, 5, 6, 7, 8, 9, 10], quand: "de mars à octobre, au soleil",
      fait: "Le plus grand lézard de France : souvent plus de cinquante centimètres avec la queue. Ces taches bleues sont ses ocelles.",
      d: ["...............kkkk....", "..............kvvvvkk..", "....kkkkkkkkkkkvvkvvvk.", "..kkgggggggggggvvvvvvvk", ".kggkbbkgkbbkgkbbkvkkk.", "kggkkbbkgkbbkgkbbkgk...", "kgk.kvvvvvvvvvvvvvvk...", "kgk..kkgkkkkkkkkgkkk...", ".kgk..kgk......kgk.....", "..kgk.kkk......kkk.....", "...kgkk................", "....kkgk...............", "......kk..............."] },
    { id: "rainette", nom: "Rainette méridionale", latin: "Hyla meridionalis", mois: [2, 3, 4, 5, 6, 7, 8, 9, 10], nuit: true, quand: "de février à octobre, le soir",
      fait: "Contrairement à la rainette verte, elle n’a pas de bande sombre sur les flancs. Ses doigts collants la font grimper partout.",
      d: ["..kkk...kkk..", ".koyok.koyok.", ".kykyk.kykyk.", ".kgggkkkgggk.", "kgggggggggggk", "kgkgggggggkgk", "kggkkkkkkkggk", ".kgwwwwwwwgk.", "kkggwwwwwggkk", "kgkggwwwggkgk", "kgkkggggggkgk", "kvvkkkkkkkvvk", ".kkk.....kkk."] },
    { id: "ecureuil", nom: "Écureuil roux", latin: "Sciurus vulgaris", mois: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], quand: "toute l’année, le jour",
      fait: "Il enterre des graines pour l’hiver et en oublie une partie : des pins poussent de ses oublis.",
      d: ["...k.k.......kkk..", "..kokk......koook.", "..kooook...koookok", ".kokoooook.kooookk", "kkoooooook.koooook", ".kwwooook..kooocok", "..kkwoook.koooocok", "...kwooookkooocck.", "..koowoooookoocck.", "..kkowwooooookck..", "....kwwoooooook...", "....kkwwoooook....", "...koookkooook....", "...kkkkkkkkkk....."] },
    { id: "mesange", nom: "Mésange charbonnière", latin: "Parus major", mois: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], quand: "toute l’année, le jour",
      fait: "La plus grande de nos mésanges. Sa cravate noire est plus large chez le mâle. Dès janvier, son chant le plus connu sonne comme une pompe à vélo.",
      d: ["....kkkk.......", "...kkkkkk......", "kkkkwwwkkk.....", "..kwwwwwkllk...", "..kkwwwkllllk..", "..kykkkyllmmk..", "..kyykyylmmmmk.", "...kyykyymmmmkk", "....kykyymmkkkk", ".....kkkkkk....", "......k.k......", "......k.k......"] },
    { id: "tarente", nom: "Tarente de Maurétanie", latin: "Tarentola mauritanica", mois: [3, 4, 5, 6, 7, 8, 9, 10], nuit: true, quand: "du printemps à l’automne, le soir",
      fait: "Le gecko des murs du Midi. Le soir, elle guette les papillons de nuit près des lampes ; les lamelles sous ses doigts la tiennent même au plafond.",
      d: ["......hhh......", ".....hhhhh.....", "..f..khhhk.....", ".fff.hhhhh.....", "..f...hhh......", "..t..ttttttt...", "...tttzzzt..tf.", ".....ttttt..fff", ".....tzzzt...f.", ".....ttttt.....", "...tttztztt....", "..t...tzt..t...", "..f...tzt...t..", ".fff...tt...f..", "..f....zz..fff.", "........tt..f..", ".........z.....", ".........t.....", "........z......", "......zt......."] },
    { id: "genette", nom: "Genette commune", latin: "Genetta genetta", mois: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], nuit: true, quand: "toute l’année, la nuit",
      fait: "Tachetée, avec une longue queue annelée, elle grimpe aux arbres aussi bien qu’elle marche. Elle ne sort que la nuit, et presque personne ne la voit.",
      d: ["..................................", ".........................k...k....", "........................kYk.kYk...", ".............kkkkkkkkk..kNYkYNk...", "..........kkkNNNNNNNNNkkYYYYYYk...", "....kkkkkkYYNYYNYYNYYNNYYYYkYYkk..", "kkkkYYNNYYNYYNYYNYYNYYNYYYYYYYYYk.", "NYNNYYNNYYNNYYNYYNYYNYYYYYwYwwYk..", "NYNNkkkkkkYwwwwwwwwwwwwwYkkkkkk...", "kkkk......kkNkNkkkkkkNkNk.........", "............kNNk....kNkkNk........", ".............kk......k..k.........", ".................................."] },
  ];
  const parId = Object.fromEntries(BETES.map((b) => [b.id, b]));

  // --- leur image, et leur ombre tant qu'on ne les a pas vus -------------------------------------
  const images = {};
  function image(b, ombre) {
    const cle = b.id + (ombre ? "|o" : ""), d = b.d;
    if (images[cle]) return images[cle];
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = Math.max(...d.map((l) => l.length)); c.height = d.length;
    d.forEach((l, y) => [...l].forEach((ch, x) => { if (PAL[ch]) { g.fillStyle = ombre ? "#5f6aa8" : PAL[ch]; g.fillRect(x, y, 1, 1); } }));
    return (images[cle] = { src: c.toDataURL("image/png"), w: c.width, h: c.height });
  }
  const vues = () => H.jeu.rencontres || {};
  const jourDe = (t) => { const d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };

  // --- qui passe aujourd'hui ? -------------------------------------------------------------------
  // Le même tirage toute la journée : rouvrir la page ne change rien, il n'y a pas à insister. Une fois
  // l'animal du jour rencontré, la journée est finie. Ceux qu'on n'a jamais vus passent plus souvent.
  const CHANCE = 40;
  function quiPasse(t) {
    const maintenant = t || H.maintenant(), jour = jourDe(maintenant);
    if (H.ciel.nuitCalme() || H.hash("rencontre|" + jour) % 100 >= CHANCE) return null;
    if (Object.values(vues()).some((v) => jourDe(v.le) === jour)) return null;
    const mois = new Date(maintenant).getMonth() + 1, nuit = H.ciel.etat().soleil.alt < -2;
    const m = H.ciel.meteo || {}, pluie = m.type === "pluie" || m.type === "orage" || m.type === "neige";
    const possibles = BETES.filter((b) => b.mois.includes(mois) && !!b.nuit === nuit && !(pluie && b.vol));
    if (!possibles.length) return null;
    const liste = possibles.flatMap((b) => (vues()[b.id] ? [b] : [b, b, b]));
    return liste[H.hash("bete|" + jour) % liste.length];
  }

  // --- dans le décor : de toutes petites bêtes, avec les gros pixels de la ferme ------------------
  // (le portrait, plus haut, sert à la fenêtre de rencontre et à la collection). Ici, la vraie taille
  // à côté de la poule et de Lóló (un pixel = 6 cm), sans descendre sous trois ou quatre pixels pour
  // qu'on les voie encore. Toutes regardent à gauche, sauf le lézard au sol et la genette.
  const PETITS = {
    mesange: { a: [".kk..", "kwkl.", ".yymm", "..k.."], v: [".kk..", "kwkl.", ".yymm", "....."] },
    rougegorge: { a: [".nn..", "konn.", ".ownn", "..k.."], v: [".nn..", "konn.", ".ownn", "....."] },
    huppe: { a: ["..oo...", ".ooo...", "kkoowkw", "..okwkw", "...k..."], b: [".o.o...", ".ooo...", "kkoowkw", "..okwkw", "...k..."], v: ["..oo...", ".ooo...", "kkoowkw", "..okwkw", "......."] },
    guepier: { a: ["..nn...", "kknn...", ".yBBgg.", "..BBggg", "...k..."], v: ["..nn...", "kknn...", ".yBBgg.", "..BBggg", "......."] },
    "petit-duc": { a: ["k..k", "cyyc", "cNNc", "cccc", ".kk."], b: ["k..k", "ckkc", "cNNc", "cccc", ".kk."] },
    citron: { a: ["yykyy", "yokoy", ".yky."], b: [".yky.", ".oko.", ".yky."] },
    flambe: { a: ["YkYkY", "YYkYY", ".bkb.", ".k.k."], b: [".YkY.", ".YkY.", ".bkb.", ".k.k."] },
    "moro-sphinx": { a: ["..MM.", "kNnnk", "..oo."], b: [".....", "kNnnk", "..MM."] },
    "paon-de-nuit": { a: ["nnNnn", "nkNkn", ".nNn."], b: [".nNn.", ".kNk.", ".nNn."] },
    // la rainette gonfle son sac vocal, sous la gorge, quand elle chante
    rainette: { pose: [".kg..", "ggggv", "wgggG", "g..gG", "....."], gorge: [".kg..", "ggggv", "YYggG", "YY.gG", "....."], gonfle: [".kg..", "ggggv", "YYggG", "YYYgG", ".YY.."], bond: [".....", ".kg..", "ggggv", "...GG", "....."] },
    // la tarente sur un mur, vue de face, tête à droite, les pattes bien écartées
    tarente: { a: ["..f..f.", ".ttzthh", "t..f.f."], d: [".....h", "..f.h.", "...t..", "f.z.f.", ".t....", "t.f..."] },
    // l'écureuil assis ; et ses bonds : ramassé (les pattes arrière devant les pattes avant), étiré en l'air, retombé sur l'avant
    ecureuil: { assis: [".k...oo.", "koo.oco.", ".woo.oo.", ".wooooo.", "..kook.."], queue: [".k....oo", "koo..oco", ".woo.oo.", ".wooooo.", "..kook.."],
      ramasse: ["......oo", "......oc", ".k.oooo.", "koooooo.", ".w.kk..."], etire: ["........", ".......o", ".k....oc", "koooooo.", "kw....k."], arrive: ["........", "......oc", "....ooo.", ".kooo.k.", "kwk....."] },
    // le lézard au sol (tête à droite)
    "lezard-ocelle": { a: ["...ggggvv.", "gggbgbgvvk", "...g...g.."], b: ["...ggggvv.", "gggbgbgvvk", "..g.....g."], c: ["...ggggvvk", "gggbgbgvv.", "...g...g.."] },
  };
  // La genette est dessinée à chaque instant d'après sa posture (regardée sur une vidéo) : elle
  // trotte vite, à petits pas, le dos régulier et la tête un peu basse ; elle s'arrête net pour
  // flairer, la tête au sol et les épaules plus bas que les hanches ; ou lève la tête pour écouter.
  // Sa queue annelée, épaisse, est relevée en courbe derrière elle. Tête à droite.
  function genette(o) {
    const g = Array.from({ length: 7 }, () => Array(18).fill(".")), m = (x, y, c) => { if (x >= 0 && x < 18 && y >= 0 && y < 7) g[y][x] = c; };
    for (let x = 7; x <= 13; x++) { const haut = 3 + (x >= 12 ? o.epaules : 0); for (let y = haut; y <= 4; y++) m(x, y, y === haut ? (x % 2 ? "Y" : "N") : (x + y) % 3 === 1 ? "N" : "Y"); }
    [[7, o.p[0]], [8, o.p[1]], [12, o.p[2]], [13, o.p[3]]].forEach(([x, d]) => { m(x, 5, "k"); m(x + d, 6, "k"); });
    const hy = 2 + o.tete, hx = 14;
    m(hx + 1, hy - 1, "N"); m(hx, hy, "Y"); m(hx + 1, hy, "Y"); m(hx + 2, hy, "k"); m(hx + 3, hy, "Y");
    m(hx, hy + 1, "Y"); m(hx + 1, hy + 1, "Y"); m(hx + 2, hy + 1, "w"); m(hx + 3, hy + 1, "w");
    if (o.tete >= 1) m(14, 3 + o.epaules, "Y");
    const ty = [3, 3, 2, 2, 1, 1, o.queue], tc = ["Y", "k", "Y", "k", "Y", "k", "k"];
    for (let i = 0; i < 7; i++) { m(6 - i, ty[i], tc[i]); if (i < 6) m(6 - i, ty[i] + 1, tc[i]); }
    return g.map((r) => r.join(""));
  }

  // --- comment ils bougent, en pixels du décor (x vers la droite, y vers le haut négatif) ----------
  const R = Math.random;
  function saut(e, t) {
    if (!e.m) Object.assign(e, { m: "pose", de: t, dur: 1, x: 0, dir: -1 });
    let f = "a", y = 0;
    if (e.m === "pose") {
      if (t - e.de > e.dur / 2 && !e.tourne && R() < 0.05) { e.dir = -e.dir; e.tourne = true; }
      if (t - e.de > e.dur) { if (Math.abs(e.x) > 4) e.dir = -Math.sign(e.x); Object.assign(e, { m: "saut", de: t, n: 1 + Math.floor(R() * 3), tourne: false }); }
    } else {
      const u = (t - e.de) / 0.2;
      if (u < 1) { f = "v"; y = u > 0.2 && u < 0.8 ? -1 : 0; }
      else { e.x += e.dir; if (--e.n > 0) e.de = t; else Object.assign(e, { m: "pose", de: t, dur: 0.6 + R() * 1.8, crete: R() < 0.4 }); }
    }
    return { f, x: e.x, y, mir: e.dir > 0 };
  }
  const GESTES = {
    // mésange, rougegorge : jamais immobiles ; ils se retournent d'un coup et sautillent sans aller loin
    saut,
    // la huppe sautille aussi, et ouvre sa huppe en se posant
    huppe(e, t) { const o = saut(e, t); if (e.m === "pose" && e.crete && t - e.de < 0.8) o.f = "b"; return o; },
    // le guêpier guette sur sa branche, part attraper un insecte en vol et revient
    guepier(e, t) {
      if (!e.m) Object.assign(e, { m: "pose", de: t, dur: 2 + R() * 3, dir: -1 });
      if (e.m === "pose") { if (t - e.de > e.dur) Object.assign(e, { m: "vol", de: t }); return { f: "a", x: 0, y: 0, mir: e.dir > 0 }; }
      const u = (t - e.de) / 1.6;
      if (u >= 1) { Object.assign(e, { m: "pose", de: t, dur: 2 + R() * 4 }); if (R() < 0.5) e.dir = -e.dir; return { f: "a", x: 0, y: 0, mir: e.dir > 0 }; }
      const a = u * Math.PI * 2, s = e.dir < 0 ? -1 : 1;
      return { f: "v", x: Math.round(Math.sin(a) * 7) * s, y: -Math.round(Math.sin(u * Math.PI) * 5), mir: Math.cos(a) * s > 0 };
    },
    // le petit-duc ne bouge pas : il cligne des yeux
    duc: (e, t) => ({ f: t % 3.2 < 0.15 ? "b" : "a", x: 0, y: 0 }),
    // les papillons : une boucle au ras des fleurs, puis ils se posent, les ailes qui s'ouvrent et se ferment
    papillon(e, t) {
      if (!e.m) Object.assign(e, { m: "vol", de: t, dur: 5 + R() * 5, x: 0 });
      if (e.m === "pose") { if (t - e.de > e.dur) Object.assign(e, { m: "vol", de: t, dur: 5 + R() * 6 }); return { f: Math.floor(t * 1.2) % 2 ? "a" : "b", x: e.x, y: 0 }; }
      const u = ((t - e.de) / 6) * Math.PI * 2;
      e.x = Math.round(Math.sin(u) * 6);
      if (t - e.de > e.dur && Math.abs(Math.sin(u)) < 0.12) Object.assign(e, { m: "pose", de: t, dur: 2 + R() * 3 });
      return { f: Math.floor(t * 5) % 2 ? "a" : "b", x: e.x, y: -3 - Math.round((Math.sin(u * 2) + 1) * 2), mir: Math.cos(u) > 0 };
    },
    // le moro-sphinx : suspendu devant une fleur, les ailes qui vibrent, puis un trait vers la suivante
    sphinx(e, t) {
      const fx = [-4, -1, 2, 5];
      if (e.f == null) Object.assign(e, { f: 1, de: t, dur: 2 + R() * 2, vers: null, dir: -1 });
      let x;
      if (e.vers != null) {
        const u = Math.min(1, (t - e.de) / 0.3); x = Math.round(fx[e.f] + (fx[e.vers] - fx[e.f]) * u);
        if (u >= 1) Object.assign(e, { f: e.vers, vers: null, de: t, dur: 1.8 + R() * 2.5 });
      } else {
        x = fx[e.f];
        if (t - e.de > e.dur) { let n; do n = Math.floor(R() * 4); while (n === e.f); e.dir = Math.sign(fx[n] - fx[e.f]); e.vers = n; e.de = t; }
      }
      return { f: Math.floor(t * 12) % 2 ? "a" : "b", x, y: -3, mir: e.dir > 0 };
    },
    // la rainette chante (la gorge qui gonfle, plusieurs fois), se tait, et fait parfois un petit bond
    rainette(e, t) {
      if (e.x == null) Object.assign(e, { x: 0, dir: -1, de: t });
      const c = (t - e.de) % 9;
      let f = "pose", y = 0, x = e.x;
      if ((c > 1 && c < 3.4) || (c > 5 && c < 7.4)) { const k = (c - (c > 5 ? 5 : 1)) % 0.8; f = k < 0.25 ? "gorge" : k < 0.55 ? "gonfle" : "pose"; }
      else if (c >= 8 && c < 8.35) { const u = (c - 8) / 0.35; f = "bond"; x = e.x + Math.round(u * 3) * e.dir; y = -Math.round(Math.sin(u * Math.PI) * 2); }
      else if (c >= 8.35 && !e.sauta) { e.x += 3 * e.dir; e.sauta = true; if (Math.abs(e.x) > 5) e.dir = -e.dir; x = e.x; }
      if (c < 8) e.sauta = false;
      return { f, x, y, mir: e.dir > 0 };
    },
    // l'écureuil : assis, des petits coups de queue, puis trois bonds
    ecureuil(e, t) {
      if (!e.m) Object.assign(e, { m: "assis", de: t, dur: 3, x: 0, dir: -1 });
      if (e.m === "assis") {
        const k = (t - e.de) % 1.3, f = k < 0.18 || (k > 0.3 && k < 0.42) ? "queue" : "assis";
        if (t - e.de > e.dur) { if (Math.abs(e.x) > 6) e.dir = -Math.sign(e.x); else if (R() < 0.3) e.dir = -e.dir; Object.assign(e, { m: "bond", de: t, n: 3, x0: e.x }); }
        return { f, x: e.x, y: 0, mir: e.dir > 0 };
      }
      const u = (t - e.de) / 0.36;
      if (u >= 1) { e.x = e.x0 + 4 * e.dir; e.x0 = e.x; e.de = t; if (--e.n <= 0) Object.assign(e, { m: "assis", dur: 2 + R() * 4 }); return { f: "ramasse", x: e.x, y: 0, mir: e.dir > 0 }; }
      const f = u < 0.25 ? "ramasse" : u < 0.7 ? "etire" : "arrive";
      return { f, x: e.x0 + Math.round(u * 4) * e.dir, y: f === "etire" ? -1 : 0, mir: e.dir > 0 };
    },
    // la genette : elle trotte (environ deux longueurs par seconde, les pas au rythme de la vitesse),
    // s'arrête pour flairer, repart, s'arrête pour écouter
    genette(e, t, dt) {
      if (!e.m) Object.assign(e, { m: "marche", x: 0, dir: R() < 0.5 ? -1 : 1, v: 0, de: t, dur: 2, d: 0, n: 0 });
      const s = t - e.de, o = { epaules: 0, tete: 1, queue: 0, p: [0, 0, 0, 0] };
      let vise = 0;
      if (e.m === "marche") { vise = 13; if (s > e.dur) Object.assign(e, { m: e.n++ % 3 === 2 ? "ecoute" : "flaire", de: t, dur: 0.8 + R() * 1.2 }); }
      else if (e.m === "flaire") { o.tete = 2; o.epaules = 1; o.queue = 1; if (s > e.dur) Object.assign(e, { m: "marche", de: t, dur: 1 + R() * 1.6 }); }
      else { o.tete = -1; if (s > e.dur) Object.assign(e, { m: "marche", de: t, dur: 1 + R() * 1.6 }); }
      e.v += (vise - e.v) * Math.min(1, dt * 10);
      const dx = e.v * dt; e.x += dx * e.dir; e.d += dx;
      if (Math.abs(e.x) > 16 && Math.sign(e.x) === e.dir && e.m === "marche") e.dir = -e.dir;
      if (e.v > 0.5) o.p = [[-1, 0, 0, 1], [0, 0, 0, 0], [0, -1, 1, 0], [0, 0, 0, 0]][Math.floor(e.d / 0.8) % 4];
      return { g: genette(o), x: Math.floor(e.x), y: 0, mir: e.dir < 0 };
    },
  };
  // la tarente : figée longtemps, puis une course courte. D'une course à l'autre, elle ne change de
  // direction que de quelques degrés, et en courant elle dérive à peine ; devant une fenêtre ou le
  // bord du mur, elle tourne peu à peu (au besoin sur place, avant de repartir). Son dessin suit sa
  // direction : huit orientations, tirées de deux dessins (de profil et en diagonale).
  const tourne = (g) => g[0].split("").map((_, i) => g.map((l) => l[i]).reverse().join(""));
  const tourneG = (g) => g[0].split("").map((_, i) => g.map((l) => l[l.length - 1 - i]).join(""));
  const miroirH = (g) => g.map((l) => l.split("").reverse().join(""));
  const miroirV = (g) => g.slice().reverse();
  const antiT = (g) => g[0].split("").map((_, i) => g.map((_, j) => g[g.length - 1 - j][g[0].length - 1 - i]).join(""));
  const ORIENTE = {};
  // k, à l'écran, dans le sens des aiguilles d'une montre : 0 vers la droite, 2 vers le bas, 4 vers
  // la gauche, 6 vers le haut ; f "b" : l'autre foulée (les pattes échangées, la queue qui ondule)
  function oriente(id, f, k) {
    const cle = id + f + k;
    if (ORIENTE[cle]) return ORIENTE[cle];
    const E = f === "b" ? miroirV(PETITS[id].a) : PETITS[id].a, D = f === "b" ? antiT(PETITS[id].d) : PETITS[id].d;
    return (ORIENTE[cle] = [E, miroirV(D), tourne(E), miroirH(miroirV(D)), miroirH(E), miroirH(D), tourneG(E), D][k]);
  }
  // le mur vu par la tarente : ses bords et ses fenêtres, d'après la place que prend son corps dans
  // la direction ang (couchée, elle est longue ; tête en haut, elle est étroite ; le bout de la
  // queue peut passer sur le cadre)
  function libre(a, u, h, ang) {
    const hx = 0.8 + 2 * Math.abs(Math.cos(ang || 0)), hy = 0.8 + 2 * Math.abs(Math.sin(ang || 0));
    if (u - hx < a.umin || u + hx > a.umax || h - hy < a.bas || h + hy > a.haut) return false;
    return !(a.evite || []).some(([u0, u1, h0, h1]) => Math.abs(u - (u0 + u1) / 2) < (u1 - u0) / 2 + hx && Math.abs(h - (h0 + h1) / 2) < (h1 - h0) / 2 + hy);
  }
  GESTES.tarente = function (e, t, dt, a) {
    a = Object.assign({ umin: -6, umax: 6, bas: 4, haut: 10 }, a);
    const ok = (u, h, ang) => libre(a, u, h, ang), devant = (ang, d) => ok(e.u + Math.cos(ang) * d, e.h + Math.sin(ang) * d, ang);
    // (le côté où tourner pour trouver le passage le plus vite)
    const cote = () => { for (let k = 1; k <= 6; k++) { if (devant(e.a + k * 0.2, 2.5)) return 1; if (devant(e.a - k * 0.2, 2.5)) return -1; } return 0; };
    const filer = (suite) => Object.assign(e, { m: "file", de: t, dur: 0.3 + R() * 0.6, w: (R() - 0.5) * 0.5, fait: 0, suite, sens: 0 });
    if (!e.m) {
      // (une place libre ; s'il n'y en a pas, elle reste immobile, sans tourner sur place)
      let u = 0, h = (a.bas + a.haut) / 2, ang = Math.PI / 2, coince = true;
      // (de préférence là où elle a la place de tourner)
      for (let n = 0; n < 300; n++) { const u2 = a.umin + R() * (a.umax - a.umin), h2 = a.bas + R() * (a.haut - a.bas), a2 = R() * Math.PI * 2; if (ok(u2, h2, a2) && (n > 200 || (ok(u2, h2, 0) && ok(u2, h2, Math.PI / 2)))) { u = u2; h = h2; ang = a2; coince = false; break; } }
      Object.assign(e, { m: "fige", de: t, dur: 1 + R() * 3, u, h, a: ang, f: "a", fait: 0, coince });
    }
    if (e.m === "fige" && t - e.de > e.dur && !e.coince) {
      const na = e.a + (R() - 0.5) * 0.35; // (une dizaine de degrés au plus)
      if (ok(e.u, e.h, na)) e.a = na;
      // (si rien n'est libre à moins de 70° de sa direction, elle reste où elle est)
      if (devant(e.a, 2.5)) filer(R() < 0.35 ? 1 + Math.floor(R() * 2) : 0);
      else { const s = cote(); Object.assign(e, s ? { m: "pivote", de: t, sens: s, tourne: 0 } : { de: t, dur: 6 + R() * 8 }); }
    }
    if (e.m === "pivote") {
      // (elle tourne sur place sans que son corps passe sur la fenêtre ; si elle n'a pas la place,
      // elle reste immobile un long moment)
      const na = e.a + e.sens * 1.6 * dt;
      e.tourne += 1.6 * dt;
      if (!ok(e.u, e.h, na) || e.tourne > 1.25) Object.assign(e, { m: "fige", de: t, dur: 6 + R() * 8 });
      else { e.a = na; if (devant(e.a, 2.5)) filer(0); }
    } else if (e.m === "file") {
      if (!devant(e.a, 3)) { if (!e.sens) e.sens = cote() || 1; const na = e.a + e.sens * 3 * dt; if (ok(e.u, e.h, na)) e.a = na; } else { e.sens = 0; const na = e.a + e.w * dt; if (ok(e.u, e.h, na)) e.a = na; }
      const d = 18 * dt, nu = e.u + Math.cos(e.a) * d, nh = e.h + Math.sin(e.a) * d;
      if (ok(nu, nh, e.a)) { e.u = nu; e.h = nh; e.fait += d; } else e.de = -99;
      e.f = Math.floor(e.fait) % 2 ? "b" : "a";
      if (t - e.de > e.dur) { if (e.suite-- > 0) Object.assign(e, { m: "pause", de: t, dur: 0.2 + R() * 0.5 }); else Object.assign(e, { m: "fige", de: t, dur: 3 + R() * 8, f: "a" }); }
    } else if (e.m === "pause" && t - e.de > e.dur) { const na = e.a + (R() - 0.5) * 0.3; if (ok(e.u, e.h, na)) e.a = na; filer(e.suite); }
    // (e.a compte vers le haut du mur ; à l'écran, le haut est en bas des y)
    const k = ((Math.round(-e.a / (Math.PI / 4)) % 8) + 8) % 8;
    return { g: oriente("tarente", e.f, k), x: Math.round(e.u), y: -Math.round(e.h) + Math.round(e.u * (a.pente || 0)), centre: true };
  };
  // le lézard ocellé, au sol : il se chauffe longtemps, hoche la tête, puis détale ; comme la
  // tarente, il ne change de direction que de quelques degrés, et tourne peu à peu pour rester près
  // de sa place (vu de la ferme, ses pas vers le fond paraissent plus courts)
  GESTES.lezard = function (e, t, dt) {
    if (!e.m) Object.assign(e, { m: "pose", de: t, dur: 2 + R() * 3, u: 0, h: 0, a: R() * Math.PI * 2, fait: 0 });
    let f = "a";
    const s = t - e.de, ok = (u, h) => (u / 10) ** 2 + (h / 7) ** 2 < 1, devant = (d) => ok(e.u + Math.cos(e.a) * d, e.h + Math.sin(e.a) * d);
    const versLeMilieu = () => (Math.sin(Math.atan2(-e.h, -e.u) - e.a) > 0 ? 1 : -1);
    const courir = (suite) => Object.assign(e, { m: "court", de: t, dur: 0.3 + R() * 0.5, w: (R() - 0.5) * 0.5, fait: 0, suite });
    if (e.m === "pose") {
      if (s > e.dur) {
        if (R() < 0.4) Object.assign(e, { m: "hoche", de: t });
        else { e.a += (R() - 0.5) * 0.4; if (devant(5)) courir(R() < 0.35 ? 1 : 0); else Object.assign(e, { m: "pivote", de: t, sens: versLeMilieu() }); }
      }
    } else if (e.m === "hoche") { const n = Math.floor(s / 0.22); f = n % 2 ? "c" : "a"; if (n >= 4) Object.assign(e, { m: "pose", de: t, dur: 1.5 + R() * 3 }); }
    else if (e.m === "pivote") { e.a += e.sens * 1.4 * dt; if (devant(5) || s > 5) courir(0); }
    else if (e.m === "court") {
      e.a += (devant(4) ? e.w : versLeMilieu() * 3) * dt;
      const d = 24 * dt; e.u += Math.cos(e.a) * d; e.h += Math.sin(e.a) * d; e.fait += d;
      f = Math.floor(e.fait) % 2 ? "a" : "b";
      if (s > e.dur) { if (e.suite-- > 0) { e.a += (R() - 0.5) * 0.3; Object.assign(e, { de: t, dur: 0.2 + R() * 0.4 }); } else Object.assign(e, { m: "pose", de: t, dur: 3 + R() * 6 }); }
    }
    return { f, x: Math.round(e.u), y: -Math.round(e.h * 0.5), mir: Math.cos(e.a) < 0 };
  };
  const COMMENT = { mesange: "saut", rougegorge: "saut", huppe: "huppe", guepier: "guepier", "petit-duc": "duc", citron: "papillon", flambe: "papillon", "paon-de-nuit": "papillon", "moro-sphinx": "sphinx", rainette: "rainette", ecureuil: "ecureuil", "lezard-ocelle": "lezard", genette: "genette", tarente: "tarente" };
  // où il se tient sur la ferme : sur un mur au soleil, perché dans un arbre, au pied d'un pin, au bord du bassin, ou par terre
  const OU = { tarente: "mur", "petit-duc": "arbre", guepier: "arbre", ecureuil: "pied-arbre", rainette: "eau" };
  // l'image du moment : { g (la grille), x, y, mir (retournée), inverse (tête en bas) }
  function pose(v, maintenant) {
    const t = (maintenant - v.t0) / 1000, dt = Math.min(0.2, Math.max(0, (maintenant - (v.avant || maintenant)) / 1000));
    v.avant = maintenant;
    const o = GESTES[COMMENT[v.b.id]](v.etat, t, dt, v.ancre || {}) || {};
    if (!o.g) o.g = (PETITS[v.b.id] || {})[o.f] || ["k"];
    return o;
  }

  // --- il passe un peu plus d'une minute ------------------------------------------------------------
  // Sur la ferme, c'est la ferme qui le dessine, dans son décor (H.rencontres.ici) ; dans un jardin,
  // une petite image posée par-dessus, avec les pixels du jardin.
  let ici = null, visite = null, attente = 0, bouge = 0;
  function partir() { clearTimeout(attente); clearInterval(bouge); if (visite) visite.remove(); visite = null; ici = null; }
  function surLaFerme(b) {
    partir();
    ici = { b, lieu: "sur la ferme", t0: performance.now(), etat: {}, ancre: null };
    attente = setTimeout(partir, 75e3);
  }
  const imagesGrille = {};
  function imageGrille(g) {
    const cle = g.join("|");
    if (imagesGrille[cle]) return imagesGrille[cle];
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = Math.max(...g.map((l) => l.length)); c.height = g.length;
    g.forEach((l, j) => [...l].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); } }));
    return (imagesGrille[cle] = { src: c.toDataURL("image/png"), w: c.width, h: c.height });
  }
  function dansLeJardin(b, scene, lieu, ile) {
    partir();
    if (OU[b.id] === "mur") return; // (pas de murs dans les jardins)
    // (un pixel = 6 cm, d'après l'échelle du jardin et le zoom, arrondi au pixel de l'écran)
    const dpr = devicePixelRatio || 1, px = (32 * (H.local.zoomTerrain || (innerWidth < 640 ? 0.75 : 1)) / (ile.caseM || 0.5)) * 0.06;
    const k = Math.max(1, Math.round(px * dpr)) / dpr, r = H.alea("place|" + jourDe(H.maintenant()));
    const img = H.el("img", { alt: "" });
    // (sur la terre de l'île, là où on la voit : jamais sur la mer)
    const sol = H.terrain && H.terrain.pointAuSol && H.terrain.pointAuSol(scene, r);
    if (!sol) return;
    const gx = Math.round(sol[0] / k) * k, gy = Math.round(sol[1] / k) * k;
    visite = H.el("button.rencontre" + (H.ciel.etat().soleil.alt < -2 ? ".la-nuit" : ""), { type: "button", "aria-label": "Un animal de passage : " + b.nom,
      style: "left:" + gx + "px;top:" + gy + "px", onclick: (e) => { e.stopPropagation(); rencontrer(b, lieu); } }, img);
    scene.appendChild(visite);
    const v = { b, t0: performance.now(), etat: {}, ancre: {} };
    let vu = null;
    const maj = () => {
      const o = pose(v, performance.now());
      if (o.g !== vu) { const im = imageGrille(o.g); img.src = im.src; img.style.width = im.w * k + "px"; img.style.height = im.h * k + "px"; img.style.marginTop = -im.h * k + "px"; vu = o.g; }
      visite.style.transform = "translate(" + Math.round(o.x || 0) * k + "px," + Math.round(o.y || 0) * k + "px)";
      img.style.transform = "scale(" + (o.mir ? -1 : 1) + "," + (o.inverse ? -1 : 1) + ")";
    };
    maj();
    bouge = setInterval(maj, 1000 / 15);
    attente = setTimeout(partir, 75e3);
  }
  function rencontrer(b, lieu) {
    partir();
    const avant = vues()[b.id], t = H.maintenant();
    H.jeu.rencontres = Object.assign({}, vues(), { [b.id]: { id: b.id, n: ((avant && avant.n) || 0) + 1, premiere: (avant && avant.premiere) || t, le: t, lieu, modifieLe: t } });
    H.d.changer("jeu");
    H.bruit && H.bruit("recolte");
    if (H.journal) H.journal.noter("rencontre:" + b.id, "j’ai rencontré un animal : " + b.nom.toLowerCase());
    montrer(b, !avant);
  }
  function montrer(b, nouvelle) {
    const v = vues()[b.id], im = image(b);
    const fermer = H.fenetre(H.el("div.carte-rencontre", null,
      H.el("h2", null, b.nom),
      H.el("div.portrait-rencontre", null, H.el("img", { src: im.src, alt: b.nom, width: im.w * 8, height: im.h * 8 })),
      nouvelle ? H.el("p.premiere-fois", null, "Première rencontre !") : null,
      H.el("p", null, H.el("em", null, b.latin), " · " + b.quand),
      H.el("p", null, b.fait),
      v ? H.el("p.discret", null, (v.n > 1 ? v.n + " rencontres, la première le " : "Rencontre du ") + new Date(v.premiere).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + (v.lieu ? ", " + v.lieu : "") + ".") : null,
      document.documentElement.dataset.vue !== "rencontres" ? H.el("div.boutons-bas", null, H.el("button.bouton", { type: "button", onclick: () => { fermer(); H.aller("rencontres"); } }, "Voir la collection")) : null));
  }
  // en entrant sur la ferme ou dans un jardin, quelques secondes après
  H.sur("vue", (vue) => {
    partir();
    if (vue !== "village" && !(vue === "terrain" && document.documentElement.dataset.ile)) return;
    attente = setTimeout(() => {
      const b = H.jeu && quiPasse();
      if (!b || document.querySelector(".dialogue, .voile")) return;
      if (vue === "village") return surLaFerme(b);
      const scene = document.querySelector(".cadre-toile-ile"), ile = (H.jeu.iles || {})[decodeURIComponent(location.hash.split("/")[1] || "")];
      if (scene && ile) dansLeJardin(b, scene, "dans « " + ile.nom + " »", ile);
    }, 9000);
  });

  // --- la collection -------------------------------------------------------------------------------
  H.vues.rencontres = {
    afficher(c) {
      const n = BETES.filter((b) => vues()[b.id]).length;
      c.append(H.el("h1", null, "Rencontres"),
        H.el("p.discret", null, n ? n + " sur " + BETES.length + ". Les autres passeront sur la ferme ou dans tes jardins, à leur saison." : "Des animaux des calanques passent parfois sur la ferme ou dans tes jardins. Clique dessus pour les rencontrer."),
        H.el("div.grille-rencontres", null, BETES.map((b) => {
          const vu = vues()[b.id], im = image(b, !vu);
          const dedans = [H.el("span.cadre-rencontre", null, H.el("img", { src: im.src, alt: "", width: im.w * 4, height: im.h * 4 })), H.el("strong", null, vu ? b.nom : "?"), H.el("small", null, vu ? b.latin : b.quand)];
          return vu ? H.el("button.case-rencontre", { type: "button", onclick: () => montrer(b) }, dedans) : H.el("div.case-rencontre.inconnue", null, dedans);
        })));
    },
  };
  H.rencontres = { BETES, PAL, parId, quiPasse, surLaFerme, dansLeJardin, pose, rencontrer, libre, ici: () => ici, ou: (b) => OU[b.id] || "sol" };
})();
