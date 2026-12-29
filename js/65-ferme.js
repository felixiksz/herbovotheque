// La ferme, en pixel art isométrique : un bloc de terre posé au bord de la mer, avec ses tiny
// houses, la roulotte, la serre, la boîte aux lettres et le ponton. Des chemins de terre battue
// font le tour des maisons ; ƟvƟ les suit, et la vue ne la suit que quand elle marche. Le soleil
// se lève à droite et se couche à gauche, puis la lune ; ce sont les deux sources de lumière, et
// les ombres portées en dépendent. À l'horizon, la forêt devant les calanques.
(function () {
  const H = window.H;
  let W = 320, Ht = 180;
  const N = 26;
  let nuit = false, cote = 1, periode = "apres", drapeau = false;

  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  let graine = 11;
  const alea = () => ((graine = (graine * 9301 + 49297) % 233280) / 233280);

  // --- les outils du pixel : rien n'est flou, tout est rempli ligne par ligne ---
  function pixel(c, x, y, col) { if (!col) return; c.fillStyle = col; c.fillRect(x | 0, y | 0, 1, 1); }
  function remplir(c, pts, col) {
    const ys = pts.map((p) => p[1]), y0 = Math.ceil(Math.min(...ys)), y1 = Math.floor(Math.max(...ys));
    c.fillStyle = col;
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) c.fillRect(a, y, b - a, 1); }
    }
  }
  function ligne(c, x0, y0, x1, y1, col) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    // (une coordonnée qui n'est pas un nombre ferait tourner le tracé sans fin)
    if (!isFinite(x0 + y0 + x1 + y1)) { if (!ligne.prevenu) { ligne.prevenu = true; console.warn("ferme : ligne hors de la toile", new Error().stack); } return; }
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy; c.fillStyle = col;
    for (;;) { c.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function contour(c, pts, col) { for (let i = 0; i < pts.length; i++) ligne(c, pts[i][0], pts[i][1], pts[(i + 1) % pts.length][0], pts[(i + 1) % pts.length][1], col); }
  function ovale(c, cx, cy, rx, ry, col, texture) {
    for (let y = -ry; y <= ry; y++) {
      const l = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01))));
      if (!texture) { c.fillStyle = col; c.fillRect(Math.round(cx - l), Math.round(cy + y), l * 2 + 1, 1); }
      else for (let x = -l; x <= l; x++) pixel(c, cx + x, cy + y, texture(x, y, l));
    }
  }
  const toileDe = (w, h) => { const t = document.createElement("canvas"); t.width = w; t.height = h; const c = t.getContext("2d"); c.imageSmoothingEnabled = false; return [t, c]; };

  // --- la carte : terre rouge, garrigue, et la mer qui borde le bloc à droite ---
  const sol = (i, j) => {
    const n = Math.sin(i * 0.5 + 1.3) + Math.cos(j * 0.45 - 0.7) + Math.sin((i + j) * 0.25);
    return n > 1.0 ? "herbe" : n > 0.2 ? "garrigue" : "terre";
  };
  const TEX = {
    herbe: ["#4aa63e", "#3f8a42", "#6cbd5c", "#2f6b35"],
    garrigue: ["#9cc77a", "#6cbd5c", "#b8cf6a", "#4aa63e"],
    terre: ["#c96a3a", "#d9824f", "#b2552e", "#e8714a"],
  };
  const OX = N * 8, OY = 6;
  const iso = (i, j) => [OX + (i - j) * 8, OY + (i + j) * 4];
  const MAISONS = [
    { id: "maison", hash: "maison", nom: "Chez ƟvƟ et Mesi", i: 11, j: 11, w: 2, d: 4, h: 14, genre: "tiny", terrasse: true, solaire: true, poele: true,
      t: { clair: "#e8714a", ombre: "#b2552e", planche: "#c95a3a", trait: "#7a2e1e", toitC: "#e8714a", toitO: "#b2552e", porte: "#7f97f2" } },
    { id: "herbo", hash: "herbotheque", nom: "Herbothèque", i: 5, j: 6, w: 2, d: 4, h: 13, genre: "tiny", roues: true,
      t: { clair: "#b9834f", ombre: "#8a5c34", planche: "#9a6a3c", trait: "#4b3427", toitC: "#e8714a", toitO: "#b2552e", porte: "#2f6b35" } },
    { id: "cartes", hash: "cartes", nom: "Cabane à flashcartes", i: 11, j: 4, w: 3, d: 2, h: 11, genre: "roulotte" },
    { id: "labo", hash: "labo", nom: "Labo", i: 4, j: 15, w: 2, d: 3, h: 12, genre: "tiny", poele: true, treille: true,
      t: { clair: "#6cbd5c", ombre: "#3f8a42", planche: "#4aa63e", trait: "#1e3d25", toitC: "#e8714a", toitO: "#b2552e", porte: "#e9b44c" } },
    { id: "serre", hash: "serre", nom: "Serre", i: 17, j: 13, w: 3, d: 4, h: 11, genre: "serre" },
    { id: "lettres", hash: "lettres", nom: "Boîte aux lettres", i: 9, j: 17, w: 1, d: 1, h: 0, genre: "boite" },
    { id: "ponton", hash: "terrain", nom: "Ponton vers les jardins", i: 25, j: 18, w: 1, d: 1, h: 0, genre: "ponton" },
    { id: "poules", nom: "Poulailler", i: 16, j: 8, w: 2, d: 1, h: 7, genre: "poulailler" },
    { id: "bois", nom: "Bois sec", i: 13, j: 14, w: 1, d: 1, h: 6, genre: "bois" },
  ];
  const parId = Object.fromEntries(MAISONS.map((m) => [m.id, m]));
  const porte = (m) => [m.i + m.w / 2, m.j + m.d + 0.7];
  const LIENS = [["maison", "herbo"], ["maison", "cartes"], ["maison", "labo"], ["maison", "serre"], ["maison", "lettres"], ["maison", "ponton"],
    ["herbo", "cartes"], ["cartes", "serre"], ["herbo", "labo"], ["serre", "ponton"], ["labo", "lettres"], ["maison", "poules"], ["maison", "bois"]];
  // la grille des passages, en demi-cases : on ne traverse ni les maisons ni l'eau
  const RG = 2, G = N * RG;
  const occupe = (x, y, marge) => MAISONS.some((m) => m.genre !== "ponton" && x > m.i - marge && x < m.i + m.w + marge && y > m.j - marge && y < m.j + m.d + marge);
  // la ligne droite de a à b passe-t-elle dans un bâtiment ?
  const traverse = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.2); for (let i = 1; i < n; i++) if (occupe(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 0.15)) return true; return false; };
  // la place libre la plus proche d'un point (s'il tombe dans un bâtiment)
  function libre(x, y) {
    if (!occupe(x, y, 0.2)) return [x, y];
    for (let r = 0.5; r < 6; r += 0.5) for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) { const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r; if (nx > 0.5 && ny > 0.5 && nx < N - 0.5 && ny < N - 0.5 && !occupe(nx, ny, 0.2)) return [nx, ny]; }
    return [x, y];
  }
  // (profil : pour les bêtes, qu'on ne voit que de profil, les pas qui descendent ou montent tout
  // droit à l'écran coûtent plus cher : elles avancent plutôt de côté, vers la gauche ou la droite)
  function passage(a, b, profil) {
    const cle = (x, y) => y * G + x, versG = ([x, y]) => [Math.max(0, Math.min(G - 1, Math.floor(x * RG))), Math.max(0, Math.min(G - 1, Math.floor(y * RG)))];
    const [sx, sy] = versG(a), [tx, ty] = versG(b);
    const cout = new Map([[cle(sx, sy), 0]]), venu = new Map(), ouverts = [[0, sx, sy]], fermes = new Set();
    // (si l'arrivée est enfermée, on s'arrête au bout d'un moment : le chemin va alors tout droit)
    // (un tas : on prend toujours le moins cher, sans tout retrier)
    const pousser = (e) => { ouverts.push(e); let k = ouverts.length - 1; while (k > 0) { const pk = (k - 1) >> 1; if (ouverts[pk][0] <= ouverts[k][0]) break; [ouverts[pk], ouverts[k]] = [ouverts[k], ouverts[pk]]; k = pk; } };
    const prendre = () => { const h = ouverts[0], f = ouverts.pop(); if (ouverts.length) { ouverts[0] = f; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < ouverts.length && ouverts[a][0] < ouverts[m][0]) m = a; if (b < ouverts.length && ouverts[b][0] < ouverts[m][0]) m = b; if (m === k) break; [ouverts[m], ouverts[k]] = [ouverts[k], ouverts[m]]; k = m; } } return h; };
    let tours = 0;
    while (ouverts.length && tours++ < 6000) {
      const [, x, y] = prendre();
      if (x === tx && y === ty) break;
      if (fermes.has(cle(x, y))) continue;
      fermes.add(cle(x, y));
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= G || ny >= G || fermes.has(cle(nx, ny))) continue;
        const wx = (nx + 0.5) / RG, wy = (ny + 0.5) / RG;
        if (occupe(wx, wy, 0.45) && !(nx === tx && ny === ty)) continue;
        // un peu plus cher près des murs, et un léger hasard pour que le chemin serpente
        const c = cout.get(cle(x, y)) + Math.hypot(dx, dy) * (profil && dx === dy ? 2.2 : profil && dx !== -dy ? 1.25 : 1) + (occupe(wx, wy, 1.1) ? 0.8 : 0) + hash(nx * 3, ny * 5) * 0.35;
        if (c < (cout.get(cle(nx, ny)) ?? Infinity)) { cout.set(cle(nx, ny), c); venu.set(cle(nx, ny), [x, y]); pousser([c + Math.hypot(tx - nx, ty - ny), nx, ny]); }
      }
    }
    const pts = [b];
    let k = [tx, ty];
    for (let n = 0; n < G * G && venu.has(cle(k[0], k[1])); n++) { k = venu.get(cle(k[0], k[1])); pts.push([(k[0] + 0.5) / RG, (k[1] + 0.5) / RG]); }
    pts.push(a);
    pts.reverse();
    // arrondir les angles (trois passes de Chaikin)
    let q = pts;
    for (let n = 0; n < 3; n++) { const r = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const [x0, y0] = q[i], [x1, y1] = q[i + 1]; r.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]); } r.push(q[q.length - 1]); q = r; }
    return q;
  }
  // (recalculés quand on déplace un bâtiment)
  const calculerChemins = () => LIENS.map(([a, b], n) => {
    const pts = passage(porte(parId[a]), porte(parId[b]));
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { a, b, pts, cum, long: cum[cum.length - 1], n };
  });
  let chemins = calculerChemins();
  // un point du chemin, de 0 (départ) à 1 (arrivée)
  // le sens où regarde une bête qui suit le chemin c, en q : d'après où elle sera un peu plus loin
  // (et pas au pas suivant, qui peut zigzaguer) ; quand elle descend ou monte presque tout droit à
  // l'écran, elle garde son sens d'avant au lieu de se retourner
  function sensBete(c, q, avant) {
    const a = point(c, q), b = point(c, Math.min(1, q + 1.6 / Math.max(1, c.long)));
    const dsx = (b[0] - a[0]) - (b[1] - a[1]), dsy = ((b[0] - a[0]) + (b[1] - a[1])) / 2;
    if (avant != null && Math.abs(dsx) < Math.abs(dsy) * 0.6) return avant;
    return dsx < 0;
  }
  function point(c, t) {
    const d = t * c.long;
    let i = 1;
    while (i < c.cum.length - 1 && c.cum[i] < d) i++;
    const u = (d - c.cum[i - 1]) / (c.cum[i] - c.cum[i - 1] || 1);
    return [c.pts[i - 1][0] + (c.pts[i][0] - c.pts[i - 1][0]) * u, c.pts[i - 1][1] + (c.pts[i][1] - c.pts[i - 1][1]) * u];
  }
  const surChemin = (x, y, marge) => chemins.some((c) => c.pts.some(([px, py]) => Math.hypot(px - x, py - y) < (marge || 1)));
  const dansMaison = (x, y) => MAISONS.some((m) => x > m.i - 1 && x < m.i + m.w + 1 && y > m.j - 1 && y < m.j + m.d + 1.8);
  // la cour des poules, devant le poulailler : de l'herbe rase, pas d'arbres
  // (elle suit le poulailler quand on le déplace)
  const COUR = { x0: 14.8, x1: 20.2, y0: 7, y1: 12.4 };
  const majCour = () => { const m = parId.poules; Object.assign(COUR, { x0: m.i - 1.2, x1: m.i + 4.2, y0: m.j - 1, y1: m.j + 4.4 }); };
  const dansJardin = (x, y) => x > COUR.x0 && x < COUR.x1 && y > COUR.y0 && y < COUR.y1;


  // --- aménager : des objets posés et des sols peints, rangés avec les éléments de la ferme ---
  const OBJETS = { plante: "Plante", pierre: "Pierre", dalle: "Pas japonais", pot: "Pot", banc: "Banc" };
  const PINCEAUX = { gravier: "Gravier", terreRouge: "Terre rouge", terrazzo: "Terrazzo", prairie: "Prairie fleurie", bassin: "Bassin" };
  const TEXTURES_PINCEAUX = {
    gravier: ["#c2cdec", "#8a98cc", "#e9e3cd", "#6b6578"],
    terreRouge: ["#c96a3a", "#b2552e", "#d9824f", "#9a6a3c"],
    terrazzo: ["#f3f0dc", "#e9e3cd", "#ff5b4f", "#3d5ee8"],
    prairie: ["#6cbd5c", "#9cc77a", "#d07ab8", "#f6ee55"],
    bassin: ["#12aec4", "#0d8fae", "#a8d8ec", "#26406a"],
  };
  // (côté Mesi, dans le monde d'ƟvƟ : aussi ce qu'ƟvƟ a posé sur sa vraie ferme, en lecture seule)
  const fermeOvo = () => (H.monde !== "mesi" && H.local && H.local.role === "mesi" && H.local.fermeOvo) || null;
  const elementsIso = () => {
    const miens = Object.values((H.jeu.ferme || {}).elements || {}).filter((e) => e && e.iso && !e.supprime), autres = fermeOvo();
    if (!autres) return miens;
    const ids = new Set(miens.map((e) => e.id));
    return miens.concat(Object.values(autres).filter((e) => e && e.iso && !e.supprime && !ids.has(e.id)).map((e) => Object.assign({}, e, { deOvo: true })));
  };
  function enregistrer(e) {
    H.jeu.ferme = H.jeu.ferme || {};
    H.jeu.ferme.elements = H.jeu.ferme.elements || {};
    e.modifieLe = H.maintenant();
    H.jeu.ferme.elements[e.id] = e;
    H.d.changer("jeu");
  }

  // --- le sol, peint une fois (et repeint quand on aménage) : les losanges texturés, les côtés
  // du bloc, la terre rouge sous les pins, les chemins, les fleurs sauvages ---
  const [sol0, sc] = toileDe(N * 16 + 16, N * 8 + 44);
  function losange(c, i, j, couleurs, k) {
    const [cx, cy] = iso(i, j);
    for (let r = 0; r < 8; r++) {
      const hw = r < 4 ? 2 * r + 1 : 2 * (7 - r) + 1;
      for (let x = -hw; x < hw; x++) {
        const v = hash(cx + x + k, cy + r);
        pixel(c, cx + x, cy + r, v < 0.55 ? couleurs[0] : v < 0.8 ? couleurs[1] : v < 0.95 ? couleurs[2] : couleurs[3]);
      }
    }
  }
  function peindreSol() {
  sc.clearRect(0, 0, sol0.width, sol0.height);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) losange(sc, i, j, TEX[sol(i, j)], 0);
  // les côtés du bloc : un liseré d'herbe, la terre et ses cailloux, puis la roche ; à gauche au soleil, à droite à l'ombre
  function coteBloc(c, x0, y0, x1, y1, clair) {
    const pas = Math.max(Math.abs(x1 - x0), 1);
    for (let s = 0; s <= pas; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / pas), y = Math.round(y0 + ((y1 - y0) * s) / pas);
      for (let d = 0; d < 34; d++) {
        const v = hash(x * 3, y + d * 7);
        let col;
        if (d < 2) col = clair ? "#6cbd5c" : "#3f8a42";
        else if (d < 18) col = v < 0.08 ? "#8a98cc" : v < 0.3 ? (clair ? "#9a6a3c" : "#7a4520") : clair ? "#b9834f" : "#9a6a3c";
        else col = v < 0.15 ? "#6b6578" : clair ? "#8a98cc" : "#6b6578";
        if (d === 18 && v < 0.6) col = clair ? "#7a4520" : "#4b3427";
        pixel(c, x, y + d, col);
      }
    }
  }
  { const [ax, ay] = iso(0, N), [bx, by] = iso(N, N), [cx, cy] = iso(N, 0); coteBloc(sc, ax, ay, bx, by, true); coteBloc(sc, bx, by, cx, cy, false); }
  }
  // la terre rouge sous les pins, posée avant les chemins
  const ESPECES = ["pin", "pin", "pin", "pin", "pin", "araucaria", "figuier", "yucca", "romarin", "romarin", "romarin", "genevrier", "agave", "agave"];
  const plantes = [];
  for (let n = 0; n < 420 && plantes.length < 150; n++) {
    const x = 0.6 + alea() * (N - 1.2), y = 0.6 + alea() * (N - 1.2), e = ESPECES[Math.floor(alea() * ESPECES.length)];
    const grand = e === "pin" || e === "cedre" || e === "araucaria";
    // les grands arbres restent assez loin de la cour pour que leur feuillage ne cache pas les poules
    if (dansMaison(x, y) || dansJardin(x, y) || (grand && (dansJardin(x - 1.5, y - 1.5) || dansJardin(x - 3, y - 3))) || surChemin(x, y, 1.2)) continue;
    // ni grand arbre ni buisson juste devant la boîte aux lettres et le ponton : leur feuillage les cacherait
    if (["lettres", "ponton"].some((id) => { const m = MAISONS.find((q) => q.id === id), di = x - m.i, dj = y - m.j; return Math.abs(di - dj) < (grand ? 3.5 : 1.5) && di + dj > -1 && di + dj < (grand ? 9 : 3); })) continue;
    if (plantes.some((p) => Math.hypot(p.x - x, p.y - y) < (grand ? 2 : 0.9))) continue;
    if (e !== "agave") { plantes.push({ x, y, e, v: Math.floor(alea() * 3) }); continue; }
    // les agaves poussent en famille : une grande mère et ses rejets, serrés autour d'elle
    const mere = { x, y, e, v: Math.floor(alea() * 3), taille: 0.85 + alea() * 0.35 };
    plantes.push(mere);
    const n = 2 + Math.floor(alea() * 4);
    for (let k = 0; k < n; k++) {
      const a = alea() * Math.PI * 2, d = 0.45 + alea() * 0.6, rx = x + Math.cos(a) * d, ry = y + Math.sin(a) * d;
      if (rx < 0.5 || ry < 0.5 || rx > N - 0.5 || ry > N - 0.5 || dansMaison(rx, ry) || dansJardin(rx, ry) || surChemin(rx, ry, 1)) continue;
      if (plantes.some((q) => Math.hypot(q.x - rx, q.y - ry) < (q.e === "agave" ? 0.4 : 0.8))) continue;
      plantes.push({ x: rx, y: ry, e, v: Math.floor(alea() * 3), taille: 0.4 + alea() * 0.35 });
    }
  }
  // l'araucaria, à la place choisie par Mesi : à gauche de l'herbothèque, au-dessus du labo
  {
    const A = { x: 1.25, y: 10.2 }, k = plantes.findIndex((q) => q.e === "araucaria");
    for (let n = plantes.length - 1; n >= 0; n--) if (n !== k && Math.hypot(plantes[n].x - A.x, plantes[n].y - A.y) < 1.3) plantes.splice(n, 1);
    const a = plantes.find((q) => q.e === "araucaria");
    if (a) Object.assign(a, A); else plantes.push({ x: A.x, y: A.y, e: "araucaria", v: 0 });
  }
  // le rucher : trois ruches peintes alignées le long du bord gauche de la ferme, hors du passage
  // (les abeilles butinent les fleurs) ; on peut en amener une dans un jardin. Posées après les arbres,
  // à la fin de la liste : les arbres déjà déplacés gardent leur numéro dans la disposition de la ferme.
  {
    const grand = (q) => q.e === "pin" || q.e === "cedre" || q.e === "araucaria";
    const libre = (x, y) => x > 0.9 && y > 1 && x < N - 1 && y < N - 1 && !dansMaison(x, y) && !dansJardin(x, y) && !surChemin(x, y, 1.1)
      && !plantes.some((q) => Math.hypot(q.x - x, q.y - y) < (grand(q) ? 1.6 : 0.8));
    const cache = (x, y) => plantes.some((q) => grand(q) && q.x + q.y > x + y && Math.hypot(q.x - x, q.y - y) < 4);
    let mieux = null;
    for (const exigeant of [true, false]) {
      for (let j = 1.5; j < N - 3; j += 0.5) for (let i = 1; i <= 3.2; i += 0.3) {
        const places = [0, 1, 2].map((k) => [i, j + k * 0.9]);
        if (!places.every(([x, y]) => libre(x, y) && libre(x + 0.5, y)) || (exigeant && places.some(([x, y]) => cache(x, y)))) continue;
        const d = Math.hypot((i - 1.2) * 3, j - 14);
        if (!mieux || d < mieux.d) mieux = { i, j, d };
      }
      if (mieux) break;
    }
    if (mieux) for (let k = 0; k < 3; k++) plantes.push({ x: mieux.i, y: mieux.j + k * 0.9, e: "ruche", v: k });
  }
  // --- la disposition de la ferme : chaque bâtiment et chaque arbre peut être déplacé, ou tourné
  // d'un quart de tour (on le voit alors en miroir : sa largeur et sa profondeur s'échangent).
  // Gardée dans la partie (H.jeu.planFerme : « b:maison », « p:12 »…) ; quand Mesi aménage dans le
  // monde d'ƟvƟ, elle part chez ƟvƟ, comme les lettres. Sans disposition, la ferme d'origine.
  const DEFAUT_MAISONS = MAISONS.map((m) => ({ i: m.i, j: m.j, w: m.w, d: m.d }));
  const TOUTES_PLANTES = plantes.slice();
  TOUTES_PLANTES.forEach((p, n) => Object.assign(p, { n, x0: p.x, y0: p.y }));
  let planApplique = "";
  const planFerme = () => (H.jeu && H.jeu.planFerme) || {};
  const entreePlan = (cle) => { const e = planFerme()[cle]; return e && !e.origine ? e : null; };
  function appliquerPlan(forcer) {
    const cle = JSON.stringify(planFerme());
    if (!forcer && cle === planApplique) return false;
    planApplique = cle;
    let bouge = false;
    MAISONS.forEach((m, k) => {
      const d = DEFAUT_MAISONS[k], e = entreePlan("b:" + m.id);
      m.miroir = !!(e && e.miroir);
      m.i = e && e.i != null ? e.i : d.i; m.j = e && e.j != null ? e.j : d.j;
      m.w = m.miroir ? d.d : d.w; m.d = m.miroir ? d.w : d.d;
      if (e) bouge = true;
    });
    chemins = calculerChemins();
    majCour();
    // les plantes : à leur place choisie, sinon à leur place d'origine (sauf si un bâtiment ou un
    // chemin déplacé passe dessus)
    plantes.length = 0;
    for (const p of TOUTES_PLANTES) {
      const e = entreePlan("p:" + p.n);
      if (e && e.supprime) continue;
      const place = !!(e && e.x != null);
      p.x = place ? e.x : p.x0; p.y = place ? e.y : p.y0; p.miroir = !!(e && e.miroir);
      if (!place && bouge && (dansMaison(p.x, p.y) || surChemin(p.x, p.y, 0.7))) continue;
      plantes.push(p);
    }
    return true;
  }
  function enregistrerPlan(cle, val) {
    H.jeu.planFerme = Object.assign({}, H.jeu.planFerme, { [cle]: Object.assign({ id: cle }, val, { modifieLe: H.maintenant() }) });
    H.d.changer("jeu");
  }
  function revenirOrigine() {
    const plan = {};
    for (const cle of Object.keys(planFerme())) plan[cle] = { id: cle, origine: true, modifieLe: H.maintenant() };
    H.jeu.planFerme = plan;
    H.d.changer("jeu");
    appliquerPlan(true); peindreSol(); peindreSol2();
  }
  // le dessin en miroir d'un bâtiment ou d'un arbre tourné (dessiné avec le soleil de l'autre côté,
  // puis retourné : la lumière reste juste)
  const miroirs = new Map();
  function retourne(s) {
    if (!miroirs.has(s)) { const [t, c] = toileDe(s.width, s.height); c.save(); c.scale(-1, 1); c.drawImage(s, -s.width, 0); c.restore(); miroirs.set(s, t); }
    return miroirs.get(s);
  }
  function spriteMaison(m) {
    if (!m.miroir) return dessinMaison(m);
    const d = DEFAUT_MAISONS[MAISONS.indexOf(m)], w = m.w, dd = m.d, c0 = cote;
    m.w = d.w; m.d = d.d; cote = -cote;
    try { return retourne(dessinMaison(m)); } finally { m.w = w; m.d = dd; cote = c0; }
  }
  function spritePlante(p) {
    if (!p.miroir) return dessinPlante(p);
    const c0 = cote; cote = -cote;
    try { return retourne(dessinPlante(p)); } finally { cote = c0; }
  }
  // un bâtiment posé là (i, j, w, d) passerait-il sur un autre bâtiment ?
  const chevauche = (m, i, j, w, d) => MAISONS.some((q) => q !== m && i < q.i + q.w && i + w > q.i && j < q.j + q.d && j + d > q.j);
  // ce qu'il y a sous le doigt pour déplacer ou tourner : un bâtiment, sinon l'arbre le plus proche
  // (d'abord d'après le dessin à l'écran : on touche le toit d'une maison, le feuillage d'un arbre ;
  // le plus en avant l'emporte)
  function priseSous(i, j, pt) {
    if (pt) {
      const dans = (b) => b && pt.x >= b[0] && pt.x < b[0] + b[2] && pt.y >= b[1] && pt.y < b[1] + b[3];
      const c = [].concat(MAISONS.filter((q) => q.genre !== "ponton" && dans(q.boite)).map((q) => ({ prof: q.i + q.w + q.j + q.d, m: q })),
        plantes.filter((q) => dans(q.boite)).map((q) => ({ prof: q.x + q.y, p: q }))).sort((a, b) => b.prof - a.prof)[0];
      if (c && c.m) return { m: c.m, di: i - c.m.i, dj: j - c.m.j };
      if (c) return { p: c.p, di: i - c.p.x, dj: j - c.p.y };
    }
    const m = MAISONS.find((q) => i > q.i - 0.3 && i < q.i + q.w + 0.3 && j > q.j - 0.3 && j < q.j + q.d + 0.3);
    if (m) return { m, di: i - m.i, dj: j - m.j };
    const p = plantes.map((q) => [q, Math.hypot(q.x - i, q.y - j)]).sort((a, b) => a[1] - b[1])[0];
    return p && p[1] < 0.9 ? { p: p[0], di: i - p[0].x, dj: j - p[0].y } : null;
  }

  // trois agaves en fleur au plus, parmi les plus grandes mères (c'est rare : la plante fleurit une fois dans sa vie)
  plantes.filter((q) => q.e === "agave" && q.taille > 0.95).sort((a, b) => hash(a.x, a.y) - hash(b.x, b.y)).slice(0, 3)
    .forEach((q) => { q.fleur = true; q.penche = hash(q.y, q.x) < 0.5 ? -1 : 1; });
  // Les racines des arbres plantés près du bord : on les voit dans la tranche de terre, comme sur
  // une maquette coupée. Plus l'arbre est grand et près du bord, plus elles descendent loin.
  function racinesBords() {
    const PROF = { pin: 24, araucaria: 26, figuier: 22, cedre: 22, yucca: 12, genevrier: 14, romarin: 8, agave: 7 };
    for (const p of plantes) {
      const prof = PROF[p.e];
      if (!prof) continue;
      // la tranche de gauche (bord j = N) et celle de droite (bord i = N) : le point de la tranche
      // qui est pile à la verticale du tronc (même x à l'écran)
      const iG = p.x - p.y + N, jD = N - p.x + p.y;
      for (const [d, pt, ok] of [[N - p.y, iso(iG, N), iG >= 0 && iG <= N], [N - p.x, iso(N, jD), jD >= 0 && jD <= N]]) {
        if (d > 2.4 || !ok) continue;
        const force = 1 - d / 2.4, L = Math.round(4 + prof * force * (p.taille || 1)), x0 = Math.round(pt[0]), y0 = Math.round(pt[1]) + 2;
        const g = hash(Math.round(p.x * 10), Math.round(p.y * 10));
        // le pivot, qui descend en ondulant, et ses racines latérales en biais
        let x = x0;
        for (let k = 0; k < L; k++) {
          if (k > 2 && hash(k, g * 97) < 0.3) x += hash(g * 31, k) < 0.5 ? -1 : 1;
          pixel(sc, x, y0 + k, k < L * 0.6 ? "#4b3427" : "#5a3418");
          if (k < L * 0.4) pixel(sc, x + 1, y0 + k, "#7a4520");
          if (k > 1 && k < L - 2 && hash(k * 7, g * 13) < 0.28) {
            const sens = hash(k, g * 7) < 0.5 ? -1 : 1, l = 2 + Math.round(hash(g, k * 3) * (3 + prof * force * 0.25));
            for (let q = 1; q <= l; q++) pixel(sc, x + sens * q, y0 + k + Math.round(q * 0.6), q < l ? "#4b3427" : "#7a4520");
          }
        }
      }
    }
  }
  function peindreSol2() {
  racinesBords();
  for (const p of plantes) if (p.e === "pin") { const [x, y] = iso(p.x, p.y); ovale(sc, x, y + 4, 9, 4, null, (dx, dy) => (hash(x + dx, y + dy) < 0.15 ? "#8a98cc" : hash(x + dx * 2, y + dy) < 0.5 ? "#c96a3a" : "#b2552e")); }
  // des chemins de terre battue : la largeur varie, ils ondulent un peu, quelques cailloux,
  // et l'herbe mord sur les bords
  for (const c of chemins) for (let s = 0; s <= 1; s += 0.6 / (c.long * 8)) {
    const [x, y] = point(c, s), [px0, py0] = iso(x, y);
    const ond = Math.sin(s * c.long * 1.3 + c.n) * 0.8, larg = 2.6 + Math.sin(s * c.long * 0.9 + c.n * 2) * 0.9 + hash(Math.round(s * 100), c.n) * 0.6;
    const px = px0 + ond, py = py0;
    ovale(sc, px, py + 4, Math.round(larg + 1), Math.max(1, Math.round(larg / 2)), null, (dx, dy, l) => {
      const v = hash(Math.round(px + dx), Math.round(py + dy));
      if (Math.abs(dx) >= l - 1 && v < 0.45) return v < 0.2 ? "#6cbd5c" : "#9cc77a";
      return v < 0.05 ? "#8a98cc" : v < 0.09 ? "#f3f0dc" : v < 0.55 ? "#d9b48a" : v < 0.85 ? "#c9a06a" : "#e9c99a";
    });
  }
  // des fleurs sauvages en touffes éparses, jamais en rangs : lavande, coquelicots, thym
  graine = 29;
  for (let k = 0; k < 26; k++) {
    const x0 = 1 + alea() * (N - 2), y0 = 1 + alea() * (N - 2), sorte = Math.floor(alea() * 3);
    if (dansMaison(x0, y0) || surChemin(x0, y0, 1)) continue;
    const n = 3 + Math.floor(alea() * 6);
    for (let q = 0; q < n; q++) {
      const x = x0 + (alea() - 0.5) * 1.6, y = y0 + (alea() - 0.5) * 1.6, [px, py] = iso(x, y);
      const tons = [["#8a58cc", "#5b3c8f"], ["#e03a3a", "#ff5b4f"], ["#d07ab8", "#8a58cc"]][sorte];
      pixel(sc, px, py + 3, "#3f8a42"); pixel(sc, px, py + 2, tons[0]); if (alea() < 0.6) pixel(sc, px + 1, py + 2, tons[1]); if (alea() < 0.4) pixel(sc, px - 1, py + 3, "#2f6b35");
    }
  }
  // les sols peints en aménageant, par-dessus le reste
  for (const e of elementsIso()) if (e.sol && PINCEAUX[e.sol]) losange(sc, e.i, e.j, TEXTURES_PINCEAUX[e.sol], 3);
  }

  // --- les sprites, dessinés une fois chacun (ancre : en bas au milieu) ---
  const sprites = new Map();
  function sprite(cle, w, h, f) {
    cle = cle + "|" + cote + (nuit ? "n" : "j");
    if (!sprites.has(cle)) { const [t, c] = toileDe(w, h); f(c, w, h); sprites.set(cle, t); }
    return sprites.get(cle);
  }
  // un feuillage en boule : trois verts, le clair en haut à gauche (le soleil), le sombre en bas à droite
  const feuillage = (c, cx, cy, rx, ry, tons) => ovale(c, cx, cy, rx, ry, null, (x, y, l) => {
    const v = hash(cx * 7 + x, cy * 5 + y), lum = ((cote < 0 ? x : -x) / (rx + 1)) * (cote === 0 ? 0.3 : 1) - y / (ry + 1);
    if (Math.abs(x) >= l - 0 && v < 0.5) return tons[3];
    return lum + v * 0.6 > 0.7 ? tons[2] : lum + v * 0.6 > -0.1 ? tons[1] : tons[0];
  });
  // L'ombrelle d'un pin parasol : des petites touffes d'aiguilles serrées en dôme plat. Chaque touffe
  // a un bord hérissé (des aiguilles qui dépassent), le dessus clair côté soleil, le dessous sombre
  // et bleuté ; entre elles des creux sombres, et le dessous de l'ombrelle presque droit.
  function ombrelle(c, cx, cy, rx, ry, graine) {
    const n = Math.max(5, Math.round(rx / 2.2)), touffes = [];
    for (let q = 0; q < n; q++) {
      const u = (q / (n - 1)) * 2 - 1 + (hash(graine, q) - 0.5) * 0.2, dome = 1 - u * u;
      touffes.push([cx + u * (rx - 2.5), cy + Math.round(ry * 0.35 - dome * ry * 0.5 + (hash(q, graine) - 0.5) * 1.5), 3 + hash(graine + q, 3) * 1.6, q]);
      if (dome > 0.25) touffes.push([cx + u * (rx - 4) + (hash(q, graine + 2) - 0.5) * 2, cy - Math.round(dome * ry * 0.9) - 1, 2.8 + hash(q, graine + 5) * 1.4, q + 50]);
      if (dome > 0.7) touffes.push([cx + u * (rx - 7), cy - Math.round(dome * ry * 1.5) - 1, 2.4 + hash(q, graine + 8) * 1.2, q + 90]);
    }
    touffes.sort((A, B) => A[1] - B[1]);
    const clair = nuit ? "#3f6a6a" : "#8cc46a", moyen = nuit ? "#2c5050" : "#4a9a46", sombre = nuit ? "#1a3438" : "#2c6a3c", ombre = nuit ? "#0f2228" : "#173a2c";
    // le cœur de l'ombrelle, plein et sombre, sous les touffes (pas de trou, sauf quelques-uns)
    for (let y = -ry; y <= ry * 0.7; y++) for (let x = -rx + 2; x <= rx - 2; x++) {
      const u = x / (rx - 1), haut = -ry * 0.9 * (1 - u * u);
      if (y >= haut && hash(x + graine, y) > 0.06) pixel(c, Math.round(cx + x), Math.round(cy + y), y > ry * 0.2 ? ombre : sombre);
    }
    for (const [tx, ty, r, q] of touffes) {
      const R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const ax = x / r, ay = y / (r * 0.7), d2 = ax * ax + ay * ay, ang = Math.atan2(ay, ax);
        const aiguille = hash(Math.floor((ang + Math.PI) * 4) + q * 13, graine);
        if (d2 > 0.7 + aiguille * 0.8 || (ay > 0.6 && d2 > 0.8)) continue;
        const soleil = ((cote < 0 ? ax : -ax) * 0.6 * (cote === 0 ? 0.3 : 1) - ay) / 1.3, v = hash(tx * 7 + x, ty * 5 + y);
        pixel(c, Math.round(tx + x), Math.round(ty + y), ay > 0.4 ? ombre : soleil + v * 0.3 > 0.55 ? clair : soleil + v * 0.3 > 0.05 ? moyen : sombre);
      }
    }
    // le dessous, presque droit
    for (let x = -rx + 2; x <= rx - 2; x++) if (hash(x, graine + 7) < 0.75) pixel(c, Math.round(cx + x), Math.round(cy + ry * 0.75), ombre);
  }
  // le tronc d'un pin parasol : trois pixels de large, l'écorce en plaques brun-rouge et fissures
  function troncPin(c, x, y, k) {
    const plaque = hash(Math.floor((y + (x % 2)) / 2), x), fissure = plaque < 0.18 || (y % 3 === 0 && plaque < 0.5);
    pixel(c, x - 1, y, fissure ? "#4b2a1c" : cote < 0 ? "#7a3f26" : "#c0703f");
    pixel(c, x, y, fissure ? "#4b2a1c" : plaque < 0.6 ? "#a8582f" : "#b8683c");
    pixel(c, x + 1, y, cote < 0 ? "#c0703f" : "#6a3420");
  }
  const VERTS_PIN = ["#1e3d25", "#2f6b35", "#4aa63e", "#173a26"], VERTS_BLEUS = ["#1e3d25", "#26406a", "#3f8a42", "#173a26"];
  // une ruche peinte : son pied en bois, deux hausses (jaune, bleue ou crème), l'entrée en bas, et
  // le toit en tôle bleutée
  function dessinRuche(v) {
    return sprite("ruche" + v, 10, 14, (c) => {
      const corps = ["#f2c94c", "#8ab4e0", "#efe6d0"][v % 3], ombre = ["#c99a2e", "#5f86b8", "#c9bc9c"][v % 3], clair = ["#f8e08a", "#b4d0ee", "#faf5e8"][v % 3];
      for (const x of [2, 7]) for (let y = 11; y < 14; y++) pixel(c, x, y, "#4b3427");
      for (let x = 1; x <= 8; x++) pixel(c, x, 11, "#7a4520");
      for (let y = 4; y < 11; y++) for (let x = 1; x <= 8; x++) pixel(c, x, y, x >= 7 ? ombre : x <= 1 ? clair : corps);
      for (let x = 1; x <= 8; x++) pixel(c, x, 7, ombre);
      for (let x = 3; x <= 6; x++) pixel(c, x, 9, "#2a2246");
      for (let y = 2; y < 4; y++) for (let x = 0; x <= 9; x++) pixel(c, x, y, y === 2 ? "#b4bce0" : x >= 8 ? "#5b5fa8" : "#8a98cc");
    });
  }
  function dessinPlante(p) {
    switch (p.e) {
      case "ruche": return dessinRuche(p.v || 0);
      case "pin": {
        // un pin sur trois environ pousse en Y : deux branches maîtresses, deux couronnes
        const fourche = hash(Math.round(p.x * 10), Math.round(p.y * 10)) < 0.33;
        if (!fourche) return sprite("pin" + p.v, 36, 40, (c) => {
          const h = 22 + p.v * 4;
          for (let y = 0; y < h; y++) troncPin(c, 18 + Math.round(Math.sin(y / 6 + p.v) * 1.5), 39 - y);
          // quelques branches en éventail sous l'ombrelle
          for (const [dx, dy] of [[-8, 4], [7, 3], [-3, 6]]) for (let k = 0; k <= 5; k++) pixel(c, 18 + Math.round((dx * k) / 5), 39 - h + 2 + Math.round((dy * (5 - k)) / 5), "#7a4520");
          ombrelle(c, 17, 39 - h - 2, 16, 5, p.v * 31 + 7);
        });
        return sprite("pinY" + p.v, 48, 44, (c) => {
          const h = 24 + p.v * 4, f = Math.round(h * 0.45), cx = 24;
          for (let y = 0; y < f; y++) troncPin(c, cx + Math.round(Math.sin(y / 5) * 0.8), 43 - y);
          // les deux branches qui s'écartent en montant
          const bras = [[-1, h - 3, 9], [1, h, 10]];
          for (const [sens, hb, ecart] of bras) for (let y = f; y < hb; y++) { const u = (y - f) / (hb - f), x = cx + sens * Math.round(ecart * Math.pow(u, 0.8)); pixel(c, x, 43 - y, "#7a4520"); pixel(c, x + 1, 43 - y, "#4b3427"); }
          for (const [sens, hb, ecart] of bras) {
            const x = cx + sens * ecart + 1, y = 43 - hb - 1;
            ombrelle(c, x, y - 1, 11, 4, p.v * 17 + sens * 5 + 3);
          }
        });
      }
      case "cedre": return sprite("cedre" + p.v, 26, 36, (c) => {
        for (let y = 0; y < 8; y++) { pixel(c, 13, 35 - y, "#4b3427"); pixel(c, 12, 35 - y, "#7a4520"); }
        for (let k = 0; k < 4; k++) feuillage(c, 13, 26 - k * 6, 11 - k * 2, 3, VERTS_BLEUS);
      });
      case "araucaria": return sprite("arau" + p.v, 34, 58, (c) => {
        // d'après la photo : une silhouette en pyramide, des étages de branches tout le long du
        // tronc, de plus en plus courts vers le haut ; chaque branche part à l'horizontale puis se
        // redresse franchement au bout, avec de petits rameaux qui pointent vers le haut
        for (let y = 0; y < 52; y++) { pixel(c, 16, 57 - y, "#45291a"); pixel(c, 17, 57 - y, "#2e1c12"); }
        // chaque étage : deux branches qui montent en biais et se redressent, couvertes d'aiguilles
        // (un pixel clair au-dessus de la branche, un sombre dessous), effilées au bout
        const etages = 8;
        for (let k = 0; k < etages; k++) {
          const u = k / (etages - 1), y0 = 51 - k * 6, l = Math.round(14 - k * 1.5);
          for (const dir of [-1, 1]) {
            for (let s = 1; s <= l; s++) {
              const t = s / l, x = Math.round(16.5 + dir * s), y = Math.round(y0 - s * (0.28 + u * 0.25) - t * t * 2.5);
              // la branche en bas, les aiguilles dressées au-dessus ; le tout plutôt foncé
              pixel(c, x, y, "#2c1c12");
              // de longues aiguilles dressées, plus courtes vers le bout de la branche
              const lg = Math.round((t < 0.95 ? 2 : 1) + (t < 0.85 ? 2 : 0) + (t > 0.15 && t < 0.7 ? 1 : 0) - (s % 2 ? 0 : 1));
              for (let q = 1; q <= lg; q++) pixel(c, x, y - q, q === lg && lg > 2 ? "#3a6e40" : q > 2 ? (s % 2 ? "#2f6b35" : "#24502f") : "#1e3d25");
            }
          }
        }
        // la pointe, avec son dernier petit étage
        for (let u = 0; u < 6; u++) { pixel(c, 16, 7 - u, "#1e3d25"); pixel(c, 17, 7 - u, u % 2 ? "#2f6b35" : "#1e3d25"); }
        for (const dir of [-1, 1]) for (let s = 1; s <= 3; s++) { pixel(c, Math.round(16.5 + dir * s), 7 - s, "#2c1c12"); pixel(c, Math.round(16.5 + dir * s), 6 - s, "#24502f"); }
      });
      case "figuier": {
        // Le figuier : plusieurs troncs gris et lisses qui se divisent tout bas, une couronne large
        // et étalée de grandes feuilles à trois lobes, et des figues violettes l'été. Il perd ses
        // feuilles : jaunes en octobre, de moins en moins en novembre, les branches nues tout
        // l'hiver, les jeunes feuilles vert tendre au printemps.
        const f = H.feuillage ? H.feuillage("ficus-carica") : null, cle = f ? f.cle : "";
        return sprite("fig" + p.v + "|" + cle, 34, 30, (c) => {
          const graine = p.v * 31;
          // les troncs et les branches, gris clair et lisses, avec leur liseré sombre
          const bois = (x0, y0, x1, y1, ep) => {
            const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
            for (let k = 0; k <= n; k++) {
              const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n);
              for (let e = 0; e < ep; e++) pixel(c, x + e, y, e === 0 ? "#c2cdec" : e === ep - 1 ? "#6b6b66" : "#9a9a96");
            }
          };
          bois(16, 29, 15, 22, 3); bois(15, 22, 8, 14, 2); bois(16, 22, 25, 13, 2); bois(15, 22, 16, 10, 2);
          bois(8, 14, 4, 11, 1); bois(25, 13, 29, 11, 1); bois(16, 10, 12, 6, 1); bois(16, 11, 20, 6, 1);
          if (f && f.densite === 0) return;
          // les grandes feuilles lobées, les plus sombres derrière, les plus claires devant
          const FEUILLE = [".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x.."];
          const tons = (rang) => {
            if (f && f.jeune > 0.5) return ["#6cbd5c", "#9cc77a", "#c6cf55"][rang];
            return ["#2f6b35", "#4aa63e", "#6cbd5c"][rang];
          };
          for (let rang = 0; rang < 3; rang++) for (let k = 0; k < 9; k++) {
            const a = hash(graine + k, rang * 7) * Math.PI * 2, d = Math.sqrt(hash(rang * 3, graine + k * 5));
            const x = Math.round(16 + Math.cos(a) * 13 * d) - 2, y = Math.round(9 + Math.sin(a) * 6 * d - rang) - 2;
            if (f && hash(x * 3 + rang, y * 5 + k) > f.densite) continue;
            const jaune = f && hash(x + k, y + rang * 3) < f.automne;
            const col = jaune ? ["#c99a3a", "#e9b44c", "#ffd23a"][rang] : tons(rang);
            FEUILLE.forEach((l, j2) => [...l].forEach((ch, i2) => { if (ch === "x") pixel(c, x + i2, y + j2, (i2 === 0 || j2 === 0) && rang ? (jaune ? "#f6ee55" : tons(Math.min(2, rang + 1))) : col); }));
            pixel(c, x + 2, y + 2, jaune ? "#9a6a3c" : "#1e3d25"); // la nervure
          }
          // les figues, violettes et vertes, l'été
          if (!f || (f.densite >= 1 && !f.automne && !f.jeune)) {
            for (let k = 0; k < 6; k++) {
              const x = Math.round(6 + hash(graine, k) * 22), y = Math.round(6 + hash(k, graine) * 8);
              pixel(c, x, y, k % 3 ? "#5b3c8f" : "#9cc77a"); pixel(c, x, y + 1, k % 3 ? "#3a2a5a" : "#6cbd5c");
            }
          }
        });
      }
      case "yucca": return sprite("yuc" + p.v, 20, 24, (c) => {
        for (let y = 0; y < 9; y++) { pixel(c, 10, 23 - y, "#9a6a3c"); pixel(c, 11, 23 - y, "#7a4520"); }
        for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + (k - 5) * 0.3; ligne(c, 10, 14, 10 + Math.cos(a) * 8, 14 + Math.sin(a) * 8, k % 2 ? "#3f8a42" : "#6cbd5c"); }
      });
      case "romarin": return sprite("rom" + p.v, 14, 10, (c) => {
        feuillage(c, 7, 6, 6, 3, ["#2f6b35", "#3f8a42", "#7fb0a6", "#1e3d25"]);
        pixel(c, 4, 4, "#8a58cc"); pixel(c, 9, 5, "#8a58cc"); pixel(c, 6, 3, "#d07ab8");
      });
      case "genevrier": return sprite("gen" + p.v, 12, 22, (c) => {
        remplir(c, [[6, 0], [11, 21], [1, 21]], "#1e3d25"); remplir(c, [[6, 1], [6, 21], [2, 21]], "#2f6b35");
        for (let k = 0; k < 10; k++) pixel(c, 3 + (k % 4), 6 + k * 1.5, "#3f8a42");
      });
      case "agave": {
        // plus la mère est grande, plus sa hampe est haute ; la hampe penche un peu, et se courbe
        const t = p.taille || 1, hampe = p.fleur ? Math.round(30 + (t - 0.95) * 70) : 0, W2 = 40, H2 = 16 + hampe;
        return sprite("aga" + p.v + Math.round(t * 10) + (p.fleur ? "f" + p.penche : ""), W2, H2, (c, w, h) => {
          const cx = W2 / 2;
          // la rosette bleu-gris, aux feuilles épaisses et pointues, un peu recourbées
          for (let k = 0; k < 11; k++) {
            const a = -Math.PI + (k / 10) * Math.PI, l = Math.max(3, Math.round((8 + (k % 3)) * t));
            for (let s2 = 0; s2 <= l; s2++) {
              const x = cx + Math.cos(a) * s2, y = h - 2 + Math.sin(a) * s2 * 0.75 + (s2 > l - 2 && Math.abs(Math.cos(a)) > 0.6 ? 1 : 0);
              pixel(c, x, y, s2 < l - 2 ? "#5b8f8a" : "#7fb0a6");
              if (s2 < l - 3) pixel(c, x + 1, y, k % 2 ? "#7fb0a6" : "#4a7a76");
            }
          }
          if (!p.fleur) return;
          // la hampe : verte en bas, brune en haut ; elle penche de plus en plus en montant
          const dir = p.penche || 1, base = h - 5;
          const xh = (y) => cx + dir * Math.round(5 * Math.pow(y / hampe, 2));
          for (let y = 0; y < hampe; y++) { const x = xh(y); pixel(c, x, base - y, y < hampe * 0.6 ? "#7a8a4a" : "#9a6a3c"); pixel(c, x + 1, base - y, "#5a6a3a"); }
          // dans le tiers du haut, des branches qui montent en biais, de longueurs inégales,
          // chacune avec une touffe de fleurs jaunes serrées : un candélabre, pas un lampadaire
          const nb = 5 + p.v;
          for (let k = 0; k < nb; k++) {
            const y = Math.round(hampe * (0.62 + (k / nb) * 0.36)), cote2 = k % 2 ? 1 : -1, l = 2 + Math.round(hash(k, p.v) * 3) + (k < nb / 2 ? 1 : 0);
            const x0 = xh(y);
            let bx = x0, by = base - y;
            for (let s2 = 1; s2 <= l; s2++) { bx = x0 + cote2 * s2; by = base - y - Math.round(s2 * 0.6); pixel(c, bx, by, "#9a6a3c"); }
            for (let dy = -3; dy <= 0; dy++) for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy + 1.5) > 2.6 || hash(k * 7 + dx, dy + k) < 0.2) continue;
              pixel(c, bx + dx, by + dy - 1, dy === -3 || hash(dx + k, dy) < 0.3 ? "#ffd23a" : dy === 0 ? "#e9b44c" : "#f6ee55");
            }
          }
        });
      }
    }
  }
  // une maison isométrique, pixel par pixel : face gauche au soleil, face droite à l'ombre, un trait foncé de la même teinte
  function boiteIso(c, ox, oy, w, d, h, t) {
    const A = [ox - d * 8, oy - d * 4], B = [ox, oy], C = [ox + w * 8, oy - w * 4], D = [ox + (w - d) * 8, oy - (w + d) * 4];
    const g = [[A[0], A[1] - h], [B[0], B[1] - h], B, A], dr = [[B[0], B[1] - h], [C[0], C[1] - h], C, B];
    remplir(c, g, cote < 0 ? t.ombre : t.clair); remplir(c, dr, cote < 0 ? t.clair : t.ombre);
    for (let k = 0; k < 40; k++) { const u = hash(k, ox), v = hash(ox, k); pixel(c, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - h * v, t.grain); }
    contour(c, g, t.trait); contour(c, dr, t.trait);
    return { A, B, C, D };
  }
  // etat : "allume" (la nuit, chez ƟvƟ et Mesi), "noir" (la nuit, ailleurs : personne, lumière
  // éteinte) ; sinon le jour, la vitre qui reflète le ciel
  function fenetre(c, x, y, face, etat) {
    const allume = etat === "allume", noir = etat === "noir", pente = face === "g" ? 0.5 : -0.5;
    const col = allume ? "#f6ee55" : noir ? "#1b1d4a" : "#a8d8ec", haut = allume ? "#6fb6ee" : noir ? "#232a63" : "#6fb6ee";
    for (let dx = 0; dx < 4; dx++) for (let dy = 0; dy < 5; dy++) pixel(c, x + dx, y + dy + Math.round(dx * pente), dy === 0 || (dx === 1 && !allume) ? haut : col);
    for (let dy = -1; dy < 6; dy++) { pixel(c, x - 1, y + dy - Math.round(pente), "#4b3427"); }
  }
  // les couleurs du ciel à chaque moment, du zénith à l'horizon (le fond, et le toit de la serre qui le reflète)
  const CIELS = {
    aube: ["#2a2c6a", "#3a3aa8", "#8a58cc", "#d07ab8", "#ffb3a8", "#ffd2c0", "#ffd23a"],
    matin: ["#2a7ad8", "#2f8fe0", "#4a9ee6", "#6fb6ee", "#8fc7f0", "#a8d8ec", "#d6eef7"],
    midi: ["#2370d0", "#2f8fe0", "#4a9ee6", "#6fb6ee", "#8fc7f0", "#a8d8ec", "#c8e6f2"],
    apres: ["#2a7ad8", "#2f8fe0", "#4a9ee6", "#6fb6ee", "#a8d8ec", "#d6eef7", "#f3f0dc"],
    crepuscule: ["#1b1d4a", "#2a2c6a", "#5b3c8f", "#c93f6e", "#ff5b4f", "#ff9a5a", "#e9b44c"],
    nuit: ["#0f0d3a", "#15124a", "#1b1d4a", "#232a63", "#2a2c6a", "#323a8a", "#3a3aa8"],
  };
  function dessinMaison(m) {
    const larg = (m.w + m.d) * 8 + 24, haut = m.h + (m.w + m.d) * 4 + 44;
    return sprite(m.id + (nuit ? "n" : "j") + (m.genre === "boite" && drapeau ? "d" : ""), larg, haut, (c, w, h) => {
      const ox = m.d * 8 + 12, oy = h - 6;
      const T = {
        mazet: { clair: "#f3f0dc", ombre: "#c9c4b0", trait: "#7a6a56", grain: "#e9e3cd", toitC: "#e8714a", toitO: "#b2552e" },
        herbo: { clair: "#b9834f", ombre: "#8a5c34", trait: "#4b3427", grain: "#9a6a3c", toitC: "#e8714a", toitO: "#b2552e" },
        roulotte: { clair: "#ffd23a", ombre: "#e9a83a", trait: "#9a6a3c", grain: "#f6ee55", toitC: "#e8714a", toitO: "#b2552e" },
        labo: { clair: "#e9e3cd", ombre: "#b8ae94", trait: "#6b6578", grain: "#c2cdec", toitC: "#e8714a", toitO: "#b2552e" },
        serre: { clair: "#d6eef7", ombre: "#a8d8ec", trait: "#2f6b35", grain: "#ffffff", toitC: "#e9f6fb", toitO: "#bfe3f2" },
      }[m.genre];
      if (m.genre === "tiny") { tinyHouse(c, ox, oy, m); return; }
      if (m.genre === "boite") {
        for (let y = 0; y < 9; y++) pixel(c, w / 2, h - 2 - y, "#7a4520");
        remplir(c, [[w / 2 - 4, h - 15], [w / 2 + 3, h - 15], [w / 2 + 4, h - 10], [w / 2 - 3, h - 10]], "#3d5ee8"); contour(c, [[w / 2 - 4, h - 15], [w / 2 + 3, h - 15], [w / 2 + 4, h - 10], [w / 2 - 3, h - 10]], "#26406a");
        // le drapeau levé : une lettre attend
        if (drapeau) { for (let y = 0; y < 5; y++) pixel(c, w / 2 + 3, h - 20 + y, "#e04bb0"); pixel(c, w / 2 + 4, h - 20, "#e04bb0"); pixel(c, w / 2 + 5, h - 20, "#e04bb0"); pixel(c, w / 2 + 4, h - 19, "#e04bb0"); }
        else for (let x = 0; x < 4; x++) pixel(c, w / 2 + 3 + x, h - 12, "#e04bb0");
        return;
      }
      if (m.genre === "poulailler") {
        const lev = 4, T = { clair: "#f3f0dc", ombre: "#c9c4b0", trait: "#7a6a56", grain: "#e9e3cd" };
        for (const [x, y] of [[ox - m.d * 8 + 1, oy - m.d * 4], [ox, oy], [ox + m.w * 8 - 1, oy - m.w * 4]]) ligne(c, x, y, x, y - lev, "#4b3427");
        const { A, B, C, D } = boiteIso(c, ox, oy - lev, m.w, m.d, m.h, T);
        for (let k = 2; k < m.h; k += 2) ligne(c, B[0] + 1, B[1] - k, C[0] - 1, C[1] - k, cote < 0 ? "#e9e3cd" : "#b8ae94");
        // une lucarne grillagée sur le long côté
        const lx = B[0] + (C[0] - B[0]) * 0.55, ly = B[1] + (C[1] - B[1]) * 0.55 - m.h + 2;
        for (let dx = 0; dx < 4; dx++) for (let dy = 0; dy < 3; dy++) pixel(c, lx + dx, ly + dy - Math.round(dx * 0.5), (dx + dy) % 2 ? "#4b3427" : "#6b6578");
        // la porte ronde et la rampe à barreaux qui descend jusqu'à l'herbe
        const px = Math.round(A[0] + (B[0] - A[0]) * 0.5), py = Math.round(A[1] + (B[1] - A[1]) * 0.5);
        ovale(c, px, py - 3, 2, 3, "#4b3427");
        const bx = px - 7, by = py + lev + 3;
        for (let k = 0; k <= 7; k++) { const x = Math.round(px + (bx - px) * k / 7), y = Math.round(py + (by - py) * k / 7); pixel(c, x, y, "#9a6a3c"); pixel(c, x + 1, y, "#b9834f"); pixel(c, x, y + 1, "#7a4520"); }
        // le toit à deux pans, rouge
        const H2 = m.h, fh = 6;
        const P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - H2 - fh], Q = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2 - H2 - fh];
        const a = [A[0] - 1, A[1] - H2], b = [B[0], B[1] - H2 + 1], cc = [C[0] + 1, C[1] - H2], dd = [D[0], D[1] - H2];
        remplir(c, [dd, a, P, Q], "#b2552e"); contour(c, [dd, a, P, Q], "#7a2e1e");
        remplir(c, [a, b, P], T.clair); contour(c, [a, b, P], T.trait);
        remplir(c, [b, cc, Q, P], "#e8714a"); contour(c, [b, cc, Q, P], "#7a2e1e");
        for (let k = 1; k < 3; k++) { const u = k / 3; ligne(c, b[0] + (P[0] - b[0]) * u, b[1] + (P[1] - b[1]) * u, cc[0] + (Q[0] - cc[0]) * u, cc[1] + (Q[1] - cc[1]) * u, "#b2552e"); }
        return;
      }
      if (m.genre === "bois") {
        // un petit tas de bûches en pyramide (trois, deux, une) : l'écorce brune vers le fond, et
        // devant les bouts coupés, clairs
        const bout = [];
        for (const [rang, n] of [[0, 3], [1, 2], [2, 1]]) for (let k = 0; k < n; k++) bout.push([Math.round(17 + k * 3 + rang * 1.5), Math.round(h - 6 - rang * 2.5)]);
        for (const [x, y] of bout.slice().reverse()) {
          const q = [[x, y - 1], [x + 3, y - 2], [x + 3, y], [x, y + 1]];
          remplir(c, q, "#7a4520"); contour(c, q, "#2a1d1b");
        }
        for (const [x, y] of bout) {
          for (const [ex, ey] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) pixel(c, x + ex, y + ey, "#2a1d1b");
          pixel(c, x, y, "#e9c99a");
        }
        return;
      }
      // (le ponton lui-même et la barque sont dessinés au-dessus de la mer, voir pontonSurLaMer)
      if (m.genre === "ponton") return;
      if (m.genre === "a") {
        const A = [ox - m.d * 8, oy - m.d * 4], B = [ox, oy], C = [ox + m.w * 8, oy - m.w * 4], D = [ox + (m.w - m.d) * 8, oy - (m.w + m.d) * 4];
        const S = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 30], R = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2 - 30];
        remplir(c, [D, A, S, R], "#3f8a42"); contour(c, [D, A, S, R], "#1e3d25");
        remplir(c, [A, B, S], "#a8d8ec"); remplir(c, [[A[0] + 5, A[1] - 2], [B[0] - 5, B[1] - 2], [S[0], S[1] + 9]], nuit ? "#1b1d4a" : "#6fb6ee"); contour(c, [A, B, S], "#26406a");
        remplir(c, [B, C, R, S], "#2f6b35"); contour(c, [B, C, R, S], "#1e3d25");
        ligne(c, S[0], S[1] + 2, S[0], (A[1] + B[1]) / 2, "#26406a");
        return;
      }
      // la tiny house et la roulotte sont sur roues : la caisse est surélevée
      const surRoues = m.genre === "herbo" || m.genre === "roulotte";
      const lev = surRoues ? 5 : 0;
      if (surRoues) {
        // le châssis sombre sous la caisse
        const a0 = [ox - m.d * 8, oy - m.d * 4], c0 = [ox + m.w * 8, oy - m.w * 4];
        ligne(c, a0[0] + 2, a0[1] - 2, ox, oy - 2, "#4b3427"); ligne(c, ox, oy - 2, c0[0] - 2, c0[1] - 2, "#4b3427");
      }
      if (m.genre === "roulotte") {
        dessinRoulotte(c, ox, oy - lev, m, T);
        return;
      }
      const { A, B, C, D } = boiteIso(c, ox, oy - lev, m.w, m.d, m.h, T);
      const H2 = m.h;
      if (m.genre === "herbo") {
        // le bardage de bois en planches verticales
        for (let k = 1; k < 10; k++) { const u = k / 10; ligne(c, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - 1, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - H2 + 1, "#9a6a3c"); }
        // deux roues sous la longue façade, et une petite marche devant la porte
        for (const u of [0.3, 0.62]) { const x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u + lev; ovale(c, x, y - 1, 3, 3, null, (dx, dy) => (dx * dx + dy * dy > 5 ? "#23214a" : dx === 0 && dy === 0 ? "#8a98cc" : "#4b3427")); }
        const mx = A[0] + (B[0] - A[0]) * 0.52, my = A[1] + (B[1] - A[1]) * 0.52 + lev;
        remplir(c, [[mx - 3, my - 1], [mx + 3, my + 2], [mx + 3, my + 4], [mx - 3, my + 1]], "#b9834f"); contour(c, [[mx - 3, my - 1], [mx + 3, my + 2], [mx + 3, my + 4], [mx - 3, my + 1]], "#4b3427");
      }
      if (m.genre === "labo") {
        // des pierres sèches, avec leurs joints
        for (let k = 0; k < 26; k++) { const u = hash(k, 3), v = hash(3, k); const x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u - 2 - v * (H2 - 4); remplir(c, [[x - 2, y], [x + 1, y + 1], [x + 1, y - 1], [x - 2, y - 2]], hash(k, 9) < 0.5 ? "#d9d0b8" : "#c2cdec"); contour(c, [[x - 2, y], [x + 1, y + 1], [x + 1, y - 1], [x - 2, y - 2]], "#8a98cc"); }
      }
      if (m.genre === "serre") {
        for (let k = 1; k < 4; k++) { const u = k / 4; ligne(c, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - H2, "#2f6b35"); ligne(c, B[0] + (C[0] - B[0]) * u, B[1] + (C[1] - B[1]) * u, B[0] + (C[0] - B[0]) * u, B[1] + (C[1] - B[1]) * u - H2, "#2f6b35"); }
        for (let k = 0; k < 7; k++) { const u = 0.1 + k * 0.12; feuillage(c, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - 3, 2, 2, ["#2f6b35", "#4aa63e", "#9cc77a", "#1e3d25"]); }
      } else {
        // la nuit, seule la maison d'ƟvƟ et Mesi est allumée ; le labo et les cabanes sont éteints
        const vitre = !nuit ? "jour" : m.id === "maison" ? "allume" : "noir";
        fenetre(c, A[0] + (B[0] - A[0]) * 0.3 - 2, A[1] + (B[1] - A[1]) * 0.3 - H2 + 4, "g", vitre);
        if (m.d > 1) fenetre(c, A[0] + (B[0] - A[0]) * 0.72 - 2, A[1] + (B[1] - A[1]) * 0.72 - H2 + 4, "g", vitre);
        fenetre(c, B[0] + (C[0] - B[0]) * 0.65 - 2, B[1] + (C[1] - B[1]) * 0.65 - H2 + 4, "d", vitre);
        // la porte, sur la façade au soleil
        const px = A[0] + (B[0] - A[0]) * 0.52, py = A[1] + (B[1] - A[1]) * 0.52;
        remplir(c, [[px - 2, py - 1], [px + 3, py + 1], [px + 3, py - 9], [px - 2, py - 11]], m.genre === "mazet" ? "#7f97f2" : "#2f6b35");
        contour(c, [[px - 2, py - 1], [px + 3, py + 1], [px + 3, py - 9], [px - 2, py - 11]], T.trait);
      }
      // le toit
      const fh = m.genre === "herbo" ? 4 : m.genre === "roulotte" ? 9 : 11;
      const P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - H2 - fh], Q = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2 - H2 - fh];
      const a = [A[0], A[1] - H2], b = [B[0], B[1] - H2], cc = [C[0], C[1] - H2], dd = [D[0], D[1] - H2];
      if (m.genre === "herbo") {
        const toit = [[a[0] - 1, a[1]], [b[0] + 1, b[1] + 1], [cc[0] + 1, cc[1] - 4], [dd[0] - 1, dd[1] - 5]];
        remplir(c, toit, T.toitC); contour(c, toit, T.trait);
        for (let k = 0; k < 6; k++) ligne(c, a[0] + k * 3, a[1] + k * 1.5, dd[0] + k * 3, dd[1] - 5 + k * 1.5, T.toitO);
      } else {
        remplir(c, [dd, a, P, Q], T.toitO); contour(c, [dd, a, P, Q], T.trait);
        remplir(c, [a, b, P], m.genre === "serre" ? "#e9f6fb" : T.clair); contour(c, [a, b, P], T.trait);
        remplir(c, [b, cc, Q, P], T.toitC); contour(c, [b, cc, Q, P], T.trait);
        // le toit de verre de la serre reflète le ciel du moment : le zénith près du faîtage,
        // l'horizon vers la gouttière, l'autre pan plus sombre, et deux traits de reflet
        if (m.genre === "serre") {
          const ciel = CIELS[periode], lerp = (p1, p2, u) => [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u];
          const pan = (e1, e2, f1, f2, decal) => {
            const n = ciel.length;
            for (let k = 0; k < n; k++) {
              const u0 = k / n, u1 = (k + 1) / n;
              remplir(c, [lerp(f1, e1, u0), lerp(f2, e2, u0), lerp(f2, e2, u1), lerp(f1, e1, u1)], ciel[Math.min(n - 1, k + decal)]);
            }
          };
          pan(b, cc, P, Q, 0);
          pan(a, dd, P, Q, 1);
          const reflet = nuit ? "#d6eef7" : "#f3f0dc";
          for (const u of [0.28, 0.36]) { const p1 = lerp(b, cc, u), p2 = lerp(P, Q, u + 0.12); ligne(c, p1[0], p1[1] - 1, p2[0], p2[1] + 1, reflet); }
          for (let k = 1; k < 4; k++) { const u = k / 4, p1 = lerp(b, cc, u), p2 = lerp(P, Q, u); ligne(c, p1[0], p1[1], p2[0], p2[1], T.trait); }
          contour(c, [b, cc, Q, P], T.trait); contour(c, [dd, a, P, Q], T.trait);
        }
        // les tuiles en rangées sur le pan au soleil
        if (m.genre === "mazet" || m.genre === "labo") for (let k = 1; k < 5; k++) { const u = k / 5; ligne(c, b[0] + (P[0] - b[0]) * u, b[1] + (P[1] - b[1]) * u, cc[0] + (Q[0] - cc[0]) * u, cc[1] + (Q[1] - cc[1]) * u, T.toitO); }
        if (m.genre === "roulotte") for (let k = 0; k < 4; k++) remplir(c, [[a[0] + 4 + k * 4, a[1] + 2 + k * 2], [a[0] + 7 + k * 4, a[1] + 3 + k * 2], [a[0] + 7 + k * 4, a[1] + 7 + k * 2], [a[0] + 4 + k * 4, a[1] + 6 + k * 2]], k % 2 ? "#f3f0dc" : "#ff5b4f");
      }
      if (m.genre === "labo") treille(c, A[0] - 2, A[1] - 1);
      if (m.genre === "labo") { const kx = Math.round(Q[0] - 6), ky = Math.round(Q[1] + 6); remplir(c, [[kx, ky], [kx + 4, ky + 2], [kx + 4, ky - 8], [kx, ky - 10]], "#b8ae94"); contour(c, [[kx, ky], [kx + 4, ky + 2], [kx + 4, ky - 8], [kx, ky - 10]], "#6b6578"); m.cheminee = [kx + 2, ky - 10 - h]; }
      if (m.genre === "roulotte") { for (const u of [0.25, 0.8]) { const x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u; ovale(c, x, y, 3, 3, null, (dx, dy, l) => (dx * dx + dy * dy > 4 ? "#4b3427" : "#c96a3a")); } }
    });
  }
  // une tiny house : bardage en planches, coins clairs, toit en tôle à joints debout et débord,
  // grandes fenêtres, terrasse avec marches, et parfois des roues ou un tuyau de poêle
  function tinyHouse(c, ox, oy, m) {
    const T = m.t, h = m.h, lev = m.roues ? 5 : 1;
    const B = [ox, oy - lev], A = [B[0] - m.d * 8, B[1] - m.d * 4], C = [B[0] + m.w * 8, B[1] - m.w * 4], D = [A[0] + m.w * 8, A[1] - m.w * 4];
    const g = [[A[0], A[1] - h], [B[0], B[1] - h], B, A], dr = [[B[0], B[1] - h], [C[0], C[1] - h], C, B];
    if (m.roues) { ligne(c, A[0] + 2, A[1] + 2, B[0], B[1] + 2, "#4b3427"); ligne(c, B[0], B[1] + 2, C[0] - 2, C[1] + 2, "#4b3427"); }
    else { remplir(c, [[A[0], A[1]], [B[0], B[1]], [B[0], B[1] + 1], [A[0], A[1] + 1]], "#6b6578"); remplir(c, [[B[0], B[1]], [C[0], C[1]], [C[0], C[1] + 1], [B[0], B[1] + 1]], "#4a4560"); }
    remplir(c, g, cote < 0 ? T.ombre : T.clair); remplir(c, dr, cote < 0 ? T.clair : T.ombre);
    // le bardage : une planche toutes les trois lignes
    for (let y = 3; y < h; y += 3) { ligne(c, A[0], A[1] - y, B[0], B[1] - y, T.planche); ligne(c, B[0], B[1] - y, C[0], C[1] - y, T.trait); }
    contour(c, g, T.trait); contour(c, dr, T.trait);
    // les coins clairs
    for (const [x, y] of [A, B, C]) ligne(c, x, y, x, y - h, "#f3f0dc");
    // deux grandes fenêtres sur la longue façade, une petite sur le pignon
    const fen = (x, y, lw, lh, pente) => {
      const q = [[x, y], [x + lw, y + lw * pente], [x + lw, y + lw * pente - lh], [x, y - lh]];
      remplir(c, q, !nuit ? "#a8d8ec" : m.id === "maison" ? "#f6ee55" : "#1b1d4a"); contour(c, q, "#f3f0dc");
      if (!nuit) ligne(c, x + 1, y - lh + 2, x + 2, y - lh + 1 + pente, "#d6eef7");
    };
    fen(A[0] + 3, A[1] - 3 + 1.5, 6, 6, 0.5);
    if (m.d > 3) fen(A[0] + 19, A[1] + 9 - 3 + 1.5 - 1, 5, 6, 0.5);
    fen(B[0] + 4, B[1] - 4 - 1, 4, 5, -0.5);
    // la porte et sa terrasse de bois, avec deux marches
    const px = A[0] + (B[0] - A[0]) * 0.62, py = A[1] + (B[1] - A[1]) * 0.62;
    const porte = [[px - 2, py - 1], [px + 3, py + 1.5], [px + 3, py - 9.5], [px - 2, py - 12]];
    remplir(c, porte, T.porte); contour(c, porte, T.trait); pixel(c, px + 2, py - 5, "#f6ee55");
    if (m.terrasse || m.roues) {
      const tr = [[px - 6, py - 1], [px + 6, py + 5], [px + 9, py + 3.5], [px - 3, py - 2.5]];
      remplir(c, tr, "#b9834f"); contour(c, tr, "#7a4520");
      for (let k = 1; k < 4; k++) ligne(c, px - 6 + k * 3, py - 1 + k * 1.5, px - 3 + k * 3, py - 2.5 + k * 1.5, "#9a6a3c");
      if (m.terrasse) for (const [x, y] of [[px - 6, py - 1], [px - 3, py + 0.5], [px, py + 2]]) ligne(c, x, y, x, y - 5, "#7a4520");
      for (let k = 0; k < 2; k++) remplir(c, [[px + 1 + k, py + 5 + k * 2], [px + 7 + k, py + 8 + k * 2], [px + 7 + k, py + 9 + k * 2], [px + 1 + k, py + 6 + k * 2]], "#9a6a3c");
    }
    if (m.roues) for (const u of [0.25, 0.52]) { const x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u + lev; ovale(c, x, y - 1, 3, 3, null, (dx, dy) => (dx * dx + dy * dy > 5 ? "#23214a" : dx === 0 && dy === 0 ? "#8a98cc" : "#4b3427")); }
    // le toit à deux pans, faîtage dans la longueur, pignon sur le petit côté, débord
    const a = [A[0] - 1, A[1] - h + 1], b = [B[0] + 1, B[1] - h + 1.5], cc = [C[0] + 1, C[1] - h], dd = [D[0] - 1, D[1] - h];
    const fh = 8 + m.w * 2;
    const R1 = [(b[0] + cc[0]) / 2, (b[1] + cc[1]) / 2 - fh], R2 = [(a[0] + dd[0]) / 2, (a[1] + dd[1]) / 2 - fh];
    remplir(c, [R2, R1, cc, dd], T.toitO); contour(c, [R2, R1, cc, dd], T.trait);
    const pignon = [[B[0], B[1] - h], [C[0], C[1] - h], [R1[0], R1[1] + 2]];
    remplir(c, pignon, cote < 0 ? T.clair : T.ombre); contour(c, pignon, T.trait);
    fen(R1[0] - 2, R1[1] + 9, 3, 3, -0.5);
    const devant = [a, b, R1, R2];
    remplir(c, devant, T.toitC); contour(c, devant, T.trait);
    // des tuiles en terre cuite : des rangées parallèles à la gouttière, et les tuiles décalées d'une rangée à l'autre
    for (let k = 1; k < 6; k++) {
      const u = k / 6, p1 = [a[0] + (R2[0] - a[0]) * u, a[1] + (R2[1] - a[1]) * u], p2 = [b[0] + (R1[0] - b[0]) * u, b[1] + (R1[1] - b[1]) * u];
      ligne(c, p1[0], p1[1], p2[0], p2[1], T.toitO);
      for (let q = (k % 2) * 0.5 + 0.5; q < 9; q += 1.5) { const v = q / 9; pixel(c, p1[0] + (p2[0] - p1[0]) * v, p1[1] + (p2[1] - p1[1]) * v - 1, T.toitO); }
    }
    // des panneaux solaires sur le pan au soleil : bleu nuit, une grille claire, un reflet du ciel
    if (m.solaire) {
      const sur = (u, v) => [a[0] + (b[0] - a[0]) * u + (R2[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (R2[1] - a[1]) * v];
      for (let k = 0; k < 3; k++) for (let r = 0; r < 2; r++) {
        const u0 = 0.12 + k * 0.27, v0 = 0.18 + r * 0.38, du = 0.24, dv = 0.32;
        const q = [sur(u0, v0), sur(u0 + du, v0), sur(u0 + du, v0 + dv), sur(u0, v0 + dv)];
        remplir(c, q, "#232a63"); contour(c, q, "#8a98cc");
        const m1 = sur(u0 + du / 2, v0), m2 = sur(u0 + du / 2, v0 + dv);
        ligne(c, m1[0], m1[1], m2[0], m2[1], "#3a5a8a");
        const re = sur(u0 + 0.05, v0 + dv - 0.08);
        pixel(c, re[0], re[1], nuit ? "#3a3aa8" : "#a8d8ec");
      }
    }
    // le tuyau de poêle, sur le pan arrière : c'est de là que sort la fumée
    if (m.poele) {
      const kx = Math.round(R2[0] + (R1[0] - R2[0]) * 0.3 + 2), ky = Math.round(R2[1] + (R1[1] - R2[1]) * 0.3 + 1);
      for (let y = 0; y < 8; y++) { pixel(c, kx, ky - y, "#4a4560"); pixel(c, kx + 1, ky - y, "#6b6578"); }
      remplir(c, [[kx - 1, ky - 8], [kx + 3, ky - 8], [kx + 2, ky - 10], [kx, ky - 10]], "#4a4560");
      m.cheminee = [kx + 1, ky - 11];
    }
    if (m.treille) treille(c, A[0] - 3, A[1] + 1);
    m.hTot = h + fh + lev;
  }

  // la roulotte : un toit en tonneau, une façade arrondie, de grandes roues à rayons, un timon,
  // et la guirlande de petites cartes
  function dessinRoulotte(c, ox, oy, m, T) {
    const h = m.h, A = [ox - m.d * 8, oy - m.d * 4], B = [ox, oy], C = [ox + m.w * 8, oy - m.w * 4];
    const vx = C[0] - B[0], vy = C[1] - B[1];
    const arc = [];
    for (let k = 0; k <= 12; k++) { const u = k / 12; arc.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - h - Math.sin(Math.PI * u) * 9]); }
    // le toit en tonneau, rouge corail, avec ses lattes
    remplir(c, arc.concat(arc.slice().reverse().map(([x, y]) => [x + vx, y + vy])), T.toitC);
    for (let k = 2; k < 12; k += 2) ligne(c, arc[k][0], arc[k][1], arc[k][0] + vx, arc[k][1] + vy, T.toitO);
    contour(c, arc.concat(arc.slice().reverse().map(([x, y]) => [x + vx, y + vy])), T.trait);
    // la longue face à l'ombre
    const dr = [[B[0], B[1] - h], [C[0], C[1] - h], C, B];
    remplir(c, dr, cote < 0 ? T.clair : T.ombre); contour(c, dr, T.trait);
    for (const u of [0.3, 0.7]) { const x = B[0] + vx * u, y = B[1] + vy * u - h + 3; ovale(c, x, y + 1, 2, 2, null, (dx, dy) => (dx * dx + dy * dy > 2 ? "#9a6a3c" : nuit ? "#1b1d4a" : "#a8d8ec")); }
    // la façade arrondie au soleil, avec sa porte bleue et la guirlande de cartes
    const g = [A, B].concat(arc.slice().reverse());
    remplir(c, g, cote < 0 ? T.ombre : T.clair); contour(c, g, T.trait);
    const px = A[0] + (B[0] - A[0]) * 0.5, py = A[1] + (B[1] - A[1]) * 0.5;
    remplir(c, [[px - 2, py - 1], [px + 3, py + 1], [px + 3, py - 10], [px - 2, py - 12]], "#3d5ee8"); contour(c, [[px - 2, py - 1], [px + 3, py + 1], [px + 3, py - 10], [px - 2, py - 12]], "#26406a");
    for (let k = 1; k < 6; k++) { const u = k / 6, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u - h - Math.sin(Math.PI * u) * 5 + 2; pixel(c, x, y, k % 2 ? "#e8714a" : "#f3f0dc"); pixel(c, x, y + 1, k % 2 ? "#e8714a" : "#f3f0dc"); }
    // l'escalier de bois devant la porte
    for (let k = 0; k < 3; k++) remplir(c, [[px - 3 - k, py + 1 + k * 2], [px + 3 - k, py + 4 + k * 2], [px + 3 - k, py + 5 + k * 2], [px - 3 - k, py + 2 + k * 2]], k % 2 ? "#9a6a3c" : "#b9834f");
    // deux grandes roues à rayons, sous la longue face
    for (const u of [0.2, 0.8]) {
      const x = B[0] + vx * u, y = B[1] + vy * u + 4;
      ovale(c, x, y, 4, 4, null, (dx, dy) => { const r2 = dx * dx + dy * dy; return r2 > 10 ? "#4b3427" : r2 < 2 ? "#e9b44c" : dx === 0 || dy === 0 ? "#9a6a3c" : null; });
    }
    // le timon, devant
    ligne(c, A[0] + 2, A[1] + 3, A[0] - 6, A[1] + 7, "#4b3427");
  }
  // la treille du labo : deux poteaux, une poutre, une vigne et des bouquets qui sèchent
  function treille(c, x, y) {
    for (const dx of [0, 14]) for (let k = 0; k < 18; k++) pixel(c, x + dx, y - k, "#7a4520");
    ligne(c, x - 2, y - 18, x + 16, y - 22, "#9a6a3c");
    for (let k = 0; k < 9; k++) { pixel(c, x + k * 2, y - 19 - k * 0.45, "#4aa63e"); pixel(c, x + k * 2 + 1, y - 20 - k * 0.45, "#2f6b35"); }
    for (const [dx, col] of [[3, "#8a58cc"], [7, "#e9b44c"], [11, "#6cbd5c"]]) { const yy = y - 18 - dx * 0.25; ligne(c, x + dx, yy, x + dx, yy + 3, "#4b3427"); remplir(c, [[x + dx - 2, yy + 3], [x + dx + 2, yy + 3], [x + dx + 1, yy + 8], [x + dx - 1, yy + 8]], col); }
  }

  // ƟvƟ en pixels : boucles brunes, lunettes, chemise rouge, salopette bleue
  const OVO = ["..hhhh..", ".hhhhhh.", ".hssssh.", ".haaaah.", "..ssss..", ".rrbbrr.", ".rbbbbr.", "..bbbb..", "..b..b..", "..n..n.."];
  // la marche, en quatre images : jambes et bras alternés, et le corps qui monte d'un pixel
  const PAS_JAMBES = [["..b..b..", "..n..n.."], [".b...b..", ".n....n."], ["..b..b..", "..n..n.."], ["..b...b.", ".n....n."]];
  const PAS_BRAS = [null, ["rrbbrr..", ".rbbbbr."], null, ["..rrbbrr", ".rbbbbr."]];
  function marche(g, f) {
    if (!f) return { g, monte: 0 };
    const k = f % 4, r = g.slice();
    [r[8], r[9]] = PAS_JAMBES[k];
    if (PAS_BRAS[k]) { r[5] = r[5].replace(/^.rrbbrr.$/, PAS_BRAS[k][0]); }
    return { g: r, monte: k % 2 ? 1 : 0 };
  }
  const PAL = { h: "#3b2416", s: "#f2c29b", a: "#8a98cc", r: "#e03a3a", b: "#3a5fd0", n: "#7a4520" };
  function dessinOvo(c, x, y, image) {
    const { g, monte } = marche(OVO, image);
    g.forEach((l, j) => [...l].forEach((ch, i) => { if (PAL[ch]) pixel(c, x - 4 + i, y - g.length + j - (j < 8 ? monte : 0), PAL[ch]); }));
  }
  // Mesi, toute petite : mulet châtain, lunettes, chemise verte
  const MESI = ["..cccc..", ".cccccc.", ".cssssc.", ".cqqqqc.", "..ssss..", ".ggbbgg.", ".gbbbbg.", "..bbbb..", "..b..b..", "..n..n.."];
  const PAL_MESI = { c: "#8a4b22", s: "#f2c29b", q: "#ee9a7e", g: "#3aa04a", b: "#3a5fd0", n: "#7a4520" };
  function dessinMesi(c, x, y, image) {
    const { g, monte } = marche(MESI.map((l) => l.replace(/g/g, "r")), image);
    g.forEach((l, j) => [...l].forEach((ch, i) => { const col = ch === "r" ? PAL_MESI.g : PAL_MESI[ch]; if (col) pixel(c, x - 4 + i, y - g.length + j - (j < 8 ? monte : 0), col); }));
  }
  // dans le monde de Mesi, c'est Mesi qui se promène sur la ferme, et ƟvƟ qui apporte les crêpes
  const dessinJoueur = (...a) => (H.monde === "mesi" ? dessinMesi : dessinOvo)(...a);
  const dessinAutre = (...a) => (H.monde === "mesi" ? dessinOvo : dessinMesi)(...a);
  // Lóló, la peluche caramel, avec Mémé roulée en boule sur son dos (cernée d'encre, le ventre
  // clair, pour qu'on la voie bien) ; la queue part de la croupe et retombe en souplesse.
  // Les jambes sont dessinées à part, pour le pas : quatre images, et le corps qui monte et descend.
  const LOLO = [
    ".................kk.....",
    "................kMnk....",
    "...............kMnnnk...",
    "..............kMnnwwnk..",
    "..............kMennnnnk.",
    "......o.o....kMnnnnnnnk.",
    ".....otoTo...kMnnkkkkk..",
    "....otttTtoo.kMnnk......",
    "....ouutTtTtokMnnk......",
    "..kMkooooooooMnnnk......",
    ".kMMknnnnnnnnnnnnk......",
    ".kMknnnnnnnnnnnnnk......",
    "kMk.knnnnnnnnnnnKk......",
    "kMk..kKKKKKKKKKKk.......",
    ".k......................",
  ];
  // Lóló qui broute, comme un vrai cheval : l'encolure descend, le bout du nez dans l'herbe
  const LOLO_BROUTE = [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "......o.o...............",
    ".....otoTo..............",
    "....otttTtoo............",
    "....ouutTtTtokkk........",
    "..kMkooooooooMnnkk......",
    ".kMMknnnnnnnnnnnnMkk....",
    ".kMknnnnnnnnnnnnnnMnk...",
    "kMk.knnnnnnnnnnnKknMnk..",
    "kMk..kKKKKKKKKKKk.knMnk.",
    ".k................kMnnnk",
    "..................knwnek",
    "...................knnnk",
    "....................kNk.",
  ];
  // les quatre jambes (arrière, arrière, avant, avant) : où elles partent, et de combien le sabot avance
  const JAMBES = [5, 8, 13, 16];
  const FOULEES = [[0, 0, 0, 0], [-1, 1, 1, -1], [0, 0, 0, 0], [1, -1, -1, 1]];
  const PAL_LOLO = { k: "#5a3418", K: "#9a6a3c", n: "#c08850", N: "#3e2210", M: "#3e2210", w: "#f3f0dc", e: "#1b1d4a", o: "#2a2246", t: "#d8bf98", T: "#6b5442", u: "#f3ead8" };
  function dessinLolo(c, x, y, image, gauche, sansMeme) {
    const broute = image === "broute", f = broute || image === false || image == null ? 0 : image, monte = f % 2 ? 1 : 0, haut = LOLO.length + 4;
    const px = (i, j, col) => pixel(c, gauche ? x + 11 - i : x - 12 + i, y - haut + j, col);
    (broute ? LOLO_BROUTE : LOLO).forEach((l, j) => [...l].forEach((ch, i) => {
      if (!PAL_LOLO[ch]) return;
      if (sansMeme && "otTu".includes(ch)) { if (j === 9 && ch === "o") px(i, j - monte, PAL_LOLO.k); return; }
      px(i, j - monte, PAL_LOLO[ch]);
    }));
    // les jambes : trois pixels de jambe, puis le sabot
    JAMBES.forEach((x0, n) => {
      const d = FOULEES[f % 4][n];
      for (let r = 0; r < 4; r++) {
        const xx = x0 + Math.round((d * r) / 3), yy = 14 + r - (r === 0 ? monte : 0);
        if (r < 3) { px(xx, yy, PAL_LOLO.k); px(xx + 1, yy, n % 2 ? PAL_LOLO.K : PAL_LOLO.n); }
        else { px(xx, yy, PAL_LOLO.N); px(xx + 1, yy, PAL_LOLO.N); }
      }
    });
  }
  // Mémé, la chatte tigrée, qui trottine (les yeux toujours fermés)
  const MEME = ["E.E......", "tkt....u.", "utTtTtTT.", ".uTtTtTt.", ".u.u..u.u"];
  const MEME2 = MEME.slice(0, 4).concat(["..u.u.u.."]);
  const PAL_MEME = { t: "#c9a57a", T: "#8a6c52", k: "#4b3427", u: "#f6efe2", E: "#8f5236" };
  function dessinMeme(c, x, y, image, gauche) {
    const g = image && image % 2 ? MEME2 : MEME;
    if (image && image % 2) y -= 1;
    g.forEach((l, j) => [...l].forEach((ch, i) => { if (PAL_MEME[ch]) pixel(c, gauche ? x - 4 + i : x + 4 - i, y - g.length + j, PAL_MEME[ch]); }));
  }
  // les poules : rousse, blanche, noire et grise ; une image debout, une qui picore
  const POULE = [".r.....", "yeH..T.", ".HHHHT.", "..HWWH.", "..HHH..", "...l.l."];
  const POULE_PICORE = [".......", ".....T.", "rHHHHT.", "yeHWWH.", "..HHH..", "...l.l."];
  const POULE_PAS = POULE.slice(0, 5).concat(["..l..l."]);
  const ROBES = [["#c96a3a", "#9a6a3c", "#7a4520"], ["#f3f0dc", "#c9c4b0", "#8a98cc"], ["#3a3a6a", "#23214a", "#2a2c6a"], ["#b8b6cc", "#8a98cc", "#6b6578"], ["#d9824f", "#b2552e", "#7a4520"]];
  function dessinPoule(c, x, y, p, image) {
    const g = p.picore && image ? POULE_PICORE : p.marche && image ? POULE_PAS : POULE, [H0, W0, T0] = ROBES[p.robe];
    if (p.marche && image) x += p.gauche ? -1 : 1;
    const pal = { r: "#ff5b4f", y: "#e9b44c", e: "#23214a", H: H0, W: W0, T: T0, l: "#e9b44c" };
    g.forEach((l, j) => [...l].forEach((ch, i) => { if (pal[ch]) pixel(c, p.gauche ? x - 3 + i : x + 3 - i, y - g.length + j, pal[ch]); }));
  }
  // les objets posés en aménageant
  function dessinObjet(c, e, x, y) {
    if (e.type === "pierre") { ovale(c, x, y - 2, 4, 2, null, (dx, dy) => (dy < 0 && dx < 1 ? "#c2cdec" : "#8a98cc")); return; }
    if (e.type === "dalle") { ovale(c, x, y, 4, 2, null, (dx, dy) => (Math.abs(dx) > 2 ? "#c9a06a" : "#e9e3cd")); return; }
    if (e.type === "pot") { remplir(c, [[x - 3, y - 6], [x + 3, y - 6], [x + 2, y], [x - 2, y]], "#c96a3a"); ovale(c, x, y - 8, 3, 2, "#4aa63e"); pixel(c, x - 1, y - 9, "#e04bb0"); return; }
    if (e.type === "banc") { remplir(c, [[x - 6, y - 4], [x + 2, y], [x + 6, y - 2], [x - 2, y - 6]], "#b9834f"); contour(c, [[x - 6, y - 4], [x + 2, y], [x + 6, y - 2], [x - 2, y - 6]], "#7a4520"); for (const [dx, dy] of [[-5, -3], [1, 0], [5, -2]]) ligne(c, x + dx, y + dy, x + dx, y + dy + 3, "#4b3427"); return; }
    if (e.type === "plante") {
      const p = e.plante && H.d.plante(e.plante), fleur = p ? ["#e04bb0", "#f6ee55", "#8a58cc", "#ff5b4f", "#f3f0dc"][(p.nom.length) % 5] : "#e04bb0";
      ovale(c, x, y - 3, 4, 3, null, (dx, dy) => (hash(x + dx, y + dy) < 0.15 ? fleur : dy < 0 ? "#4aa63e" : "#2f6b35"));
    }
  }
  // Le ciel : un dégradé lisse mais toujours en pixels. Entre deux couleurs voisines, on passe par
  // des teintes intermédiaires, et d'une teinte à l'autre les pixels se mélangent en damier
  // (une trame ordonnée 4 × 4, comme sur les vieilles consoles) au lieu de bandes franches.
  const TRAME = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function cielTrame(couleurs, hauteur, total, depuis) {
    const y0 = depuis || 0;
    const largeur = fond.width, PAS = 4; // 4 teintes entre deux couleurs : 17 teintes en tout
    const teintes = [];
    for (let k = 0; k < couleurs.length - 1; k++) {
      const [a, b] = [rvb(couleurs[k]), rvb(couleurs[k + 1])];
      for (let n = 0; n < PAS; n++) teintes.push(a.map((v, i) => Math.round(v + (b[i] - v) * (n / PAS))));
    }
    teintes.push(rvb(couleurs[couleurs.length - 1]));
    const img = fc.createImageData(largeur, total);
    for (let y = 0; y < total; y++) {
      const v = Math.min(1, y / hauteur) * (teintes.length - 1);
      // (y compte depuis le haut de la bande peinte)
      const bas = Math.floor(v), frac = v - bas;
      for (let x = 0; x < largeur; x++) {
        const t = teintes[frac * 16 > TRAME[(y & 3) * 4 + (x & 3)] + 0.5 ? Math.min(bas + 1, teintes.length - 1) : bas];
        const o = (y * largeur + x) * 4;
        img.data[o] = t[0]; img.data[o + 1] = t[1]; img.data[o + 2] = t[2]; img.data[o + 3] = 255;
      }
    }
    fc.putImageData(img, 0, y0);
  }

  // --- le fond : le ciel, deux rangées de montagnes bleuies, la forêt, la mer ---
  let fond = null, fc = null;
  function peindreFond() {
    [fond, fc] = toileDe(W + 80, Math.max(Ht + 40, 220));
    cielTrame(CIELS[periode], 66, 92);
    if (nuit) for (let k = 0; k < 50; k++) pixel(fc, hash(k, 1) * (W + 80), hash(1, k) * hash(k, 2) * 60, "#f3f0dc");
    // des nuages peints (touches et coups de pinceau), aux couleurs du moment
    else for (const [x, y, t] of [[40, 28, 16], [180, 22, 12], [272, 32, 18]]) {
      const n = H.nuages.sprite(t, 1, periode === "aube" ? "aube" : periode === "crepuscule" ? "soir" : "jour", x);
      fc.drawImage(n, Math.round(x - n.width / 2), Math.round(y - n.height * 0.82));
    }
    // Les calanques, comme sur les affiches de Cassis : au loin, un cap bleui par l'air qui finit
    // en falaise dans la mer ; devant, des massifs de calcaire clair aux sommets arrondis, coiffés
    // de pins, qui tombent à pic dans l'eau. Face au soleil la roche prend la couleur de la lumière,
    // à l'ombre elle devient bleu lilas.
    const LW = W + 80, MER = 90;
    const C = {
      jour: { loin: ["#b4c2e2", "#94a6d2"], clair: "#efe8d4", moyen: "#d9d0ba", ombre: "#a7b0d0", fente: "#8e8aa8", pins: ["#b4d0a0", "#9cbc96", "#86a896"] },
      aube: { loin: ["#c4a6d8", "#9a84c4"], clair: "#f6d0c8", moyen: "#e2b4b8", ombre: "#9c84c0", fente: "#7a68a0", pins: ["#a8b8a8", "#8e9aa8", "#7a84a0"] },
      crepuscule: { loin: ["#b07ab8", "#8a5aa0"], clair: "#ffc0a0", moyen: "#eaa090", ombre: "#7c5ca4", fente: "#5b3c8f", pins: ["#9a8aa0", "#7a6a96", "#6a5a8a"] },
      nuit: { loin: ["#2e3270", "#262a63"], clair: "#4a4a82", moyen: "#3c3c74", ombre: "#2a2c6a", fente: "#1b1d4a", pins: ["#2e4a5a", "#26405a", "#20344e"] },
    }[periode === "aube" || periode === "crepuscule" || periode === "nuit" ? periode : "jour"];
    // le cap lointain : il monte doucement depuis la gauche et finit à droite par une haute falaise
    {
      const x0 = Math.round(LW * 0.52), x1 = Math.round(LW * 0.93);
      for (let x = x0; x < LW; x++) {
        const u = Math.min(1, (x - x0) / (x1 - x0));
        let y = Math.round(MER - 4 - 30 * Math.pow(u, 0.8) - Math.sin(x / 9) * 1.2);
        if (x > x1) y = Math.round(MER - 34 + (x - x1) * 3.2); // la falaise qui plonge
        if (y >= MER) continue;
        for (let yy = y; yy < MER; yy++) {
          const face = x > x1 - 2;
          pixel(fc, x, yy, face ? (cote > 0 ? C.loin[1] : C.loin[0]) : yy < y + 2 ? C.loin[0] : (x + yy) % 2 && yy > y + 6 ? C.loin[1] : C.loin[0]);
          if (face && yy % 4 === 0) pixel(fc, x, yy, C.loin[1]); // les strates de la falaise
        }
      }
    }
    // les massifs de devant : [début, fin, hauteur, graine]
    const MASSIFS = [[-10, 92, 30, 3], [70, 150, 22, 7], [128, 196, 34, 11], [184, 236, 18, 5], [LW - 120, LW - 70, 14, 13]];
    const prof = new Array(LW).fill(MER), qui = new Array(LW).fill(-1);
    MASSIFS.forEach(([a, b, h, g], n) => {
      for (let x = Math.max(0, a); x < Math.min(LW, b); x++) {
        const u = (x - a) / (b - a);
        // un dôme au sommet arrondi, aux flancs raides : la falaise
        const dome = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.38);
        const y = Math.round(MER - h * dome - Math.sin(x / 6 + g) * 1.3 - hash(x, g) * 1.2);
        if (y < prof[x]) { prof[x] = y; qui[x] = n; }
      }
    });
    for (let x = 0; x < LW; x++) {
      if (prof[x] >= MER) continue;
      const pente = (prof[Math.min(LW - 1, x + 5)] - prof[Math.max(0, x - 5)]) * 0.6 * (cote < 0 ? -1 : 1);
      const haut = MER - prof[x];
      for (let y = prof[x]; y < MER; y++) {
        const prof2 = (y - prof[x]) / Math.max(1, haut);
        // à l'ombre si la pente tourne le dos au soleil ; plus sombre vers le pied, près de l'eau
        let col = pente > 2.2 ? C.ombre : pente > 1.1 ? ((x + y) % 2 ? C.ombre : C.clair) : prof2 > 0.72 ? ((x + y) % 2 ? C.moyen : C.clair) : C.clair;
        if (prof2 > 0.85 && pente > 1.1) col = C.fente;
        // des plaques de garrigue accrochées aux pentes, et des strates à peine marquées
        const tache = hash(Math.floor(x / 4), Math.floor(y / 3) + qui[x] * 31);
        if (prof2 < 0.65 && tache < 0.14) col = (x + y) % 2 && tache > 0.05 ? col : C.pins[tache < 0.05 ? 2 : 1];
        else if (y % 5 === 0 && hash(x >> 3, y) < 0.5 && col === C.clair) col = C.moyen;
        pixel(fc, x, y, col);
      }
      // de courtes fissures en biais, ici et là (jamais de longues lignes droites)
      if (hash(x, 21) < 0.07 && haut > 10) { const y0 = prof[x] + 4 + Math.round(hash(21, x) * (haut - 10)); for (let k = 0; k < 4; k++) pixel(fc, x + (k > 1 ? 1 : 0), y0 + k, C.fente); }
      // des touffes de garrigue sur les corniches
      if (hash(x, 22) < 0.1 && haut > 12) { const y0 = prof[x] + 6 + Math.round(hash(22, x) * (haut - 14)); pixel(fc, x, y0, C.pins[1]); pixel(fc, x + 1, y0, C.pins[2]); pixel(fc, x, y0 - 1, C.pins[0]); }
      // les pins qui coiffent les sommets, plus épais là où c'est plat
      if (Math.abs(pente) < 1.6) {
        const ep = 1 + Math.round(hash(x, 23) * 3);
        for (let k = 0; k < ep; k++) pixel(fc, x, prof[x] + k, k === 0 ? C.pins[0] : k === ep - 1 ? C.pins[2] : C.pins[1]);
      }
      // de temps en temps, un pin parasol qui dépasse de la crête
      if (hash(x, 24) < 0.035 && Math.abs(pente) < 1.2 && haut > 8) {
        const y0 = prof[x];
        for (let k = 1; k <= 3; k++) pixel(fc, x, y0 - k, nuit ? "#2a1d1b" : "#7a4520");
        for (let dx = -3; dx <= 3; dx++) { pixel(fc, x + dx, y0 - 4, C.pins[1]); if (Math.abs(dx) < 3) pixel(fc, x + dx, y0 - 5, C.pins[0]); }
        pixel(fc, x - 3, y0 - 3, C.pins[2]); pixel(fc, x + 3, y0 - 3, C.pins[2]);
      }
      // l'écume au pied des falaises
      if (hash(x, 25) < 0.45) pixel(fc, x, MER - 1, nuit ? "#3a5a8a" : "#f3f0dc");
    }
    // la mer : claire et lisse au loin, vers l'horizon (l'air la blanchit et on n'y voit plus les
    // vagues), puis de plus en plus profonde et détaillée en s'approchant
    const MERS = {
      aube: ["#ffd2c0", "#d07ab8", "#6fb6ee", "#12aec4", "#0d9fbe", "#0d8fae"],
      crepuscule: ["#ff9a5a", "#d07ab8", "#5b3c8f", "#26406a", "#1b3a6a", "#1b1d4a"],
      nuit: ["#3a3aa8", "#323a8a", "#26406a", "#1e3358", "#1b1d4a"],
    };
    const couleursMer = MERS[periode] || ["#d6eef7", "#a8d8ec", "#6fb6ee", "#12aec4", "#0d9fbe", "#0d8fae"];
    fc.fillStyle = couleursMer[couleursMer.length - 1]; fc.fillRect(0, 90, W + 80, 400);
    cielTrame(couleursMer, 70, Math.min(110, fond.height - 90), 90);
    for (let k = 0; k < 110; k++) {
      const u = Math.pow(hash(9, k), 1.6), y = 92 + Math.round(u * 100), l = 1 + Math.round(u * 5);
      if (u < 0.08) continue; // tout près de l'horizon, plus aucune vague : c'est flou
      fc.fillStyle = nuit ? "rgba(168,216,236," + (0.25 + u * 0.5) + ")" : "rgba(243,240,220," + (0.35 + u * 0.6) + ")";
      fc.fillRect(Math.round(hash(k, 9) * (W + 80)), y, l, 1);
    }
  }
  let fondCle = null;
  // Sur tablette, quand l'onglet reste longtemps caché, le navigateur peut vider les toiles gardées
  // en mémoire (le sol, le fond, les dessins des maisons) : au retour, le sol avait disparu. On
  // vérifie au retour (et si le navigateur dit qu'il a perdu une toile) et on repeint ce qui manque.
  function solPerdu() {
    try { const [x, y] = iso(N / 2, N / 2); return sc.getImageData(Math.round(x), Math.round(y), 1, 1).data[3] === 0; } catch (e) { return true; }
  }
  function repeindreTout() {
    if (!scene) return;
    peindreSol(); peindreSol2();
    fondCle = null; sprites.clear(); miroirs.clear();
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && scene && solPerdu()) repeindreTout(); });
  H.sur("donnees", (quoi) => { if (scene && !(scene.amenager && scene.amenager.priseBat) && (appliquerPlan() || quoi === "fermeOvo")) { peindreSol(); peindreSol2(); } });
  for (const t of [sol0]) t.addEventListener("contextrestored", () => repeindreTout());

  // l'enveloppe convexe d'un nuage de points (pour l'ombre d'une maison)
  function enveloppe(pts) {
    const p = pts.map(([x, y]) => [Math.round(x), Math.round(y)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const croix = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const bas = [], haut = [];
    for (const q of p) { while (bas.length >= 2 && croix(bas[bas.length - 2], bas[bas.length - 1], q) <= 0) bas.pop(); bas.push(q); }
    for (const q of p.slice().reverse()) { while (haut.length >= 2 && croix(haut[haut.length - 2], haut[haut.length - 1], q) <= 0) haut.pop(); haut.push(q); }
    return bas.slice(0, -1).concat(haut.slice(0, -1));
  }

  // La caméra ne descend jamais au point de cacher tout le ciel : sur un écran en hauteur (un
  // téléphone), le haut de la ferme reste sous une bande de ciel, assez haute pour que le soleil
  // et la lune passent sous les boutons. Sur un écran en largeur (une tablette couchée), le bas de
  // la ferme passe avant le ciel : le ponton doit toujours rester visible et cliquable.
  // la ferme entière, dans le dessin : de la cime des arbres du fond à la tranche de devant, et du
  // coin gauche au ponton
  const FERME = { g: -4, d: 2 * N * 8 + 44, h: OY - 64, b: OY + N * 8 + 30 };
  // Quand toute la ferme tient à l'écran, on la centre (sous les boutons du haut) ; sinon la caméra
  // suit ƟvƟ, sans sortir de la ferme
  function hautCamera(y) {
    const cache = zoneBoutons(), bande = (cache ? cache.b : 0) + 26, pied = placeDuBas();
    // (sur téléphone, la ferme se pose au-dessus de « Aujourd'hui » ; s'il manque un peu de place, elle
    // monte au plus haut, juste sous la bande de ciel)
    if (pied && Ht - bande >= FERME.b - FERME.h) return Math.round(Math.max((FERME.h + FERME.b) / 2 - (Ht - pied + bande) / 2, Math.min(FERME.h - bande, FERME.b - (Ht - pied))));
    if (Ht - bande >= FERME.b - FERME.h) return Math.round((FERME.h + FERME.b) / 2 - (Ht + bande) / 2);
    return Math.min(y, Math.max(OY - 50 - bande, OY + 226 - Ht));
  }
  function largeCamera(x) {
    if (W >= FERME.d - FERME.g) return Math.round((FERME.g + FERME.d) / 2 - W / 2);
    return Math.max(FERME.g - 10, Math.min(FERME.d + 10 - W, x));
  }
  // ce que « Aujourd'hui », les post-it et la météo prennent en bas d'un téléphone, dans le dessin
  function placeDuBas() {
    if (!scene || innerWidth > 640 || scene.amenager) return 0;
    const c = scene.boite.querySelector(".coin-ferme"), b = scene.toile.getBoundingClientRect();
    return c && b.height ? Math.max(0, ((b.bottom - c.getBoundingClientRect().top) / b.height) * Ht) : 0;
  }
  // la place des boutons du haut (Aménager, Les îles, Réglages), dans les coordonnées du dessin
  function zoneBoutons() {
    if (!scene || !scene.boutons) return null;
    const b = scene.toile.getBoundingClientRect(), r = scene.boutons.getBoundingClientRect();
    if (!b.width || !r.width) return null;
    return { g: ((r.left - b.left) / b.width) * W, d: ((r.right - b.left) / b.width) * W, b: ((r.bottom - b.top) / b.height) * Ht };
  }

  // --- le moment : le vrai soleil du lieu choisi (lever à droite, coucher à gauche), puis la lune ---
  function moment() {
    const s = H.ciel.etat(), maintenant = Date.now();
    const lever = s.heures && s.heures.lever ? +s.heures.lever : new Date().setHours(7, 0, 0, 0);
    const coucher = s.heures && s.heures.coucher ? +s.heures.coucher : new Date().setHours(19, 30, 0, 0);
    if (maintenant >= lever && maintenant < coucher) {
      const u = (maintenant - lever) / (coucher - lever);
      const per = u < 0.1 ? "aube" : u < 0.38 ? "matin" : u < 0.6 ? "midi" : u < 0.9 ? "apres" : "crepuscule";
      return { astre: "soleil", u, periode: per, cote: per === "aube" || per === "matin" ? -1 : per === "midi" ? 0 : 1, nuit: false, phase: s.lune.phase };
    }
    const debut = maintenant >= coucher ? coucher : coucher - 864e5, fin = maintenant >= coucher ? lever + 864e5 : lever;
    const u = Math.max(0, Math.min(1, (maintenant - debut) / (fin - debut)));
    return { astre: "lune", u, periode: "nuit", cote: u < 0.45 ? -1 : 1, nuit: true, phase: s.lune.phase };
  }

  // --- la nuit, des animaux traversent la ferme : un renard, ou une laie et ses marcassins ---
  const RENARD = ["........o.o..", "........ooooo", "ww.oooooooow.", ".wooooooooo..", "...n.n...n.n.", "...n.n...n.n."];
  const RENARD_PAS = RENARD.slice(0, 4).concat(["..n...n.n...n", "...n.n...n.n."]);
  // le sanglier de profil : la hure basse et longue, le groin clair, la défense, la bosse du garrot,
  // le dos qui descend vers la croupe, la petite queue à touffe, des pattes fines et sombres
  const SANGLIER = [
    ".............k...",
    "......kkkkkkbk...",
    "....kkBbbbbbbk...",
    "..kkBbbbbbbbbbk..",
    ".k.kbbbbbbbbbbekk",
    "k..kbbbbbbbbbbbbs",
    "...kbbbbbbbbbbbwk",
    "....kbbkkkkkbbk..",
    ".....n.n....n.n..",
    ".....n.n....n.n..",
    ".....N.N....N.N..",
  ];
  const SANGLIER_PAS = SANGLIER.slice(0, 8).concat(["....n...n..n...n.", ".....n.n....n.n..", "....N...N..N...N."]);
  // la hure au ras du sol, le groin dans la terre
  const SANGLIER_FOUILLE = [
    "......kkkkkk.....",
    "....kkBbbbbbkk...",
    "..kkBbbbbbbbbbk..",
    ".k.kbbbbbbbbbbbk.",
    "k..kbbbbbbbbbbbbk",
    "...kbbbbbbbbbbbek",
    "....kbbkkkkkbbbbs",
    ".....n.n....n.nwk",
    ".....n.n....n.n..",
    ".....N.N....N.N..",
  ];
  // la terre retournée par les sangliers s'efface en quatre jours
  const FOUILLE_DUREE = 4 * 86400e3;
  function tracesFouilles(c, cx, cy) {
    const l = H.local.fouilles;
    if (!l || !l.length) return;
    for (const f of l) {
      const age = (H.maintenant() - f.le) / FOUILLE_DUREE;
      if (age >= 1 || age < 0) continue;
      const [px, py] = iso(f.x, f.y), x0 = Math.round(px) - cx, y0 = Math.round(py) + 4 - cy;
      // de la terre fraîchement retournée, en mottes brunes (pas un trou noir) ; elle se morcelle en
      // vieillissant. (son motif dépend de la trace, pas de la place à l'écran : il ne bouge plus
      // quand la caméra se déplace)
      ovale(c, x0, y0, 7, 3, null, (dx, dy) => {
        const v = hash(dx + f.g, dy + f.g * 3), bord = (dx * dx) / 49 + (dy * dy) / 9;
        if (v < age * 0.9 + bord * 0.5) return null;
        return v > 0.88 ? "#b9834f" : v > 0.6 ? "#9a6a3c" : v > 0.35 ? "#7a4520" : "#5a3a26";
      });
    }
  }
  // le marcassin : brun, avec ses rayures claires dans la longueur du corps (pas en travers : il
  // ressemblait à une abeille), l'oreille, l'œil et le groin clair à droite, quatre petites pattes
  const MARCASSIN = ["..RRRR.R.", ".ReeeeRNR", "RRRRRRRRe", ".ReeeeRR.", "..n.n.n.n"];
  const MARCASSIN_PAS = MARCASSIN.slice(0, 4).concat([".n..n.n.."]);
  const PAL_BETES = { o: "#e8714a", w: "#f3f0dc", n: "#3e2210", N: "#1b1414", k: "#2a1d1b", b: "#6b5442", B: "#8a7258", e: "#c9b090", s: "#b8a090", r: "#b9834f", R: "#7a4520", p: "#8a98cc" };
  // la nuit, les bêtes ne sont pas éclairées comme en plein jour : leurs couleurs s'assombrissent
  // et bleuissent avant même la lumière de la lune (sinon le renard luisait comme une lanterne)
  const sombresNuit = {};
  const couleurNuit = (hex) => !nuit ? hex : sombresNuit[hex] || (sombresNuit[hex] = "#" + [[1, 0.55], [3, 0.6], [5, 0.85]].map(([o, k]) => Math.round(parseInt(hex.slice(o, o + 2), 16) * k).toString(16).padStart(2, "0")).join(""));
  function dessinBete(c, x, y, g, gauche) {
    const L = g[0].length;
    g.forEach((l, j) => [...l].forEach((ch, i) => { if (PAL_BETES[ch]) pixel(c, gauche ? x + Math.floor(L / 2) - i : x - Math.floor(L / 2) + i, y - g.length + j, couleurNuit(PAL_BETES[ch])); }));
  }
  // une traversée de l'île, en contournant les maisons
  function nouveauVisiteur() {
    // le coin gauche de l'écran est vers (0, N), le coin droit vers (N, 0) : on traverse de l'un à l'autre
    const gauche = [1 + Math.random() * 5, N - 1 - Math.random() * 5], droite = [N - 1 - Math.random() * 5, 1 + Math.random() * 5];
    const [a, b] = Math.random() < 0.5 ? [gauche, droite] : [droite, gauche];
    // s'il y a un bassin, le plus souvent on passe par lui pour boire
    const bords = bordsBassin(), bord = bords.length && Math.random() < 0.8 ? bords[Math.floor(Math.random() * bords.length)] : null;
    const pts = bord ? passage(a, bord, true).concat(passage(bord, b, true).slice(1)) : passage(a, b, true), cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const espece = Math.random() < 0.55 ? "renard" : "sanglier";
    const v = { espece, c: { pts, cum, long: cum[cum.length - 1] }, u: 0, petits: espece === "sanglier" && Math.random() < 0.6 ? 2 + Math.floor(Math.random() * 2) : 0, pause: 0 };
    if (bord) {
      const iBord = passage(a, bord, true).length - 1;
      v.boire = { u: cum[iBord] / Math.max(0.001, cum[cum.length - 1]) };
    }
    // une fois sur deux, la laie s'arrête au pied d'un pin pour retourner la terre (elle cherche
    // des champignons) : on prend le pin le plus proche du chemin, entre le premier et le dernier quart
    if (espece === "sanglier" && Math.random() < 0.5) {
      let mieux = null;
      for (let q = 0.2; q <= 0.8; q += 0.02) {
        const [x, y] = point(v.c, q);
        for (const p of plantes) if (p.e === "pin") { const d = Math.hypot(p.x - x, p.y - y); if (d < 1.6 && (!mieux || d < mieux.d)) mieux = { d, q, p }; }
      }
      if (mieux) v.fouille = { u: mieux.q, x: mieux.p.x, y: mieux.p.y };
    }
    return v;
  }
  function majVisiteur(t, nuitDehors) {
    if (!nuitDehors || scene.amenager) { scene.visiteur = null; scene.prochainVisiteur = null; return; }
    if (!scene.prochainVisiteur) scene.prochainVisiteur = t + 15000 + Math.random() * 45000;
    if (!scene.visiteur && t > scene.prochainVisiteur) scene.visiteur = nouveauVisiteur();
    const v = scene.visiteur;
    if (!v) return;
    // les pas lourds des sangliers, tant qu'ils marchent ; la laie suivie de ses marcassins fait
    // plus de bruit
    if (v.espece === "sanglier" && H.sons && H.sons.jouer && t >= v.pause && v.u > 0.02 && v.u < 1 && t > (v.prochainBruit || 0)) {
      // (bien plus doux : on les devine passer, ils ne couvrent plus tout)
      H.sons.jouer("sanglier", (0.3 + 0.1 * v.petits) * 0.2);
      v.prochainBruit = t + 6500;
    }
    // arrivée au pied du pin : elle fouille quelques secondes, et la terre reste retournée
    if (v.fouille && !v.fouille.fait && v.u >= v.fouille.u) {
      v.fouille.fait = true;
      v.pause = t + 5000 + Math.random() * 4000;
      v.prochainBruit = v.pause;
      // la terre retournée au pied du tronc, côté qu'on voit (le feuillage cache ce qui est derrière)
      const trace = { x: v.fouille.x + 0.45, y: v.fouille.y + 0.45, le: H.maintenant(), g: Math.floor(Math.random() * 1000) };
      H.d.majLocal((l) => { l.fouilles = (l.fouilles || []).filter((f) => H.maintenant() - f.le < FOUILLE_DUREE).concat([trace]).slice(-12); });
    }
    // au bord du bassin : on boit un bon moment
    if (v.boire && !v.boire.fait && v.u >= v.boire.u) {
      v.boire.fait = true;
      v.boit = true;
      v.pause = t + 8000 + Math.random() * 6000;
      v.prochainBruit = v.pause;
    }
    // le renard trotte, s'arrête parfois pour humer l'air ; la laie avance d'un pas lourd
    if (t < v.pause) return;
    v.boit = false;
    v.u += (v.espece === "renard" ? 0.045 : 0.03) / Math.max(1, v.c.long);
    if (v.espece === "renard" && Math.random() < 0.004) v.pause = t + 900 + Math.random() * 1400;
    if (v.u >= 1 + (v.petits ? 0.12 : 0)) { scene.visiteur = null; scene.prochainVisiteur = t + 40000 + Math.random() * 90000; }
  }
  function objetsVisiteur(objets) {
    const v = scene.visiteur;
    if (!v) return;
    v.sens = v.sens || {};
    const pose = (u, k) => { const q = Math.max(0, Math.min(1, u)), a = point(v.c, q); v.sens[k] = sensBete(v.c, q, v.sens[k]); return { x: a[0], y: a[1], gauche: v.sens[k] }; };
    if (v.u <= 1) objets.push(Object.assign({ prof: 0, bete: v.espece, arret: false }, pose(v.u, 0)));
    for (let k = 1; k <= v.petits; k++) {
      const u = v.u - (k * 0.9) / v.c.long;
      if (u > 0 && u <= 1) objets.push(Object.assign({ prof: 0, bete: "marcassin" }, pose(u, k)));
    }
    for (const o of objets) if (o.bete && !o.prof) o.prof = o.x + o.y;
  }

  // --- le ponton vers les îles ---
  // Il part du bord de la ferme (côté droit) et s'avance au-dessus de la mer, sur ses pieux ; au
  // bout, la barque flotte sur l'eau, au pied de l'échelle, et se balance doucement.
  const PONTON_J = 18.5, PONTON_LONG = 2.6, EAU = 30;
  function pontonSurLaMer(c, cx, cy, t) {
    const P = (x, y, col) => pixel(c, Math.round(x) - cx, Math.round(y) - cy, col);
    const pt = (u, dj) => iso(N + u, PONTON_J + dj);
    // les pieux, de la plancher jusque dans l'eau
    for (const u of [0.4, 1.4, 2.4]) for (const dj of [-0.45, 0.45]) {
      const [x, y] = pt(u, dj);
      for (let d = 2; d < EAU + 2; d++) { P(x, y + d, d < EAU - 2 ? "#4b3427" : "#26406a"); P(x + 1, y + d, d < EAU - 2 ? "#7a4520" : "#26406a"); }
    }
    // les planches, chacune en travers, avec un joint sombre
    for (let u = 0; u < PONTON_LONG; u += 0.25) {
      const [ax, ay] = pt(u, -0.55), [bx, by] = pt(u, 0.55);
      const n = Math.max(1, Math.round(Math.abs(bx - ax)));
      for (let q = 0; q <= n; q++) {
        const x = ax + ((bx - ax) * q) / n, y = ay + ((by - ay) * q) / n;
        P(x, y, Math.round(u * 4) % 2 ? "#b9834f" : "#9a6a3c"); P(x, y + 1, "#7a4520"); P(x + 1, y, Math.round(u * 4) % 2 ? "#b9834f" : "#9a6a3c");
      }
    }
    // l'échelle au bout, et la barque qui flotte en contrebas, avec ses ronds dans l'eau
    const [ex, ey] = pt(PONTON_LONG, 0.3);
    for (let d = 1; d < EAU - 4; d++) { P(ex, ey + d, "#4b3427"); P(ex + 4, ey + d + 2, "#4b3427"); if (d % 4 === 0) { P(ex + 1, ey + d, "#7a4520"); P(ex + 2, ey + d + 1, "#7a4520"); P(ex + 3, ey + d + 1, "#7a4520"); } }
    const roule = Math.round(Math.sin(t / 900));
    const [bx0, by0] = pt(PONTON_LONG + 0.9, 0.9), bx = bx0, by = by0 + EAU - 6 + roule;
    for (let k = 0; k < 3; k++) { const u = ((t / 2600) + k / 3) % 1, rr = 8 + u * 8; for (let a = -rr; a <= rr; a += 2) P(bx + a, by + 6 + Math.round(u * 2), u < 0.6 ? "#a8d8ec" : "#6fb6ee"); }
    const coque = [[-8, 0], [8, 0], [6, 4], [-6, 4]];
    for (let y = 0; y <= 4; y++) { const l = Math.round(8 - (y * 2) / 4); for (let x = -l; x <= l; x++) P(bx + x, by + y, y === 0 ? "#f3f0dc" : y < 3 ? "#ff5b4f" : "#d23a2a"); }
    for (const [x, y] of coque) P(bx + x, by + y, "#7a2e1e");
    P(bx - 2, by + 1, "#9a6a3c"); P(bx + 2, by + 1, "#9a6a3c");
    // l'amarre, du bout du ponton à la barque
    const [ax, ay] = pt(PONTON_LONG, -0.3);
    for (let q = 0; q <= 10; q++) { const u = q / 10; P(ax + (bx - 6 - ax) * u, ay + (by - ay) * u + Math.sin(u * Math.PI) * 3, "#e9e3cd"); }
  }

  // --- le bassin et ses habitants ---
  // Quand on a peint un bassin en aménageant : des joncs et des cannes sur le bord, des
  // grenouilles assises sur le bord qui sautent de temps en temps, et la nuit un hérisson qui
  // vient boire, parfois suivi de ses petits (il arrive d'un bord de la ferme, boit un moment,
  // puis repart).
  const GRENOUILLE = [".e.e.", "ggggg", "gGgGg", "g...g"];
  const GRENOUILLE_SAUT = [".e.e.", "ggggg", "gGgGg", ".g.g."];
  const HERISSON = ["..KkKkK..", ".KkKkKkKs", "KkKkKkKse", ".b..b.b.."];
  const HERISSON_PAS = ["..KkKkK..", ".KkKkKkKs", "KkKkKkKse", "..b..b.b."];
  const HERISSON_BOIT = ["..KkKkK..", ".KkKkKkK.", "KkKkKkKss", ".b..b.bse"];
  const PETIT_HERISSON = [".KkK.", "KkKks", ".b.be"];
  const PETIT_HERISSON_PAS = [".KkK.", "KkKks", "b..be"];
  const PAL_BASSIN = { g: "#4aa63e", G: "#2f6b35", e: "#1b1d4a", K: "#4b3427", k: "#9a6a3c", s: "#d9a07a", b: "#2a1d1b" };
  function dessinGrille(c, x, y, g, gauche) {
    const L = g[0].length;
    g.forEach((l, j) => [...l].forEach((ch, i) => { if (PAL_BASSIN[ch]) pixel(c, gauche ? x + Math.floor(L / 2) - i : x - Math.floor(L / 2) + i, y - g.length + j, couleurNuit(PAL_BASSIN[ch])); }));
  }
  const casesBassin = () => elementsIso().filter((e) => e.sol === "bassin");
  // les cases au bord du bassin (à côté de l'eau, mais pas dans l'eau)
  // --- l'animal de passage (77-rencontres.js) : la ferme le dessine dans son décor, avec ses pixels.
  // Le lézard sur le mur au soleil d'une maison, la chouette et le guêpier perchés dans un arbre,
  // l'écureuil au pied d'un pin, la rainette au bord du bassin, les autres près d'une plante.
  function placerRencontre(b) {
    const r = H.alea("place|" + b.id + "|" + new Date().toDateString()), ou = H.rencontres.ou(b);
    // (là où on regarde : dans ce que montre l'écran, si possible)
    const cam = scene.cam, voit = (x, y) => x - cam.x > 14 && x - cam.x < W - 14 && y - cam.y > 36 && y - cam.y < Ht - 30;
    const vus = (l, ij) => { const v = l.filter((q) => voit(...iso(...ij(q)))); return v.length ? v : l; };
    if (ou === "mur") {
      // (la tarente, le soir : plutôt sur la maison, près des fenêtres allumées)
      const tous = MAISONS.filter((m) => ["maison", "herbo", "labo", "poules"].includes(m.id) && !m.miroir);
      const murs = vus(b.nuit && nuit ? tous.filter((m) => m.id === "maison") : tous, (m) => [m.i + m.w, m.j + m.d]);
      // chaque façade (au soleil ou à l'ombre : la tarente aime les deux), avec ses fenêtres là où
      // dessinMaison les place, et sa plus longue bande de mur libre entre elles
      const faces = [];
      for (const m of murs) {
        const lev = m.roues ? 5 : m.genre === "poulailler" ? 4 : 1;
        // (B, le coin de devant ; A à gauche, C à droite ; celle de gauche est au soleil quand cote >= 0)
        const [fx, fy] = iso(m.i + m.w, m.j + m.d), B = [fx + (m.d - m.w) * 8, fy - lev], A = [B[0] - m.d * 8, B[1] - m.d * 4], C = [B[0] + m.w * 8, B[1] - m.w * 4];
        for (const gauche of [true, false]) {
          const [P, Q] = gauche ? [A, B] : [B, C], dx = Q[0] - P[0], fen = (gauche ? [0.3].concat(m.d > 1 ? [0.72] : []) : [0.65]).map((f) => f * dx);
          // (la place libre : là où elle a la place de tourner, tête en haut comme couchée)
          const libres = [], mur = (x) => ({ umin: 0.5 - x, umax: dx - 0.5 - x, bas: 0.5, haut: m.h - 0.5, evite: fen.map((c) => [c - x - 3, c - x + 1, m.h - 8, m.h - 4]) });
          for (let x = 2; x < dx - 1; x++) if ([3, 5, 7, 9, 11].some((h) => H.rencontres.libre(mur(x), 0, h, 0) && H.rencontres.libre(mur(x), 0, h, Math.PI / 2))) libres.push(x);
          faces.push({ m, P, Q, dx, fen, gauche, libres, mur, n: libres.length });
        }
      }
      const bonnes = faces.filter((f) => f.n >= 6), f = bonnes.length ? bonnes[Math.floor(r() * bonnes.length)] : faces.sort((x, y) => y.n - x.n)[0];
      if (f && f.n) {
        const { m, P, Q, dx } = f, x = f.libres[Math.floor(r() * f.n)], u = x / dx;
        return Object.assign(f.mur(x), { mur: true, sx: P[0] + x, sy: P[1] + (Q[1] - P[1]) * u, i: m.i + m.w + 0.02, j: m.j + m.d + 0.02, pente: f.gauche ? 0.5 : -0.5 });
      }
    }
    if (ou === "eau") { const bords = vus(bordsBassin(), (q) => q); if (bords.length) { const q = bords[Math.floor(r() * bords.length)]; return { i: q[0], j: q[1] }; } }
    const arbres = vus(plantes.filter((q) => ["pin", "cedre", "araucaria"].includes(q.e)), (q) => [q.x, q.y]);
    if ((ou === "arbre" || ou === "pied-arbre") && arbres.length) {
      const q = arbres[Math.floor(r() * arbres.length)];
      return ou === "arbre" ? { i: q.x, j: q.y + 0.02, perche: 12 + Math.floor(r() * 6) } : { i: q.x + 0.7, j: q.y + 0.7 };
    }
    const q = vus(plantes.filter((x) => !["pin", "cedre", "araucaria"].includes(x.e)), (x) => [x.x, x.y]), p = q[Math.floor(r() * q.length)] || { x: N / 2, y: N / 2 };
    return { i: p.x + 0.5, j: p.y + 0.6 };
  }
  function objetsRencontre(objets, t) {
    const v = H.rencontres && H.rencontres.ici();
    scene.rencontreBoite = null;
    if (!v || scene.amenager) return;
    if (!v.ancre) v.ancre = placerRencontre(v.b);
    const a = v.ancre;
    objets.push({ prof: a.i + a.j + 0.01, x: a.i, y: a.j, rencontre: a, pose: H.rencontres.pose(v, t) });
  }
  function bordsBassin() {
    const eau = new Set(casesBassin().map((e) => e.i + "," + e.j)), bords = [];
    for (const k of eau) {
      const [i, j] = k.split(",").map(Number);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= N || b >= N || eau.has(a + "," + b) || occupe(a + 0.5, b + 0.5, 0.2)) continue;
        bords.push([a + 0.5 - di * 0.35, b + 0.5 - dj * 0.35]);
      }
    }
    return bords;
  }
  // Les touffes du bord : des joncs fins, des massettes à tête brune, et quelques grandes cannes
  // avec leurs feuilles qui retombent. Elles se balancent un peu avec le vent.
  function joncs(c, x, y, graine, t) {
    const n = 4 + Math.floor(hash(graine, 1) * 4), vent = Math.sin(t / 2600 + graine) * 0.35;
    for (let k = 0; k < n; k++) {
      const dx = Math.round((hash(graine, k + 2) - 0.5) * 8), hh = 6 + Math.round(hash(k, graine) * 9), canne = hash(graine + k, 7) < 0.05;
      const H2 = canne ? hh + 8 : hh, sommet = Math.round(vent * (H2 / 10));
      for (let d = 0; d < H2; d++) pixel(c, x + dx + Math.round((sommet * d) / H2), y - d, d < 2 ? "#2f6b35" : canne ? (d % 4 === 0 ? "#c6cf55" : "#9cc77a") : d > H2 - 3 ? "#9cc77a" : "#4aa63e");
      if (canne) {
        // les feuilles de la canne, en biais de part et d'autre
        for (const [hy, sens] of [[0.45, -1], [0.65, 1], [0.85, -1]]) { const yy = y - Math.round(H2 * hy), xx = x + dx + Math.round(sommet * hy); for (let q = 1; q <= 4; q++) pixel(c, xx + sens * q, yy + Math.round(q * 0.5), "#6cbd5c"); }
      } else if (hash(k, graine + 3) < 0.3) {
        // la massette, son épi brun au sommet
        const xx = x + dx + sommet;
        pixel(c, xx, y - H2, "#7a4520"); pixel(c, xx, y - H2 - 1, "#7a4520"); pixel(c, xx, y - H2 - 2, "#4b3427"); pixel(c, xx, y - H2 - 3, "#9cc77a");
      }
    }
  }
  function majBassin(t) {
    const bords = bordsBassin();
    // les grenouilles chantent quand il y a un bassin (on vérifie toutes les deux secondes)
    if (H.sons && H.sons.grenouilles && (!scene.grenouillesT || t - scene.grenouillesT > 2000)) { scene.grenouillesT = t; H.sons.grenouilles(bords.length > 0); }
    if (!bords.length) { scene.grenouilles = null; scene.herisson = null; return; }
    // deux grenouilles au plus, posées sur le bord
    if (!scene.grenouilles || scene.grenouilles.nbBords !== bords.length) {
      scene.grenouilles = bords.slice(0, Math.min(2, bords.length)).map((b, k) => ({ x: b[0], y: b[1], saut: null, prochain: t + 4000 + k * 3000 + Math.random() * 6000 }));
      scene.grenouilles.nbBords = bords.length;
    }
    for (const g of scene.grenouilles) {
      if (g.saut) {
        const u = (t - g.saut.t0) / 600;
        if (u >= 1) { g.x = g.saut.x1; g.y = g.saut.y1; g.saut = null; g.prochain = t + 6000 + Math.random() * 14000; }
        else { g.x = g.saut.x0 + (g.saut.x1 - g.saut.x0) * u; g.y = g.saut.y0 + (g.saut.y1 - g.saut.y0) * u; g.haut = Math.sin(Math.PI * u) * 5; }
      } else if (t > g.prochain) {
        // (un saut court, vers un bord tout proche : avant, elle pouvait filer d'un bassin à un
        // autre, à l'autre bout de la ferme, en une demi-seconde)
        const proches = bords.filter((b2) => Math.hypot(b2[0] - g.x, b2[1] - g.y) < 1.6);
        const b = proches.length ? proches[Math.floor(Math.random() * proches.length)] : [g.x, g.y];
        g.saut = { t0: t, x0: g.x, y0: g.y, x1: b[0], y1: b[1] };
        g.gauche = b[0] - b[1] < g.x - g.y;
      }
      if (!g.saut) g.haut = 0;
    }
    // la nuit, un hérisson vient boire
    const alt = H.ciel.etat().soleil.alt, nuitNoire = alt < -6;
    if (!nuitNoire) { scene.herisson = null; return; }
    if (!scene.herisson && (!scene.prochainHerisson || t > scene.prochainHerisson)) {
      scene.prochainHerisson = t + 90000 + Math.random() * 120000;
      const bord = bords[Math.floor(Math.random() * bords.length)];
      let depart = null, mieux = -1;
      for (let k = 0; k < 14; k++) {
        const d = k % 2 ? [0.6, 2 + Math.random() * (N - 4)] : [2 + Math.random() * (N - 4), N - 0.6];
        const dsx = Math.abs((bord[0] - d[0]) - (bord[1] - d[1])), dsy = Math.abs((bord[0] - d[0]) + (bord[1] - d[1])) / 2, note = dsx / (dsy + 1);
        if (note > mieux) { mieux = note; depart = d; }
      }
      const aller = (a, b) => { const pts = passage(a, b, true), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, long: cum[cum.length - 1] }; };
      scene.herisson = { etape: "va", c: aller(depart, bord), u: 0, petits: Math.random() < 0.4 ? 1 + Math.floor(Math.random() * 3) : 0, retour: () => aller(bord, [depart[1] > N / 2 ? N - 0.6 : 0.6, depart[0]]) };
    }
    const h = scene.herisson;
    if (!h) return;
    if (h.etape === "boit") {
      if (t > h.fin) { h.etape = "part"; h.c = h.retour(); h.u = 0; }
      return;
    }
    h.u += 0.012 / Math.max(1, h.c.long);
    if (h.u >= 1) {
      if (h.etape === "va") { h.etape = "boit"; h.fin = t + 9000 + Math.random() * 6000; h.u = 1; }
      else scene.herisson = null;
    }
  }
  function objetsBassin(objets) {
    // les joncs sur tout le bord (une touffe sur deux), chacun à sa place
    bordsBassin().forEach(([x, y], k) => { if (hash(Math.round(x * 10), Math.round(y * 10)) < 0.6) objets.push({ prof: x + y - 0.02, jonc: [x, y, k] }); });
    for (const g of scene.grenouilles || []) objets.push({ prof: g.x + g.y, grenouille: g });
    const h = scene.herisson;
    if (h) {
      const q = Math.min(1, h.u), a = point(h.c, q);
      if (h.etape !== "boit") h.gauche = sensBete(h.c, q, h.gauche);
      objets.push({ prof: a[0] + a[1], herisson: h, x: a[0], y: a[1] });
      // les petits suivent en file ; quand elle boit, ils se serrent contre elle
      for (let k = 1; k <= (h.petits || 0); k++) {
        const u = h.etape === "boit" ? 1 - (k * 0.35) / h.c.long : q - (k * 0.55) / h.c.long;
        if (u <= 0) continue;
        const pp = point(h.c, Math.min(1, u));
        objets.push({ prof: pp[0] + pp[1] - 0.01, petitHerisson: h, x: pp[0], y: pp[1], k });
      }
    }
  }

  // --- les poules ---
  // Le jour, elles picorent dans la cour. Le soir (après 15 h, quand le soleil est bas), Mémé
  // descend du dos de Lóló, passe derrière elles et les pousse jusqu'au poulailler, puis remonte.
  // La nuit et avant l'aube, elles dorment dedans. Elles pondent un œuf toutes les deux heures et
  // demie (six au plus) : Mesi va les chercher pour faire des crêpes.
  const PONTE = 2.5 * 3600e3, OEUFS_MAX = 6, OEUFS_CREPE = 3;
  const aujourdhui = () => new Date().toDateString();
  function heurePoules() {
    const s = H.ciel.etat(), h = new Date().getHours(), soir = h >= 15 && s.soleil.alt < 3;
    return { jour: s.soleil.alt > 0 && !soir && !H.ciel.nuitCalme(), soir: soir && !H.ciel.nuitCalme() };
  }
  function oeufs() {
    const ramasse = (H.jeu.poules || {}).ramasse || H.maintenant() - OEUFS_CREPE * PONTE;
    return Math.max(0, Math.min(OEUFS_MAX, Math.floor((H.maintenant() - ramasse) / PONTE)));
  }
  const dansCour = (x, y) => dansJardin(x, y) && !occupe(x, y, 0.4) && x > COUR.x0 + 0.4 && x < COUR.x1 - 0.4 && y > COUR.y0 + 0.4 && y < COUR.y1 - 0.4;
  function placeDansCour() {
    for (let n = 0; n < 40; n++) { const x = COUR.x0 + alea() * (COUR.x1 - COUR.x0), y = COUR.y0 + alea() * (COUR.y1 - COUR.y0); if (dansCour(x, y)) return [x, y]; }
    return porte(parId.poules);
  }
  function nouvellesPoules() {
    const { jour } = heurePoules(), rentreesCeSoir = H.local.poulesRentrees === aujourdhui();
    const dehors = jour || (new Date().getHours() >= 15 && !rentreesCeSoir && heurePoules().soir);
    return ROBES.map((_, k) => { const [x, y] = placeDansCour(); return { x, y, robe: k, dedans: !dehors, attente: 0, gauche: alea() < 0.5 }; });
  }
  // Personne ne passe à travers les bâtiments : si la ligne droite en traverse un, on suit un
  // passage qui le contourne (calculé une fois par destination)
  function bouger(o, cx, cy, v) {
    const vers = Math.round(cx * 2) + "," + Math.round(cy * 2);
    if (o.cheminVers !== vers) {
      o.cheminVers = vers;
      o.chemin = traverse(o.x, o.y, cx, cy) ? passage([o.x, o.y], [cx, cy]).slice(1, -1) : null;
    }
    let tx = cx, ty = cy;
    if (o.chemin && o.chemin.length) [tx, ty] = o.chemin[0];
    const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy);
    if (d < v) {
      o.x = tx; o.y = ty;
      if (o.chemin && o.chemin.length) { o.chemin.shift(); return false; }
      o.cheminVers = null;
      return true;
    }
    o.x += (dx / d) * v; o.y += (dy / d) * v;
    if (Math.abs(dx - dy) > 0.01) o.gauche = dx - dy < 0;
    return false;
  }
  function majPoules(t) {
    const poules = scene.poules, { jour, soir } = heurePoules(), pc = porte(parId.poules), lo = scene.lolo;
    const dehors = poules.filter((p) => !p.dedans);
    // le matin, elles sortent une à une par la rampe
    if (jour && !scene.rentree) poules.forEach((p, k) => { if (p.dedans && !p.sortie) { p.sortie = t + 800 + k * 1300; } if (p.dedans && p.sortie && t > p.sortie) { p.dedans = false; p.sortie = 0; [p.x, p.y] = pc; p.attente = 0; } });
    // le soir : Mémé les fait rentrer
    if (!jour && soir && dehors.length && !scene.rentree && H.local.poulesRentrees !== aujourdhui()) {
      const depart = lo.x != null ? [lo.x + 0.3, lo.y] : porte(parId.maison);
      scene.rentree = { phase: "va", meme: { x: depart[0], y: depart[1], gauche: false } };
    }
    const r = scene.rentree;
    if (r) {
      const m = r.meme, reste = poules.filter((p) => !p.dedans);
      const centre = reste.length ? [reste.reduce((a, p) => a + p.x, 0) / reste.length, reste.reduce((a, p) => a + p.y, 0) / reste.length] : pc;
      const loin = Math.hypot(centre[0] - pc[0], centre[1] - pc[1]) || 1;
      const derriere = [centre[0] + ((centre[0] - pc[0]) / loin) * 1.2, centre[1] + ((centre[1] - pc[1]) / loin) * 1.2];
      m.marche = true;
      if (r.phase === "va") { if (bouger(m, derriere[0], derriere[1], 0.045)) r.phase = "pousse"; }
      else if (r.phase === "pousse") {
        bouger(m, derriere[0], derriere[1], 0.02);
        for (const p of reste) {
          p.marche = true; p.picore = false;
          if (bouger(p, pc[0] + Math.sin(t / 300 + p.robe) * 0.05, pc[1], 0.016 + p.robe * 0.002) || Math.hypot(p.x - pc[0], p.y - pc[1]) < 0.2) {
            p.dedans = true;
            if (Math.random() < 0.5) H.sons.poule(0, 0.3);
          }
        }
        if (!reste.length) r.phase = "revient";
      } else if (r.phase === "revient") {
        const cible = lo.x != null ? [lo.x + 0.3, lo.y] : porte(parId.maison);
        if (bouger(m, cible[0], cible[1], 0.045)) { scene.rentree = null; H.d.majLocal((l) => (l.poulesRentrees = aujourdhui())); }
      }
      return;
    }
    if (!jour) return;
    // la journée : elles se promènent en groupe où elles veulent sur la ferme. Le groupe dérive au
    // hasard d'un coin à l'autre ; chacune picore autour, s'arrête, repart ; parfois l'une caquette
    const g = scene.troupeau || (scene.troupeau = { x: pc[0], y: pc[1] + 1.5, but: null, repos: 0 });
    if (!g.but || (Math.hypot(g.but[0] - g.x, g.but[1] - g.y) < 0.1 && t > g.repos)) {
      for (let n = 0; n < 30; n++) {
        const a = Math.random() * Math.PI * 2, d = 2 + Math.random() * 5, bx = g.x + Math.cos(a) * d, by = g.y + Math.sin(a) * d;
        if (bx > 1.5 && by > 1.5 && bx < N - 1.5 && by < N - 1.5 && !occupe(bx, by, 0.8)) { g.but = [bx, by]; break; }
      }
      g.repos = t + 6000 + Math.random() * 12000;
    }
    if (g.but && Math.hypot(g.but[0] - g.x, g.but[1] - g.y) >= 0.1) bouger(g, g.but[0], g.but[1], 0.006);
    for (const p of dehors) {
      if (t < p.attente) { p.marche = false; continue; }
      if (!p.cible) {
        for (let n = 0; n < 12 && !p.cible; n++) { const a = Math.random() * Math.PI * 2, d = Math.random() * 1.4, cx = g.x + Math.cos(a) * d, cy = g.y + Math.sin(a) * d; if (!occupe(cx, cy, 0.3)) p.cible = [cx, cy]; }
        if (!p.cible) p.cible = [g.x, g.y];
        p.picore = false;
      }
      p.marche = true;
      if (bouger(p, p.cible[0], p.cible[1], 0.012)) { p.cible = null; p.marche = false; p.picore = Math.random() < 0.7; p.attente = t + 1200 + Math.random() * 3800; }
    }
    if (!scene.caquet) scene.caquet = t + 4000 + Math.random() * 8000;
    if (t > scene.caquet && dehors.length) {
      const p = dehors[Math.floor(Math.random() * dehors.length)], [x] = iso(p.x, p.y);
      H.sons.poule(Math.max(-1, Math.min(1, (x - scene.cam.x - W / 2) / (W / 2))), 0.2);
      scene.caquet = t + 9000 + Math.random() * 16000;
    }
  }

  // Mesi va chercher les œufs au poulailler, puis rentre faire des crêpes au chocolat fondu
  async function poulailler() {
    if (!scene || scene.mesiVa) return;
    const { jour } = heurePoules(), n = oeufs();
    if (!jour && scene.poules.every((p) => p.dedans)) {
      await H.dialogue.dire([{ qui: "ovo", texte: "Chut… les poules dorment. On reviendra demain matin pour les œufs." }]);
      return;
    }
    if (n < OEUFS_CREPE) {
      await H.dialogue.dire([{ qui: "ovo", texte: n ? (n > 1 ? "Seulement " + n + " œufs pour l’instant." : "Un seul œuf pour l’instant.") + " Il en faut trois pour les crêpes, on repassera." : "Pas encore d’œuf. Les poules picorent, on repassera plus tard." }]);
      return;
    }
    const c = chemins.find((x) => x.a === "maison" && x.b === "poules");
    const pts = [];
    for (let u = 0; u <= 1; u += 0.1 / c.long) pts.push(point(c, u));
    scene.mesiVa = { pts, i: 0, retour: false };
  }
  function majMesi() {
    const v = scene.mesiVa;
    if (!v) return;
    v.i = Math.min(v.pts.length - 1, v.i + 0.5);
    const k = v.retour ? v.pts.length - 1 - Math.floor(v.i) : Math.floor(v.i);
    const [x, y] = v.pts[k], avant = v.pos;
    v.pos = [x, y];
    if (avant) v.gauche = (x - avant[0]) - (y - avant[1]) < 0;
    if (v.i < v.pts.length - 1 || v.pause) return;
    if (v.retour) { scene.mesiVa = null; return; }
    v.pause = true;
    const n = oeufs(), crepes = Math.floor(n / OEUFS_CREPE);
    H.sons.poule(0, 0);
    H.dialogue.dire([
      { qui: "luigi", texte: n + " œufs tout chauds ! Je rentre faire " + (crepes > 1 ? crepes + " crêpes" : "une crêpe") + " au chocolat fondu." },
      { qui: "ovo", texte: H.histoires.auHasard(["Avec double chocolat ?", "Je mets la table !", "Merci les poules !"]) },
    ]).then(() => {
      H.ressources.ajouter("crepe", crepes);
      if (H.journal) H.journal.noter("oeufs", "Mesi a ramassé les œufs des poules pour faire des crêpes");
      H.jeu.poules = Object.assign({}, H.jeu.poules, { ramasse: H.maintenant() - (n % OEUFS_CREPE) * PONTE });
      H.d.changer("jeu");
      H.toast(crepes > 1 ? "+" + crepes + " crêpes au chocolat fondu" : "+1 crêpe au chocolat fondu");
      if (scene && scene.mesiVa === v) Object.assign(v, { retour: true, i: 0, pause: false });
    });
  }

  // l'heure et le temps qu'il fait au lieu choisi, en petit dans un coin
  function majHeureMeteo() {
    if (!scene) return;
    const m = H.ciel.meteo, lieu = (H.jeu.lieu && H.jeu.lieu.nom) || "Marseille";
    // la température, l'humidité, le ciel, la phase de la lune, le signe et le degré de la
    // Lune (la nuit) ou du Soleil (le jour), et le lieu
    // la nuit, la Lune dans son signe ; le jour, le Soleil dans le sien
    const e = H.ciel.etat(), jour = e.soleil.alt > 0, z = jour ? H.ciel.signeSoleil() : H.ciel.signeLune();
    // (la phase de la lune seulement la nuit)
    // (quand les planètes sont affichées, le signe est déjà dans leur rangée)
    const lune = H.jeu.planetes ? (jour ? null : H.ciel.nomPhase(e.lune.phase)) : (jour ? "" : H.ciel.nomPhase(e.lune.phase) + " · ") + (jour ? "Soleil" : "Lune") + " en " + z.signe + " " + z.degre + "°";
    scene.heureMeteo.textContent = [m && m.temperature != null ? m.temperature + " °C" : null, m && m.humidite != null ? m.humidite + " % d’humidité" : null,
      m && m.libelle ? m.libelle.toLowerCase() : null, lune, lieu].concat(H.anniversaires ? H.anniversaires.rappel() : []).filter(Boolean).join(" · ");
    // (si ƟvƟ l'a choisi : les sept planètes traditionnelles, au degré près, avec leurs symboles)
    if (H.jeu.planetes) scene.heureMeteo.appendChild(H.el("span.planetes-ligne", null,
      H.ciel.planetesZodiaque().map((p) => H.el("span.planete", { title: p.nom + " en " + p.signe + " " + p.degre + "°" + (p.retro ? ", rétrograde" : "") },
        H.el("span.sym", null, p.sym, p.retro ? H.el("small.retro", null, "℞") : null), H.el("span.pos", null, p.degre + "°" + p.symSigne)))));
  }
  H.sur("meteo", majHeureMeteo);

  // Lóló ne suit pas toujours : une fois sur trois, quand ƟvƟ part, il reste brouter l'herbe ;
  // quand ƟvƟ s'arrête, il finit sa bouchée et la rejoint au trot. Et quand on reste longtemps
  // sans bouger, il baisse parfois la tête pour brouter un moment.
  function majBroute(lo, perso, t) {
    if (perso.trajet && !lo.voyage) { lo.voyage = true; lo.broute = Math.random() < 0.35; lo.rejoindre = 0; }
    if (!perso.trajet && lo.voyage) { lo.voyage = false; if (lo.broute) lo.rejoindre = t + 1800 + Math.random() * 2500; }
    if (!perso.trajet && !lo.broute && !lo.rejoindre) {
      if (!lo.immobile) lo.immobile = t;
      if (t - lo.immobile > 12000 && Math.random() < 0.004) { lo.broute = true; lo.brouteJusqua = t + 6000 + Math.random() * 9000; }
    } else lo.immobile = 0;
    if (lo.broute && lo.brouteJusqua && !perso.trajet && t > lo.brouteJusqua && !lo.rejoindre) { lo.broute = false; lo.brouteJusqua = 0; lo.immobile = t; }
    if (lo.rejoindre && t > lo.rejoindre) {
      // au trot, jusqu'à côté d'ƟvƟ
      const [cx, cy] = libre(perso.x - 1.6, perso.y + 0.4);
      lo.broute = false;
      if (Math.hypot(cx - lo.x, cy - lo.y) < 0.08 || bouger(lo, cx, cy, 0.07)) { lo.rejoindre = 0; lo.marche = false; lo.immobile = t; return true; }
      lo.marche = true;
      return true;
    }
    if (lo.broute) { lo.marche = false; return true; }
    return false;
  }

  // --- la scène ---
  let scene = null, galopDejaVu = false;
  const laboActif = () => !!(H.labo && H.labo.enCours && H.labo.enCours());

  function dimensionner() {
    const b = scene.boite, cw = b.clientWidth || 800, ch = b.clientHeight || 500;
    // des pixels entiers : chaque pixel du dessin fait 2 à 6 pixels d'écran
    // (la taille choisie dans les réglages, de très fins à très gros)
    // (et jamais si petits que la ferme flotte au milieu d'un grand vide : elle remplit l'écran,
    // quitte à dépasser un peu en hauteur)
    const kFin = Math.max(1, Math.round(Math.max(2, Math.floor(Math.min(cw, ch) / 190)) * (H.finesse ? H.finesse() : 1)));
    const kRemplit = Math.round(Math.min(cw / (FERME.d - FERME.g), (ch - 30) / (FERME.b - FERME.h)));
    const k = Math.max(1, kFin, kRemplit);
    W = Math.max(120, Math.floor(cw / k));
    Ht = Math.max(120, Math.floor(ch / k));
    scene.k = k;
    scene.toile.width = W;
    scene.toile.height = Ht;
    scene.toile.style.width = W * k + "px";
    scene.toile.style.height = Ht * k + "px";
    scene.ctx = scene.toile.getContext("2d");
    scene.ctx.imageSmoothingEnabled = false;
    [scene.ombres, scene.sh] = toileDe(W, Ht);
    // (le fond et les dessins restent en mémoire d'une visite à l'autre, tant que la taille et le
    // moment ne changent pas : revenir de la maison à la ferme est alors presque immédiat)
    const [sx, sy] = iso(scene.ovo.x, scene.ovo.y);
    scene.cam.x = largeCamera(sx - W / 2); scene.cam.y = hautCamera(sy - Ht / 2 - 10);
  }

  // ƟvƟ marche de maison en maison par les chemins
  function trajetVers(id) {
    const perso = scene.ovo;
    const file = [[perso.lieu]], vus = new Set([perso.lieu]);
    while (file.length) {
      const route = file.shift(), ici = route[route.length - 1];
      if (ici === id) return route;
      for (const c of chemins) { const v = c.a === ici ? c.b : c.b === ici ? c.a : null; if (v && !vus.has(v)) { vus.add(v); file.push(route.concat(v)); } }
    }
    return [perso.lieu];
  }
  function aller(id) {
    // sans animation : pas de marche, on y est
    if (H.sansAnimation()) { const [x, y] = porte(parId[id]); Object.assign(scene.ovo, { x, y, trajet: null, lieu: id }); arriver(id); return; }
    const perso = scene.ovo;
    // ƟvƟ se promenait ailleurs que sur les chemins : tout droit jusqu'à la porte
    if (!perso.lieu) { const [x, y] = porte(parId[id]); return marcherVers(x, y, id); }
    const etapes = trajetVers(id), pts = [];
    for (let k = 0; k < etapes.length - 1; k++) {
      const c = chemins.find((c) => (c.a === etapes[k] && c.b === etapes[k + 1]) || (c.b === etapes[k] && c.a === etapes[k + 1]));
      const sens = c.a === etapes[k];
      for (let s = 0; s <= 1; s += 0.12 / c.long) pts.push(point(c, sens ? s : 1 - s));
    }
    perso.trajet = pts.length ? pts : null;
    perso.i = 0;
    perso.but = id;
    if (!perso.trajet) arriver(id);
  }
  // ƟvƟ va où l'on clique sur la ferme, tout droit (but : la maison où entrer en arrivant, ou rien)
  function marcherVers(x, y, but) {
    const perso = scene.ovo;
    [x, y] = libre(x, y);
    // (tout droit si rien ne gêne ; sinon par un passage qui contourne les maisons)
    const etapes = traverse(perso.x, perso.y, x, y) ? passage([perso.x, perso.y], [x, y]) : [[perso.x, perso.y], [x, y]], pts = [];
    for (let e = 0; e < etapes.length - 1; e++) {
      const [ax, ay] = etapes[e], [bx, by] = etapes[e + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.12));
      for (let k = 1; k <= n; k++) pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
    }
    perso.lieu = null;
    perso.but = but || null;
    perso.i = 0;
    if (H.sansAnimation()) { Object.assign(perso, { x, y, trajet: null }); return arriver(perso.but); }
    perso.trajet = pts;
  }
  function arriver(id) {
    if (!id) return;
    const m = parId[id];
    scene.ovo.lieu = id;
    H.d.majLocal((l) => (l.dernierLieu = id));
    // pour le récit de la journée
    const JOURNAL = { herbo: "je suis allé·e à l’herbothèque", cartes: "je suis passé·e à la cabane à flashcartes", labo: "je suis allé·e au labo",
      serre: "je suis allé·e à la serre", lettres: "j’ai regardé le courrier", ponton: "je suis parti·e dans les jardins", poules: "je suis allé·e voir les poules" };
    if (JOURNAL[id] && H.journal) H.journal.noter("lieu:" + id, JOURNAL[id]);
    if (m && m.hash) H.aller(m.hash);
    if (id === "poules") poulailler();
    if (id === "bois" && H.cheminee) H.cheminee.prendreBois();
  }

  // seulementMaj : on fait avancer tout le monde sans redessiner (le dessin est le plus coûteux)
  function dessiner(t, seulementMaj) {
    const { ctx } = scene, perso = scene.ovo;
    // le soleil et la lune ne bougent pas d'une image à l'autre : on les recalcule chaque seconde
    if (!scene.mo || t - scene.moT > 1000 || t < scene.moT) { scene.mo = moment(); scene.moT = t; }
    const mo = scene.mo;
    drapeau = !!(H.lettres && H.lettres.aLire() > 0);
    // (et toutes les trois secondes, au cas où le retour n'aurait pas été signalé)
    if (t - (scene.verifSol || 0) > 3000) { scene.verifSol = t; if (solPerdu()) repeindreTout(); }
    if (fondCle !== mo.periode + mo.cote + W + "x" + Ht) {
      nuit = mo.nuit; cote = mo.cote; periode = mo.periode;
      peindreFond(); sprites.clear(); fondCle = mo.periode + mo.cote + W + "x" + Ht;
    }
    const [sx, sy] = iso(perso.x, perso.y);
    scene.cam.x += (largeCamera(sx - W / 2) - scene.cam.x) * 0.06;
    scene.cam.y += (hautCamera(sy - Ht / 2 - 10) - scene.cam.y) * 0.06;
    if (perso.trajet) {
      perso.i = Math.min(perso.trajet.length - 1, perso.i + 0.5);
      [perso.x, perso.y] = perso.trajet[Math.floor(perso.i)];
      scene.traces.push([perso.x, perso.y]);
      if (scene.traces.length > 400) scene.traces.shift();
      if (perso.i >= perso.trajet.length - 1) { perso.trajet = null; arriver(perso.but); }
    }
    const cx = Math.round(scene.cam.x), cy = Math.round(scene.cam.y);
    if (!seulementMaj) {
    ctx.fillStyle = nuit ? "#15124a" : "#2f8fe0";
    ctx.fillRect(0, 0, W, Ht);
    ctx.drawImage(fond, -40 - Math.round(cx * 0.05), Math.round(-cy * 0.08) - 10);
    // le soleil ou la lune, qui traverse le ciel de droite à gauche
    {
      const ax = Math.round(W * (0.92 - 0.84 * mo.u));
      let ay = Math.max(9, Math.round(58 - Math.sin(Math.PI * mo.u) * 44 - cy * 0.08 - 10));
      // (sur téléphone, les boutons du haut peuvent cacher le soleil : il passe alors juste
      // dessous, dans la bande de ciel que la caméra garde libre, voir hautCamera)
      const cache = zoneBoutons();
      if (cache && ax > cache.g - 10 && ax < cache.d + 10 && ay < cache.b + 10) ay = Math.round(cache.b + 11);
      if (mo.astre === "soleil") {
        const bas = mo.periode === "aube" || mo.periode === "crepuscule";
        ovale(ctx, ax, ay, 8, 8, bas ? "rgba(255,91,79,0.35)" : "rgba(246,238,85,0.3)");
        ovale(ctx, ax, ay, 5, 5, bas ? "#ff5b4f" : "#f6ee55"); ovale(ctx, ax - 1, ay - 1, 3, 3, bas ? "#ffd23a" : "#fff8b0");
      } else {
        const f = mo.phase;
        ovale(ctx, ax, ay, 5, 5, null, (x) => { const ombre = f < 0.5 ? x / 5 < 1 - f * 4 : x / 5 > (f - 0.5) * 4 - 1; return ombre ? "rgba(243,240,220,0.12)" : "#f3f0dc"; });
      }
    }
    ctx.drawImage(sol0, -cx, -cy);
    tracesFouilles(ctx, cx, cy);
    pontonSurLaMer(ctx, cx, cy - 4, t);
    }
    // Lóló : la première fois, il arrive au galop depuis le bord ; ensuite il suit ƟvƟ
    const lo = scene.lolo;
    if (lo.course) {
      const pos = H.sons.position(lo.course, performance.now());
      if (pos) {
        // (par un vrai chemin, autour des maisons, et pas tout droit à travers)
        if (!lo.galop) {
          const pts = passage([Math.max(0.3, lo.x0), lo.y0], libre(perso.x - 1.6, perso.y + 0.4), true), cum = [0];
          if (lo.x0 < 0.3) pts.unshift([lo.x0, lo.y0]);
          for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
          lo.galop = { pts, cum, long: cum[cum.length - 1] };
        }
        [lo.x, lo.y] = point(lo.galop, Math.min(1, pos.x / 100));
        lo.marche = pos.enCourse;
        if (!pos.enCourse) { lo.course = null; lo.galop = null; }
      }
    } else if (lo.x != null && majBroute(lo, perso, t)) {
      // il broute, ou il rejoint ƟvƟ au trot
    } else if (lo.x != null && scene.traces.length > 20 && perso.trajet) {
      const [tx, ty] = scene.traces[scene.traces.length - 20];
      lo.marche = Math.hypot(tx - lo.x, ty - lo.y) > 0.05;
      lo.gauche = tx < lo.x;
      lo.x += (tx - lo.x) * 0.2; lo.y += (ty - lo.y) * 0.2;
    } else lo.marche = false;
    majPoules(t);
    majMesi();
    majVisiteur(t, mo.nuit);
    majBassin(t);
    if (seulementMaj) return;
    // tout ce qui se dresse, trié du fond vers le devant
    const objets = [];
    for (const p of scene.poules) if (!p.dedans) objets.push({ prof: p.x + p.y, poule: p });
    if (scene.rentree) objets.push({ prof: scene.rentree.meme.x + scene.rentree.meme.y, meme: scene.rentree.meme });
    objetsVisiteur(objets);
    objetsBassin(objets);
    objetsRencontre(objets, t);
    if (scene.mesiVa && scene.mesiVa.pos) objets.push({ prof: scene.mesiVa.pos[0] + scene.mesiVa.pos[1] + 0.03, mesiVa: scene.mesiVa });
    for (const p of plantes) objets.push({ prof: p.x + p.y, p });
    for (const m of MAISONS) objets.push({ prof: m.i + m.w + m.j + m.d, m });
    for (const e of elementsIso()) if (e.type) objets.push({ prof: e.i + e.j, e });
    objets.push({ prof: perso.x + perso.y + 0.02, ovo: true });
    if (lo.x != null) objets.push({ prof: lo.x + lo.y + 0.01, lolo: true });
    const soir = (H.ciel.etat().soleil.alt < 3 && new Date().getHours() >= 15) || H.ciel.nuitCalme();
    const pm = porte(parId.maison);
    if (soir && !scene.mesiVa) objets.push({ prof: pm[0] + pm[1] - 0.6 + 0.5, mesi: true });
    // Devant ou derrière une maison : la seule somme x + y ne suffit pas (quelqu'un qui passe
    // derrière une maison, mais assez sur le côté, était dessiné par-dessus, comme s'il la
    // traversait). Pour chaque maison qu'il recoupe à l'écran, on le range avant elle s'il est
    // derrière (ni devant sa face de droite ni devant celle de gauche), après elle sinon.
    {
      const posDe = (o) => o.p ? [o.p.x, o.p.y] : o.ovo ? [perso.x, perso.y] : o.lolo ? [lo.x, lo.y] : o.poule ? [o.poule.x, o.poule.y] : o.meme ? [o.meme.x, o.meme.y]
        : o.mesiVa ? o.mesiVa.pos : o.mesi ? [pm[0] - 0.6, pm[1] + 0.5] : o.e ? [o.e.i, o.e.j] : o.jonc ? [o.jonc[0], o.jonc[1]] : o.grenouille ? [o.grenouille.x, o.grenouille.y] : o.x != null ? [o.x, o.y] : null;
      const bats = MAISONS.filter((m) => m.genre !== "ponton").map((m) => ({ m, prof: m.i + m.w + m.j + m.d, g: (m.i - m.j - m.d) * 8 - 6, d: (m.i + m.w - m.j) * 8 + 6 }));
      for (const o of objets) {
        if (o.m) continue;
        const P = posDe(o);
        if (!P || !isFinite(P[0] + P[1])) continue;
        const sx = (P[0] - P[1]) * 8;
        for (const b of bats) {
          if (sx < b.g || sx > b.d) continue;
          if (P[0] < b.m.i + b.m.w && P[1] < b.m.j + b.m.d) { if (o.prof >= b.prof) o.prof = b.prof - 0.005; }
          else if (o.prof <= b.prof) o.prof = b.prof + 0.005;
        }
      }
    }
    objets.sort((a, b) => a.prof - b.prof);
    // les ombres portées, comme celles d'un modèle en relief
    {
      const { sh, ombres } = scene;
      const alt = Math.max(0.18, Math.sin(Math.PI * mo.u));
      const Lg = Math.min(2.4, 0.55 / alt), dx = (2 * mo.u - 1) * Lg, dy = -0.32 * Lg;
      sh.clearRect(0, 0, W, Ht);
      const projette = (pts, hh) => remplir(sh, enveloppe(pts.concat(pts.map(([x, y]) => [x + dx * hh, y + dy * hh]))), "#1b1d4a");
      for (const o of objets) {
        if (o.m) {
          const m = o.m;
          if (m.genre === "ponton") continue;
          const hh = m.genre === "boite" ? 15 : m.hTot || m.h + 10;
          projette([iso(m.i, m.j), iso(m.i + m.w, m.j), iso(m.i + m.w, m.j + m.d), iso(m.i, m.j + m.d)].map(([x, y]) => [x - cx, y - cy + 4]), hh);
        } else if (o.p) {
          const e = o.p.e, [x, y] = iso(o.p.x, o.p.y), bx = x - cx, by = y - cy + 4;
          const H0 = { pin: 26, cedre: 22, araucaria: 40, figuier: 16, yucca: 14, romarin: 4, genevrier: 18, agave: 4 }[e] || 6;
          const R0 = { pin: 13, cedre: 8, araucaria: 9, figuier: 9, yucca: 6, romarin: 4, genevrier: 3, agave: 6 }[e] || 4;
          ligne(sh, bx, by, bx + dx * H0, by + dy * H0, "#1b1d4a");
          ovale(sh, bx + dx * H0, by + dy * H0, Math.round(R0 * 0.9), Math.max(1, Math.round(R0 / 2.4)), "#1b1d4a");
        } else {
          const qui = o.ovo ? perso : o.lolo ? lo : o.mesi ? { x: pm[0] - 0.6, y: pm[1] + 0.5 } : null;
          if (qui) { const [x, y] = iso(qui.x, qui.y); ligne(sh, x - cx, y - cy + 4, x - cx + dx * 8, y - cy + 4 + dy * 8, "#1b1d4a"); }
        }
      }
      // (les ombres ne tombent que sur l'île : pas sur le ciel ni sur le paysage derrière)
      sh.globalCompositeOperation = "destination-in";
      sh.drawImage(sol0, -cx, -cy);
      sh.globalCompositeOperation = "source-over";
      ctx.globalAlpha = nuit ? 0.14 : periode === "aube" || periode === "crepuscule" ? 0.2 : 0.26;
      ctx.drawImage(ombres, 0, 0);
      ctx.globalAlpha = 1;
    }
    const pas = Math.floor(t / 150) % 2, temps = Math.floor(t / 110) % 4;
    for (const o of objets) {
      if (o.p) {
        const s = spritePlante(o.p), [x, y] = iso(o.p.x, o.p.y), bx = Math.round(x - s.width / 2) - cx, by = Math.round(y + 4 - s.height) - cy;
        ctx.drawImage(s, bx, by); o.p.boite = [bx, by, s.width, s.height];
        // les abeilles qui tournent autour de la ruche
        if (o.p.e === "ruche" && !nuit) for (let k = 0; k < 3; k++) {
          const u = t / 1000 + k * 2.1 + o.p.v * 1.3, ax = bx + 5 + Math.sin(u * 1.7) * 5 + Math.sin(u * 5.3) * 1.2, ay = by + 2 + Math.cos(u * 1.3) * 3;
          pixel(ctx, ax, ay, "#ffd23a"); pixel(ctx, ax + 1, ay, "#2a2246");
          if (Math.floor(t / 60 + k) % 2) pixel(ctx, ax, ay - 1, "#f3f0dc");
        }
      }
      else if (o.m) {
        const m = o.m, s = spriteMaison(m), [x, y] = iso(m.i + m.w, m.j + m.d);
        m.largSprite = s.width;
        const px = Math.round(x - m.w * 8 - 12) - cx, py = Math.round(y - s.height + 6) - cy;
        ctx.drawImage(s, px, py);
        m.posSprite = [px, py];
        m.boite = [px + 8, py + 10, s.width - 16, s.height - 12];
      } else if (o.e) { const [x, y] = iso(o.e.i, o.e.j); dessinObjet(ctx, o.e, Math.round(x) - cx, Math.round(y) + 4 - cy); }
      else if (o.ovo) { const [x, y] = iso(perso.x, perso.y); dessinJoueur(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, perso.trajet ? temps : 0); }
      else if (o.lolo) { const [x, y] = iso(lo.x, lo.y); dessinLolo(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, lo.broute && !lo.marche ? "broute" : lo.marche ? Math.floor(t / (lo.course || lo.rejoindre ? 70 : 120)) % 4 : 0, lo.gauche, !!scene.rentree); lo.ecran = [Math.round(x) - cx, Math.round(y) + 4 - cy]; }
      else if (o.poule) { const [x, y] = iso(o.poule.x, o.poule.y); dessinPoule(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, o.poule, Math.floor(t / (o.poule.picore ? 260 : 170) + o.poule.robe) % 2); }
      else if (o.jonc) { const [x, y] = iso(o.jonc[0], o.jonc[1]); joncs(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, Math.round(o.jonc[0] * 7 + o.jonc[1] * 13), t); }
      else if (o.grenouille) { const g = o.grenouille, [x, y] = iso(g.x, g.y); dessinGrille(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy - Math.round(g.haut || 0), g.saut ? GRENOUILLE_SAUT : GRENOUILLE, g.gauche); }
      else if (o.rencontre) {
        const r = o.rencontre, [x, y] = r.mur ? [r.sx, r.sy] : iso(r.i, r.j), g = o.pose.g, L = g[0].length, Hg = g.length;
        const x0 = Math.round(x) - cx - Math.floor(L / 2) + Math.round(o.pose.x || 0), y0 = Math.round(y) + (r.mur ? 0 : 4) - cy - (o.pose.centre ? Math.floor(Hg / 2) : Hg) + Math.round(o.pose.y || 0) - (r.perche || 0);
        g.forEach((l, j) => [...l].forEach((ch, i) => { const col = H.rencontres.PAL[ch]; if (col) pixel(ctx, x0 + (o.pose.mir ? L - 1 - i : i), y0 + (o.pose.inverse ? Hg - 1 - j : j), couleurNuit(col)); }));
        scene.rencontreBoite = [x0, y0, L, Hg];
      }
      else if (o.herisson) {
        const h = o.herisson, [x, y] = iso(o.x, o.y);
        const g = h.etape === "boit" ? (Math.floor(t / 420) % 2 ? HERISSON_BOIT : HERISSON) : temps % 2 ? HERISSON_PAS : HERISSON;
        dessinGrille(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, g, h.gauche);
      }
      else if (o.petitHerisson) { const [x, y] = iso(o.x, o.y); dessinGrille(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, o.petitHerisson.etape !== "boit" && (temps + o.k) % 2 ? PETIT_HERISSON_PAS : PETIT_HERISSON, o.petitHerisson.gauche); }
      else if (o.bete) {
        const [x, y] = iso(o.x, o.y), arret = scene.visiteur && t < scene.visiteur.pause, f = !arret && temps % 2;
        // la laie qui fouille baisse et relève la hure
        if (arret && o.bete === "sanglier" && scene.visiteur.fouille && scene.visiteur.fouille.fait && !scene.visiteur.boit && Math.floor(t / 240) % 2) { dessinBete(ctx, Math.round(x) - cx, Math.round(y) + 5 - cy, SANGLIER_FOUILLE, o.gauche); continue; }
        // au bassin, tout le monde boit : la tête baissée vers l'eau, qui lape par petits coups
        if (arret && scene.visiteur.boit) {
          const lape = Math.floor(t / 300) % 2;
          if (o.bete === "sanglier") { dessinBete(ctx, Math.round(x) - cx, Math.round(y) + 5 - cy, lape ? SANGLIER_FOUILLE : SANGLIER, o.gauche); continue; }
          if (o.bete === "renard") { dessinBete(ctx, Math.round(x) - cx, Math.round(y) + 4 + lape - cy, RENARD, o.gauche); continue; }
        }
        const g = o.bete === "renard" ? (f ? RENARD_PAS : RENARD) : o.bete === "sanglier" ? (f ? SANGLIER_PAS : SANGLIER) : (f ? MARCASSIN_PAS : MARCASSIN);
        dessinBete(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, g, o.gauche);
      }
      else if (o.meme) { const [x, y] = iso(o.meme.x, o.meme.y); dessinMeme(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, o.meme.marche ? temps : 0, o.meme.gauche); }
      else if (o.mesiVa) { const [x, y] = iso(o.mesiVa.pos[0], o.mesiVa.pos[1]); dessinAutre(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy, o.mesiVa.pause ? 0 : temps); }
      else if (o.mesi) { const [x, y] = iso(pm[0] - 0.6, pm[1] + 0.5); dessinAutre(ctx, Math.round(x) - cx, Math.round(y) + 4 - cy); }
    }
    // (le champagne du réveillon fait bugger l'île du buzzzzz, plus la ferme)
    // un filet de fumée sort du tuyau de poêle du labo, quand une préparation est en cours
    const labo = parId.labo;
    if (laboActif() && labo.posSprite && labo.cheminee) {
      const lx = labo.posSprite[0] + (labo.miroir ? labo.largSprite - labo.cheminee[0] : labo.cheminee[0]), ly = labo.posSprite[1] + labo.cheminee[1];
      for (let k = 0; k < 5; k++) { const u = ((t / 2400) + k / 5) % 1; ovale(ctx, lx + Math.round(Math.sin(u * 5 + k) * 2 + u * 5), ly - Math.round(u * 24), 1 + Math.round(u * 3), 1 + Math.round(u * 2), u < 0.5 ? "#f3f0dc" : "#c2cdec"); }
    }
    // et de la cheminée de la maison quand le feu brûle dans le poêle
    const maison = parId.maison;
    if (H.cheminee && H.cheminee.feuActif() && maison.posSprite && maison.cheminee) {
      const lx = maison.posSprite[0] + (maison.miroir ? maison.largSprite - maison.cheminee[0] : maison.cheminee[0]), ly = maison.posSprite[1] + maison.cheminee[1];
      for (let k = 0; k < 6; k++) { const u = ((t / 2600) + k / 6) % 1; ovale(ctx, lx + Math.round(Math.sin(u * 5 + k) * 2 + u * 6), ly - Math.round(u * 18), 1 + Math.round(u * 2), 1 + Math.round(u * 1.5), u < 0.5 ? "#e9e3cd" : "#c2cdec"); }
    }
    // la pluie, quand il pleut vraiment (ou la pluie de joie de Lóló)
    const m = H.ciel.meteo || {};
    if ((H.pluieMagique && H.pluieMagique()) || m.type === "pluie" || m.type === "orage") {
      ctx.fillStyle = nuit ? "rgba(168,216,236,0.5)" : "rgba(214,238,247,0.75)";
      for (let k = 0; k < 90; k++) { const x = (hash(k, 1) * W + t / 9) % W, y = (hash(1, k) * Ht + t / 2.2 * (0.8 + hash(k, 3) * 0.4)) % Ht; ctx.fillRect(Math.round(x), Math.round(y), 1, 3); }
    }
    // des goélands qui traversent le ciel de temps en temps
    if (scene.goelands && t - scene.goelands < 9000) {
      const u = (t - scene.goelands) / 9000;
      for (let k = 0; k < 3; k++) { const x = Math.round(W * (1.1 - u * 1.3) + k * 9), y = Math.round(18 + k * 5 + Math.sin(t / 200 + k) * 2), aile = Math.floor(t / 180 + k) % 2; pixel(ctx, x, y, "#f3f0dc"); pixel(ctx, x - 1, y - aile, "#f3f0dc"); pixel(ctx, x + 1, y - aile, "#f3f0dc"); pixel(ctx, x - 2, y - aile + 1, "#c2cdec"); pixel(ctx, x + 2, y - aile + 1, "#c2cdec"); }
    }
    // la lumière du moment
    // (la nuit, la lumière de la lune : tout passe au bleu, les verts deviennent bleu-vert, les
    // rouges violacés ; seules les fenêtres allumées gardent un peu de leur chaleur)
    if (periode === "nuit") {
      ctx.save();
      ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.88; ctx.fillStyle = "#6a82e6"; ctx.fillRect(0, 0, W, Ht);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.fillStyle = "rgba(70,90,190,0.14)"; ctx.fillRect(0, 0, W, Ht);
      ctx.restore();
    }
    const teinte = { aube: "rgba(255,179,168,0.12)", crepuscule: "rgba(255,91,79,0.13)" }[periode];
    if (teinte) { ctx.fillStyle = teinte; ctx.fillRect(0, 0, W, Ht); }
    // le nom de la maison survolée (ou touchée une première fois), en VT323 net, par-dessus
    scene.survol = null;
    const pt = scene.pointeur;
    // (le tas de bois sec, collé à la maison, ne se touche que sur ses bûches : la maison passe avant)
    if (pt && !scene.amenager) for (const mm of MAISONS) {
      const [x, y] = iso(mm.i + mm.w / 2, mm.j + mm.d / 2), dx = Math.abs(pt.x - (x - cx)), dy = pt.y - (y - cy);
      if (mm.genre === "bois" ? dx < 5 && dy > -6 && dy < 8 && !scene.survol : dx < 6 + mm.w * 6 && dy > -28 && dy < 10) scene.survol = mm;
    }
    const montre = scene.survol || scene.choisi;
    if (montre) {
      const [x0, y0] = iso(montre.i + montre.w / 2, montre.j + montre.d / 2);
      scene.etiquette.textContent = montre.id === "poules" ? montre.nom + (heurePoules().jour ? " · " + (oeufs() === 1 ? "1 œuf" : oeufs() + " œufs") : " · les poules dorment") : montre.nom;
      scene.etiquette.style.left = (x0 - cx) * scene.k + "px";
      scene.etiquette.style.top = Math.max(14, y0 - cy - 34) * scene.k + "px";
      scene.etiquette.hidden = false;
    } else scene.etiquette.hidden = true;
    scene.toile.style.cursor = scene.amenager ? (scene.amenager.outil === "deplacer" ? "grab" : "crosshair") : montre || scene.surLolo ? "pointer" : "default";
  }

  // Tout avance à 60 pas par seconde, quel que soit l'écran (avant, sur un écran à 120 Hz, tout
  // allait deux fois plus vite) ; sur téléphone on ne redessine que 30 fois par seconde, pour
  // laisser du souffle au processeur (et à la musique, qui saccadait).
  const TELEPHONE = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  const PAS = 1000 / 60, ENTRE_DEUX_DESSINS = TELEPHONE ? 1000 / 30 : 1000 / 60;
  function boucle() {
    const pas = (t) => {
      if (!scene) return;
      scene.anim = requestAnimationFrame(pas);
      const dt = scene.tPrec ? t - scene.tPrec : PAS;
      scene.tPrec = t;
      scene.reste = Math.min(PAS * 6, (scene.reste || 0) + dt);
      let n = 0;
      while (scene.reste >= PAS && n < 6) {
        scene.reste -= PAS;
        n++;
        const dernier = scene.reste < PAS || n === 6;
        const dessine = dernier && t - (scene.dernierDessin || 0) >= H.cadence(ENTRE_DEUX_DESSINS) - 2;
        dessiner(t, !dessine);
        if (dessine) scene.dernierDessin = t;
      }
    };
    scene.anim = requestAnimationFrame(pas);
  }

  // --- aménager : la barre façon console, en bas ---
  const versMonde = (x, y) => {
    const X = x + Math.round(scene.cam.x) - OX, Y = y + Math.round(scene.cam.y) - OY - 4;
    return [(X / 8 + Y / 4) / 2, (Y / 4 - X / 8) / 2];
  };
  // la barre d'aménagement, en bas, sous le pouce : une rangée d'onglets, puis les outils de
  // l'onglet choisi, sur autant de lignes qu'il faut, et « Terminer » toujours au bout, à droite
  const ONGLETS_AMENAGER = [
    ["poser", "Poser", ["plante", ...Object.keys(OBJETS).filter((id) => id !== "plante")]],
    ["peindre", "Peindre", Object.keys(PINCEAUX)],
    ["retoucher", "Retoucher", ["deplacer", "gomme"]],
    ["batiments", "Bâtiments", ["bouger", "tourner"]],
  ];
  function barreAmenager() {
    const a = scene.amenager;
    if (!a.onglet) a.onglet = (ONGLETS_AMENAGER.find((o) => o[2].includes(a.outil)) || ONGLETS_AMENAGER[0])[0];
    const barre = H.el("div.outils-ferme");
    const outil = (id, nom) => H.el("button.bouton.petit" + (a.outil === id ? ".actif" : ""), { type: "button", onclick: () => { a.outil = id; majBarre(); } }, nom);
    const plante = a.plante && H.d.plante(a.plante);
    const onglets = H.el("div.onglets-amenager", null,
      ...ONGLETS_AMENAGER.map(([id, nom, outils]) => H.el("button.onglet-amenager" + (a.onglet === id ? ".actif" : ""), {
        type: "button",
        onclick: () => { a.onglet = id; if (!outils.includes(a.outil) && id !== "poser") a.outil = outils[0]; majBarre(); },
      }, nom)));
    let outils;
    if (a.onglet === "poser") outils = [
      H.el("button.bouton.petit" + (a.outil === "plante" ? ".actif" : ""), {
        type: "button",
        onclick: () => H.choisirPlantes(a.plante ? [a.plante] : [], (ids) => { a.plante = ids[0] || a.plante; a.outil = "plante"; majBarre(); }, "Quelle plante poser ?", { un: true }),
      }, plante ? "Plante : " + plante.nom : "Choisir une plante"),
      ...Object.entries(OBJETS).filter(([id]) => id !== "plante").map(([id, nom]) => outil(id, nom))];
    else if (a.onglet === "peindre") outils = Object.entries(PINCEAUX).map(([id, nom]) => outil(id, nom));
    else if (a.onglet === "retoucher") outils = [
      outil("deplacer", "Déplacer"),
      outil("gomme", "Gomme"),
      H.el("button.bouton.petit", { type: "button", onclick() {
        const id = a.poses.pop();
        const e = id && ((H.jeu.ferme || {}).elements || {})[id];
        if (!e) return H.toast("Rien à annuler");
        enregistrer(Object.assign({}, e, { supprime: true }));
        peindreSol(); peindreSol2();
      } }, "Annuler le dernier")];
    else outils = [
      outil("bouger", "Déplacer"),
      outil("tourner", "Tourner"),
      H.el("button.bouton.petit", { type: "button", onclick: () => { H.confirmer("Remettre tous les bâtiments et les arbres à leur place d’origine ?").then((ok) => { if (ok) { revenirOrigine(); } }); } }, "Ferme d’origine")];
    barre.append(onglets, H.el("div.pastilles", null, ...outils, H.el("button.bouton.petit.terminer", { type: "button", onclick: () => basculerAmenager(false) }, "Terminer")));
    return barre;
  }
  function majBarre() {
    if (!scene || !scene.amenager) return;
    const nouvelle = barreAmenager();
    scene.barre.replaceWith(nouvelle);
    scene.barre = nouvelle;
  }
  function basculerAmenager(oui) {
    if (oui && !scene.amenager) {
      scene.amenager = { outil: "pierre", plante: null, poses: [] };
      scene.barre = barreAmenager();
      scene.boite.appendChild(scene.barre);
      H.toast("Clique sur la ferme pour poser, glisse pour peindre.");
    } else if (!oui && scene.amenager) {
      scene.amenager = null;
      if (scene.barre) scene.barre.remove();
      scene.barre = null;
    }
  }
  function agirAmenager(e, debut) {
    const a = scene.amenager, [i, j] = versMonde(e.x, e.y);
    if (i < 0 || j < 0 || i >= N || j >= N) return;
    const ci = Math.floor(i), cj = Math.floor(j);
    if (PINCEAUX[a.outil]) {
      const id = "iso-sol-" + ci + "," + cj;
      const avant = ((H.jeu.ferme || {}).elements || {})[id];
      if (avant && avant.sol === a.outil && !avant.supprime) return;
      enregistrer({ id, iso: true, sol: a.outil, i: ci, j: cj });
      a.poses.push(id);
      losange(sc, ci, cj, TEXTURES_PINCEAUX[a.outil], 3);
      return;
    }
    if (!debut) return;
    const proche = elementsIso().filter((x) => x.type).map((x) => [x, Math.hypot(x.i - i, x.j - j)]).sort((p, q) => p[1] - q[1])[0];
    if (a.outil === "gomme") {
      if (proche && proche[1] < 0.8) { if (proche[0].deOvo) return H.toast("ƟvƟ l’a posé chez iel : seul·e ƟvƟ peut le retirer."); enregistrer(Object.assign({}, proche[0], { supprime: true })); return; }
      const s = ((H.jeu.ferme || {}).elements || {})["iso-sol-" + ci + "," + cj];
      if (s && !s.supprime) { enregistrer(Object.assign({}, s, { supprime: true })); peindreSol(); peindreSol2(); }
      return;
    }
    if (a.outil === "deplacer") { if (proche && proche[1] < 0.8) { if (proche[0].deOvo) return H.toast("ƟvƟ l’a posé chez iel : seul·e ƟvƟ peut le déplacer."); a.prise = proche[0]; } return; }
    if (a.outil === "bouger") { a.priseBat = priseSous(i, j, e); return; }
    if (a.outil === "tourner") {
      const q = priseSous(i, j, e);
      if (!q) return;
      if (q.m) {
        const m = q.m, w = m.d, d = m.w, ni = Math.max(0, Math.min(N - w, m.i)), nj = Math.max(0, Math.min(N - d, m.j));
        if (chevauche(m, ni, nj, w, d)) return H.toast("Pas la place de le tourner ici : éloigne-le d’abord des autres bâtiments.");
        enregistrerPlan("b:" + m.id, { i: ni, j: nj, miroir: !m.miroir });
      } else enregistrerPlan("p:" + q.p.n, { x: q.p.x, y: q.p.y, miroir: !q.p.miroir });
      appliquerPlan(true); peindreSol(); peindreSol2();
      return;
    }
    if (OBJETS[a.outil]) {
      if (a.outil === "plante" && !a.plante) return H.toast("Choisis d’abord une plante");
      const el = { id: H.uid("iso"), iso: true, type: a.outil, i, j };
      if (a.outil === "plante") el.plante = a.plante;
      enregistrer(el);
      a.poses.push(el.id);
      H.bruit("plante");
    }
  }

  // le paysage du fond (le ciel, les calanques, la mer), au moment présent, pour d'autres écrans
  // (les jardins en relief) : peint à part, sans toucher à celui de la ferme
  const paysages = new Map();
  function paysage() {
    const mo = moment(), cle = mo.periode + mo.cote;
    if (!paysages.has(cle)) {
      const avant = [fond, fc, nuit, cote, periode, W, Ht];
      nuit = mo.nuit; cote = mo.cote; periode = mo.periode; W = 320; Ht = 180;
      try { peindreFond(); paysages.set(cle, fond); } finally { [fond, fc, nuit, cote, periode, W, Ht] = avant; }
    }
    return paysages.get(cle);
  }
  // la fenêtre du rucher : amener une ruche (de la couleur qu'on veut) dans un de ses jardins
  function fenetreRucher() {
    const jardins = Object.values(H.jeu.iles || {}).filter((i) => i && !i.supprime && !i.croquis && (!i.secrete || H.local.apercuIleSecrete || new Date() >= new Date(2027, 1, 24)));
    let fermer;
    if (!jardins.length) return H.toast("Crée d’abord un jardin pour y amener une ruche.");
    const vers = H.el("select", null, jardins.map((i) => H.el("option", { value: i.id }, i.nom + ((i.ruches || []).length ? " (" + i.ruches.length + " ruche" + (i.ruches.length > 1 ? "s" : "") + ")" : ""))));
    const couleur = H.el("select", null, [["0", "jaune"], ["1", "bleue"], ["2", "crème"]].map(([v, n]) => H.el("option", { value: v }, n)));
    fermer = H.fenetre(H.el("div", null,
      H.el("h2", null, "Le rucher"),
      H.el("p", null, "Trois ruches au bord de la ferme. Les abeilles butinent les fleurs de la ferme, et celles de tes jardins si tu leur y amènes une ruche."),
      H.el("p", null, H.el("label", null, "Une ruche ", couleur), " ", H.el("label", null, " dans ", vers)),
      H.el("div.boutons-bas", null, H.el("button.bouton", { type: "button", onclick: () => {
        if (H.terrain && H.terrain.amenerRuche && H.terrain.amenerRuche(vers.value, Number(couleur.value))) fermer();
      } }, "Amener la ruche"))));
  }

  H.ferme = { scene: () => scene, fond: () => fond, paysage, elements: () => elementsIso(), aUnBassin: () => casesBassin().length > 0,
    // un pin parasol de la ferme, en plein jour et éclairé de gauche, pour les jardins
    ruche: (v) => { const n0 = nuit, c0 = cote; nuit = false; cote = 1; try { return dessinRuche(v); } finally { nuit = n0; cote = c0; } },
    pin: (v, x, y) => { const n0 = nuit, c0 = cote; nuit = false; cote = 1; try { return dessinPlante({ e: "pin", v, x, y }); } finally { nuit = n0; cote = c0; } },
    // les bêtes de la nuit, pour qu'on les voie aussi passer depuis la maison
    betes: { RENARD, RENARD_PAS, SANGLIER, SANGLIER_PAS, MARCASSIN, MARCASSIN_PAS, HERISSON, HERISSON_PAS, PAL_BETES, PAL_BASSIN } };
  H.vues.village = {
    afficher(c) {
      const boite = H.el("div.village");
      const toile = H.el("canvas.toile-village", { "aria-label": "La ferme" });
      const etiquette = H.el("div.etiquette-ferme", { hidden: true });
      const heureMeteo = H.el("div.heure-ferme", { "aria-live": "off" });
      // en haut à droite, trois icônes comme sur les jardins : aménager la ferme, le terrain, les réglages
      const I = H.icones;
      const boutons = H.el("div.pastilles-scene.icones-scene", null,
        I.bouton(I.image("pelle"), "Aménager la ferme", () => scene && basculerAmenager(!scene.amenager)),
        I.bouton(I.image("pousse"), "Terrain", null, "#terrain"),
        I.bouton(I.image("reglages"), "Réglages", null, "#reglages")
      );
      // dans le coin en bas à gauche : les post-it de la to-do liste, au-dessus de l'heure et de la météo
      boite.append(toile, etiquette, H.el("div.coin-ferme", null, H.aujourdhui ? H.aujourdhui.liste() : null, H.taches && H.taches.postits ? H.taches.postits() : null, heureMeteo), boutons);
      c.appendChild(boite);
      const depart = H.ciel.nuitCalme() ? "maison" : H.local.dernierLieu && parId[H.local.dernierLieu] ? H.local.dernierLieu : "maison";
      const [px, py] = porte(parId[depart]);
      scene = { boite, toile, etiquette, boutons, cam: { x: 0, y: 0 }, ovo: { x: px, y: py, trajet: null, i: 0, lieu: depart }, traces: [], lolo: { x: null, y: null } };
      scene.poules = nouvellesPoules();
      scene.heureMeteo = heureMeteo;
      majHeureMeteo();
      scene.minuteur = setInterval(majHeureMeteo, 20e3);
      dimensionner();
      appliquerPlan(true);
      peindreSol(); peindreSol2();
      // (au tout premier lancement, Lóló propose de faire visiter)
      setTimeout(() => scene && H.lolo && H.lolo.proposerVisite && H.lolo.proposerVisite(), 2500);
      const [sx, sy] = iso(px, py);
      scene.cam.x = largeCamera(sx - W / 2); scene.cam.y = hautCamera(sy - Ht / 2 - 10);
      // Lóló : la première fois de la visite, il arrive au galop ; ensuite il est là, à côté d'ƟvƟ
      if (galopDejaVu) Object.assign(scene.lolo, { x: px - 1.6, y: py + 0.4 });
      else {
        galopDejaVu = true;
        Object.assign(scene.lolo, { x0: -1, y0: py + 0.4, x: null, y: null });
        H.sons.galop(0, 100, true, 0.6).then((course) => scene && (scene.lolo.course = course, scene.lolo.x = -1, scene.lolo.y = py + 0.4));
      }
      const pos = (e) => { const b = toile.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * Ht }; };
      toile.addEventListener("pointerdown", (e) => {
        scene.typePointeur = e.pointerType;
        if (scene.amenager) { scene.peint = true; agirAmenager(pos(e), true); }
      });
      toile.addEventListener("pointermove", (e) => {
        const p = pos(e);
        if (e.pointerType === "mouse") scene.pointeur = p;
        scene.surLolo = !!(scene.lolo.ecran && Math.abs(p.x - scene.lolo.ecran[0]) < 12 && p.y > scene.lolo.ecran[1] - 19 && p.y < scene.lolo.ecran[1] + 2);
        if (scene.amenager && scene.peint) {
          const a = scene.amenager;
          if (a.prise) { const [i, j] = versMonde(p.x, p.y); Object.assign(a.prise, { i, j }); }
          else if (a.priseBat) {
            // un bâtiment se pose sur les cases entières ; un arbre où l'on veut
            const [i, j] = versMonde(p.x, p.y), q = a.priseBat;
            if (q.m) {
              const ni = Math.max(0, Math.min(N - q.m.w, Math.round(i - q.di))), nj = Math.max(0, Math.min(N - q.m.d, Math.round(j - q.dj)));
              if (!chevauche(q.m, ni, nj, q.m.w, q.m.d)) { q.m.i = ni; q.m.j = nj; }
            }
            else { q.p.x = Math.max(0.5, Math.min(N - 0.5, i - q.di)); q.p.y = Math.max(0.5, Math.min(N - 0.5, j - q.dj)); }
          }
          else if (PINCEAUX[a.outil]) agirAmenager(p, false);
        }
      });
      const lacher = () => {
        if (scene && scene.amenager && scene.amenager.prise) { enregistrer(scene.amenager.prise); scene.amenager.prise = null; }
        if (scene && scene.amenager && scene.amenager.priseBat) {
          const q = scene.amenager.priseBat;
          scene.amenager.priseBat = null;
          if (q.m) enregistrerPlan("b:" + q.m.id, { i: q.m.i, j: q.m.j, miroir: !!q.m.miroir });
          else enregistrerPlan("p:" + q.p.n, { x: q.p.x, y: q.p.y, miroir: !!q.p.miroir });
          appliquerPlan(true); peindreSol(); peindreSol2();
          scene.ovo.trajet = null;
        }
        if (scene) scene.peint = false;
      };
      toile.addEventListener("pointerup", lacher);
      toile.addEventListener("pointerleave", () => { lacher(); if (scene) scene.pointeur = null; });
      // ailleurs que sur une maison : ƟvƟ y va (tant que c'est sur l'île)
      const promener = (p) => {
        const [i, j] = versMonde(p.x, p.y);
        if (i < 0.4 || j < 0.4 || i > N - 0.4 || j > N - 0.4) return;
        marcherVers(i, j, null);
      };
      toile.addEventListener("click", (e) => {
        if (scene.amenager) return;
        const p = pos(e);
        // toucher l'animal de passage : il entre dans la collection
        const rb = scene.rencontreBoite, rv = H.rencontres && H.rencontres.ici();
        if (rv && rb && p.x >= rb[0] - 4 && p.x <= rb[0] + rb[2] + 4 && p.y >= rb[1] - 4 && p.y <= rb[1] + rb[3] + 4) { H.rencontres.rencontrer(rv.b, rv.lieu); return; }
        // toucher Lóló : il parle (astuces, plantes du moment)
        if (scene.lolo.ecran && Math.abs(p.x - scene.lolo.ecran[0]) < 12 && p.y > scene.lolo.ecran[1] - 19 && p.y < scene.lolo.ecran[1] + 2) {
          if (!H.$(".dialogue")) H.lolo.parler(null);
          return;
        }
        // toucher le rucher : on peut amener une ruche dans un jardin
        const ruche = plantes.find((q) => q.e === "ruche" && q.boite && p.x >= q.boite[0] && p.x <= q.boite[0] + q.boite[2] && p.y >= q.boite[1] && p.y <= q.boite[1] + q.boite[3]);
        if (ruche) { fenetreRucher(); return; }
        scene.pointeur = p;
        dessiner(performance.now());
        const m = scene.survol;
        if (scene.typePointeur === "touch" || scene.typePointeur === "pen") {
          // sur téléphone : un premier toucher montre le nom, un second y va
          scene.pointeur = null;
          if (m && scene.choisi === m) { scene.choisi = null; aller(m.id); }
          else if (m) scene.choisi = m;
          else { scene.choisi = null; promener(p); }
        } else if (m) aller(m.id);
        else promener(p);
      });
      // la page n'a sa taille définitive qu'une fois affichée : on se remesure dès qu'elle change
      scene.surRedim = () => scene && (dimensionner(), dessiner(performance.now()));
      scene.obs = new ResizeObserver(() => scene && scene.surRedim());
      scene.obs.observe(boite);
      scene.surGoeland = () => scene && (scene.goelands = performance.now());
      H.sur("goeland", scene.surGoeland);
      boucle();
    },
    quitter() {
      // (les grenouilles du bassin s'entendent encore depuis la maison)
      if (H.sons && H.sons.grenouilles && !/^#(maison|dodo)/.test(location.hash)) H.sons.grenouilles(false);
      if (!scene) return;
      cancelAnimationFrame(scene.anim);
      clearInterval(scene.minuteur);
      if (scene.obs) scene.obs.disconnect();
      scene = null;
    },
  };
})();
