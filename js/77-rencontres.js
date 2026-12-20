// Les rencontres : de temps en temps (environ deux jours sur cinq), un animal des calanques passe sur
// la ferme ou dans un jardin, à sa vraie saison et à sa vraie heure. Il reste un moment, puis s'en va ;
// un clic, et il entre dans la collection. Rien ne le signale et rien n'est perdu : il reviendra.
(function () {
  const H = window.H;
  const PAL = {
    l: "#8f9b3a", k: "#23214a", w: "#f3f0dc", y: "#f6dc3a", Y: "#ffe9b8", o: "#ee8a3a", r: "#d8342c", n: "#9a6a3c", N: "#5a3a26", c: "#c98a4e",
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
      geste: "butine", f: { haut: ["..........kkkk.......", ".........kMMmmk......", ".........kMMMmmk.....", "..........kMMMmk.....", "..........kMooMk.....", "....kkk...kkookkk....", "...kNNNk.kNnnnnNkkk..", "kkkNkwNkkNnnnnnwkwkk.", "...kNNNnnnccccnkwkwk.", "....kkkkkkkkkkkkkkk.."], bas: [".....................", ".....................", ".....................", ".....................", ".....................", "....kkk..............", "...kNNNk.kkkkkkkkkk..", "kkkNkwNkkNnnnnnwkwkk.", "...kNNNnnnccccnkwkwk.", "....kkkkMMooMkkkkkk..", "........kMMoMk.......", "........kMMMMk.......", ".........kkkk........"] },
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
      geste: "lezard", f: { pose: ["...............kkkk....", "..............kvvvvkk..", "....kkkkkkkkkkkvvkvvvk.", "..kkgggggggggggvvvvvvvk", ".kggkbbkgkbbkgkbbkvkkk.", "kggkkbbkgkbbkgkbbkgk...", "kgk.kvvvvvvvvvvvvvvk...", "kgk..kkgkkkkkkkkgkkk...", ".kgk..kgk......kgk.....", "..kgk.kkk......kkk.....", "...kgkk................", "....kkgk...............", "......kk..............."], pompe: ["...............kkkk....", "..............kvvvvkk..", "..............kvvkvvvk.", "....kkkkkkkkkkgvvvvvvvk", "..kkgggggggggggvvvvkkk.", ".kggkbbkgkbbkgkbbkvk...", "kggkkbbkgkbbkgkbbkgk...", "kgk.kvvvvvvvvvvvvvkk...", "kgk..kkgkkkkkkkkkgk....", ".kgk..kgk.......kgk....", "..kgk.kkk.......kkk....", "...kgkk................", "......kk..............."], court1: [".......................", "...............kkkk....", "..............kvvvvkk..", "kkkkkkkkkkkkkkkvvkvvvk.", "ggggggggggggggvvvvvvvvk", "kkkkkbbkgkbbkgkbbkvkkk.", "....kbbkgkbbkgkbbkgk...", "...kgvvvvvvvvvvvvvvvk..", "..kgk.kkkkkkkkkkkkgkkk.", ".kgk................kgk", ".kk..................kk"], court2: [".......................", "...............kkkk....", "..............kvvvvkk..", "kkkkkkkkkkkkkkkvvkvvvk.", "ggggggggggggggvvvvvvvvk", "kkkkkbbkgkbbkgkbbkvkkk.", "....kbbkgkbbkgkbbkgk...", "....kvvvvvvvvvvvvvvk...", ".....kkgkkkkkkkkgkk....", "......kgk.....kgk......", "......kkk.....kkk......"] },
      d: ["...............kkkk....", "..............kvvvvkk..", "....kkkkkkkkkkkvvkvvvk.", "..kkgggggggggggvvvvvvvk", ".kggkbbkgkbbkgkbbkvkkk.", "kggkkbbkgkbbkgkbbkgk...", "kgk.kvvvvvvvvvvvvvvk...", "kgk..kkgkkkkkkkkgkkk...", ".kgk..kgk......kgk.....", "..kgk.kkk......kkk.....", "...kgkk................", "....kkgk...............", "......kk..............."] },
    { id: "rainette", nom: "Rainette méridionale", latin: "Hyla meridionalis", mois: [2, 3, 4, 5, 6, 7, 8, 9, 10], nuit: true, quand: "de février à octobre, le soir",
      fait: "Contrairement à la rainette verte, elle n’a pas de bande sombre sur les flancs. Ses doigts collants la font grimper partout.",
      d: ["..kkk...kkk..", ".koyok.koyok.", ".kykyk.kykyk.", ".kgggkkkgggk.", "kgggggggggggk", "kgkgggggggkgk", "kggkkkkkkkggk", ".kgwwwwwwwgk.", "kkggwwwwwggkk", "kgkggwwwggkgk", "kgkkggggggkgk", "kvvkkkkkkkvvk", ".kkk.....kkk."] },
    { id: "ecureuil", nom: "Écureuil roux", latin: "Sciurus vulgaris", mois: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], quand: "toute l’année, le jour",
      fait: "Il enterre des graines pour l’hiver et en oublie une partie : des pins poussent de ses oublis.",
      geste: "ecureuil", f: { assis: ["...k.k.......kkk..", "..kokk......koook.", "..kooook...koookok", ".kokoooook.kooookk", "kkoooooook.koooook", ".kwwooook..kooocok", "..kkwoook.koooocok", "...kwooookkooocck.", "..koowoooookoocck.", "..kkowwooooookck..", "....kwwoooooook...", "....kkwwoooook....", "...koookkooook....", "...kkkkkkkkkk....."], queue: [".............kkk..", "...k.k......koook.", "..kokk.....koookok", "..kooook..kooooookk", ".kokoooook.koooook.", "kkoooooook.koooook", ".kwwooook..kooocok", "..kkwoook.koooocok", "...kwooookkooocck.", "..koowoooookoocck.", "..kkowwooooookck..", "....kwwoooooook...", "...koookkooook....", "...kkkkkkkkkk....."], bond: ["..................kkk.....", "................kkocokk...", "..k.k..........koocooookk.", ".kokok........koocoooocook", "koooookkkkkkkkkocoooocoook", "kokoooooooooooocoooocooook", "ooooooooooooooooooocoooock", "kwooooooooooooookkkkkkkkk.", ".kkkowwwwwwwwwook.........", "..kokkkkkkkkkokkok........", "...kook......kook.........", "....kk........kk..........", ".........................."] },
      d: ["...k.k.......kkk..", "..kokk......koook.", "..kooook...koookok", ".kokoooook.kooookk", "kkoooooook.koooook", ".kwwooook..kooocok", "..kkwoook.koooocok", "...kwooookkooocck.", "..koowoooookoocck.", "..kkowwooooookck..", "....kwwoooooook...", "....kkwwoooook....", "...koookkooook....", "...kkkkkkkkkk....."] },
    { id: "mesange", nom: "Mésange charbonnière", latin: "Parus major", mois: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], quand: "toute l’année, le jour",
      fait: "La plus grande de nos mésanges. Sa cravate noire est plus large chez le mâle. Dès janvier, son chant le plus connu sonne comme une pompe à vélo.",
      geste: "sautille", f: { pose: ["....kkkk.......", "...kkkkkk......", "kkkkwwwkkk.....", "..kwwwwwkllk...", "..kkwwwkllllk..", "..kykkkyllmmk..", "..kyykyylmmmmk.", "...kyykyymmmmkk", "....kykyymmkkkk", ".....kkkkkk....", "......k.k......", "......k.k......"], saut: ["....kkkk.......", "...kkkkkk......", "kkkkwwwkkk.....", "..kwwwwwkllk...", "..kkwwwkllllk..", "..kykkkyllmmk..", "..kyykyylmmmmk.", "...kyykyymmmmkk", "....kykyymmkkkk", ".....kkkkkk....", "......kk.......", "..............."] },
      d: ["....kkkk.......", "...kkkkkk......", "kkkkwwwkkk.....", "..kwwwwwkllk...", "..kkwwwkllllk..", "..kykkkyllmmk..", "..kyykyylmmmmk.", "...kyykyymmmmkk", "....kykyymmkkkk", ".....kkkkkk....", "......k.k......", "......k.k......"] },
    { id: "genette", nom: "Genette commune", latin: "Genetta genetta", mois: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], nuit: true, quand: "toute l’année, la nuit",
      fait: "Tachetée, avec une longue queue annelée, elle grimpe aux arbres aussi bien qu’elle marche. Elle ne sort que la nuit, et presque personne ne la voit.",
      geste: "marche", f: { un: ["..................................", ".........................k...k....", "........................kYk.kYk...", ".............kkkkkkkkk..kNYkYNk...", "..........kkkNNNNNNNNNkkYYYYYYk...", "....kkkkkkYYNYYNYYNYYNNYYYYkYYkk..", "kkkkYYNNYYNYYNYYNYYNYYNYYYYYYYYYk.", "NYNNYYNNYYNNYYNYYNYYNYYYYYwYwwYk..", "NYNNkkkkkkYwwwwwwwwwwwwwYkkkkkk...", "kkkk......kkNkNkkkkkkNkNk.........", "............kNNk....kNkkNk........", ".............kk......k..k.........", ".................................."], deux: ["..................................", ".........................k...k....", "........................kYk.kYk...", ".............kkkkkkkkk..kNYkYNk...", "..........kkkNNNNNNNNNkkYYYYYYk...", "....kkkkkkYYNYYNYYNYYNNYYYYkYYkk..", "kkkkYYNNYYNYYNYYNYYNYYNYYYYYYYYYk.", "NYNNYYNNYYNNYYNYYNYYNYYYYYwYwwYk..", "NYNNkkkkkkYwwwwwwwwwwwwwYkkkkkk...", "kkkk......kkNkNkkkkkkNkNk.........", "...........kNkkNk....kNNk.........", "............k..k......kk..........", ".................................."] },
      d: ["..................................", ".........................k...k....", "........................kYk.kYk...", ".............kkkkkkkkk..kNYkYNk...", "..........kkkNNNNNNNNNkkYYYYYYk...", "....kkkkkkYYNYYNYYNYYNNYYYYkYYkk..", "kkkkYYNNYYNYYNYYNYYNYYNYYYYYYYYYk.", "NYNNYYNNYYNNYYNYYNYYNYYYYYwYwwYk..", "NYNNkkkkkkYwwwwwwwwwwwwwYkkkkkk...", "kkkk......kkNkNkkkkkkNkNk.........", "............kNNk....kNkkNk........", ".............kk......k..k.........", ".................................."] },
  ];
  const parId = Object.fromEntries(BETES.map((b) => [b.id, b]));

  // --- leur image, et leur ombre tant qu'on ne les a pas vus -------------------------------------
  const images = {};
  function image(b, ombre, pose) {
    const cle = b.id + (ombre ? "|o" : "") + (pose ? "|" + pose : ""), d = pose ? b.f[pose] : b.d;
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

  // --- comment ils bougent : chacun comme le vrai (en unités d'un pixel d'écran à la taille 3) ------
  const lisse = (u) => u * u * (3 - 2 * u), R = Math.random;
  const VOL = [[0, 0, 0], [0.2, 46, -30], [0.45, 84, 12], [0.7, 20, 34], [0.85, -34, 4], [1, 0, 0]];
  const GESTES = {
    // posé : il respire
    pose: (e, t) => ({ y: Math.floor(t / 1.2) % 2 ? -2 : 0 }),
    // papillons et oiseaux en vol : une grande boucle, par crans, en battant des ailes
    vol(e, t) {
      const f = Math.floor(((t % 14) / 14) * 84) / 84;
      for (let i = 1; i < VOL.length; i++) if (f <= VOL[i][0]) { const a = VOL[i - 1], b = VOL[i], u = lisse((f - a[0]) / (b[0] - a[0])); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, ailes: Math.floor(t * 4) % 2 }; }
      return {};
    },
    // moro-sphinx : suspendu devant une fleur, les ailes en vibration, puis un trait vers la suivante
    butine(e, t) {
      const fx = (n) => [-60, -20, 20, 60][n];
      if (e.f == null) Object.assign(e, { f: 1, de: t, dur: 2 + R() * 2, vers: null, dir: -1 });
      let x, y;
      if (e.vers != null) {
        const u = Math.min(1, (t - e.de) / 0.35);
        x = fx(e.f) + (fx(e.vers) - fx(e.f)) * lisse(u); y = -6 * Math.sin(u * Math.PI);
        if (u >= 1) Object.assign(e, { f: e.vers, vers: null, de: t, dur: 1.8 + R() * 2.5 });
      } else {
        x = fx(e.f) + Math.round(Math.sin(t * 9) * 1.2); y = Math.round(Math.sin(t * 13) * 1.5);
        if (t - e.de > e.dur) { let n; do n = Math.floor(R() * 4); while (n === e.f); e.dir = Math.sign(fx(n) - fx(e.f)); e.vers = n; e.de = t; }
      }
      return { pose: Math.floor(t * 22) % 2 ? "haut" : "bas", x, y, miroir: e.dir > 0 };
    },
    // lézard ocellé : immobile au soleil, hoche la tête, détale d'un trait et s'arrête net
    lezard(e, t) {
      if (!e.m) Object.assign(e, { m: "pose", de: t, x: 0, dir: 1, dur: 3 });
      let pose = "pose";
      if (e.m === "pose") {
        if (t - e.de > e.dur) { e.m = R() < 0.45 ? "hoche" : "court"; e.de = t; e.dx = (40 + R() * 60) * e.dir; if (Math.abs(e.x + e.dx) > 110) { e.dir *= -1; e.dx = -e.dx; } e.x0 = e.x; }
      } else if (e.m === "hoche") {
        const n = Math.floor((t - e.de) / 0.22); pose = n % 2 ? "pompe" : "pose";
        if (n >= 4) Object.assign(e, { m: "pose", de: t, dur: 1.5 + R() * 3 });
      } else {
        const u = Math.min(1, (t - e.de) / 0.45); e.x = e.x0 + e.dx * u; pose = Math.floor(t * 16) % 2 ? "court1" : "court2";
        if (u >= 1) Object.assign(e, { m: "pose", de: t, dur: 2.5 + R() * 4 });
      }
      return { pose, x: e.x, miroir: e.dir < 0 };
    },
    // écureuil : assis, petites secousses de queue, puis trois grands bonds
    ecureuil(e, t) {
      if (!e.m) Object.assign(e, { m: "assis", de: t, x: 0, dir: -1, dur: 2.5 });
      let pose = "assis", y = 0;
      if (e.m === "assis") {
        const k = (t - e.de) % 1.3; if (k < 0.18 || (k > 0.3 && k < 0.42)) pose = "queue";
        if (t - e.de > e.dur) { Object.assign(e, { m: "bond", n: 3, de: t, x0: e.x }); if (e.x - 80 < -120) e.dir = 1; if (e.x + 80 > 120) e.dir = -1; }
      } else {
        const u = Math.min(1, (t - e.de) / 0.42); e.x = e.x0 + 26 * u * e.dir; y = -16 * Math.sin(u * Math.PI) + 6; pose = u < 0.9 ? "bond" : "assis";
        if (u >= 1) { e.n--; e.x0 = e.x; e.de = t; if (!e.n) Object.assign(e, { m: "assis", dur: 2 + R() * 3 }); }
      }
      return { pose, x: e.x, y, miroir: e.dir > 0 };
    },
    // mésange : jamais immobile ; elle se retourne d'un coup, sautille par deux ou trois petits
    // bonds, s'arrête, recommence, sans aller bien loin
    sautille(e, t) {
      if (!e.m) Object.assign(e, { m: "pose", de: t, dur: 1, x: 0, dir: -1 });
      let pose = "pose", y = 0;
      if (e.m === "pose") {
        if (t - e.de > e.dur * 0.5 && !e.tourne && R() < 0.04) { e.dir = -e.dir; e.tourne = true; }
        if (t - e.de > e.dur) { if (Math.abs(e.x) > 36) e.dir = -Math.sign(e.x); Object.assign(e, { m: "saut", de: t, x0: e.x, n: 1 + Math.floor(R() * 3), tourne: false }); }
      } else {
        const u = Math.min(1, (t - e.de) / 0.18); e.x = e.x0 + 12 * e.dir * u; y = -8 * Math.sin(u * Math.PI); pose = u < 1 ? "saut" : "pose";
        if (u >= 1) { if (--e.n > 0) Object.assign(e, { de: t + 0.06, x0: e.x }); else Object.assign(e, { m: "pose", de: t, dur: 0.6 + R() * 1.6 }); }
      }
      return { pose, x: e.x, y, miroir: e.dir > 0 };
    },
    // genette : marche lente et basse, s'arrête pour écouter, repart
    marche(e, t, dt) {
      if (!e.m) Object.assign(e, { m: "marche", x: -130, de: t, dir: 1, dur: 5 });
      let pose = "un";
      if (e.m === "marche") {
        e.x += e.dir * 16 * dt; pose = Math.floor(t * 3.2) % 2 ? "un" : "deux";
        if (t - e.de > e.dur) { e.m = "ecoute"; e.de = t; }
        if (e.x > 130) e.dir = -1; if (e.x < -130) e.dir = 1;
      } else if (t - e.de > 2.2) Object.assign(e, { m: "marche", de: t, dur: 4 + R() * 5 });
      return { pose, x: e.x, miroir: e.dir < 0 };
    },
  };

  // --- il passe dans la scène, un peu plus d'une minute ----------------------------------------------
  let visite = null, attente = 0, bouge = 0;
  // leur vraie taille, en pixels du décor (Lóló, 1,20 m, en fait 19 : un pixel = 6 cm ; une poule, 7).
  // Les plus petits (papillons, rainette) gardent 3 pixels, pour qu'on puisse encore les voir.
  const TAILLE = { mesange: 3, rougegorge: 3, huppe: 4.5, guepier: 5, "petit-duc": 3.5, citron: 3, flambe: 3, "moro-sphinx": 3, "paon-de-nuit": 3, rainette: 3, ecureuil: 7, "lezard-ocelle": 10, genette: 15 };
  function partir() { clearTimeout(attente); clearInterval(bouge); if (visite) visite.remove(); visite = null; }
  function venir(b, scene, lieu, ile) {
    partir();
    // (à leur taille dans le décor, arrondie au pixel de l'écran)
    // (sur la ferme, un pixel du décor ; dans un jardin, 6 cm d'après l'échelle du jardin et le zoom)
    const toile = scene.querySelector("canvas");
    const px = ile ? (32 * (H.local.zoomTerrain || (innerWidth < 640 ? 0.75 : 1)) / (ile.caseM || 0.5)) * 0.06
      : toile && toile.width ? toile.clientWidth / toile.width : 3;
    const im = image(b), dpr = devicePixelRatio || 1;
    const k = Math.max(1, Math.round(((TAILLE[b.id] || 4) * px / Math.max(im.w, im.h)) * dpr)) / dpr, r = H.alea("place|" + jourDe(H.maintenant()));
    const img = H.el("img", { src: im.src, alt: "", style: "width:" + im.w * k + "px;height:" + im.h * k + "px" });
    visite = H.el("button.rencontre" + (H.ciel.etat().soleil.alt < -2 ? ".la-nuit" : ""), { type: "button", "aria-label": "Un animal de passage : " + b.nom,
      style: "left:" + Math.round(28 + r() * 44) + "%;top:" + Math.round(38 + r() * 24) + "%", onclick: (e) => { e.stopPropagation(); rencontrer(b, lieu); } }, img);
    scene.appendChild(visite);
    // (en JavaScript, à 15 images par seconde : il bouge même là où les animations CSS sont coupées)
    const geste = GESTES[b.geste || (b.vol ? "vol" : "pose")], etat = {}, t0 = performance.now(), s = Math.max(k, px / 3) / 3;
    let avant = t0, poseVue = null;
    bouge = setInterval(() => {
      const ici = performance.now(), t = (ici - t0) / 1000, o = geste(etat, t, (ici - avant) / 1000) || {};
      avant = ici;
      if (o.pose && o.pose !== poseVue) { const f = image(b, false, o.pose); img.src = f.src; img.style.width = f.w * k + "px"; img.style.height = f.h * k + "px"; poseVue = o.pose; }
      visite.style.transform = "translate(" + Math.round((o.x || 0) * s) + "px," + Math.round((o.y || 0) * s) + "px)";
      img.style.transform = "scaleX(" + (o.miroir ? -1 : 1) * (o.ailes ? 0.72 : 1) + ")";
    }, 1000 / 15);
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
      const b = H.jeu && quiPasse(), scene = document.querySelector(vue === "village" ? ".village" : ".cadre-toile-ile");
      if (!b || !scene || document.querySelector(".dialogue, .voile")) return;
      const ile = vue === "terrain" && (H.jeu.iles || {})[decodeURIComponent(location.hash.split("/")[1] || "")];
      venir(b, scene, ile ? "dans « " + ile.nom + " »" : "sur la ferme", ile || null);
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
  H.rencontres = { BETES, PAL, parId, quiPasse, venir };
})();
