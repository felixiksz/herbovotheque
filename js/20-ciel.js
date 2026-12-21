// Soleil, lune, saisons et météo du lieu choisi (Marseille par défaut).
// Positions calculées d'après les formules astronomiques classiques
// (celles de la bibliothèque SunCalc, réécrites ici).
(function () {
  const H = window.H;
  const PI = Math.PI, rad = PI / 180, jourMs = 864e5, J1970 = 2440588, J2000 = 2451545;
  const e = rad * 23.4397;
  const { sin, cos, tan, asin, acos, atan2 } = Math;

  const enJours = (date) => date.valueOf() / jourMs - 0.5 + J1970 - J2000;
  const depuisJulien = (j) => new Date((j + 0.5 - J1970) * jourMs);
  const ascDroite = (l, b) => atan2(sin(l) * cos(e) - tan(b) * sin(e), cos(l));
  const declinaison = (l, b) => asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l));
  const azimut = (Hh, phi, dec) => atan2(sin(Hh), cos(Hh) * sin(phi) - tan(dec) * cos(phi));
  const altitude = (Hh, phi, dec) => asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(Hh));
  const sideral = (d, lw) => rad * (280.16 + 360.9856235 * d) - lw;
  const anomalie = (d) => rad * (357.5291 + 0.98560028 * d);
  function longitudeEcl(M) {
    const C = rad * (1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M));
    return M + C + rad * 102.9372 + PI;
  }
  function coordSoleil(d) {
    const L = longitudeEcl(anomalie(d));
    return { dec: declinaison(L, 0), ra: ascDroite(L, 0) };
  }
  function coordLune(d) {
    const L = rad * (218.316 + 13.176396 * d);
    const M = rad * (134.963 + 13.064993 * d);
    const F = rad * (93.272 + 13.22935 * d);
    const l = L + rad * 6.289 * sin(M);
    const b = rad * 5.128 * sin(F);
    return { ra: ascDroite(l, b), dec: declinaison(l, b), dist: 385001 - 20905 * cos(M) };
  }

  // La Lune dans le zodiaque (tropical) : sa longitude sur l'écliptique, avec les principaux
  // termes correctifs (à quelques dixièmes de degré près), puis le signe et le degré dans le signe
  const SIGNES = ["Bélier", "Taureau", "Gémeaux", "Cancer", "Lion", "Vierge", "Balance", "Scorpion", "Sagittaire", "Capricorne", "Verseau", "Poissons"];
  function signeLune(date) {
    const d = enJours(date || new Date());
    const L = 218.316 + 13.176396 * d, Ml = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.22935 * d);
    const D = rad * (297.850 + 12.190749 * d), Ms = rad * (357.529 + 0.98560028 * d);
    let l = L + 6.289 * sin(Ml) - 1.274 * sin(2 * D - Ml) + 0.658 * sin(2 * D) - 0.214 * sin(2 * Ml) - 0.186 * sin(Ms) - 0.114 * sin(2 * F);
    return dansLeSigne(l);
  }
  const dansLeSigne = (l) => { l = ((l % 360) + 360) % 360; return { longitude: l, signe: SIGNES[Math.floor(l / 30)], degre: Math.floor(l % 30) }; };
  // et le Soleil (longitude écliptique, équation du centre)
  function signeSoleil(date) {
    const d = enJours(date || new Date()), M = rad * (357.5291 + 0.98560028 * d);
    return dansLeSigne(M / rad + 1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M) + 282.9372);
  }

  function positionSoleil(date, lat, lon) {
    const lw = rad * -lon, phi = rad * lat, d = enJours(date);
    const c = coordSoleil(d);
    const Hh = sideral(d, lw) - c.ra;
    return { alt: altitude(Hh, phi, c.dec) / rad, az: azimut(Hh, phi, c.dec) / rad };
  }
  function positionLune(date, lat, lon) {
    const lw = rad * -lon, phi = rad * lat, d = enJours(date);
    const c = coordLune(d);
    const Hh = sideral(d, lw) - c.ra;
    return { alt: altitude(Hh, phi, c.dec) / rad, az: azimut(Hh, phi, c.dec) / rad };
  }
  function eclairageLune(date) {
    const d = enJours(date), s = coordSoleil(d), m = coordLune(d), sdist = 149598000;
    const phi = acos(sin(s.dec) * sin(m.dec) + cos(s.dec) * cos(m.dec) * cos(s.ra - m.ra));
    const inc = atan2(sdist * sin(phi), m.dist - sdist * cos(phi));
    const angle = atan2(
      cos(s.dec) * sin(s.ra - m.ra),
      sin(s.dec) * cos(m.dec) - cos(s.dec) * sin(m.dec) * cos(s.ra - m.ra)
    );
    return { fraction: (1 + cos(inc)) / 2, phase: 0.5 + (0.5 * inc * (angle < 0 ? -1 : 1)) / PI };
  }
  function heuresSoleil(date, lat, lon) {
    const lw = rad * -lon, phi = rad * lat, d = enJours(date), J0 = 0.0009;
    const n = Math.round(d - J0 - lw / (2 * PI));
    const ds = J0 + lw / (2 * PI) + n;
    const M = anomalie(ds), L = longitudeEcl(M), dec = declinaison(L, 0);
    const midi = J2000 + ds + 0.0053 * sin(M) - 0.0069 * sin(2 * L);
    const w = acos((sin(-0.833 * rad) - sin(phi) * sin(dec)) / (cos(phi) * cos(dec)));
    if (isNaN(w)) return { lever: null, coucher: null, midi: depuisJulien(midi) };
    const a = J0 + (w + lw) / (2 * PI) + n;
    const coucher = J2000 + a + 0.0053 * sin(M) - 0.0069 * sin(2 * L);
    return { lever: depuisJulien(midi - (coucher - midi)), coucher: depuisJulien(coucher), midi: depuisJulien(midi) };
  }

  const NOMS_PHASES = [
    [0.03, "nouvelle lune"], [0.22, "premier croissant"], [0.28, "premier quartier"], [0.47, "lune gibbeuse croissante"],
    [0.53, "pleine lune"], [0.72, "lune gibbeuse décroissante"], [0.78, "dernier quartier"], [0.97, "dernier croissant"], [1.01, "nouvelle lune"],
  ];
  const nomPhase = (p) => NOMS_PHASES.find(([s]) => p < s)[1];

  function saison(date, lat) {
    const m = date.getMonth() + 1, j = date.getDate();
    const v = m * 100 + j;
    let s = v >= 1221 || v < 320 ? "hiver" : v < 621 ? "printemps" : v < 922 ? "été" : "automne";
    if (lat < 0) s = { hiver: "été", été: "hiver", printemps: "automne", automne: "printemps" }[s];
    return s;
  }

  // Codes météo WMO renvoyés par Open-Meteo.
  function libelleMeteo(code) {
    if (code === 0) return ["ciel dégagé", "clair"];
    if (code <= 2) return ["quelques nuages", "voile"];
    if (code === 3) return ["ciel couvert", "nuages"];
    if (code <= 48) return ["brouillard", "brume"];
    if (code <= 57) return ["bruine", "pluie"];
    if (code <= 67) return ["pluie", "pluie"];
    if (code <= 77) return ["neige", "neige"];
    if (code <= 82) return ["averses", "pluie"];
    if (code <= 86) return ["averses de neige", "neige"];
    return ["orage", "orage"];
  }

  // Couleurs du ciel (haut, horizon) selon la hauteur du soleil, en degrés.
  // Le matin : lavande, rose, pêche. Le soir : violet, corail, orange, or.
  const TEINTES_MATIN = [
    [-90, "#141a3a", "#2a2450"],
    [-12, "#1d2352", "#3d3570"],
    [-6, "#3b3f7e", "#c37aa6"],
    [-2, "#6a6fb3", "#f2a2b8"],
    [2, "#8aa4d6", "#ffc4a4"],
    [8, "#8cc0ec", "#fde3c4"],
    [15, "#8cc8f2", "#e6f4ff"],
    [90, "#7cc0f0", "#dff1ff"],
  ];
  const TEINTES_SOIR = [
    [-90, "#141a3a", "#2a2450"],
    [-12, "#1a1e46", "#3a2a5e"],
    [-6, "#2e2f6e", "#9a4f8a"],
    [-2, "#4f4f9a", "#f0706a"],
    [2, "#6f7fc4", "#ff9a4a"],
    [8, "#88b4e4", "#ffd08a"],
    [15, "#8cc8f2", "#e6f4ff"],
    [90, "#7cc0f0", "#dff1ff"],
  ];
  function melange(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
    return "#" + c.map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  function teinteCiel(alt, matin) {
    if (matin == null) matin = estMatin();
    const T = matin ? TEINTES_MATIN : TEINTES_SOIR;
    for (let i = 1; i < T.length; i++) {
      if (alt <= T[i][0]) {
        const [a0, h0, b0] = T[i - 1], [a1, h1, b1] = T[i];
        const t = (alt - a0) / (a1 - a0);
        return { haut: melange(h0, h1, t), bas: melange(b0, b1, t) };
      }
    }
    return { haut: T[T.length - 1][1], bas: T[T.length - 1][2] };
  }
  // avant le midi solaire du lieu : c'est le matin (lever), après : le soir (coucher)
  function estMatin(date) {
    date = date || new Date();
    const lieu = (H.jeu && H.jeu.lieu) || { lat: 43.3, lon: 5.37 };
    return date < heuresSoleil(date, lieu.lat, lieu.lon).midi;
  }

  // La lumière qui colore tout le paysage : nuit bleue, aube rose pêche, couchant orange puis violet.
  // Renvoie des voiles [{couleur, alpha}] à peindre par-dessus la scène.
  function lumiere(alt, matin) {
    if (matin == null) matin = estMatin();
    const voiles = [];
    if (alt < 0) voiles.push({ couleur: "20,24,60", alpha: Math.min(0.45, (-alt / 12) * 0.45 + 0.03) });
    const k = Math.max(0, 1 - Math.abs(alt - 1) / 9); // force de la couleur, maximale vers l'horizon
    if (k > 0) {
      if (matin) voiles.push({ couleur: "255,165,185", alpha: 0.16 * k });
      else if (alt > -2) voiles.push({ couleur: "255,120,55", alpha: 0.2 * k });
      else voiles.push({ couleur: "175,80,165", alpha: 0.18 * k });
    }
    return voiles;
  }

  // Les étoiles les plus brillantes (ascension droite en heures, déclinaison en degrés, magnitude,
  // couleur : r rouge orangé, o orangée, b bleutée, sinon blanche), et les planètes visibles à
  // l'œil nu, calculées d'après leurs orbites : le vrai ciel de la date, au-dessus du lieu choisi.
  const ETOILES = [
    [6.752, -16.72, -1.46, "b"], [14.261, 19.18, -0.05, "o"], [18.616, 38.78, 0.03, "b"], [5.278, 46.0, 0.08, ""], [5.242, -8.2, 0.13, "b"],
    [7.655, 5.22, 0.34, ""], [5.919, 7.41, 0.5, "r"], [19.846, 8.87, 0.77, ""], [4.599, 16.51, 0.85, "r"], [16.49, -26.43, 0.96, "r"],
    [13.42, -11.16, 0.97, "b"], [7.755, 28.03, 1.14, "o"], [22.961, -29.62, 1.16, ""], [20.69, 45.28, 1.25, ""], [10.14, 11.97, 1.35, "b"],
    [6.977, -28.97, 1.5, "b"], [7.577, 31.89, 1.58, ""], [17.56, -37.1, 1.62, "b"], [5.419, 6.35, 1.64, "b"], [5.438, 28.61, 1.65, "b"],
    [5.604, -1.2, 1.69, "b"], [5.679, -1.94, 1.77, "b"], [5.533, -0.3, 2.23, "b"], [5.796, -9.67, 2.06, "b"], [5.585, 9.93, 3.4, "b"],
    [12.9, 55.96, 1.77, ""], [11.062, 61.75, 1.79, "o"], [11.031, 56.38, 2.37, ""], [11.897, 53.69, 2.44, ""], [12.257, 57.03, 3.31, ""],
    [13.399, 54.93, 2.23, ""], [13.792, 49.31, 1.86, "b"], [2.53, 89.26, 1.98, ""], [14.845, 74.16, 2.08, "o"], [15.345, 71.83, 3.0, ""],
    [3.405, 49.86, 1.79, ""], [3.136, 40.96, 2.1, "b"], [3.715, 47.79, 3.0, ""], [3.964, 40.01, 2.9, "b"], [3.08, 53.51, 2.9, ""],
    [7.14, -26.39, 1.84, ""], [6.378, -17.96, 1.98, "b"], [7.402, -29.3, 2.45, "b"], [5.546, -17.82, 2.58, ""], [5.661, -34.07, 2.65, "b"],
    [5.992, 44.95, 1.9, ""], [5.995, 37.21, 2.6, ""], [4.95, 33.17, 2.7, "o"],
    [6.629, 16.4, 1.93, ""], [6.383, 22.51, 2.9, "r"], [6.732, 25.13, 3.0, ""], [7.335, 21.98, 3.5, ""],
    [2.12, 23.46, 2.0, "o"], [1.911, 20.81, 2.64, ""], [9.46, -8.66, 1.98, "o"], [17.582, 12.56, 2.08, ""],
    [11.818, 14.57, 2.14, ""], [10.333, 19.84, 2.08, "o"], [11.235, 20.52, 2.56, ""],
    [0.675, 56.54, 2.24, "o"], [0.153, 59.15, 2.28, ""], [0.945, 60.72, 2.15, "b"], [1.43, 60.24, 2.68, ""], [1.907, 63.67, 3.35, ""],
    [0.14, 29.09, 2.06, "b"], [1.162, 35.62, 2.05, "r"], [2.065, 42.33, 2.1, "o"], [23.079, 15.21, 2.49, ""], [23.063, 28.08, 2.42, "r"],
    [0.22, 15.18, 2.83, "b"], [21.736, 9.88, 2.38, "o"],
    [20.37, 40.26, 2.23, ""], [20.77, 33.97, 2.48, "o"], [19.512, 27.96, 3.08, "o"], [19.75, 45.13, 2.87, "b"], [18.835, 33.36, 3.5, ""], [18.982, 32.69, 3.25, "b"],
    [19.771, 10.61, 2.72, "o"], [17.943, 51.49, 2.23, "o"], [17.507, 52.3, 2.8, ""], [21.31, 62.59, 2.45, ""], [0.727, -17.99, 2.04, "o"], [3.038, 4.09, 2.54, "r"],
    [3.791, 24.11, 2.87, "b"], [3.819, 24.05, 3.6, "b"], [3.747, 24.11, 3.7, "b"], [3.763, 24.37, 3.9, "b"], [3.772, 23.95, 4.1, "b"], [3.754, 24.47, 4.3, "b"],
    [4.477, 15.87, 3.4, ""], [4.33, 15.63, 3.65, "o"], [4.382, 17.54, 3.76, "o"], [4.477, 19.18, 3.53, "o"], [5.627, 21.14, 3.0, "b"],
    [16.006, -22.62, 2.3, "b"], [16.091, -19.81, 2.6, "b"], [17.622, -43.0, 1.86, ""], [16.836, -34.29, 2.3, "o"],
    [18.403, -34.38, 1.8, "b"], [18.921, -26.3, 2.0, "b"], [19.043, -29.88, 2.6, ""], [18.35, -29.83, 2.7, "o"], [18.466, -25.42, 2.8, "o"], [18.761, -26.99, 3.2, "b"],
    [14.75, 27.07, 2.35, "o"], [13.911, 18.4, 2.68, ""], [14.535, 38.31, 3.0, ""], [15.578, 26.71, 2.2, "b"],
    [16.504, 21.49, 2.8, "o"], [16.688, 31.6, 2.8, ""], [16.715, 38.92, 3.5, ""], [17.251, 36.81, 3.2, "o"], [17.005, 30.93, 3.9, ""],
    [12.694, -1.45, 2.7, ""], [12.263, -17.54, 2.6, "b"], [12.573, -23.4, 2.65, "o"], [12.498, -16.52, 2.95, "b"], [17.173, -15.72, 2.4, ""],
    [21.526, -5.57, 2.9, ""], [22.096, -0.32, 2.95, ""], [21.784, -16.13, 2.85, ""],
  ];
  // (éléments des orbites à J2000 et longitude moyenne par siècle : a, e, i, L, périhélie, nœud, dL)
  const PLANETES = [
    ["Mercure", 0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 149472.67411175, 0, ""],
    ["Vénus", 0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 58517.81538729, -4.2, ""],
    ["Terre", 1.00000261, 0.01671123, 0, 100.46457166, 102.93768193, 0, 35999.37244981],
    ["Mars", 1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499, 0.6, "r"],
    ["Jupiter", 5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775, -2.3, ""],
    ["Saturne", 9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201, 0.7, "o"],
  ];
  function heliocentre(P, T) {
    const [, a, ex, I, L0, w0, N, dL] = P;
    const L = L0 + dL * T, M = ((((L - w0) % 360) + 540) % 360 - 180) * rad, om = (w0 - N) * rad, n = N * rad, i = I * rad;
    let E = M + ex * sin(M);
    for (let k = 0; k < 6; k++) E -= (E - ex * sin(E) - M) / (1 - ex * cos(E));
    const x = a * (cos(E) - ex), y = a * Math.sqrt(1 - ex * ex) * sin(E);
    return [
      (cos(om) * cos(n) - sin(om) * sin(n) * cos(i)) * x + (-sin(om) * cos(n) - cos(om) * sin(n) * cos(i)) * y,
      (cos(om) * sin(n) + sin(om) * cos(n) * cos(i)) * x + (-sin(om) * sin(n) + cos(om) * cos(n) * cos(i)) * y,
      sin(om) * sin(i) * x + cos(om) * sin(i) * y,
    ];
  }
  // les étoiles et les planètes, avec leur hauteur et leur azimut (en degrés, l'azimut compté depuis le sud, vers l'ouest)
  function cielEtoile(date) {
    date = date || new Date();
    const { lat, lon } = (H.jeu && H.jeu.lieu) || { lat: 43.3, lon: 5.37 };
    const lw = rad * -lon, phi = rad * lat, d = enJours(date), st = sideral(d, lw), T = d / 36525;
    const place = (ra, dec) => { const Hh = st - ra; return { alt: altitude(Hh, phi, dec) / rad, az: azimut(Hh, phi, dec) / rad }; };
    const liste = ETOILES.map(([ra, dec, mag, c]) => Object.assign(place(ra * 15 * rad, dec * rad), { mag, c }));
    const terre = heliocentre(PLANETES[2], T);
    for (const P of PLANETES) {
      if (P[0] === "Terre") continue;
      const h = heliocentre(P, T), x = h[0] - terre[0], y0 = h[1] - terre[1], z0 = h[2] - terre[2];
      const y = y0 * cos(e) - z0 * sin(e), z = y0 * sin(e) + z0 * cos(e);
      liste.push(Object.assign(place(atan2(y, x), atan2(z, Math.hypot(x, y))), { mag: P[8], c: P[9], planete: P[0] }));
    }
    return liste;
  }

  // Les sept planètes traditionnelles dans le zodiaque (tropical) : longitude écliptique géocentrique
  // de la date, signe, degré dans le signe, et ℞ quand la planète rétrograde. Les symboles en
  // version texte (\uFE0E), jamais en émoji.
  const T_ = "\uFE0E";
  const SYMBOLES_SIGNES = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  function longitudePlanete(P, d) {
    const T = d / 36525, terre = heliocentre(PLANETES[2], T), h = heliocentre(P, T);
    // (précession depuis J2000, pour passer à l'écliptique de la date)
    return (atan2(h[1] - terre[1], h[0] - terre[0]) / rad + 1.3969713 * T + 720) % 360;
  }
  function planetesZodiaque(date) {
    date = date || new Date();
    const d = enJours(date), demain = new Date(date.valueOf() + jourMs);
    const ligne = (sym, nom, l, l2) => {
      const z = dansLeSigne(l), retro = l2 != null && ((l2 - l + 540) % 360) - 180 < 0;
      return { sym: sym + T_, nom, signe: z.signe, symSigne: SYMBOLES_SIGNES[Math.floor(z.longitude / 30)] + T_, degre: z.degre, retro };
    };
    const P = (nom) => PLANETES.find((x) => x[0] === nom);
    return [
      ligne("☉", "Soleil", signeSoleil(date).longitude),
      ligne("☽", "Lune", signeLune(date).longitude),
      ...[["☿", "Mercure"], ["♀", "Vénus"], ["♂", "Mars"], ["♃", "Jupiter"], ["♄", "Saturne"]].map(([s, n]) => ligne(s, n, longitudePlanete(P(n), d), longitudePlanete(P(n), d + 1))),
    ];
  }

  H.ciel = {
    cielEtoile,
    planetesZodiaque,
    positionSoleil,
    positionLune,
    eclairageLune,
    heuresSoleil,
    nomPhase,
    signeLune,
    signeSoleil,
    saison,
    teinteCiel,
    // le ciel couvert selon la météo (et la pluie de joie de Lóló) : null quand il fait beau
    couvert(nuit) {
      const m = H.ciel.meteo || {};
      const type = H.pluieMagique && H.pluieMagique() ? "pluie" : m.type;
      const S = {
        pluie: { couleur: "#9aa0ad", ventre: "#5f6574", n: 6, alpha: 0.32, voile: "105,112,128,0.38" },
        orage: { couleur: "#7c8191", ventre: "#3f4352", n: 7, alpha: 0.36, voile: "62,66,84,0.5" },
        neige: { couleur: "#eef0f3", ventre: "#b9bec8", n: 6, alpha: 0.3, voile: "200,204,214,0.35" },
        nuages: { couleur: "#f4f4f2", ventre: "#c3c7cf", n: 5, alpha: 0.28, voile: "165,170,182,0.25" },
        voile: { couleur: "#ffffff", n: 2, alpha: 0.22 },
        brume: { couleur: "#eceef0", n: 3, alpha: 0.18, voile: "222,224,228,0.4" },
      }[type];
      if (!S) return null;
      return nuit ? Object.assign({}, S, { couleur: "#5a5e7a", ventre: S.ventre ? "#2e3046" : null, voile: S.voile ? "28,30,48,0.35" : null }) : S;
    },
    lumiere,
    estMatin,
    // de 22 h à 6 h, on ne révise pas et on ne jardine pas : on se balade, on lit, on dort
    // (sauf si Mesi l'a permis dans ses réglages)
    nuitCalme(date) {
      if (H.local && H.local.nuitLibre) return false;
      const h = (date || new Date()).getHours();
      return h >= 22 || h < 6;
    },
    meteo: null,

    etat(date) {
      date = date || new Date();
      const { lat, lon } = H.jeu.lieu;
      const soleil = positionSoleil(date, lat, lon);
      const lune = Object.assign(positionLune(date, lat, lon), eclairageLune(date));
      const moment = soleil.alt < -6 ? "nuit" : soleil.alt < 0 ? "crépuscule" : soleil.alt < 8 ? "heure dorée" : "jour";
      return { date, soleil, lune, moment, saison: saison(date, lat), heures: heuresSoleil(date, lat, lon), meteo: H.ciel.meteo };
    },

    async chargerMeteo(forcer) {
      const { lat, lon } = H.jeu.lieu;
      const cache = H.local.meteo;
      if (!forcer && cache && cache.lat === lat && cache.lon === lon && cache.humidite != null && "mer" in cache && Date.now() - cache.le < 30 * 60e3) {
        H.ciel.meteo = cache;
        return cache;
      }
      try {
        const url =
          "https://api.open-meteo.com/v1/forecast?latitude=" + lat.toFixed(2) + "&longitude=" + lon.toFixed(2) +
          "&current=temperature_2m,relative_humidity_2m,weather_code,cloud_cover,precipitation,wind_speed_10m&timezone=auto";
        const r = await fetch(url);
        const d = (await r.json()).current;
        const [libelle, type] = libelleMeteo(d.weather_code);
        H.ciel.meteo = {
          lat, lon, le: Date.now(), temperature: Math.round(d.temperature_2m), code: d.weather_code,
          nuages: d.cloud_cover, pluie: d.precipitation, vent: Math.round(d.wind_speed_10m), humidite: d.relative_humidity_2m, libelle, type, mer: null,
        };
        // la température de la mer, au point de mer le plus proche (pour la baignade des balades)
        try {
          const rm = await fetch("https://marine-api.open-meteo.com/v1/marine?latitude=" + lat.toFixed(2) + "&longitude=" + lon.toFixed(2) + "&current=sea_surface_temperature&cell_selection=sea");
          const sst = ((await rm.json()).current || {}).sea_surface_temperature;
          if (typeof sst === "number") H.ciel.meteo.mer = Math.round(sst);
        } catch (e) { /* pas de température de la mer : tant pis */ }
        await H.d.majLocal((l) => (l.meteo = H.ciel.meteo));
        H.emettre("meteo", H.ciel.meteo);
      } catch (err) {
        console.warn("météo indisponible", err);
        // pas de réseau : on garde la dernière météo connue pour ce lieu
        if (!H.ciel.meteo && cache && cache.lat === lat && cache.lon === lon) { H.ciel.meteo = cache; H.emettre("meteo", cache); }
      }
      return H.ciel.meteo;
    },

    async chercherLieu(nom) {
      const r = await fetch(
        "https://geocoding-api.open-meteo.com/v1/search?count=6&language=fr&name=" + encodeURIComponent(nom)
      );
      const d = await r.json();
      return (d.results || []).map((x) => ({
        nom: x.name, detail: [x.admin1, x.country].filter(Boolean).join(", "), lat: x.latitude, lon: x.longitude,
      }));
    },

    async changerLieu(lieu) {
      H.jeu.lieu = { nom: lieu.nom, lat: Math.round(lieu.lat * 100) / 100, lon: Math.round(lieu.lon * 100) / 100 };
      H.jeu.lieuModifieLe = H.maintenant();
      H.d.changer("jeu");
      await H.ciel.chargerMeteo(true);
      H.ciel.appliquer();
    },

    // Met à jour les couleurs du ciel et le mode nuit sur toute la page.
    appliquer() {
      const s = H.ciel.etat();
      const t = teinteCiel(s.soleil.alt);
      const racine = document.documentElement;
      racine.style.setProperty("--ciel-haut", t.haut);
      racine.style.setProperty("--ciel-bas", t.bas);
      // (en automatique, tout passe en sombre dès que le soleil se couche)
      const nuit = H.local.theme === "nuit" || (H.local.theme === "auto" && s.soleil.alt < 0);
      racine.dataset.theme = nuit ? "nuit" : "jour";
      racine.dataset.saison = s.saison;
      racine.dataset.meteo = (s.meteo && s.meteo.type) || "clair";
      H.emettre("ciel", s);
      return s;
    },
  };

  setInterval(() => H.jeu && H.ciel.appliquer(), 60e3);
  setInterval(() => H.jeu && H.ciel.chargerMeteo(), 30 * 60e3);
})();
