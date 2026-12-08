// "Nisi sam" — seminarski.in.rs. Flat-Vector Science style, portrait 720x1280 (rendered at 1080x1920).
// explainer(ctx, W, H, t) is a pure function of t. All times come from WORDS / BEATS / T below.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const cl = H.clamp, lerp = H.lerp;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = H.ease.out, eio = H.ease.inOut, ein = H.ease.in;
  const back = (u, s = 1.5) => { if (u <= 0) return 0; if (u >= 1) return 1; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };
  const FONT = '"Nunito", "Fredoka", sans-serif', HEAD = '"Fredoka", "Nunito", sans-serif';
  const F = (w, px) => `${w} ${px}px ${FONT}`;      // numbers, small text
  const FH = (px, w = 600) => `${w} ${px}px ${HEAD}`; // headlines and labels (brand: Fredoka SemiBold)
  const W0 = 720, H0 = 1280;

  const C = {
    sky0: '#090b2c', sky1: '#18134f', sky2: '#3a1a6c', ink: '#141846',
    teal: ['#a4fbef', '#3ccbdc', '#1d64b0'], orange: ['#ffcc7a', '#ff8d3f', '#d24a2a'], tan: ['#ffe9be', '#ecb676', '#b4723c'],
    yellow: '#ffd23f', pink: '#ff5d8f', red: '#ff3b5c', green: '#38e08e', cyan: '#56e8ff', violet: '#8b5cff',
  };
  // seminarski.in.rs brand
  const BR = { cream: '#FBF6EF', beige: '#F3E6D8', terra: '#C8553D', terraD: '#A94530', brown: '#3B2A20', brownL: '#6B5547', line: '#E6D3C0' };
  const PAL = {
    hero: C.teal, orange: C.orange, tan: C.tan,
    pink: ['#ffc1d8', '#ff5d8f', '#9c2463'], violet: ['#d9ccff', '#8b5cff', '#3b2696'],
    terra: ['#f2ad97', BR.terra, '#7d2c1c'], worry: ['#d4c6f0', '#7a68b8', '#2e2366'], worryR: ['#ffb0bf', '#ff3b5c', '#8a1436'],
  };

  // ================= VOICEOVER: word times (the only source of timing) =================
  const WORDS = [
    [0.00, 0.22, 'je'], [0.22, 0.38, 'l'], [0.38, 0.52, 'znaš'], [0.52, 0.74, 'onaj'], [0.74, 1.18, 'osećaj'], [1.18, 1.62, 'kada'], [1.62, 2.26, 'jednostavno'], [2.26, 2.50, 'ne'], [2.50, 2.74, 'možeš'], [2.74, 2.84, 'da'], [2.84, 2.98, 'se'], [2.98, 3.48, 'opustiš'], [3.48, 3.54, 'u'], [3.54, 4.50, 'izlasku'],
    [4.86, 5.00, 'svi'], [5.00, 5.18, 'oko'], [5.18, 5.46, 'tebe'], [5.46, 6.26, 'srećni'], [6.44, 7.44, 'veseli'], [7.78, 8.00, 'niko'], [8.00, 8.26, 'nikom'], [8.26, 8.44, 'ne'], [8.44, 8.70, 'jebe'], [8.70, 9.10, 'mater'],
    [9.56, 9.92, 'a'], [9.92, 10.12, 'ti'], [10.12, 10.30, 'kao'], [10.30, 10.48, 'na'], [10.48, 11.44, 'iglama'],
    [11.76, 12.28, 'imaš'], [12.28, 12.76, 'hiljadu'], [12.76, 12.90, 'i'], [12.90, 13.08, 'jednu'], [13.08, 13.34, 'brigu'], [13.34, 13.58, 'u'], [13.58, 14.00, 'glavi'],
    [14.32, 14.46, 'pa'], [14.46, 14.62, 'onda'], [14.62, 14.90, 'tako'], [14.90, 15.42, 'nervozan'], [15.42, 15.58, 'i'], [15.58, 15.96, 'pijan'], [15.96, 16.60, 'pretvoriš'], [16.60, 16.88, 'pola'], [16.88, 17.10, 'litre'], [17.10, 17.52, 'rakije'], [17.52, 17.68, 'i'], [17.68, 17.96, '7'], [17.96, 18.26, 'piva'],
    [18.26, 18.44, 'u'], [18.44, 18.64, '3'], [18.64, 19.12, 'krivične'], [19.12, 19.52, 'prijave'],
    [19.52, 20.08, 'i'], [20.08, 20.82, 'polupansion'], [20.82, 21.02, 'u'], [21.02, 21.56, 'najbližoj'], [21.56, 22.16, 'policijskoj'], [22.16, 22.60, 'stanici'],
    [23.54, 23.72, 'ako'], [23.72, 23.80, 'je'], [23.80, 23.96, 'bar'], [24.20, 24.34, 'jedna'], [24.34, 24.48, 'od'], [24.48, 24.90, 'briga'], [24.90, 25.16, 'koje'], [25.16, 25.30, 'te'], [25.30, 25.62, 'more'], [26.08, 26.58, 'seminarski'], [26.58, 26.88, 'rad'],
    [27.42, 27.84, 'dozvoli'], [27.84, 27.98, 'nam'], [27.98, 28.12, 'da'], [28.12, 28.36, 'na'], [28.36, 28.62, 'sebe'], [28.62, 29.08, 'preuzmemo'], [29.08, 29.30, 'taj'], [29.30, 29.68, 'teret'],
    [30.00, 30.82, 'nisi'], [30.82, 31.20, 'sam'],
    [32.08, 32.60, 'www'], [32.60, 33.86, 'seminarski'], [33.86, 34.78, 'in'], [34.78, 36.00, 'rs'],
  ];
  // wd(word, n): the n-th occurrence of a word -> { s, e }
  function wd(word, n = 0) {
    let k = 0;
    for (const w of WORDS) if (w[2] === word) { if (k === n) return { s: w[0], e: w[1] }; k++; }
    throw new Error('no word ' + word + ' #' + n);
  }

  // ================= BEATS: one idea each =================
  const BEATS = [
    { id: 'hook', t0: 0.00, t1: 4.50, screen: 'IZLAZAK (neon) · ?' },
    { id: 'party', t0: 4.86, t1: 9.10, screen: 'srećni · veseli · „j*** mater" (precrtano)' },
    { id: 'needles', t0: 9.56, t1: 11.44, screen: 'na iglama' },
    { id: 'worries', t0: 11.76, t1: 14.00, screen: '1001 briga' },
    { id: 'drinks', t0: 14.32, t1: 18.26, screen: '½ l rakije + 7 piva' },
    { id: 'charges', t0: 18.26, t1: 19.52, screen: '3 krivične prijave' },
    { id: 'station', t0: 19.52, t1: 22.60, screen: 'POLUPANSION ★★★ · POLICIJA' },
    { id: 'seminar', t0: 23.54, t1: 26.88, screen: 'SEMINARSKI RAD' },
    { id: 'lift', t0: 27.42, t1: 29.68, screen: '−1 briga' },
    { id: 'notalone', t0: 30.00, t1: 31.20, screen: 'Nisi sam.' },
    { id: 'url', t0: 32.08, t1: 36.00, screen: 'www.seminarski.in.rs' },
  ];
  const B = Object.fromEntries(BEATS.map((b) => [b.id, b]));
  const DURATION = BEATS[BEATS.length - 1].t1 + 1.0;

  // event times, all derived from BEATS / WORDS
  const T = {
    camDown: [0.1, 2.5], think: wd('opustiš').s, neon: wd('izlasku').s,
    party: B.party.t0, partyCam: [B.hook.t1 - 0.1, B.party.t0 + 0.25], srecni: wd('srećni').s, veseli: wd('veseli').s, niko: wd('niko').s, jebe: wd('jebe').s, partyOut: [B.party.t1 + 0.05, B.party.t1 + 0.35],
    push: [B.needles.t0 - 0.4, B.needles.t0 + 0.5], dim: [B.party.t1 + 0.05, B.needles.t0 + 0.4], needles: wd('iglama').s, needlesOut: [B.needles.t1 + 0.05, B.worries.t0 + 0.1],
    worries: B.worries.t0, ringCam: [B.worries.t0 - 0.3, B.worries.t0 + 0.5], count: [wd('hiljadu').s - 0.1, wd('jednu').s], briga: wd('brigu').s, ringOut: [B.worries.t1 + 0.1, B.drinks.t0 + 0.3],
    tableCam: [B.drinks.t0 - 0.25, B.drinks.t0 + 0.5], nervous: wd('nervozan').s, drunk: wd('pijan').s, bottle: wd('pola').s, rakija: wd('rakije').s, plus: wd('i', 2).s, seven: wd('7').s, piva: wd('piva').s,
    suck: B.charges.t0, three: wd('3').s, krivicne: wd('krivične').s,
    wipe: [B.station.t0, B.station.t0 + 0.5], bars: B.station.t0 + 0.4, polu: wd('polupansion').s, policija: wd('policijskoj').s,
    cellPush: [B.station.t1 + 0.1, B.seminar.t0 - 0.05], ring2: B.seminar.t0, jedna: wd('jedna').s, grow: [wd('briga', 0).s, wd('more').e], sem: wd('seminarski').s, rad: wd('rad').s,
    helpers: [wd('dozvoli').s - 0.15, wd('nam').s + 0.1], pan: [wd('dozvoli').s - 0.1, wd('na', 1).s], lift: [wd('sebe').s, wd('preuzmemo').s + 0.3], teret: wd('teret').s,
    white: [B.lift.t1 - 0.12, B.notalone.t0 - 0.06, B.notalone.t0 + 0.3], nisi: wd('nisi').s, sam: wd('sam').s,
    gather: [B.notalone.t1 + 0.15, B.url.t0 - 0.05], www: wd('www').s, sem2: wd('seminarski', 1).s, in: wd('in').s, rs: wd('rs').s,
  };
  // pop-in that is already visible on the word (leads it by 0.12 s)
  const pop = (t, s, d = 0.35, k = 1.6) => back(seg(t, s - 0.12, s - 0.12 + d), k);

  // ================= reference helpers (from the style) =================
  function rr(x, X, Y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  }
  function glow(x, cx, cy, r, col, a) {
    if (a <= 0 || r <= 0) return;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, H.rgba(col, a)); g.addColorStop(0.35, H.rgba(col, a * 0.4)); g.addColorStop(1, H.rgba(col, 0));
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
  }
  function spark(x, cx, cy, r, col, a) {
    if (a <= 0 || r <= 0) return;
    x.save(); x.globalAlpha *= a; x.fillStyle = col; x.beginPath();
    x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r);
    x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); x.restore();
  }
  function crescent(x, cx, cy, r, dx, dy, fill) {
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
    x.beginPath(); x.rect(cx - r - 2, cy - r - 2, 2 * r + 4, 2 * r + 4); x.arc(cx + dx, cy + dy, r * 1.02, 0, TAU);
    x.fillStyle = fill; x.fill('evenodd'); x.restore();
  }
  function ball(x, cx, cy, r, col, o = {}) {
    if (r <= 0.3) return;
    const la = o.la == null ? -2.25 : o.la, lx = Math.cos(la), ly = Math.sin(la);
    const g = x.createLinearGradient(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r);
    g.addColorStop(0, col[0]); g.addColorStop(0.45, col[1]); g.addColorStop(1, H.rgba(H.mix(col[1], col[2], 0.6)));
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    if (o.inner) { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip(); o.inner(); x.restore(); }
    const sh = o.sh == null ? 0.3 : o.sh;
    crescent(x, cx, cy, r, lx * r * sh, ly * r * sh, H.rgba(col[2], o.sha == null ? 0.5 : o.sha));
    crescent(x, cx, cy, r, lx * r * sh * 2.2, ly * r * sh * 2.2, H.rgba(col[2], (o.sha == null ? 0.5 : o.sha) * 0.45));
    crescent(x, cx, cy, r, -lx * r * 0.075, -ly * r * 0.075, H.rgba(o.rim || '#ffffff', o.rima == null ? 0.42 : o.rima));
  }
  const bez = (P, u) => { const v = 1 - u; return [v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]; };
  function arrow(x, P, prog, col, lw, o = {}) {
    if (prog <= 0) return;
    const n = 48, a = o.a == null ? 1 : o.a;
    x.save(); x.globalAlpha *= a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
    if (o.dots) x.setLineDash([0.01, lw * 1.9]);
    x.beginPath(); const p0 = bez(P, o.from || 0); x.moveTo(p0[0], p0[1]);
    for (let i = 1; i <= n; i++) { const u = (o.from || 0) + ((prog - (o.from || 0)) * i) / n; const p = bez(P, u); x.lineTo(p[0], p[1]); }
    x.stroke(); x.setLineDash([]);
    if (o.head !== false && prog > 0.08) {
      const e = bez(P, prog), e0 = bez(P, prog - 0.02), ang = Math.atan2(e[1] - e0[1], e[0] - e0[0]), hs = lw * 1.5 * cl(prog * 5);
      x.translate(e[0], e[1]); x.rotate(ang); x.beginPath(); x.moveTo(hs * 1.1, 0); x.lineTo(-hs * 0.8, hs); x.lineTo(-hs * 0.8, -hs); x.closePath();
      x.lineWidth = lw * 0.7; x.fill(); x.stroke();
    }
    x.restore();
  }
  // Fredoka has no ć/č/Ć/Č/đ glyphs (the browser would fall back to another font for them), so headline text
  // draws the base letter in Fredoka and the diacritic as a rounded stroke of the same weight.
  const DIA = { 'ć': ['c', 'acute'], 'č': ['c', 'caron'], 'Ć': ['C', 'acute'], 'Č': ['C', 'caron'], 'đ': ['d', 'bar'] };
  function headFill(x, s, X, Y, px) {
    if (!/[ćčĆČđ]/.test(s)) { x.fillText(s, X, Y); return; }
    const base = s.replace(/[ćčĆČđ]/g, (ch) => DIA[ch][0]), W = x.measureText(base).width, al = x.textAlign;
    const x0 = al === 'center' ? X - W / 2 : al === 'right' || al === 'end' ? X - W : X;
    x.save(); x.textAlign = 'left'; x.fillText(base, x0, Y);
    x.strokeStyle = x.fillStyle; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = px * 0.085;
    [...s].forEach((ch, i) => {
      if (!DIA[ch]) return;
      const pre = x.measureText(base.slice(0, i)).width, m = x.measureText(base[i]), cx = x0 + pre + m.width / 2, top = Y - m.actualBoundingBoxAscent;
      const kind = DIA[ch][1], ay = top - px * 0.14;
      x.beginPath();
      if (kind === 'acute') { x.moveTo(cx - px * 0.045, ay + px * 0.055); x.lineTo(cx + px * 0.075, ay - px * 0.065); }
      else if (kind === 'caron') { x.moveTo(cx - px * 0.1, ay - px * 0.055); x.lineTo(cx, ay + px * 0.045); x.lineTo(cx + px * 0.1, ay - px * 0.055); }
      else { const by = top + px * 0.16; x.moveTo(cx + px * 0.06, by); x.lineTo(cx + px * 0.36, by); }
      x.stroke();
    });
    x.restore();
  }
  // flat text with a darker offset "long shadow" (o.font: 'head' for Fredoka; o.shadow:false on the cream scenes)
  function text(x, s, cx, cy, px, col, o = {}) {
    x.save(); x.font = o.font === 'head' ? FH(px, o.w || 600) : F(o.w || 900, px); x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
    x.globalAlpha *= o.a == null ? 1 : o.a;
    const put = o.font === 'head' ? (X, Y) => headFill(x, s, X, Y, px) : (X, Y) => x.fillText(s, X, Y);
    if (o.shadow !== false) { x.fillStyle = o.shadow || 'rgba(10,8,46,0.55)'; put(cx + px * 0.03, cy + px * 0.07); }
    x.fillStyle = col; put(cx, cy); x.restore();
  }
  function pill(x, cx, cy, s, px, o = {}) {
    const sc = o.s == null ? 1 : o.s, a = o.a == null ? 1 : o.a;
    if (sc <= 0.01 || a <= 0.01) return;
    x.save(); x.font = FH(px, 600);
    const tw = x.measureText(s.replace(/[ćčĆČđ]/g, (ch) => DIA[ch][0])).width, w = tw + px * 1.15, h = px * 1.6;
    x.translate(cx, cy); x.scale(sc, sc); x.globalAlpha *= a;
    if (!o.flat) { x.fillStyle = 'rgba(10,8,46,0.4)'; rr(x, -w / 2, -h / 2 + px * 0.2, w, h, h / 2); x.fill(); }
    x.fillStyle = o.bg || '#ffffff';
    if (o.ptr) { x.beginPath(); x.moveTo(-px * 0.35, h / 2 - 2); x.lineTo(0, h / 2 + px * 0.45); x.lineTo(px * 0.35, h / 2 - 2); x.fill(); }
    rr(x, -w / 2, -h / 2, w, h, h / 2); x.fill();
    if (!o.flat) { x.fillStyle = 'rgba(255,255,255,0.35)'; rr(x, -w / 2 + h * 0.25, -h / 2 + h * 0.12, w - h * 0.5, h * 0.16, h * 0.08); x.fill(); }
    x.fillStyle = o.fg || C.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; headFill(x, s, 0, px * 0.04, px);
    x.restore();
    return w;
  }
  function burst(x, cx, cy, age, seed, spread, cols) {
    if (age < 0 || age > 1.4) return;
    const r = H.rng(seed);
    for (let i = 0; i < 18; i++) {
      const a = r.range(0, TAU), d = (spread || 300) * r.range(0.45, 1) * eo(cl(age / 0.9)), sz = r.range(7, 16) * (1 - cl(age / 1.4));
      spark(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, sz, r.pick(cols || ['#ffffff', '#ffe28a', '#9ff7ff', '#ffb0d0']), 1);
    }
  }
  function badge(x, cx, cy, r, ok, s) {
    if (s <= 0.01) return;
    x.save(); x.translate(cx, cy); x.scale(s, s);
    glow(x, 0, 0, r * 2.4, ok ? C.green : C.red, 0.45);
    ball(x, 0, 0, r, ok ? ['#9fffc8', C.green, '#178a5a'] : ['#ff9aa8', C.red, '#9c1638'], { sha: 0.4 });
    x.strokeStyle = '#ffffff'; x.lineWidth = r * 0.26; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
    if (ok) { x.moveTo(-r * 0.42, 0); x.lineTo(-r * 0.1, r * 0.32); x.lineTo(r * 0.45, -r * 0.3); }
    else { x.moveTo(-r * 0.34, -r * 0.34); x.lineTo(r * 0.34, r * 0.34); x.moveTo(r * 0.34, -r * 0.34); x.lineTo(-r * 0.34, r * 0.34); }
    x.stroke(); x.restore();
  }

  // ---------- sky (portrait): gradient, nebula glows, parallax stars and sparkles ----------
  let STARS = null;
  function stars() {
    if (STARS) return STARS;
    const r = H.rng(77), a = [], sp = [];
    for (let i = 0; i < 560; i++) a.push({ x: r.range(0, 1120), y: r.range(0, 1680), d: r.pick([0.15, 0.3, 0.3, 0.55, 1]), s: r.range(0.6, 2.0), ph: r.range(0, TAU), sp: r.range(0.8, 2.6), c: r.pick(['#ffffff', '#cfe4ff', '#ffe9c7', '#dccbff']) });
    for (let i = 0; i < 14; i++) sp.push({ x: r.range(0, 1120), y: r.range(0, 1680), d: r.range(0.3, 0.9), s: r.range(6, 13), ph: r.range(0, TAU) });
    STARS = { a, sp }; return STARS;
  }
  function sky(x, W, H_, t, cam = {}) {
    const px = cam.x || 0, py = cam.y || 0, lz = Math.log(cam.z || 1);
    const g = x.createLinearGradient(0, 0, W * 0.4, H_);
    g.addColorStop(0, C.sky0); g.addColorStop(0.5, C.sky1); g.addColorStop(1, C.sky2);
    x.fillStyle = g; x.fillRect(0, 0, W, H_);
    glow(x, W * 0.9, H_ * 0.1, 640, '#7b34c6', 0.34);
    glow(x, W * 0.0, H_ * 0.8, 600, '#2448b4', 0.4);
    glow(x, W * 0.5, H_ * 0.45, 480, '#4a2a9c', 0.16);
    const S = stars();
    const place = (s) => {
      const k = Math.exp(lz * s.d * 0.6);
      const sx = (((s.x - px * s.d) % 1120) + 1120) % 1120 - 200, sy = (((s.y - py * s.d) % 1680) + 1680) % 1680 - 200;
      return [(sx - 360) * k + 360, (sy - 640) * k + 640];
    };
    for (const s of S.a) {
      const [sx, sy] = place(s);
      if (sx < -4 || sx > W + 4 || sy < -4 || sy > H_ + 4) continue;
      x.globalAlpha = (0.55 + 0.45 * Math.sin(t * s.sp + s.ph)) * (0.45 + s.d * 0.55);
      x.fillStyle = s.c; x.beginPath(); x.arc(sx, sy, s.s * (0.7 + 0.35 * s.d), 0, TAU); x.fill();
    }
    x.globalAlpha = 1;
    for (const s of S.sp) {
      const [sx, sy] = place(s); const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + s.ph);
      glow(x, sx, sy, s.s * 2.2, '#bfa8ff', 0.25 * tw);
      spark(x, sx, sy, s.s * tw, '#ffffff', 0.9);
    }
  }
  // the moon (reference "moon" planet: flat ball with craters + rim)
  function moon(x, cx, cy, r) {
    glow(x, cx, cy, r * 2.6, '#cfc8ff', 0.28);
    ball(x, cx, cy, r, ['#f4f2ff', '#bdb8e8', '#4a3f8c'], {
      sh: 0.34, sha: 0.55, rima: 0.35,
      inner: () => { const q = H.rng(5); for (let i = 0; i < 5; i++) { const a = q.range(0, TAU), d = q.range(0.1, 0.65) * r, cr = q.range(0.1, 0.2) * r, qx = cx + Math.cos(a) * d, qy = cy + Math.sin(a) * d; x.fillStyle = 'rgba(80,66,150,0.38)'; x.beginPath(); x.arc(qx, qy, cr, 0, TAU); x.fill(); crescent(x, qx, qy, cr, -cr * 0.3, -cr * 0.3, 'rgba(255,255,255,0.3)'); } },
    });
  }

  // ---------- print finish: fine animated grain + soft static mottling (overlay) ----------
  let GRAIN = null;
  function grainTex() {
    if (GRAIN) return GRAIN;
    const S = 256, tile = H.layer(S, S), tc = tile.getContext('2d'), img = tc.createImageData(S, S), d = img.data, r = H.rng(4242);
    for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 92; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    tc.putImageData(img, 0, 0);
    const MW = 180, MH = 320, mot = H.layer(MW, MH), mc = mot.getContext('2d'), mi = mc.createImageData(MW, MH), md = mi.data, nz = H.makeNoise(88);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const v = 128 + nz.fbm2(x * 0.035, y * 0.035, 4) * 70 + nz.n2(x * 0.22, y * 0.22) * 14, k = (y * MW + x) * 4; md[k] = md[k + 1] = md[k + 2] = v; md[k + 3] = 255; }
    mc.putImageData(mi, 0, 0);
    GRAIN = { tile, mot };
    return GRAIN;
  }
  function finish(x, W, H_, t) {
    const G = grainTex(), f = Math.floor(t * 24);
    x.save(); x.globalCompositeOperation = 'overlay';
    x.globalAlpha = 0.12; x.imageSmoothingEnabled = true; x.drawImage(G.mot, 0, 0, W, H_);
    const pat = x.createPattern(G.tile, 'repeat'); pat.setTransform(new DOMMatrix().translateSelf((f * 73) % 256, (f * 151) % 256));
    x.globalAlpha = 0.09; x.fillStyle = pat; x.fillRect(0, 0, W, H_);
    x.restore();
  }

  // ---------- eyes ----------
  function eye(x, ex, ey, er, o) {
    const look = o.look || [0, 0];
    const bl = 1 - 0.92 * (o.blink || 0);
    x.save(); x.translate(ex, ey); x.scale(1, bl);
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, er, 0, TAU); x.fill();
    const pr = er * (o.worry ? 0.5 : 0.56);
    const px = look[0] * er * 0.36, py = look[1] * er * 0.36;
    x.fillStyle = '#141638'; x.beginPath(); x.arc(px, py, pr, 0, TAU); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(px - pr * 0.35, py - pr * 0.4, pr * 0.32, 0, TAU); x.fill();
    x.beginPath(); x.arc(px + pr * 0.35, py + pr * 0.35, pr * 0.13, 0, TAU); x.fill();
    x.restore();
  }
  const blinkAt = (t, ph) => { const u = (t + ph) % 3.3; return u < 0.14 ? Math.sin((u / 0.14) * Math.PI) : 0; };

  // ================= new props for this story =================
  // round big-eyed character. o: t, mood (neutral|happy|worry|sad|dizzy), look, blink, arms [l,r] (0 = down, PI = up),
  // hold [fnL, fnR](hx, hy) drawn in the hand, squash 0..1, rot, sweat, blush, legs
  function blob(x, cx, cy, r, pal, o = {}) {
    if (r < 1) return;
    const t = o.t || 0, mood = o.mood || 'neutral', sq = o.squash || 0;
    x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(1 + sq * 0.22, 1 - sq * 0.22);
    const dark = H.rgba(H.mix(pal[1], pal[2], 0.55));
    x.lineCap = 'round';
    if (o.legs !== false) for (const sd of [-1, 1]) {
      const fx = sd * r * (0.42 + (o.spread || 0)), fy = r * 1.16;
      x.strokeStyle = dark; x.lineWidth = r * 0.2; x.beginPath(); x.moveTo(sd * r * 0.34, r * 0.7); x.lineTo(fx, fy); x.stroke();
      x.fillStyle = dark; x.beginPath(); x.ellipse(fx + sd * r * 0.07, fy + r * 0.03, r * 0.19, r * 0.11, 0, 0, TAU); x.fill();
    }
    const arms = o.arms || [0.4, 0.4], hands = [];
    [-1, 1].forEach((sd, i) => {
      const a = arms[i], sx = sd * r * 0.84, sy = r * 0.14, L = r * 0.6;
      const ex = sx + sd * Math.sin(a) * L, ey = sy + Math.cos(a) * L;
      x.strokeStyle = dark; x.lineWidth = r * 0.2; x.beginPath(); x.moveTo(sx * 0.9, sy); x.lineTo(ex, ey); x.stroke();
      hands.push([ex, ey]);
    });
    ball(x, 0, 0, r, pal, { sha: 0.45, inner: () => { x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.ellipse(0, r * 0.5, r * 0.52, r * 0.3, 0, 0, TAU); x.fill(); } });
    hands.forEach(([hx, hy], i) => { ball(x, hx, hy, r * 0.16, pal, { sha: 0.4 }); if (o.hold && o.hold[i]) o.hold[i](hx, hy); });
    // cheeks
    const bl = o.blush == null ? (mood === 'happy' ? 0.5 : 0) : o.blush;
    if (bl > 0) for (const sd of [-1, 1]) { x.fillStyle = H.rgba('#ff5d8f', 0.45 * bl); x.beginPath(); x.ellipse(sd * r * 0.56, r * 0.2, r * 0.15, r * 0.09, 0, 0, TAU); x.fill(); }
    // eyes
    const er = r * 0.27, ey = -r * 0.1;
    for (const sd of [-1, 1]) {
      const ex = sd * r * 0.35;
      if (mood === 'happy') {
        x.strokeStyle = C.ink; x.lineWidth = er * 0.4; x.beginPath(); x.arc(ex, ey + er * 0.35, er * 0.62, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
      } else if (mood === 'dizzy') {
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(ex, ey, er, 0, TAU); x.fill();
        x.strokeStyle = '#141638'; x.lineWidth = er * 0.16; x.beginPath();
        const rot = t * 7 * sd;
        for (let k = 0; k <= 40; k++) { const u = k / 40, a = u * 2.6 * TAU + rot, rd = er * 0.82 * u; const qx = ex + Math.cos(a) * rd, qy = ey + Math.sin(a) * rd; k ? x.lineTo(qx, qy) : x.moveTo(qx, qy); }
        x.stroke();
      } else eye(x, ex, ey, er, { look: o.look, blink: o.blink, worry: mood === 'worry' || mood === 'sad' });
    }
    if (mood === 'worry' || mood === 'sad') {
      x.strokeStyle = H.rgba(pal[2]); x.lineWidth = r * 0.07;
      for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * r * 0.55, ey - er * 1.12); x.lineTo(sd * r * 0.17, ey - er * 1.5); x.stroke(); }
    }
    // mouth
    const my = r * 0.36; x.strokeStyle = '#3a1030'; x.lineWidth = r * 0.06; x.beginPath();
    if (mood === 'happy') {
      x.fillStyle = '#3a1030'; x.beginPath(); x.arc(0, my - r * 0.08, r * 0.19, 0.05 * Math.PI, 0.95 * Math.PI); x.closePath(); x.fill();
      x.fillStyle = '#ff6f8e'; x.beginPath(); x.ellipse(0, my + r * 0.04, r * 0.09, r * 0.05, 0, 0, TAU); x.fill();
    } else if (mood === 'worry' || mood === 'dizzy') {
      const ww = r * (mood === 'dizzy' ? 0.2 : 0.15);
      x.moveTo(-ww, my); x.quadraticCurveTo(-ww / 2, my - r * 0.06, 0, my); x.quadraticCurveTo(ww / 2, my + r * 0.06, ww, my); x.stroke();
    } else if (mood === 'sad') { x.arc(0, my + r * 0.1, r * 0.13, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); }
    else { x.moveTo(-r * 0.08, my); x.lineTo(r * 0.08, my); x.stroke(); }
    // sweat drop
    if ((o.sweat || 0) > 0) {
      const sx = r * 0.82, sy = -r * 0.42 + ((t * 40) % (r * 0.3));
      x.save(); x.globalAlpha *= cl(o.sweat); x.fillStyle = '#7fe6ff';
      x.beginPath(); x.moveTo(sx, sy - r * 0.18); x.quadraticCurveTo(sx + r * 0.1, sy, sx, sy + r * 0.07); x.quadraticCurveTo(sx - r * 0.1, sy, sx, sy - r * 0.18); x.fill(); x.restore();
    }
    x.restore();
  }
  // beer mug, bottom-centred
  function mug(x, cx, by, s, a = 1) {
    if (s <= 0.01 || a <= 0.01) return;
    const w = 34 * s, h = 50 * s; x.save(); x.globalAlpha *= a;
    x.strokeStyle = 'rgba(225,238,255,0.8)'; x.lineWidth = 7 * s; x.beginPath(); x.ellipse(cx + w / 2, by - h * 0.5, 10 * s, 13 * s, 0, -Math.PI / 2, Math.PI / 2); x.stroke();
    const g = x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, '#ffe680'); g.addColorStop(0.5, '#ffb52e'); g.addColorStop(1, '#d9771a');
    x.fillStyle = g; rr(x, cx - w / 2, by - h, w, h, 6 * s); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.4)'; rr(x, cx - w / 2 + 5 * s, by - h + 10 * s, 5 * s, h - 18 * s, 2.5 * s); x.fill();
    x.fillStyle = 'rgba(255,245,200,0.7)'; for (const [bx, byy] of [[0.2, 0.6], [-0.1, 0.35], [0.05, 0.8]]) { x.beginPath(); x.arc(cx + bx * w, by - byy * h, 2 * s, 0, TAU); x.fill(); }
    x.fillStyle = '#fff8e8'; rr(x, cx - w / 2 - 2 * s, by - h - 6 * s, w + 4 * s, 12 * s, 6 * s); x.fill();
    for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx - w / 2 + (k + 0.5) * w / 3, by - h - 6 * s, 7 * s, 0, TAU); x.fill(); }
    x.restore();
  }
  // half-litre rakija bottle (clear glass, golden šljivovica), bottom-centred
  function bottle(x, cx, by, s, a = 1) {
    if (s <= 0.01 || a <= 0.01) return;
    x.save(); x.globalAlpha *= a; x.translate(cx, by); x.scale(s, s);
    const bw = 50, bh = 92, nw = 17, nh = 44;
    const body = () => { x.beginPath(); x.moveTo(-bw / 2, -10); x.lineTo(-bw / 2, -bh + 14); x.quadraticCurveTo(-bw / 2, -bh, -nw / 2, -bh - 12); x.lineTo(-nw / 2, -bh - nh); x.lineTo(nw / 2, -bh - nh); x.lineTo(nw / 2, -bh - 12); x.quadraticCurveTo(bw / 2, -bh, bw / 2, -bh + 14); x.lineTo(bw / 2, -10); x.quadraticCurveTo(bw / 2, 0, bw / 2 - 10, 0); x.lineTo(-bw / 2 + 10, 0); x.quadraticCurveTo(-bw / 2, 0, -bw / 2, -10); x.closePath(); };
    glow(x, 0, -50, 90, '#ffd27a', 0.25);
    body(); x.fillStyle = 'rgba(215,236,255,0.32)'; x.fill();
    x.save(); body(); x.clip();
    const lg = x.createLinearGradient(-bw / 2, 0, bw / 2, 0); lg.addColorStop(0, '#fff0b0'); lg.addColorStop(0.5, '#f5c04a'); lg.addColorStop(1, '#c98320');
    x.fillStyle = lg; x.fillRect(-bw, -bh * 0.78, bw * 2, bh);
    x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(-bw, -bh * 0.78, bw * 2, 3);
    x.restore();
    x.fillStyle = '#fff3dc'; rr(x, -bw / 2 + 5, -62, bw - 10, 34, 6); x.fill();
    ball(x, 0, -45, 9, ['#d9ccff', '#8b5cff', '#3b2696'], { sha: 0.4 }); // plum on the label
    x.fillStyle = '#4f8a3a'; x.beginPath(); x.ellipse(5, -55, 5, 2.5, -0.5, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.55)'; rr(x, -bw / 2 + 6, -bh + 16, 6, bh - 30, 3); x.fill();
    x.fillStyle = '#c0392b'; rr(x, -nw / 2 - 2, -bh - nh - 10, nw + 4, 14, 4); x.fill();
    x.restore();
  }
  // sewing needle with red thread; tip at (tx,ty), pointing along ang
  function needle(x, tx, ty, ang, len, s) {
    x.save(); x.translate(tx, ty); x.rotate(ang);
    const w = 12 * s;
    const g = x.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#c3cbea'); g.addColorStop(1, '#5a628f');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(-len * 0.25, -w / 2); x.lineTo(-len + w / 2, -w / 2); x.arc(-len + w / 2, 0, w / 2, -Math.PI / 2, Math.PI / 2, true); x.lineTo(-len * 0.25, w / 2); x.closePath(); x.fill();
    x.fillStyle = '#1a1f55'; x.beginPath(); x.ellipse(-len + w * 1.7, 0, w * 0.9, w * 0.2, 0, 0, TAU); x.fill();
    x.strokeStyle = C.red; x.lineWidth = 4 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(-len + w * 1.7, 0); x.bezierCurveTo(-len - 20 * s, -34 * s, -len - 50 * s, 28 * s, -len - 76 * s, -6 * s); x.stroke();
    x.restore();
  }
  function heart(x, cx, cy, s, col, a) {
    if (s <= 0.01 || a <= 0.01) return;
    x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.scale(s / 20, s / 20); x.fillStyle = col;
    x.beginPath(); x.moveTo(0, 12); x.bezierCurveTo(-24, -4, -13, -24, 0, -11); x.bezierCurveTo(13, -24, 24, -4, 0, 12); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.ellipse(-8, -10, 4, 2.5, -0.6, 0, TAU); x.fill();
    x.restore();
  }
  function star5(x, cx, cy, r, col) {
    x.fillStyle = col; x.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rd = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rd, cy + Math.sin(a) * rd); }
    x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * 0.25; x.strokeStyle = col; x.fill(); x.stroke();
  }
  // a police report sheet with a red stamp
  function doc(x, cx, cy, w, h, rot, s, a = 1) {
    if (s <= 0.01 || a <= 0.01) return;
    x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.rotate(rot); x.scale(s, s);
    x.fillStyle = 'rgba(10,8,46,0.4)'; rr(x, -w / 2 + 6, -h / 2 + 10, w, h, 12); x.fill();
    const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dfe3ff');
    x.fillStyle = g; rr(x, -w / 2, -h / 2, w, h, 12); x.fill();
    x.fillStyle = '#c9cff5'; x.beginPath(); x.moveTo(w / 2 - 30, -h / 2); x.lineTo(w / 2, -h / 2 + 30); x.lineTo(w / 2 - 30, -h / 2 + 30); x.closePath(); x.fill();
    x.fillStyle = '#9aa3d8'; rr(x, -w / 2 + 16, -h / 2 + 18, w * 0.5, 9, 4.5); x.fill();
    for (let i = 0; i < 4; i++) { x.fillStyle = '#c3c9ee'; rr(x, -w / 2 + 16, -h / 2 + 44 + i * 18, w - 32 - (i % 2) * 24, 7, 3.5); x.fill(); }
    x.save(); x.translate(0, h * 0.24); x.rotate(-0.22); x.strokeStyle = C.red; x.lineWidth = 5; rr(x, -w * 0.38, -17, w * 0.76, 34, 8); x.stroke();
    x.fillStyle = C.red; x.font = FH(17, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PRIJAVA', 0, 1); x.restore();
    x.restore();
  }
  // the seminar paper stack (brand beige / cream / brown). bottom-centred at (cx,by)
  function stack(x, cx, by, s, a = 1) {
    if (s <= 0.01 || a <= 0.01) return;
    const w = 330, h = 205;
    x.save(); x.globalAlpha *= a; x.translate(cx, by); x.scale(s, s);
    glow(x, 0, -h / 2, 300, BR.terra, 0.25);
    for (let k = 5; k >= 1; k--) { x.fillStyle = k % 2 ? BR.beige : '#efe0cf'; rr(x, -w / 2 + k * 5, -h - k * 6, w, h, 14); x.fill(); x.fillStyle = BR.line; x.fillRect(-w / 2 + k * 5 + 12, -h - k * 6 + h - 3, w - 24, 3); }
    x.fillStyle = BR.cream; rr(x, -w / 2, -h, w, h, 14); x.fill();
    x.fillStyle = BR.terra; rr(x, -w / 2, -h, w, 30, 14); x.fill(); x.fillRect(-w / 2, -h + 16, w, 14);
    x.fillStyle = BR.brown; x.font = FH(46, 600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SEMINARSKI', 0, -h + 86);
    x.fillStyle = BR.terra; x.font = FH(58, 600); x.fillText('RAD', 0, -h + 146);
    x.fillStyle = BR.line; rr(x, -60, -h + 178, 120, 8, 4); x.fill();
    // binder clip
    x.fillStyle = BR.brown; rr(x, -34, -h - 14, 68, 26, 6); x.fill();
    x.strokeStyle = BR.brownL; x.lineWidth = 5; x.beginPath(); x.moveTo(-20, -h - 14); x.lineTo(-26, -h - 36); x.lineTo(26, -h - 36); x.lineTo(20, -h - 14); x.stroke();
    x.restore();
  }
  function disco(x, cx, cy, r, t) {
    glow(x, cx, cy, r * 3.2, '#cfd8ff', 0.3);
    x.strokeStyle = 'rgba(200,210,255,0.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx, cy - r - 70); x.stroke();
    ball(x, cx, cy, r, ['#ffffff', '#aab4e0', '#3c4382'], { sha: 0.45, inner: () => {
      const n = 8, cs = (2 * r) / n, sh = Math.floor(t * 6);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const v = Math.sin((i + sh) * 12.9898 + j * 78.233) * 43758.5453, h = v - Math.floor(v);
        x.fillStyle = h > 0.8 ? 'rgba(255,255,255,0.9)' : h > 0.5 ? 'rgba(220,230,255,0.35)' : 'rgba(60,70,140,0.25)';
        x.fillRect(cx - r + i * cs + 1, cy - r + j * cs + 1, cs - 2, cs - 2);
      }
    } });
    for (let i = 0; i < 4; i++) { const a = t * 1.3 + i * 1.6, tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); spark(x, cx + Math.cos(a) * r * 1.7, cy + Math.sin(a) * r * 1.1, 9 * tw, '#ffffff', 0.9); }
  }
  // the scene-change wipe: a giant police-light dome sweeping past the camera
  function sirenDome(x, cx, cy, r, t) {
    const fl = 0.5 + 0.5 * Math.sin(t * 30);
    glow(x, cx - r * 0.4, cy, r * 1.7, C.red, 0.35 * fl + 0.2);
    glow(x, cx + r * 0.4, cy, r * 1.7, '#2f7bff', 0.35 * (1 - fl) + 0.2);
    ball(x, cx, cy, r, ['#ff9aa8', C.red, '#8a1030'], { sha: 0.4, inner: () => {
      const g = x.createLinearGradient(cx, cy - r, cx + r, cy + r); g.addColorStop(0, '#9fd8ff'); g.addColorStop(0.45, '#2f7bff'); g.addColorStop(1, '#13307a');
      x.fillStyle = g; x.fillRect(cx, cy - r, r, 2 * r);
      x.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = -3; k <= 3; k++) x.fillRect(cx - r, cy + k * r * 0.26, 2 * r, r * 0.05);
    } });
  }

  // ================= SCENE 1: splav (river club) at night =================
  let SKYLINE = null;
  function skyline() {
    if (SKYLINE) return SKYLINE;
    const L = H.layer(1500, 280), c = L.getContext('2d'), r = H.rng(12);
    for (const [col, hmin, hmax, wy] of [['#2a2170', 90, 230, 0.5], ['#1b1652', 40, 150, 0.75]]) {
      let xx = 0;
      while (xx < 1500) {
        const w = r.range(44, 120), h = r.range(hmin, hmax);
        c.fillStyle = col; c.fillRect(xx, 280 - h, w - 3, h);
        if (r.chance(0.25)) { c.beginPath(); c.arc(xx + w / 2, 280 - h, (w - 3) / 2, Math.PI, 0); c.fill(); }
        for (let yy = 280 - h + 12; yy < 262; yy += 17) for (let wx = xx + 8; wx < xx + w - 14; wx += 14) if (r.chance(0.28)) { c.fillStyle = r.pick(['#ffd98a', '#ffe9c7', '#ff9fd0']); c.globalAlpha = wy * r.range(0.5, 1); c.fillRect(wx, yy, 6, 8); c.globalAlpha = 1; }
        xx += w;
      }
    }
    SKYLINE = L; return L;
  }
  let REFL = null;
  function river(x, y0, y1, t) {
    const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#2a1d6c'); g.addColorStop(1, '#0a0a2c');
    x.fillStyle = g; x.fillRect(-400, y0, 1520, y1 - y0);
    if (!REFL) { const r = H.rng(21); REFL = []; for (let i = 0; i < 46; i++) REFL.push({ x: r.range(-300, 1020), y: r.range(0, 1), l: r.range(20, 80), c: r.pick(['#ffd98a', '#ff9fd0', '#9ff7ff', '#ffe9c7']), ph: r.range(0, TAU) }); }
    x.lineCap = 'round';
    for (const q of REFL) { x.strokeStyle = H.rgba(q.c, 0.35); x.lineWidth = 4; const yy = y0 + 12 + q.y * (y1 - y0 - 20), xx = q.x + Math.sin(t * 1.4 + q.ph) * 8; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + q.l, yy); x.stroke(); }
  }
  const HERO = [360, 792], HR = 88;
  const DANCERS = [
    { x: 128, y: 792, r: 52, pal: 'orange', ph: 0.0, hold: 1 }, { x: 240, y: 770, r: 45, pal: 'pink', ph: 1.3, hold: 0 },
    { x: 480, y: 770, r: 46, pal: 'violet', ph: 2.1, hold: 1 }, { x: 592, y: 792, r: 54, pal: 'tan', ph: 0.6, hold: 0 },
  ];
  const MUGS = [[318, 866, 0.85], [368, 866, 0.85], [418, 866, 0.85], [468, 866, 0.85], [343, 880, 0.95], [393, 880, 0.95], [443, 880, 0.95]];
  const BOTTLE = [240, 880];
  function camSplav(t) {
    const p0 = eio(seg(t, T.camDown[0], T.camDown[1]));
    let fy = lerp(-90, 620, p0), s = lerp(1, 1.1, p0);
    const p2 = eio(seg(t, T.partyCam[0], T.partyCam[1])); fy = lerp(fy, 775, p2); s = lerp(s, 1.35, p2);
    const p3 = eio(seg(t, T.push[0], T.push[1])); fy = lerp(fy, 780, p3); s = lerp(s, 1.55, p3);
    const p4 = eio(seg(t, T.ringCam[0], T.ringCam[1])); fy = lerp(fy, 740, p4); s = lerp(s, 1.35, p4);
    const p5 = eio(seg(t, T.tableCam[0], T.tableCam[1])); fy = lerp(fy, 800, p5); s = lerp(s, 1.45, p5);
    return { fx: 360, fy, s };
  }
  const toScr = (cam, wx, wy) => [360 + (wx - cam.fx) * cam.s, 640 + (wy - cam.fy) * cam.s];

  // worries orbiting a head (the "ring" of the ringed-planet look). returns orbs with depth
  const NW = 22;
  function orbs(t, cx, cy, t0, outT, skip) {
    const a = [];
    for (let i = 0; i < NW; i++) {
      if (skip === i) continue;
      const ang = (i / NW) * TAU + t * 0.7, tilt = -0.1;
      const ox = Math.cos(ang) * 178, oy = Math.sin(ang) * 46;
      const rx = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt), ry = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);
      const u = eo(seg(t, t0 + i * 0.045, t0 + i * 0.045 + 0.45));
      let px = lerp(cx, rx, u), py = lerp(cy + 10, ry, u), r = 17 * back(seg(t, t0 + i * 0.045, t0 + i * 0.045 + 0.35));
      if (outT) { const v = eio(seg(t, outT[0] + i * 0.008, outT[1])); px = lerp(px, cx, v); py = lerp(py, cy + 10, v); r *= 1 - v; }
      if (r > 0.5) a.push({ i, x: px, y: py, r, front: Math.sin(ang) > 0 });
    }
    return a;
  }
  function orb(x, o, dim = 0) {
    x.save(); x.globalAlpha *= 1 - dim * 0.6;
    ball(x, o.x, o.y, o.r, o.i % 3 === 0 ? PAL.worryR : PAL.worry, { sha: 0.45 });
    text(x, o.i % 2 ? '!' : '?', o.x, o.y + o.r * 0.05, o.r * 1.25, '#ffffff', { shadow: 'rgba(0,0,0,0)' });
    x.restore();
  }

  function splav(x, W, H_, t) {
    const cam = camSplav(t);
    sky(x, W, H_, t, { x: t * 8, y: (cam.fy - 700) * 0.35 });
    moon(x, 560, 170 - (cam.fy - 700) * 0.5, 48);
    x.save(); x.translate(360, 640); x.scale(cam.s, cam.s); x.translate(-cam.fx, -cam.fy);
    x.drawImage(skyline(), -390, 400);
    river(x, 678, 1500, t);
    // deck
    const dg = x.createLinearGradient(0, 860, 0, 960); dg.addColorStop(0, '#5a3570'); dg.addColorStop(1, '#3a2152');
    x.fillStyle = dg; x.fillRect(-400, 860, 1520, 100);
    x.strokeStyle = 'rgba(255,220,240,0.08)'; x.lineWidth = 3; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(-400, 872 + k * 20); x.lineTo(1120, 872 + k * 20); x.stroke(); }
    x.fillStyle = '#25163c'; x.fillRect(-400, 960, 1520, 50);
    x.fillStyle = 'rgba(255,190,230,0.12)'; x.fillRect(-400, 960, 1520, 5);
    // poles + canopy beam
    for (const px of [24, 696]) { const pg = x.createLinearGradient(px - 10, 0, px + 10, 0); pg.addColorStop(0, '#6c4a9a'); pg.addColorStop(1, '#2c1b4c'); x.fillStyle = pg; rr(x, px - 10, 380, 20, 520, 8); x.fill(); }
    x.fillStyle = '#3a2560'; rr(x, -60, 368, 840, 30, 12); x.fill(); x.fillStyle = 'rgba(200,170,255,0.25)'; rr(x, -50, 371, 820, 6, 3); x.fill();
    // string lights
    for (const [y0, sag, ph] of [[392, 80, 0], [392, 120, 1.5]]) {
      x.strokeStyle = 'rgba(30,20,60,0.9)'; x.lineWidth = 2.5; x.beginPath();
      for (let k = 0; k <= 30; k++) { const u = k / 30, xx = lerp(-40, 760, u), yy = y0 + sag * 4 * u * (1 - u); k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();
      for (let k = 1; k < 16; k++) { const u = k / 16, xx = lerp(-40, 760, u), yy = y0 + sag * 4 * u * (1 - u) + 9, col = ['#ffd23f', '#ff8fb8', '#9ff7ff', '#ffb26a'][(k + (ph ? 2 : 0)) % 4], tw = 0.7 + 0.3 * Math.sin(t * 3 + k * 1.7 + ph); glow(x, xx, yy, 30, col, 0.45 * tw); x.fillStyle = col; x.beginPath(); x.arc(xx, yy, 6, 0, TAU); x.fill(); }
    }
    // neon sign IZLAZAK on the roof: unlit tubes, flickers on as the word lands
    {
      const on = seg(t, T.neon - 0.12, T.neon + 0.3), fl = on <= 0 ? 0 : on >= 1 ? 1 : [0.2, 1, 0.1, 1, 0.5, 1][Math.floor(on * 6)];
      x.fillStyle = '#1d1240'; rr(x, 170, 272, 380, 92, 22); x.fill(); x.fillStyle = 'rgba(255,255,255,0.08)'; rr(x, 180, 278, 360, 8, 4); x.fill();
      if (fl > 0) glow(x, 360, 318, 260, C.pink, 0.5 * fl);
      x.save(); x.font = FH(62, 600); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = H.rgba(H.mix('#4a2a5c', '#ffe1ee', fl)); if (fl > 0) { x.shadowColor = C.pink; x.shadowBlur = 24 * fl; }
      x.fillText('IZLAZAK', 360, 320); x.restore();
    }
    disco(x, 360, 470, 34, t);
    // dancers (energy goes up on "Svi oko tebe")
    const en = 0.5 + 0.5 * seg(t, T.party - 0.1, T.party + 0.3);
    const clink = seg(t, T.niko - 0.15, T.niko + 0.15) * (1 - seg(t, T.partyOut[1], T.partyOut[1] + 0.3));
    DANCERS.forEach((d, i) => {
      const bob = -Math.abs(Math.sin(t * 4.4 + d.ph)) * 16 * en, sw = Math.sin(t * 2.2 + d.ph) * 0.12 * en;
      const inner = d.x < 360 ? (i % 2 === 0 ? 1 : 0) : (i % 2 === 0 ? 0 : 1); // hand toward the partner
      const arms = [2.3 + 0.5 * Math.sin(t * 5 + d.ph), 2.3 + 0.5 * Math.sin(t * 5 + d.ph + Math.PI)];
      arms[inner] = lerp(arms[inner], 2.2, clink);
      const hold = [null, null]; hold[inner] = (hx, hy) => mug(x, hx, hy + 14 * (d.r / 50), 0.62 * (d.r / 50));
      const lean = (d.x < 360 ? (i === 0 ? 1 : -1) : (i === 2 ? 1 : -1)) * 0.14 * clink;
      blob(x, d.x, d.y + bob, d.r, PAL[d.pal], { t: t + i, mood: 'happy', arms, hold, rot: sw + lean });
    });
    // hearts over the clinking pairs
    for (const [hx, i] of [[184, 0], [536, 1]]) for (let k = 0; k < 3; k++) { const age = t - (T.niko + k * 0.12 + i * 0.06); if (age > 0 && age < 1.6) heart(x, hx + (k - 1) * 26 + Math.sin(age * 5 + k) * 6, 690 - age * 70, 22 * back(cl(age / 0.3)), [C.pink, C.red, '#ff9fd0'][k], 1 - seg(age, 1.1, 1.6)); }
    // spotlight dim on the party while the hero's head spins
    const dim = eio(seg(t, T.dim[0], T.dim[1]));
    if (dim > 0) { x.fillStyle = H.rgba('#080622', 0.5 * dim); x.fillRect(-500, -900, 1720, 2600); }
    // the hero
    const hh = HERO[0], jit = (t > T.needles - 0.1 && t < T.needlesOut[1]) || (t > T.nervous - 0.1 && t < T.drunk) ? Math.sin(t * 70) * 3 : 0;
    const drunk = seg(t, T.drunk - 0.1, T.drunk + 0.2);
    const hx = hh + jit + Math.sin(t * 2.2) * 10 * drunk, hy = HERO[1] + Math.sin(t * 1.8) * 4;
    const mood = t < T.party ? 'neutral' : t < T.drunk ? 'worry' : 'dizzy';
    const look = t < T.party ? [0.2, 0.6] : t < T.dim[0] ? [Math.sin(t * 1.3) > 0 ? -0.9 : 0.9, -0.2] : t < T.worries ? [0, 0.2] : t < B.drinks.t0 ? [0, -1] : [0, 0.6];
    const headC = [hx, hy - HR * 0.95];
    const O = (t > T.worries - 0.1 && t < T.ringOut[1] + 0.2) ? orbs(t, headC[0], headC[1], T.worries, T.ringOut) : [];
    O.filter((o) => !o.front).forEach((o) => orb(x, o));
    blob(x, hx, hy, HR, PAL.hero, { t, mood, look, blink: blinkAt(t, 0.4), rot: Math.sin(t * 2.2) * 0.12 * drunk, sweat: seg(t, T.needles - 0.6, T.needles) * (1 - seg(t, T.drunk, T.drunk + 0.3)), blush: 0.9 * drunk, arms: [0.35, 0.35] });
    // needles close in on "iglama"
    const nIn = back(seg(t, T.needles - 0.15, T.needles + 0.3), 1.2) * (1 - eio(seg(t, T.needlesOut[0], T.needlesOut[1])));
    // needles fan in from the sides and from below (pointing at the hero), sliding in with a little stagger
    if (nIn > 0) for (let k = 0; k < 9; k++) {
      const dir = -0.6 + (k * (Math.PI + 1.2)) / 8, u = back(seg(t, T.needles - 0.15 + k * 0.03, T.needles + 0.25 + k * 0.03), 1.2) * (1 - eio(seg(t, T.needlesOut[0], T.needlesOut[1])));
      const d = HR * 1.12 + (1 - u) * 360 + Math.sin(t * 9 + k) * 3;
      needle(x, hx + Math.cos(dir) * d, hy + Math.sin(dir) * d, dir + Math.PI, 210, 1);
    }
    O.filter((o) => o.front).forEach((o) => orb(x, o));
    // "?" thought on "opustiš"
    const qa = seg(t, T.think - 0.12, T.think + 0.05) * (1 - seg(t, T.party - 0.3, T.party));
    if (qa > 0) { const qs = back(seg(t, T.think - 0.12, T.think + 0.2)); x.save(); x.globalAlpha = qa; ball(x, hx + 98, hy - 150, 36 * qs, ['#ffffff', '#e8e4ff', '#9a8fe0'], { sha: 0.3 }); text(x, '?', hx + 98, hy - 150, 48 * qs, C.violet, { shadow: 'rgba(0,0,0,0)' }); x.restore(); ball(x, hx + 68, hy - 104, 9 * qs, ['#ffffff', '#e8e4ff', '#9a8fe0'], { sha: 0.3 }); }
    // table + drinks
    x.fillStyle = '#2a1840'; rr(x, 345, 890, 30, 72, 8); x.fill(); x.beginPath(); x.ellipse(360, 962, 70, 12, 0, 0, TAU); x.fill();
    const tg = x.createLinearGradient(0, 866, 0, 892); tg.addColorStop(0, '#d9a36e'); tg.addColorStop(1, '#8a4a3a'); x.fillStyle = tg; rr(x, 186, 866, 348, 26, 13); x.fill();
    x.fillStyle = 'rgba(255,240,210,0.4)'; rr(x, 200, 869, 320, 5, 2.5); x.fill();
    const suck = eio(seg(t, T.suck, T.suck + 0.4));
    const scrSuck = (wx, wy, sc) => { const p = toScr(cam, wx, wy); return [lerp(p[0], 360, suck), lerp(p[1], 300, suck), sc * (1 - 0.7 * suck)]; };
    x.restore();
    // items drawn in screen space so they can fly into the reports
    const bA = 1 - seg(suck, 0.7, 1);
    { const [bx, by, bs] = scrSuck(BOTTLE[0], BOTTLE[1] - 12, cam.s); bottle(x, bx, by, bs * pop(t, T.bottle, 0.35, 1.8), bA); }
    MUGS.forEach(([mx, my, ms], i) => { const [px, py, ps] = scrSuck(mx, my - 12, cam.s * ms); mug(x, px, py, ps * pop(t, T.seven - 0.06 + i * 0.045, 0.3, 2), bA); });

    // ---------- screen labels ----------
    const pOut = 1 - seg(t, T.partyOut[0], T.partyOut[1]);
    { const p1 = toScr(cam, 175, 660), p2 = toScr(cam, 545, 660);
      pill(x, p1[0], p1[1], 'srećni', 36, { s: pop(t, T.srecni), a: pOut, bg: C.yellow, ptr: true });
      pill(x, p2[0], p2[1], 'veseli', 36, { s: pop(t, T.veseli), a: pOut, bg: C.cyan, ptr: true }); }
    // "j*** mater": a speech bubble that gets struck out
    { const s1 = pop(t, T.jebe, 0.35, 1.6);
      if (s1 > 0 && pOut > 0) {
        x.save(); x.globalAlpha = pOut;
        x.save(); x.translate(360, 215); x.scale(s1, s1);
        x.fillStyle = 'rgba(10,8,46,0.4)'; rr(x, -175, -50 + 8, 350, 100, 50); x.fill();
        x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-90, 30); x.lineTo(-120, 82); x.lineTo(-40, 42); x.fill(); rr(x, -175, -50, 350, 100, 50); x.fill();
        text(x, 'j*** mater', 0, 2, 46, C.ink, { font: 'head', shadow: false });
        const st = eio(seg(t, T.jebe + 0.25, T.jebe + 0.5)); if (st > 0) { x.strokeStyle = C.red; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(-150, 30); x.lineTo(-150 + 300 * st, 30 - 60 * st); x.stroke(); }
        x.restore(); x.restore();
      } }
    // "na iglama"
    text(x, 'na iglama', 360, 215, 76, '#ffffff', { font: 'head', a: seg(t, T.needles - 0.12, T.needles) * (1 - seg(t, T.needlesOut[0], T.needlesOut[1])) });
    // counter: 1001 briga
    if (t > T.count[0] - 0.2 && t < T.ringOut[1] + 0.3) {
      const ca = seg(t, T.count[0] - 0.2, T.count[0]) * (1 - seg(t, T.ringOut[0], T.ringOut[1]));
      const v = Math.round(1001 * Math.pow(seg(t, T.count[0], T.count[1]), 1.8));
      const land = seg(t, T.count[1], T.count[1] + 0.35), pp = 1 + 0.2 * Math.sin(land * Math.PI);
      x.save(); x.globalAlpha = ca; x.translate(360, 205); x.scale(pp, pp); text(x, String(v), 0, 0, 130, land > 0 ? C.yellow : '#ffffff'); x.restore();
      text(x, 'briga', 360, 310, 64, '#ffb0c8', { font: 'head', a: ca * seg(t, T.briga - 0.12, T.briga + 0.05) });
      if (land > 0) burst(x, 360, 205, land * 1.2, 77, 200);
    }
    // ½ l rakije + 7 piva
    const eqA = 1 - seg(t, T.suck - 0.05, T.suck + 0.2), eqY = -40 * eio(seg(t, T.suck - 0.05, T.suck + 0.25));
    if (eqA > 0 && t > T.bottle - 0.3) {
      x.save(); x.globalAlpha = eqA; x.translate(0, eqY);
      const s1 = pop(t, T.bottle, 0.35, 1.8); x.save(); x.translate(170, 200); x.scale(s1, s1); text(x, '½ l', 0, 0, 104, '#ffe28a'); x.restore();
      pill(x, 170, 300, 'rakije', 36, { s: pop(t, T.rakija), bg: '#ffe28a' });
      const sp = pop(t, T.plus, 0.3, 2); x.save(); x.translate(360, 205); x.scale(sp, sp); text(x, '+', 0, 0, 84, '#ffffff'); x.restore();
      const s7 = pop(t, T.seven, 0.35, 1.8); x.save(); x.translate(545, 200); x.scale(s7, s7); text(x, '7', 0, 0, 120, '#ffb52e'); x.restore();
      pill(x, 545, 300, 'piva', 36, { s: pop(t, T.piva), bg: '#ffb52e' });
      x.restore();
    }
    // 3 krivične prijave
    if (t > T.suck) {
      [[-0.24, 265, 305], [0, 360, 290], [0.24, 455, 305]].forEach(([rot, dx, dy], i) => doc(x, dx, dy, 140, 180, rot, pop(t, T.three + i * 0.07, 0.35, 1.8), 1));
      const s3 = pop(t, T.three, 0.35, 1.8); x.save(); x.translate(105, 290); x.scale(s3, s3); text(x, '3', 0, 0, 140, C.red, { shadow: 'rgba(10,8,46,0.7)' }); x.restore();
      pill(x, 360, 438, 'krivične prijave', 40, { s: pop(t, T.krivicne), bg: C.red, fg: '#ffffff' });
      burst(x, 360, 290, (t - T.three) * 1.2, 31, 230, ['#ffffff', '#ffb0bf', '#9fd8ff']);
    }
    // police lights at the edges
    const pol = seg(t, T.krivicne - 0.12, T.krivicne + 0.1);
    if (pol > 0) { const f = Math.sin(t * 14) > 0; glow(x, 0, 640, 560, f ? C.red : '#2f7bff', 0.55 * pol); glow(x, 720, 640, 560, f ? '#2f7bff' : C.red, 0.55 * pol); }
  }

  // ================= SCENE 2: the cell =================
  function camCell(t) {
    const pin = eio(seg(t, T.cellPush[0], T.cellPush[1]));
    const pan = eio(seg(t, T.pan[0], T.pan[1]));
    return { fx: lerp(360, 505, pan), fy: lerp(660, 700, pin), s: lerp(1.3, 1.45, pin), pin };
  }
  const HELP = [[575, 900], [690, 900]], HELPR = 46;
  function stackPos(t) {
    // where the seminar stack is: grows out of the ring, drops on the head, then moves onto the helpers
    const sq = squashAt(t), headTop = 800 - HR * (1 - 0.22 * sq) + 4;
    let cx = 360, by = 560, s = pop(t, T.sem, 0.4, 1.5);
    const drop = ein(seg(t, T.rad - 0.05, T.rad + 0.18)); by = lerp(560, headTop, drop);
    const L = eio(seg(t, T.lift[0], T.lift[1]));
    const tx = (HELP[0][0] + HELP[1][0]) / 2, ty = HELP[0][1] - HELPR * 1.0 + 6;
    cx = lerp(cx, tx, L); by = lerp(by, ty, L) - 150 * Math.sin(L * Math.PI); s *= lerp(1, 0.6, L);
    return { cx, by, s };
  }
  function squashAt(t) {
    const land = seg(t, T.rad + 0.13, T.rad + 0.5);
    const on = t > T.rad + 0.13 ? 0.3 + 0.15 * Math.sin(land * Math.PI * 3) * (1 - land) : 0;
    return on * (1 - eo(seg(t, T.lift[0], T.lift[0] + 0.35)));
  }
  function cell(x, W, H_, t) {
    const cam = camCell(t);
    x.save(); x.translate(360, 640); x.scale(cam.s, cam.s); x.translate(-cam.fx, -cam.fy);
    // wall
    const wg = x.createLinearGradient(0, -200, 0, 940); wg.addColorStop(0, '#24306e'); wg.addColorStop(1, '#1a2054');
    x.fillStyle = wg; x.fillRect(-300, -200, 1400, 1140);
    x.fillStyle = 'rgba(160,180,255,0.05)';
    for (let r_ = 0; r_ < 14; r_++) for (let c_ = -2; c_ < 10; c_++) { rr(x, c_ * 120 + (r_ % 2) * 60 + 4, r_ * 70 - 60, 112, 62, 14); x.fill(); }
    glow(x, 545, 340, 420, '#4f6bff', 0.18);
    // window with the night sky (and the moon) outside
    x.save(); rr(x, 420, 200, 260, 280, 26); x.clip();
    x.save(); x.translate(420, 200); x.scale(260 / 720, 280 / 720); sky(x, 720, 1280, t, { x: t * 6 }); x.restore();
    moon(x, 610, 270, 34);
    x.fillStyle = '#9aa6dc'; for (const bx of [485, 550, 615]) { rr(x, bx - 6, 200, 12, 280, 6); x.fill(); }
    x.restore();
    x.strokeStyle = '#12173f'; x.lineWidth = 16; rr(x, 420, 200, 260, 280, 26); x.stroke();
    // POLICIJA sign
    { const s = pop(t, T.policija, 0.35, 1.8), a = 1 - seg(t, T.cellPush[0] - 0.3, T.cellPush[0]);
      if (s > 0 && a > 0) { x.save(); x.globalAlpha = a; x.translate(252, 380); x.scale(s, s); x.fillStyle = 'rgba(10,8,46,0.5)'; rr(x, -128, -38 + 7, 256, 76, 18); x.fill(); const pg = x.createLinearGradient(0, -38, 0, 38); pg.addColorStop(0, '#4f86ff'); pg.addColorStop(1, '#1d4fd8'); x.fillStyle = pg; rr(x, -128, -38, 256, 76, 18); x.fill(); x.fillStyle = 'rgba(255,255,255,0.3)'; rr(x, -112, -32, 224, 7, 3.5); x.fill(); text(x, 'POLICIJA', 0, 4, 46, '#ffffff', { font: 'head' }); x.restore(); } }
    // floor + cot
    const fg = x.createLinearGradient(0, 930, 0, 1400); fg.addColorStop(0, '#161b48'); fg.addColorStop(1, '#0c0f30'); x.fillStyle = fg; x.fillRect(-300, 930, 1400, 600);
    x.fillStyle = '#0e1238'; for (const lx of [150, 570]) { rr(x, lx - 8, 900, 16, 50, 6); x.fill(); }
    x.fillStyle = '#4b57a6'; rr(x, 120, 868, 480, 40, 16); x.fill(); x.fillStyle = '#8f9ad6'; rr(x, 126, 862, 468, 22, 11); x.fill();
    // hero + worries + stack
    const sq = squashAt(t), headC = [360, 800 - HR * 0.95];
    const ringOn = t > T.ring2 - 0.1 && t < T.white[1];
    const jIdx = 5;
    const O = ringOn ? orbs(t, headC[0], headC[1], T.ring2, [T.teret - 0.15, T.teret + 0.3], t > T.jedna - 0.12 ? jIdx : -1) : [];
    const dimR = seg(t, T.jedna - 0.12, T.jedna + 0.1);
    O.filter((o) => !o.front).forEach((o) => orb(x, o, dimR));
    const relieved = t > T.teret - 0.1;
    const mood = t < T.polu + 0.9 ? 'dizzy' : t < T.ring2 ? 'sad' : relieved ? 'happy' : 'worry';
    const trayA = pop(t, T.polu - 0.15, 0.3, 1.4) * (1 - seg(t, T.cellPush[0], T.cellPush[0] + 0.3));
    blob(x, 360, 800, HR, PAL.hero, { t, mood, look: t < T.ring2 ? [0, 0.5] : t < T.jedna ? [0, -1] : t < T.helpers[0] ? [0, -1] : [0.9, -0.3], blink: blinkAt(t, 1.1), squash: sq, sweat: t > T.rad && !relieved ? 1 : 0, blush: t < T.polu + 0.9 ? 0.7 : 0, arms: relieved ? [2.6 + 0.2 * Math.sin(t * 8), 2.6 + 0.2 * Math.sin(t * 8 + 1)] : trayA > 0.2 ? [0.95, 0.95] : [0.35, 0.35] });
    // breakfast tray (polupansion)
    if (trayA > 0) {
      x.save(); x.translate(360, 870); x.scale(trayA, trayA);
      x.fillStyle = '#c9cff0'; rr(x, -112, -10, 224, 18, 9); x.fill(); x.fillStyle = 'rgba(255,255,255,0.5)'; rr(x, -100, -8, 200, 4, 2); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(-38, -14, 54, 10, 0, 0, TAU); x.fill();
      x.fillStyle = '#e8b06a'; rr(x, -66, -46, 56, 36, 14); x.fill(); x.fillStyle = '#fff1d6'; rr(x, -60, -40, 44, 24, 10); x.fill();
      x.fillStyle = '#ffffff'; rr(x, 34, -50, 40, 40, 8); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.arc(76, -32, 10, -Math.PI / 2, Math.PI / 2); x.stroke();
      x.fillStyle = '#c98a4a'; rr(x, 38, -46, 32, 8, 4); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 4; x.lineCap = 'round'; for (const k of [0, 1]) { x.beginPath(); const sx = 46 + k * 14, ph = t * 3 + k; x.moveTo(sx, -58); x.bezierCurveTo(sx + 8 * Math.sin(ph), -72, sx - 8 * Math.sin(ph), -84, sx, -96); x.stroke(); }
      x.restore();
    }
    O.filter((o) => o.front).forEach((o) => orb(x, o, dimR));
    // the one worry that leaves the ring and becomes the seminar paper
    if (ringOn && t > T.jedna - 0.12 && t < T.sem + 0.2) {
      const a0 = (jIdx / NW) * TAU + (T.jedna - 0.12) * 0.7, p0 = [headC[0] + Math.cos(a0) * 178, headC[1] + Math.sin(a0) * 46];
      const g = eio(seg(t, T.jedna - 0.12, T.grow[1]));
      const ox = lerp(p0[0], 360, g), oy = lerp(p0[1], 450, g) - Math.sin(g * Math.PI) * 60;
      const r = lerp(17, 66, g) * (1 + 0.15 * back(seg(t, T.jedna - 0.12, T.jedna + 0.2))) * (1 - eio(seg(t, T.sem - 0.12, T.sem + 0.1)));
      glow(x, ox, oy, r * 3, BR.terra, 0.55);
      if (r > 1) { ball(x, ox, oy, r, PAL.terra, { sha: 0.45 }); text(x, '!', ox, oy + r * 0.05, r * 1.25, '#ffffff', { shadow: 'rgba(0,0,0,0)' }); }
    }
    // helpers in brand terracotta
    const hIn = back(seg(t, T.helpers[0], T.helpers[1]), 1.3);
    if (hIn > 0) HELP.forEach(([hx0, hy0], i) => {
      const L = seg(t, T.lift[0] + 0.25, T.lift[1]);
      const carry = t > T.lift[1] - 0.05;
      const hx = lerp(hx0 + 420, hx0, hIn) + Math.sin(t * 3 + i) * 2, hy = hy0 - Math.abs(Math.sin(t * 6 + i)) * 10 * (1 - hIn) - (carry ? 0 : 0);
      blob(x, hx, hy, HELPR, PAL.terra, { t: t + i, mood: 'happy', look: [-1, -0.2], arms: carry || t > T.lift[0] ? [2.75, 2.75] : [0.6 + 0.6 * Math.sin(t * 7 + i), 2.4], squash: carry ? 0.08 + 0.06 * Math.sin(seg(t, T.lift[1] - 0.05, T.lift[1] + 0.4) * Math.PI) : 0 });
    });
    const sp = stackPos(t); stack(x, sp.cx, sp.by, sp.s);
    if (t > T.rad + 0.13) burst(x, 360, 712, (t - T.rad - 0.13) * 1.4, 61, 160, [BR.beige, '#ffffff', BR.terra]);
    if (t > T.lift[1]) burst(x, sp.cx, sp.by - 80, (t - T.lift[1]) * 1.2, 62, 180, [BR.terra, '#ffffff', '#ffe28a']);
    x.restore();
    // front bars: slam down after the wipe, the camera passes through them before the seminar beat
    {
      const drop = back(seg(t, T.bars, T.bars + 0.32), 1.1), bs = lerp(1, 2.8, cam.pin), ba = 1 - seg(cam.pin, 0.45, 0.9);
      if (ba > 0) {
        x.save(); x.globalAlpha = ba; x.translate(360, 640); x.scale(bs, bs); x.translate(-360, -640); x.translate(0, -1300 * (1 - drop));
        for (let k = 0; k <= 8; k++) { const bx = k * 90, g = x.createLinearGradient(bx - 9, 0, bx + 9, 0); g.addColorStop(0, '#3a4580'); g.addColorStop(0.4, '#c5cdf0'); g.addColorStop(1, '#2b3466'); x.fillStyle = 'rgba(5,6,30,0.45)'; rr(x, bx - 5, 100, 18, 1060, 9); x.fill(); x.fillStyle = g; rr(x, bx - 9, 90, 18, 1060, 9); x.fill(); }
        for (const yy of [140, 1100]) { const g = x.createLinearGradient(0, yy - 12, 0, yy + 12); g.addColorStop(0, '#c5cdf0'); g.addColorStop(1, '#3a4580'); x.fillStyle = g; rr(x, -20, yy - 12, 760, 24, 12); x.fill(); }
        x.restore();
      }
    }
    // labels
    { const s = pop(t, T.polu), a = 1 - seg(t, T.cellPush[0] - 0.3, T.cellPush[0]);
      pill(x, 360, 600, 'POLUPANSION', 44, { s, a, bg: C.yellow, ptr: true });
      for (let k = 0; k < 3; k++) { const ss = pop(t, T.polu + 0.15 + k * 0.08, 0.3, 2); if (ss > 0 && a > 0) { x.save(); x.globalAlpha = a; x.translate(300 + k * 60, 525); x.scale(ss, ss); star5(x, 0, 0, 22, C.yellow); x.restore(); } } }
    { const s = pop(t, T.teret, 0.35, 1.8);
      if (s > 0) { x.save(); x.translate(360, 210); x.scale(s, s); text(x, '−1', -95, 0, 130, C.green); text(x, 'briga', 105, 12, 64, '#ffffff', { font: 'head' }); x.restore(); burst(x, 360, 210, (t - T.teret) * 1.2, 71, 220, ['#ffffff', '#9fffc8', '#ffe28a']); } }
  }

  // ================= SCENE 3: the warm brand world =================
  const TEAM = [{ x: 122, y: 935, r: 82, ph: 0 }, { x: 598, y: 935, r: 82, ph: 1.7 }];
  function home(x, W, H_, t) {
    const em = 1 + 0.25 * (1 - eo(seg(t, T.white[1], T.white[1] + 0.8)));
    const gth = eio(seg(t, T.gather[0], T.gather[1]));
    const bg = x.createLinearGradient(0, 0, 0, H_); bg.addColorStop(0, BR.cream); bg.addColorStop(1, BR.beige);
    x.fillStyle = bg; x.fillRect(0, 0, W, H_);
    x.save(); x.translate(360, 640); x.scale(em, em); x.translate(-360, -640);
    // flat brand shapes: big soft sun disc, rounded hills, terracotta sparkles (no shadows here)
    x.fillStyle = BR.beige; x.beginPath(); x.arc(360, lerp(600, 540, gth), 300, 0, TAU); x.fill();
    x.strokeStyle = BR.line; x.lineWidth = 6; x.setLineDash([0.01, 22]); x.lineCap = 'round'; x.beginPath(); x.arc(360, lerp(600, 540, gth), 350 + 6 * Math.sin(t * 2), 0, TAU); x.stroke(); x.setLineDash([]);
    const r = H.rng(808);
    for (let i = 0; i < 12; i++) { const sx = r.range(40, 680), sy = r.range(140, 760), sz = r.range(8, 16) * (0.6 + 0.4 * Math.sin(t * 3 + i)); spark(x, sx, sy, sz * pop(t, T.white[1] + i * 0.05, 0.4), i % 3 ? BR.terra : BR.line, 1); }
    const gy = lerp(0, 250, gth), gs = lerp(1, 0.86, gth);
    x.save(); x.translate(360, 1000 + gy); x.scale(gs, gs); x.translate(-360, -1000);
    x.fillStyle = BR.line; x.beginPath(); x.ellipse(360, 1210, 640, 260, 0, 0, TAU); x.fill();
    x.fillStyle = '#ecdcc9'; x.beginPath(); x.ellipse(360, 1222, 610, 236, 0, 0, TAU); x.fill();
    // the stack sits finished at the side: done by the team
    // characters: hero hugged by the team
    const jump = Math.abs(Math.sin(t * 4.5)) * 18;
    TEAM.forEach((m, i) => {
      const s = pop(t, T.white[1] + 0.05 + i * 0.08, 0.4, 1.6);
      blob(x, m.x, m.y - Math.abs(Math.sin(t * 4.5 + m.ph)) * 12, m.r * s, PAL.terra, { t: t + i, mood: 'happy', arms: i === 0 ? [2.5 + 0.3 * Math.sin(t * 7), 1.7] : [1.7, 2.5 + 0.3 * Math.sin(t * 7 + 1)], rot: (i ? -1 : 1) * 0.12 });
    });
    blob(x, 360, 870 - jump, 122 * pop(t, T.white[1], 0.4, 1.6), PAL.hero, { t, mood: 'happy', arms: [2.7 + 0.25 * Math.sin(t * 8), 2.7 + 0.25 * Math.sin(t * 8 + 1.3)], blush: 0.6 });
    for (let k = 0; k < 4; k++) { const age = ((t - T.nisi + k * 0.45) % 1.8); if (t > T.nisi - 0.1) heart(x, 220 + k * 93, 700 - age * 90, 24 * back(cl(age / 0.3)), k % 2 ? BR.terra : BR.terraD, 1 - seg(age, 1.2, 1.8)); }
    x.restore();
    x.restore();
    // Nisi sam.
    { const a = 1 - seg(t, T.gather[0], T.gather[0] + 0.35), yy = 330 - 80 * eio(seg(t, T.gather[0], T.gather[0] + 0.4));
      const s1 = pop(t, T.nisi, 0.4, 1.6), s2 = pop(t, T.sam, 0.4, 1.8);
      if (a > 0) { x.save(); x.globalAlpha = a;
        x.font = FH(112); const w1 = x.measureText('Nisi ').width, w2 = x.measureText('sam.').width, x0 = 360 - (w1 + w2) / 2;
        x.save(); x.translate(x0 + w1 / 2 - 14, yy); x.scale(s1, s1); text(x, 'Nisi', 0, 0, 112, BR.brown, { font: 'head', shadow: false }); x.restore();
        x.save(); x.translate(x0 + w1 + w2 / 2, yy); x.scale(s2, s2); text(x, 'sam.', 0, 0, 112, BR.terra, { font: 'head', shadow: false }); x.restore();
        x.restore(); } }
    // www.seminarski.in.rs (logo colours: seminarski brown, .in.rs terracotta)
    if (t > T.www - 0.2) {
      const px = 76, yy = 470;
      x.font = FH(px); const wS = x.measureText('seminarski').width, wI = x.measureText('.in').width, wR = x.measureText('.rs').width, x0 = 360 - (wS + wI + wR) / 2;
      const sW = pop(t, T.www, 0.35, 1.6); x.save(); x.translate(360, yy - 92); x.scale(sW, sW); text(x, 'www.', 0, 0, 48, BR.brownL, { font: 'head', shadow: false }); x.restore();
      const sS = pop(t, T.sem2, 0.4, 1.5); x.save(); x.translate(x0 + wS / 2, yy); x.scale(sS, sS); text(x, 'seminarski', 0, 0, px, BR.brown, { font: 'head', shadow: false }); x.restore();
      const sI = pop(t, T.in, 0.35, 1.8); x.save(); x.translate(x0 + wS + wI / 2, yy); x.scale(sI, sI); text(x, '.in', 0, 0, px, BR.terra, { font: 'head', shadow: false }); x.restore();
      const sR = pop(t, T.rs, 0.35, 1.8); x.save(); x.translate(x0 + wS + wI + wR / 2, yy); x.scale(sR, sR); text(x, '.rs', 0, 0, px, BR.terra, { font: 'head', shadow: false }); x.restore();
      arrow(x, [[110, yy + 82], [260, yy + 128], [460, yy + 128], [610, yy + 78]], eio(seg(t, T.rs + 0.25, T.rs + 0.85)), BR.terra, 10, { dots: true, head: false });
      burst(x, x0 + wS + wI + wR / 2, yy, (t - T.rs) * 1.1, 88, 200, [BR.terra, BR.terraD, BR.line]);
    }
  }

  // ================= explainer =================
  function explainer(ctx, W, H_, t) {
    const x = ctx;
    const wu = eio(seg(t, T.wipe[0], T.wipe[1]));
    if (t < T.wipe[0] + (T.wipe[1] - T.wipe[0]) * 0.5) splav(x, W, H_, t);
    else if (t < T.white[1]) cell(x, W, H_, t);
    else home(x, W, H_, t);
    if (wu > 0 && wu < 1) sirenDome(x, lerp(W + 860, -860, wu), 640 + (wu - 0.5) * 160, 800, t);
    // warm flood from the brand terracotta into the cream world
    const wo = seg(t, T.white[0], T.white[1]) * (1 - seg(t, T.white[1], T.white[2]));
    if (wo > 0) {
      const g = x.createRadialGradient(560, 700, 0, 560, 700, 1100);
      g.addColorStop(0, H.rgba('#ffffff', wo)); g.addColorStop(0.45, H.rgba(BR.cream, wo)); g.addColorStop(1, H.rgba('#f2b9a6', wo * 0.95));
      x.fillStyle = g; x.fillRect(0, 0, W, H_);
    }
    finish(x, W, H_, t);
  }

  window.FVS = { explainer, DURATION, BEATS, WORDS, T, wd, BR, PAL };
})();
