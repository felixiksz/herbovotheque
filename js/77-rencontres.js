// Les rencontres : de temps en temps (environ deux jours sur cinq), un animal des calanques passe sur
// la ferme ou dans un jardin, à sa vraie saison et à sa vraie heure. Il reste un moment, puis s'en va ;
// un clic, et il entre dans la collection. Rien ne le signale et rien n'est perdu : il reviendra.
(function () {
  const H = window.H;
  const PAL = {
    k: "#23214a", w: "#f3f0dc", y: "#f6dc3a", Y: "#ffe9b8", o: "#ee8a3a", r: "#d8342c", n: "#9a6a3c", N: "#5a3a26", c: "#c98a4e",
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
      d: ["...kkkk..........", "...knnnkk........", "....knnnnk.......", "....knnnnnk......", ".....knnnnnk.....", "......knnnnkk....", "kkk..kooonnkckk..", "kNNkkkooccccccck.", "kwNNwNccccccckkk.", "kNNwkcccccccckwkk", ".kkk.kwwwwwcckk.k", ".....kkkkkkkk...k", "................k"] },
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
    { id: "tichodrome", nom: "Tichodrome échelette", latin: "Tichodroma muraria", mois: [11, 12, 1, 2, 3], vol: true, quand: "en hiver, sur les falaises, le jour",
      fait: "Il niche en haute montagne et descend l’hiver sur les falaises, parfois jusqu’aux calanques. Le voir est une vraie chance.",
      d: ["..........k.........", ".........kk.........", "........kmmk........", "kkk....kmkkmk....kkk", "kMMkkk.kmmmmk.kkkMMk", ".kwMrrkkmmmmkkrrMwk.", ".kMMrrrrmmmmrrrrMMk.", "..kwMrrrmmmmrrrMwk..", "...kMMrrmmmmrrMMk...", "....kkkkMMMMkkkk....", "........kMMk........", "........kwwk........", ".........kk........."] },
    { id: "genette", nom: "Genette commune", latin: "Genetta genetta", mois: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], nuit: true, quand: "toute l’année, la nuit",
      fait: "Tachetée, avec une longue queue annelée, elle grimpe aux arbres aussi bien qu’elle marche. Elle ne sort que la nuit, et presque personne ne la voit.",
      d: ["....................k..k.", "...................kYkkYk", "........kkkkkkkkkkkkYYYYk", ".......kYNYYNYYNYYNYYkYYkk", "kkkkkkkkYYYNYYNYYNYYYYYwwk", "kYkYkYkYYNYYNYYNYYNYYkkkk.", "kkkkkkkkYYYYYYYYYYYYYk....", "........kYYkkkkkkkYYkk....", "........kYk......kYk......", "........kkk......kkk......"] },
  ];
  const parId = Object.fromEntries(BETES.map((b) => [b.id, b]));

  // --- leur image, et leur ombre tant qu'on ne les a pas vus -------------------------------------
  const images = {};
  function image(b, ombre) {
    const cle = b.id + (ombre ? "|o" : "");
    if (images[cle]) return images[cle];
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = Math.max(...b.d.map((l) => l.length)); c.height = b.d.length;
    b.d.forEach((l, y) => [...l].forEach((ch, x) => { if (PAL[ch]) { g.fillStyle = ombre ? "#5f6aa8" : PAL[ch]; g.fillRect(x, y, 1, 1); } }));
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

  // --- il passe : posé ou voletant dans la scène, un peu plus d'une minute ------------------------
  let visite = null, attente = 0;
  function partir() { clearTimeout(attente); if (visite) visite.remove(); visite = null; }
  function venir(b, scene, lieu) {
    partir();
    const im = image(b), k = innerWidth <= 640 ? 2 : 3, r = H.alea("place|" + jourDe(H.maintenant()));
    visite = H.el("button.rencontre" + (b.vol ? ".vole" : "") + (H.ciel.etat().soleil.alt < -2 ? ".la-nuit" : ""), { type: "button", "aria-label": "Un animal de passage : " + b.nom,
      style: "left:" + Math.round(28 + r() * 44) + "%;top:" + Math.round(38 + r() * 24) + "%", onclick: (e) => { e.stopPropagation(); rencontrer(b, lieu); } },
      H.el("img", { src: im.src, alt: "", width: im.w * k, height: im.h * k }));
    scene.appendChild(visite);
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
      venir(b, scene, ile ? "dans « " + ile.nom + " »" : "sur la ferme");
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
