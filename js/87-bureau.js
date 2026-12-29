// L'ordinateur de la ferme : les outils (flashcartes, réglages, lettres, labo, serre, îles,
// tisanes) s'ouvrent dans une fenêtre, sous une barre de menus jaune, à côté d'icônes en pixels,
// comme le bureau de l'herbothèque. Les scènes (ferme, maison, balade, îles) restent en plein écran.
(function () {
  const H = window.H;

  // le titre de chaque fenêtre ; les vues absentes de cette liste ne s'ouvrent pas en fenêtre
  const FENETRES = {
    cartes: "Flashcartes",
    get tisanes() { return H.monde === "mesi" ? "Mes formules" : "Placard à synergies"; },
    labo: "Labo",
    serre: "Serre",
    lettres: "Boîte aux lettres",
    taches: "To-do liste",
    carnet: "Carnet",
    devis: "Devis et factures",
    terrain: "Terrain",
    reglages: "Réglages",
    textes: "Les textes du jeu",
    surprises: "Surprises",
    rencontres: "Rencontres",
  };
  // l'herbothèque et ses fiches ont déjà leur propre bureau : seulement la barre jaune
  const ORDI = ["herbotheque", "fiche"];

  // les icônes du bureau, 12 × 12 pixels
  const PAL = {
    k: "#23214a", w: "#f3f0dc", y: "#f6ee55", c: "#ff5b4f", v: "#4aa63e", V: "#2f6b35", b: "#3d5ee8",
    B: "#a8d8ec", m: "#c93f6e", o: "#e9b44c", n: "#9a6a3c", g: "#b8b6cc", G: "#8d90b0",
  };
  const ICONES = [
    ["village", "Ferme", [
      ".....kk.....", "....kcck....", "...kcccck...", "..kcccccck..", ".kcccccccck.", "kkkkkkkkkkkk",
      ".kwwwwwwwwk.", ".kwbbwwkkwk.", ".kwbbwwknwk.", ".kwwwwwknwk.", "vkkkkkkkkkkv", "vvvvvvvvvvvv"]],
    ["herbotheque", "Herbothèque", [
      "...kkkkkk...", "...knnnnk...", "..kkkkkkkk..", "..kwwwwwwk..", ".kwwvwwvwwk.", ".kwvvwvvwwk.",
      ".kwwvvvwwwk.", ".kwwwvwwwwk.", ".kwoooooowk.", ".kwoooooowk.", "..kwwwwwwk..", "...kkkkkk..."]],
    ["cartes", "Flashcartes", [
      "...kkkkkkkk.", "...kyyyyyyk.", "kkkkkkkkkyk.", "kwwwwwwwkyk.", "kwkkkkkwkyk.", "kwwwwwwwkyk.",
      "kwkkkwwwkyk.", "kwwwwwwwkkk.", "kwwmmwwwk...", "kwwmmwwwk...", "kwwwwwwwk...", "kkkkkkkkk..."]],
    ["tisanes", "Synergies", [
      "...g..g.....", "..g..g......", "...g..g.....", "............", "kkkkkkkkk...", "kwwwwwwwkkk.",
      "kwoooooowk.k", "kwoooooowk.k", "kwwwwwwwkkk.", ".kwwwwwk....", "kkkkkkkkkk..", ".kkkkkkkk..."]],
    ["labo", "Labo", [
      "....kkkk....", "....kwwk....", "....kwwk....", "....kwwk....", "...kwwwwk...", "...kwwwwk...",
      "..kwwwwwwk..", "..kmmmmmmk..", ".kmmwmmmmmk.", ".kmmmmmwmmk.", "kmmmmmmmmmmk", "kkkkkkkkkkkk"]],
    ["serre", "Serre", [
      "....kkkk....", "..kkBBBBkk..", ".kBBBBkBBBk.", ".kBBBBkBBBk.", "kBBBBBkBBBBk", "kBBBBBkBBBBk",
      "kBvBBBkBBvBk", "kvvvBBkBvvvk", "kkkkkkkkkkkk", "kggggggggggk", "kkkkkkkkkkkk", "............"]],
    ["lettres", "Lettres", [
      "............", "kkkkkkkkkkkk", "kwkwwwwwwkwk", "kwwkwwwwkwwk", "kwwwkwwkwwwk", "kwwwwccwwwwk",
      "kwwwkcckwwwk", "kwwkwwwwkwwk", "kwkwwwwwwkwk", "kkwwwwwwwwkk", "kkkkkkkkkkkk", "............"]],
    ["carnet", "Carnet", [
      "..kkkkkkkk..", ".kmkwwwwwwk.", ".kmkwkkkkwk.", ".kmkwwwwwwk.", ".kmkwkkkwwk.", ".kmkwwwwwwk.", ".kmkwkkkkwk.", ".kmkwwwwwwk.", ".kmkwkkwwwk.", ".kmkwwwwwwk.", "..kkkkkkkk..", "............"]],
    ["taches", "To-do", [
      "............", ".kkkkkkkkkk.", ".kwwwwwwwwk.", ".kwvwkkkkwk.", ".kvvwwwwwwk.", ".kwwwwwwwwk.", ".kwvwkkkkwk.", ".kvvwwwwwwk.", ".kwwwwwwwwk.", ".kwcwkkkkwk.", ".kwwwwwwwwk.", ".kkkkkkkkkk."]],
    ["devis", "Devis", [
      "..kkkkkkk...", "..kwwwwwkk..", "..kwkkkwkwk.", "..kwwwwwkkkk", "..kwkkkkkwwk", "..kwwwwwwwwk", "..kwkkkkwwwk", "..kwwwwwwwwk", "..kwwwkoookk", "..kwwwwoooko", "..kkkkkkkkk.", "............"]],
    ["terrain", "Terrain", [
      "............", "...vv..vv...", "..vVVvvVVv..", "..vVVVVVVv..", "...vvVVvv...", ".....VV.....",
      ".....VV.....", "....nnnn....", "..nnnnnnnn..", ".nnnnnnnnnn.", "knnnnnnnnnnk", "kkkkkkkkkkkk"]],
    ["rencontres", "Rencontres", [
      "............", ".kk......kk.", "kyyk....kyyk", "kyoyk..kyoyk", "kyooykkyooyk", ".kyyykkyyyk.",
      "..kyykkyyk..", ".kyoykkyoyk.", ".kyyykkyyyk.", "..kkk..kkk..", "............", "............"]],
    ["reglages", "Réglages", [
      "....kkkk....", ".kk.kggk.kk.", ".kgkkggkkgk.", "..kggggggk..", "kkggkkkkgGkk", "kgggk..kgGGk",
      "kgggk..kgGGk", "kkggkkkkGGkk", "..kgGGGGGk..", ".kGkkGGkkGk.", ".kk.kGGk.kk.", "....kkkk...."]],
  ];

  const cacheIcones = {};
  function icone(motif) {
    const cle = motif.join("");
    if (!cacheIcones[cle]) {
      const c = document.createElement("canvas");
      c.width = c.height = 12;
      const x = c.getContext("2d");
      motif.forEach((l, j) => [...l].forEach((ch, i) => {
        if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); }
      }));
      cacheIcones[cle] = c.toDataURL("image/png");
    }
    return H.el("img.icone-pixel", { src: cacheIcones[cle], alt: "", width: 36, height: 36 });
  }

  // la note rapide, toujours dans un coin de l'écran (un geste, et on écrit)
  document.body.appendChild(H.el("button.note-rapide-bouton", { type: "button", title: "Note rapide (" + H.touche("J") + ")", "aria-label": "Note rapide", onclick: () => H.carnet && H.carnet.noteRapide() },
    icone(ICONES.find((x) => x[0] === "carnet")[2])));

  // dans le menu du haut, les réglages en icône : le même rouage gris
  const lienReglages = document.querySelector("#menu .menu-reglages");
  if (lienReglages) { lienReglages.title = "Réglages"; lienReglages.replaceChildren(icone(ICONES.find((x) => x[0] === "reglages")[2])); }

  // (sur téléphone, la rangée d'icônes défile de côté : elle garde sa position d'une page à l'autre,
  // au lieu de revenir au début à chaque clic)
  let defileIcones = 0;
  function icones(vue) {
    const nav = H.el("nav.icones-bureau", { "aria-label": "Bureau" },
      ICONES.map(([v, nom, motif]) => H.el("a.icone-bureau" + (v === vue ? ".ouverte" : ""), { href: "#" + (v === "village" ? "ferme" : v) }, icone(motif), H.el("span", null, v === "tisanes" && H.monde === "mesi" ? "Formules" : nom)))
    );
    nav.addEventListener("scroll", () => { if (nav.isConnected) defileIcones = nav.scrollLeft; }, { passive: true });
    requestAnimationFrame(() => { nav.scrollLeft = defileIcones; });
    return nav;
  }

  // --- sur téléphone : une barre en bas, sous le pouce ------------------------------------------
  // Les quatre lieux de tous les jours, et « Plus » pour les autres. Elle se cache dans les scènes
  // (la maison, la balade, le dodo), dans un jardin (ses outils prennent la place) et quand on écrit.
  const POUCE = [["village", "Ferme"], ["terrain", "Jardins"], ["cartes", "Cartes"], ["herbotheque", "Herbothèque"]];
  const motifDe = (v) => ICONES.find((x) => x[0] === v)[2];
  const lienDe = (v) => "#" + (v === "village" ? "ferme" : v);
  const nomDe = (v, nom) => (v === "tisanes" && H.monde === "mesi" ? "Formules" : nom);
  let feuille = null;
  const fermerPlus = () => { if (feuille) feuille.remove(); feuille = null; boutonPlus.setAttribute("aria-expanded", "false"); };
  function ouvrirPlus() {
    if (feuille) return fermerPlus();
    const autres = ICONES.filter(([v]) => !POUCE.some(([w]) => w === v));
    feuille = H.el("div.voile-plus", { onclick: (e) => { if (e.target === feuille || e.target.closest("a, button")) fermerPlus(); } },
      H.el("nav.feuille-plus", { "aria-label": "Les autres lieux" },
        autres.map(([v, nom, motif]) => H.el("a.icone-bureau", { href: lienDe(v) }, icone(motif), H.el("span", null, nomDe(v, nom)))),
        H.el("button.icone-bureau", { type: "button", onclick: () => H.carnet && H.carnet.noteRapide() }, icone(motifDe("carnet")), H.el("span", null, "Note rapide"))));
    document.body.appendChild(feuille);
    boutonPlus.setAttribute("aria-expanded", "true");
  }
  const boutonPlus = H.el("button.lien-pouce.plus-pouce", { type: "button", "aria-expanded": "false", onclick: ouvrirPlus },
    icone(["............", ".yyyy..BBBB.", ".yyyy..BBBB.", ".yyyy..BBBB.", ".yyyy..BBBB.", "............", "............", ".cccc..vvvv.", ".cccc..vvvv.", ".cccc..vvvv.", ".cccc..vvvv.", "............"]), H.el("span", null, "Plus"));
  const barre = H.el("nav.barre-pouce", { "aria-label": "Aller à" },
    POUCE.map(([v, nom]) => H.el("a.lien-pouce", { href: lienDe(v), "data-vue": v }, icone(motifDe(v)), H.el("span", null, nom))), boutonPlus);
  document.body.appendChild(barre);
  document.addEventListener("keydown", (e) => e.key === "Escape" && feuille && fermerPlus());
  H.sur("vue", (vue) => {
    fermerPlus();
    const racine = document.documentElement, ici = vue === "fiche" ? "herbotheque" : vue;
    if (["dodo", "balade", "maison"].includes(vue) || racine.dataset.ile) delete racine.dataset.barre; else racine.dataset.barre = "1";
    let trouve = false;
    barre.querySelectorAll("a").forEach((a) => { if (a.dataset.vue === ici) { a.setAttribute("aria-current", "page"); trouve = true; } else a.removeAttribute("aria-current"); });
    boutonPlus.classList.toggle("ici", !trouve);
  });

  // Prépare la fenêtre dans le conteneur de la page et renvoie l'endroit où la vue se dessine.
  function cadre(vue, conteneur) {
    const contenu = H.el("div.contenu-vue");
    conteneur.append(
      icones(vue),
      H.el("section.fenetre-vue", null,
        H.el("div.titre-fenetre", null,
          (vue === "reglages" || vue === "cartes") && (vue === "reglages" ? H.avantReglages : H.avantCartes) && (vue === "reglages" ? H.avantReglages : H.avantCartes) !== "#ferme"
            ? H.el("a.fermer-fenetre", { href: vue === "reglages" ? H.avantReglages : H.avantCartes, "aria-label": "Fermer et revenir où j’étais", title: "Revenir où j’étais" }, "×")
            : H.el("a.fermer-fenetre", { href: "#ferme", "aria-label": "Fermer et revenir à la ferme", title: "Revenir à la ferme" }, "×"),
          H.el("span", null, FENETRES[vue])
        ),
        contenu
      )
    );
    return contenu;
  }

  // L'herbothèque et ses fiches gardent leur propre bureau, avec les mêmes icônes à gauche.
  function cadreOrdi(vue, conteneur) {
    const contenu = H.el("div.contenu-ordi");
    conteneur.append(icones(vue === "fiche" ? "herbotheque" : vue), contenu);
    return contenu;
  }

  // « fenetre » pour les outils, « ordi » pour l'herbothèque, rien pour les scènes
  function mode(vue, params) {
    if (vue === "terrain" && params[0]) return null;
    if (FENETRES[vue]) return "fenetre";
    if (ORDI.includes(vue)) return "ordi";
    return null;
  }

  // Des onglets, comme dans la maquette : une rangée en haut, ou une liste à gauche (lateral),
  // comme les préférences d'un vieux Mac. sections : [{ nom, el }] ; l'onglet ouvert est retenu.
  const ouverts = {};
  function onglets(sections, opts) {
    opts = opts || {};
    sections = sections.filter((s) => s && s.el);
    let actif = Math.min(ouverts[opts.cle] || 0, sections.length - 1);
    const boutons = sections.map((s, i) => H.el("button.onglet-vue", {
      type: "button",
      role: "tab",
      onclick() { actif = ouverts[opts.cle] = i; montrer(); },
    }, s.nom));
    const panneau = H.el("div.panneau-onglet", { role: "tabpanel" });
    function montrer() {
      boutons.forEach((b, i) => { b.classList.toggle("actif", i === actif); b.setAttribute("aria-selected", String(i === actif)); });
      panneau.replaceChildren(...[].concat(sections[actif].el));
      // une section seule dans son onglet : toujours ouverte, sans son titre (c'est celui de l'onglet)
      if (panneau.children.length === 1 && panneau.firstChild.tagName === "DETAILS") panneau.firstChild.open = true;
    }
    montrer();
    return H.el("div.onglets-vue" + (opts.lateral ? ".lateral" : ""), null, H.el("div.rangee-onglets", { role: "tablist" }, boutons), panneau);
  }

  // la date dans la barre de menus (sans l'heure)
  function heure() {
    let h = H.$("#heure-entete");
    if (!h) {
      h = H.el("span#heure-entete.heure-entete");
      // le carnet : la dernière page ouverte (ou le carnet), en un clic
      const carnet = H.el("a.carnet-entete", { href: "#carnet", title: "Le carnet (sa dernière page)", onclick: (e) => {
        const r = (H.local.recents || []).find((x) => /^carnet\//.test(x.hash));
        if (r) { e.preventDefault(); location.hash = "#" + r.hash; }
      } }, icone(ICONES.find((x) => x[0] === "carnet")[2]), H.el("span", null, "Carnet"));
      H.$("#entete").append(carnet);
      // la loupe : chercher dans tout le jeu (aussi Ctrl K ou ⌘K)
      H.$("#entete").append(H.el("button.chercher-entete", { type: "button", title: "Chercher partout (" + H.touche("K") + ")", "aria-label": "Chercher partout", onclick: () => H.carnet && H.carnet.chercherPartout(),
        html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>' }), h);
    }
    h.textContent = new Date().toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  }
  setInterval(() => (document.documentElement.dataset.bureau || document.documentElement.dataset.ile) && heure(), 60e3);

  H.bureau = {
    mode,
    cadre,
    cadreOrdi,
    onglets,
    heure,
    preparer(m) {
      if (m) document.documentElement.dataset.bureau = m;
      else delete document.documentElement.dataset.bureau;
      if (m) heure();
    },
  };
})();
