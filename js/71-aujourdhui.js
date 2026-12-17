// « Aujourd'hui », sur la ferme : trois lignes au plus, les choses qui attendent vraiment (une
// lettre, des cartes à revoir, une récolte, le labo, la serre). Un clic, et on y est. On peut
// replier la liste (sur cet appareil) ; quand rien n'attend, elle le dit et ne réclame rien.
(function () {
  const H = window.H;
  const pl = (n, un, plusieurs) => n + " " + (n > 1 ? plusieurs : un);

  function lignes() {
    const l = [];
    const lettres = H.lettres ? H.lettres.aLire() : 0;
    if (lettres) l.push({ texte: pl(lettres, "lettre à lire", "lettres à lire"), lien: "lettres" });
    const dues = H.cartes.aRevoir();
    if (dues) l.push({ texte: pl(dues, "carte à revoir", "cartes à revoir"), aide: "5 minutes", lien: "cartes/court" });
    const pret = H.labo ? H.labo.prets() : [];
    if (pret.length) l.push({ texte: pret.length === 1 ? pret[0] + " : c’est prêt" : pret.length + " préparations prêtes", aide: "labo", lien: "labo" });
    const r = H.terrain.recoltes()[0];
    if (r) l.push({ texte: r.plantes.length === 1 ? "À récolter : " + r.plantes[0] + (r.n > 1 ? " (" + r.n + ")" : "") : pl(r.n, "plante à récolter", "plantes à récolter"), aide: "jardin", lien: "terrain/" + encodeURIComponent(r.id) });
    const levees = H.serre ? H.serre.levees() : 0;
    if (levees) l.push({ texte: pl(levees, "semis a levé", "semis ont levé"), aide: "serre", lien: "serre" });
    return l.slice(0, 3);
  }

  function liste() {
    const boite = H.el("div.aujourdhui");
    const remplir = () => {
      // (la nuit, on ne fait plus que dormir ou se balader : rien à proposer)
      boite.hidden = !H.jeu || H.ciel.nuitCalme();
      if (boite.hidden) return;
      const l = lignes(), repliee = !!H.local.aujourdhuiReplie;
      const tete = H.el("button.aujourdhui-tete", { type: "button", "aria-expanded": String(!repliee), title: repliee ? "Déplier" : "Replier",
        onclick: () => { H.d.majLocal((x) => (x.aujourdhuiReplie = !repliee)); setTimeout(remplir, 0); } },
        "Aujourd’hui", H.el("span.aujourdhui-signe", { "aria-hidden": "true" }, repliee ? (l.length ? String(l.length) : "+") : "–"));
      boite.replaceChildren(...[tete].concat(repliee ? [] : l.length
        ? l.map((x) => H.el("a.aujourdhui-ligne", { href: "#" + x.lien }, H.el("span", null, x.texte), x.aide ? H.el("small", null, x.aide) : null))
        : [H.el("p.aujourdhui-rien", null, "Rien ne presse. Profite du jardin !")]));
    };
    remplir();
    H.sur("donnees", () => boite.isConnected && remplir());
    H.sur("ciel", () => boite.isConnected && remplir());
    return boite;
  }
  H.aujourdhui = { lignes, liste };
})();
