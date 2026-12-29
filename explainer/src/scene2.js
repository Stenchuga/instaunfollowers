// "Gori mi pod nogama" — seminarski.in.rs, video 2. Flat-Vector Science style, portrait 720x1280 (rendered at 1080x1920).
// explainer(ctx, W, H, t) is a pure function of t. All times come from WORDS / BEATS / T below.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const cl = H.clamp, lerp = H.lerp;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = H.ease.out, eio = H.ease.inOut, ein = H.ease.in;
  const back = (u, s = 1.5) => { if (u <= 0) return 0; if (u >= 1) return 1; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };
  const FONT = '"Nunito", "Fredoka", sans-serif', HEAD = '"Fredoka", "Nunito", sans-serif';
  const F = (w, px) => `${w} ${px}px ${FONT}`;      // numbers, small text, site body text
  const FH = (px, w = 600) => `${w} ${px}px ${HEAD}`; // headlines and labels (brand: Fredoka SemiBold)

  const C = {
    sky0: '#090b2c', sky1: '#18134f', sky2: '#3a1a6c', ink: '#141846',
    teal: ['#a4fbef', '#3ccbdc', '#1d64b0'], orange: ['#ffcc7a', '#ff8d3f', '#d24a2a'], tan: ['#ffe9be', '#ecb676', '#b4723c'],
    yellow: '#ffd23f', pink: '#ff5d8f', red: '#ff3b5c', green: '#38e08e', cyan: '#56e8ff', violet: '#8b5cff',
  };
  const BR = { cream: '#FBF6EF', beige: '#F3E6D8', terra: '#C8553D', terraD: '#A94530', brown: '#3B2A20', brownL: '#6B5547', line: '#E6D3C0' };
  const PAL = {
    hero: C.teal, terra: ['#f2ad97', BR.terra, '#7d2c1c'],
    clover: ['#b8ffb0', '#3fbf5a', '#16703a'], brain: ['#ffd6e4', '#ff8fb3', '#b04a78'],
  };

  // ================= VOICEOVER: word times (the only source of timing) =================
  const WORDS = [
    [0.00, 0.20, 'ako'], [0.20, 0.34, 'si'], [0.34, 0.58, 'neko'], [0.58, 0.82, 'ko'], [0.82, 1.08, 'ne'], [1.08, 1.38, 'ume'], [1.38, 1.48, 'da'], [1.48, 1.70, 'uči'],
    [1.70, 1.80, 'na'], [1.80, 2.10, 'svojim'], [2.10, 2.60, 'greškama'], [2.86, 2.93, 'pa'], [3.21, 3.70, 'OPET'], [3.90, 4.24, 'nisi'], [4.24, 4.34, 'na'], [4.34, 4.60, 'vreme'],
    [4.60, 5.00, 'završio'], [5.00, 5.50, 'seminarski'], [5.50, 5.74, 'rad'], [6.44, 6.66, 'imaš'], [6.66, 7.18, 'više'], [7.18, 7.54, 'sreće'], [7.54, 7.68, 'nego'], [7.68, 8.08, 'pameti'],
    [8.58, 8.76, 'za'], [8.96, 9.30, 'takve'], [9.30, 9.54, 'kao'], [9.54, 9.78, 'ti'], [9.78, 10.20, 'postoji'], [10.46, 10.96, 'hitna'], [10.96, 11.34, 'izrada'], [11.90, 12.16, 'gotov'],
    [12.16, 12.32, 'rad'], [12.32, 12.58, 'za'], [12.58, 12.94, 'dvadeset'], [12.94, 13.54, 'sata'], [14.17, 14.31, 'a'], [14.31, 14.44, 'ako'], [14.44, 14.62, 'si'], [14.62, 14.96, 'baš'],
    [14.96, 15.58, 'baš'], [15.58, 15.76, 'u'], [15.76, 16.22, 'problemu'], [16.72, 17.12, 'štikliraj'], [17.12, 17.60, 'opciju'], [17.60, 18.08, 'gori'], [18.08, 18.14, 'mi'], [18.14, 18.42, 'pod'],
    [18.42, 18.86, 'nogama'], [19.27, 19.40, 'i'], [19.40, 19.52, 'rad'], [19.52, 19.64, 'je'], [19.64, 19.86, 'gotov'], [19.86, 20.18, 'za'], [20.18, 20.52, 'dvanaest'], [20.52, 20.92, 'sati'],
    [21.66, 21.84, 'uz'], [22.02, 22.72, 'adekvatnu'], [22.72, 23.12, 'novčanu'], [23.12, 23.85, 'kompenzaciju'], [24.16, 24.30, 'naš'], [24.30, 24.50, 'tim'], [24.66, 25.12, 'ostavlja'], [25.12, 25.52, 'sve'],
    [25.52, 25.99, 'ostalo'], [26.29, 26.38, 'i'], [26.38, 26.64, 'radi'], [26.64, 27.06, 'samo'], [27.06, 27.22, 'za'], [27.22, 27.44, 'tebe'], [27.80, 28.20, 'uđi'], [28.46, 28.54, 'na'],
    [28.54, 28.88, 'sajt'], [29.11, 29.48, 'izaberi'], [29.48, 29.78, 'rok'], [29.78, 30.16, 'i'], [30.16, 30.42, 'pošalji'], [30.42, 30.78, 'upit'], [31.49, 32.08, 'www'], [32.37, 33.20, 'seminarski'],
    [33.42, 34.00, 'in'], [34.20, 34.76, 'rs'],
  ];
  // wd(word, n): the n-th occurrence of a word -> { s, e }
  function wd(word, n = 0) {
    let k = 0;
    for (const w of WORDS) if (w[2] === word) { if (k === n) return { s: w[0], e: w[1] }; k++; }
    throw new Error('no word ' + word + ' #' + n);
  }

  // ================= BEATS: one idea each =================
  const BEATS = [
    { id: 'rake', t0: wd('ako').s, t1: wd('greškama').e, screen: '×1 · ×2 · ×3 (ista greška)' },
    { id: 'opet', t0: wd('pa').s, t1: wd('rad').e, screen: 'pečat OPET! · SEMINARSKI RAD · 0 strana' },
    { id: 'luck', t0: wd('imaš').s, t1: wd('pameti').e, screen: 'SREĆA > PAMET' },
    { id: 'urgent', t0: wd('za').s, t1: wd('sata').e, screen: 'telefon: Hitno (24h, +50%) · 24h' },
    { id: 'fire', t0: wd('a').s, t1: wd('sati').e, screen: 'Gori mi pod nogama (12h, +100%) · 12h' },
    { id: 'money', t0: wd('uz').s, t1: wd('kompenzaciju').e, screen: 'Okvirna cena: 3.400 din' },
    { id: 'team', t0: wd('naš').s, t1: wd('tebe').e, screen: 'samo za tebe' },
    { id: 'order', t0: wd('uđi').s, t1: wd('upit').e, screen: 'sajt · Pošalji upit · Upit poslat ✓' },
    { id: 'url', t0: wd('www').s, t1: wd('rs').e, screen: 'www.seminarski.in.rs' },
  ];
  const B = Object.fromEntries(BEATS.map((b) => [b.id, b]));
  const DURATION = Math.round((B.url.t1 + 1.1) * 10) / 10;

  // event times, all derived from BEATS / WORDS
  const T = {
    walk: [0, wd('ume').s - 0.25], hits: [wd('ume').s, wd('uči').s, wd('greškama').s],
    cut1: wd('pa').s - 0.12, xs: [wd('pa').s, wd('pa').s + 0.18], opet: wd('OPET').s, nisi: wd('nisi').s, vreme: wd('vreme').s, sem: wd('seminarski').s, rad: wd('rad').s,
    cut2: wd('imaš').s - 0.15, vise: wd('više').s, sreca: wd('sreće').s, pamet: wd('pameti').s,
    cut3: wd('za').s - 0.2, takve: wd('takve').s, postoji: wd('postoji').s, hitna: wd('hitna').s, gotov: wd('gotov').s, h24: wd('dvadeset').s,
    bas1: wd('baš', 0).s, bas2: wd('baš', 1).s, problemu: wd('problemu').s, stik: wd('štikliraj').s, gori: wd('gori').s, nogama: wd('nogama').s, h12: wd('dvanaest').s,
    uz: wd('uz').s, adekvatnu: wd('adekvatnu').s, novcanu: wd('novčanu').s, komp: wd('kompenzaciju').s,
    flood: [wd('naš').s - 0.3, wd('naš').s + 0.05, wd('naš').s + 0.4], nas: wd('naš').s, ostavlja: wd('ostavlja').s, ostalo: wd('ostalo').s, radi: wd('radi').s, samo: wd('samo').s, tebe: wd('tebe').s,
    cut5: wd('uđi').s - 0.2, udji: wd('uđi').s, sajt: wd('sajt').s, izaberi: wd('izaberi').s, rok: wd('rok').s, posalji: wd('pošalji').s, upit: wd('upit').s,
    cut6: wd('www').s - 0.25, www: wd('www').s, sem2: wd('seminarski', 1).s, in: wd('in').s, rs: wd('rs').s,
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


  // ================= shared backgrounds =================
  function night(x, W, H_, t, gy = 1010) {
    sky(x, W, H_, t, { x: t * 6, y: 0 });
    x.fillStyle = '#231a5e'; x.beginPath(); x.ellipse(360, gy + 520, 900, 540, 0, 0, TAU); x.fill();
    x.fillStyle = '#2c2270'; x.beginPath(); x.ellipse(360, gy + 540, 860, 530, 0, 0, TAU); x.fill();
    const r = H.rng(31); x.fillStyle = 'rgba(160,140,255,0.25)';
    for (let i = 0; i < 30; i++) { const px = r.range(0, 720), py = gy + 30 + r.range(0, 240); x.beginPath(); x.ellipse(px, py, 6, 2.5, 0, 0, TAU); x.fill(); }
  }
  function creamBg(x, W, H_) {
    const g = x.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, BR.cream); g.addColorStop(1, BR.beige);
    x.fillStyle = g; x.fillRect(0, 0, W, H_);
  }
  const shake = (t, t0, amp = 14, dur = 0.35) => { const u = seg(t, t0, t0 + dur); if (u <= 0 || u >= 1) return [0, 0]; const k = (1 - u) * amp; return [Math.sin(t * 90) * k, Math.cos(t * 77) * k * 0.7]; };

  // ================= props =================
  // garden rake: tines at the pivot (px,py), handle at angle a (0 = lying flat to the right, negative = lifting up)
  function rake(x, px, py, a) {
    x.save(); x.translate(px, py); x.rotate(a);
    x.lineCap = 'round';
    x.strokeStyle = '#5a3a22'; x.lineWidth = 15; x.beginPath(); x.moveTo(0, 0); x.lineTo(300, 0); x.stroke();
    x.strokeStyle = '#a8703e'; x.lineWidth = 9; x.beginPath(); x.moveTo(4, -2); x.lineTo(296, -2); x.stroke();
    x.strokeStyle = '#c5cdf0'; x.lineWidth = 10; x.beginPath(); x.moveTo(0, -34); x.lineTo(0, 34); x.stroke();
    x.lineWidth = 6; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(0, k * 15); x.lineTo(-22, k * 15); x.stroke(); }
    x.restore();
  }
  function clover(x, cx, cy, s) {
    if (s <= 0.01) return;
    x.save(); x.translate(cx, cy); x.scale(s, s);
    x.strokeStyle = '#16703a'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 10); x.quadraticCurveTo(10, 50, 30, 70); x.stroke();
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; ball(x, Math.cos(a) * 30, Math.sin(a) * 30, 32, PAL.clover, { sha: 0.35 }); }
    ball(x, 0, 0, 12, ['#d9ffd2', '#5fd46e', '#16703a'], { sha: 0.3 });
    x.restore();
  }
  function brain(x, cx, cy, r) {
    if (r <= 0.5) return;
    ball(x, cx, cy, r, PAL.brain, { sha: 0.4 });
    x.strokeStyle = H.rgba('#b04a78', 0.8); x.lineWidth = r * 0.12; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx, cy - r * 0.8); x.lineTo(cx, cy + r * 0.7); x.stroke();
    for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(cx + sd * r * 0.2, cy - r * 0.35); x.quadraticCurveTo(cx + sd * r * 0.7, cy - r * 0.2, cx + sd * r * 0.35, cy + r * 0.15); x.quadraticCurveTo(cx + sd * r * 0.75, cy + r * 0.35, cx + sd * r * 0.3, cy + r * 0.55); x.stroke(); }
  }
  function alarm(x, cx, cy, r, t, ring) {
    const wob = ring ? Math.sin(t * 60) * 0.12 : 0;
    x.save(); x.translate(cx, cy); x.rotate(wob);
    for (const sd of [-1, 1]) ball(x, sd * r * 0.62, -r * 0.82, r * 0.32, ['#ffe28a', C.yellow, '#b07a00'], { sha: 0.35 });
    x.strokeStyle = '#3b2696'; x.lineWidth = r * 0.14; x.lineCap = 'round';
    for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * r * 0.5, r * 0.75); x.lineTo(sd * r * 0.75, r * 1.05); x.stroke(); }
    ball(x, 0, 0, r, ['#ff9aa8', C.red, '#8a1030'], { sha: 0.4 });
    x.fillStyle = '#fff8ee'; x.beginPath(); x.arc(0, 0, r * 0.74, 0, TAU); x.fill();
    x.strokeStyle = C.ink; x.lineWidth = r * 0.1; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r * 0.5); x.moveTo(0, 0); x.lineTo(r * 0.36, r * 0.1); x.stroke();
    x.restore();
    if (ring) for (const sd of [-1, 1]) { x.strokeStyle = H.rgba('#ffffff', 0.7); x.lineWidth = 5; x.lineCap = 'round'; for (let k = 0; k < 2; k++) { x.beginPath(); x.arc(cx, cy, r * (1.35 + k * 0.3), sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); x.stroke(); } }
  }
  // a row of flat flames along the bottom; amp 0..1
  function fire(x, cx, by, w, amp, t, a = 1) {
    if (amp <= 0.01 || a <= 0.01) return;
    x.save(); x.globalAlpha *= a;
    glow(x, cx, by - 60 * amp, w * 0.75, '#ff6a2a', 0.55 * amp);
    const n = 9, layers = [['#ff4a2a', 1], ['#ff8d2a', 0.72], [C.yellow, 0.44]];
    for (const [col, k] of layers) {
      x.fillStyle = col; x.beginPath(); x.moveTo(cx - w / 2, by + 40);
      for (let i = 0; i < n; i++) {
        const x0 = cx - w / 2 + (i / n) * w, x1 = cx - w / 2 + ((i + 1) / n) * w, xm = (x0 + x1) / 2;
        const h = (150 + 70 * Math.sin(i * 2.3 + 1)) * amp * k * (0.82 + 0.18 * Math.sin(t * 11 + i * 1.7)), sway = Math.sin(t * 7 + i) * 14 * amp;
        x.quadraticCurveTo(x0 + (x1 - x0) * 0.1, by - h * 0.45, xm + sway, by - h);
        x.quadraticCurveTo(x1 - (x1 - x0) * 0.1, by - h * 0.45, x1, by);
      }
      x.lineTo(cx + w / 2, by + 40); x.closePath(); x.fill();
    }
    const r = H.rng(5);
    for (let i = 0; i < 12; i++) { const ph = (t * r.range(0.6, 1.1) + r.range(0, 1)) % 1, ex = cx + r.range(-w / 2, w / 2) + Math.sin(t * 3 + i) * 10, ey = by - 60 - ph * 300 * amp; spark(x, ex, ey, 7 * (1 - ph) * amp, i % 2 ? C.yellow : '#ff8d2a', 1); }
    x.restore();
  }
  function smoke(x, cx, by, t, t0, a = 1) {
    for (let i = 0; i < 5; i++) {
      const u = ((t - t0) * 0.6 + i / 5) % 1;
      if (t < t0) continue;
      const r = 18 + u * 30, xx = cx + (i - 2) * 40 + Math.sin(t * 2 + i) * 10, yy = by - u * 160;
      x.fillStyle = H.rgba('#b9ada2', 0.45 * (1 - u) * a); x.beginPath(); x.arc(xx, yy, r, 0, TAU); x.fill();
    }
  }
  function banknote(x, cx, cy, rot, s) {
    if (s <= 0.01) return;
    x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s);
    x.fillStyle = '#2e8a52'; rr(x, -62, -32, 124, 64, 10); x.fill();
    x.fillStyle = '#8fe0a8'; rr(x, -54, -24, 108, 48, 7); x.fill();
    x.fillStyle = '#2e8a52'; x.beginPath(); x.arc(0, 0, 16, 0, TAU); x.fill();
    x.fillStyle = '#8fe0a8'; x.font = F(900, 20); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('din', 0, 1);
    x.restore();
  }
  // round sticker with a number ("24h", "12h")
  function sticker(x, cx, cy, r, label, pal, s, rot, icon) {
    if (s <= 0.01) return;
    x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s);
    glow(x, 0, 0, r * 2, pal[1], 0.4);
    ball(x, 0, 0, r, pal, { sha: 0.4 });
    if (icon) icon(0, -r * 0.42, r * 0.28);
    text(x, label, 0, icon ? r * 0.2 : 0, r * 0.62, '#ffffff', { shadow: H.rgba(pal[2], 0.8) });
    x.restore();
  }
  const flameIcon = (x) => (cx, cy, s) => {
    x.save(); x.translate(cx, cy); x.scale(s / 20, s / 20);
    x.fillStyle = C.yellow; x.beginPath(); x.moveTo(0, -22); x.quadraticCurveTo(16, -4, 12, 10); x.quadraticCurveTo(8, 22, 0, 22); x.quadraticCurveTo(-8, 22, -12, 10); x.quadraticCurveTo(-14, 0, -4, -8); x.quadraticCurveTo(-2, 2, 2, 4); x.quadraticCurveTo(6, -8, 0, -22); x.fill();
    x.restore();
  };
  const clockIcon = (x) => (cx, cy, s) => {
    x.save(); x.strokeStyle = '#ffffff'; x.lineWidth = s * 0.22; x.lineCap = 'round';
    x.beginPath(); x.arc(cx, cy, s, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy - s * 0.6); x.moveTo(cx, cy); x.lineTo(cx + s * 0.45, cy + s * 0.2); x.stroke(); x.restore();
  };

  // ================= the phone with the real seminarski.in.rs order form =================
  // local coordinates: phone centred at (0,0), body 400x820; the page scrolls under a browser bar.
  const OPTS = ['Standardno (3 dana)', 'Hitno (24h, +50%)', 'Gori mi pod nogama (12h, +100%)'];
  const PAGE_TOP = -300, HOME_H = 360, FORM = { title: 36, temaL: 84, tema: 98, rokL: 170, opt0: 184, optH: 50, optG: 58, price: 366, btn: 438 };
  const fmtDin = (v) => String(Math.round(v / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' din';
  // where things are on the page, in phone-local coordinates, for a given state
  function formY(st) { return PAGE_TOP + 56 + (st.home ? HOME_H : 0) - (st.scroll || 0); }
  const optPos = (st, i) => [0, formY(st) + FORM.opt0 + i * FORM.optG + FORM.optH / 2];
  const btnPos = (st) => [0, formY(st) + FORM.btn + 29];
  const pricePos = (st) => [0, formY(st) + FORM.price + 27];
  function phone(x, cx, cy, s, t, st) {
    if (s <= 0.01) return;
    x.save(); x.translate(cx, cy); x.scale(s, s);
    // body
    x.fillStyle = 'rgba(10,8,46,0.35)'; rr(x, -196, -400, 400, 820, 60); x.fill();
    x.fillStyle = '#2b1f18'; rr(x, -200, -410, 400, 820, 60); x.fill();
    x.fillStyle = '#4a372b'; rr(x, -196, -406, 392, 812, 56); x.fill();
    x.fillStyle = '#1d1511'; rr(x, -188, -398, 376, 796, 50); x.fill();
    // screen
    x.save(); rr(x, -182, -392, 364, 784, 46); x.clip();
    x.fillStyle = BR.cream; x.fillRect(-182, -392, 364, 784);
    const pa = st.pageA == null ? 1 : st.pageA;
    // page content
    x.save(); x.beginPath(); x.rect(-182, PAGE_TOP, 364, 700); x.clip(); x.globalAlpha *= pa;
    let y = PAGE_TOP - (st.scroll || 0);
    // site header
    x.fillStyle = BR.cream; x.fillRect(-182, y, 364, 56);
    x.font = FH(24, 600); x.textBaseline = 'middle'; x.textAlign = 'left';
    const ws = x.measureText('seminarski').width;
    x.fillStyle = BR.brown; x.fillText('seminarski', -160, y + 28); x.fillStyle = BR.terra; x.fillText('.in.rs', -160 + ws, y + 28);
    x.fillStyle = BR.brown; for (let k = 0; k < 3; k++) rr(x, 128, y + 19 + k * 8, 26, 3.5, 1.75), x.fill();
    x.fillStyle = BR.line; x.fillRect(-182, y + 55, 364, 2);
    y += 56;
    if (st.home) {
      const hg = x.createLinearGradient(0, y + 120, 0, y + HOME_H); hg.addColorStop(0, BR.cream); hg.addColorStop(1, '#f2c6a6');
      x.fillStyle = hg; x.fillRect(-182, y, 364, HOME_H);
      x.fillStyle = BR.brown; x.font = FH(29, 700); x.textAlign = 'left';
      x.fillText('USLUŽNA IZRADA', -160, y + 48); x.fillText('SEMINARSKIH RADOVA', -160, y + 84);
      x.fillStyle = BR.brownL; x.font = F(400, 16); x.fillText('Jer sigurno imaš važnija posla', -160, y + 126); x.fillText('od pisanja seminarskog.', -160, y + 148);
      x.fillStyle = BR.terra; rr(x, -160, y + 176, 150, 50, 25); x.fill();
      x.fillStyle = BR.cream; x.font = FH(19, 600); x.textAlign = 'center'; x.fillText('Pošalji upit', -85, y + 202);
      x.fillStyle = BR.beige; x.beginPath(); x.moveTo(-182, y + HOME_H); x.lineTo(-182, y + HOME_H - 40); x.quadraticCurveTo(0, y + HOME_H - 90, 182, y + HOME_H - 30); x.lineTo(182, y + HOME_H); x.fill();
      ball(x, 110, y + 250, 46, PAL.hero, { sha: 0.4 }); // a small friendly mark, no photo
      eye(x, 96, y + 244, 11, { look: [-0.6, 0] }); eye(x, 124, y + 244, 11, { look: [-0.6, 0] });
      y += HOME_H;
    }
    // order form section
    x.fillStyle = BR.beige; x.fillRect(-182, y, 364, 700);
    x.fillStyle = BR.brown; x.font = FH(26, 700); x.textAlign = 'center'; x.fillText('Pošalji upit', 0, y + FORM.title);
    x.textAlign = 'left'; x.font = F(800, 16); x.fillText('Tema rada', -158, y + FORM.temaL); x.fillStyle = BR.terra; x.fillText('*', -72, y + FORM.temaL);
    x.fillStyle = '#ffffff'; rr(x, -158, y + FORM.tema, 316, 44, 12); x.fill(); x.strokeStyle = BR.line; x.lineWidth = 2; x.stroke();
    x.fillStyle = BR.brown; x.font = F(400, 16); x.fillText('Monetarna ekonomija', -144, y + FORM.tema + 22);
    x.font = F(800, 16); x.fillText('Rok', -158, y + FORM.rokL);
    OPTS.forEach((s0, i) => {
      const oy = y + FORM.opt0 + i * FORM.optG, on = st.selA ? st.selA[i] : (st.sel === i ? 1 : 0);
      x.fillStyle = on > 0.5 ? '#fff8f2' : '#ffffff'; rr(x, -158, oy, 316, FORM.optH, 12); x.fill();
      x.strokeStyle = on > 0.5 ? BR.terra : BR.line; x.lineWidth = on > 0.5 ? 2.6 : 2; x.stroke();
      x.strokeStyle = on > 0.5 ? BR.terra : '#9b8a7c'; x.lineWidth = 2; x.beginPath(); x.arc(-136, oy + FORM.optH / 2, 9, 0, TAU); x.stroke();
      if (on > 0.01) { x.fillStyle = BR.terra; x.beginPath(); x.arc(-136, oy + FORM.optH / 2, 5.5 * back(on, 2), 0, TAU); x.fill(); }
      x.fillStyle = BR.brown; x.font = F(800, i === 2 ? 15 : 16); x.textAlign = 'left'; x.fillText(s0, -118, oy + FORM.optH / 2 + 1);
    });
    // price
    const pv = st.price || 1700, pp = st.pricePulse || 0;
    x.fillStyle = H.rgba(H.mix(BR.cream, '#ffe2c8', pp)); rr(x, -158, y + FORM.price, 316, 54, 14); x.fill();
    if (pp > 0) { x.strokeStyle = H.rgba(BR.terra, pp); x.lineWidth = 3; x.stroke(); }
    x.textAlign = 'center'; x.font = F(400, 18); const l1 = 'Okvirna cena: ', w1 = x.measureText(l1).width; x.font = F(900, 22); const l2 = fmtDin(pv), w2 = x.measureText(l2).width;
    x.textAlign = 'left'; x.fillStyle = BR.brown; x.font = F(400, 18); x.fillText(l1, -(w1 + w2) / 2, y + FORM.price + 28); x.font = F(900, 22); x.fillText(l2, -(w1 + w2) / 2 + w1, y + FORM.price + 28);
    // WhatsApp button
    const bp = st.btnPress || 0;
    x.save(); x.translate(0, y + FORM.btn + 29); x.scale(1 - 0.05 * bp, 1 - 0.05 * bp);
    x.fillStyle = H.rgba(H.mix(BR.terra, BR.terraD, bp)); rr(x, -158, -29, 316, 58, 29); x.fill();
    x.strokeStyle = BR.cream; x.lineWidth = 2.6; x.beginPath(); x.arc(-118, 0, 11, 0.5, TAU - 0.2); x.stroke(); x.beginPath(); x.moveTo(-126, 6); x.lineTo(-130, 12); x.lineTo(-122, 10); x.stroke();
    x.fillStyle = BR.cream; x.font = FH(18, 600); x.textAlign = 'center'; x.fillText('Pošalji upit na WhatsApp', 14, 1);
    x.restore();
    x.restore();
    // browser bar + status bar (fixed)
    x.fillStyle = BR.cream; x.fillRect(-182, -392, 364, 92);
    x.fillStyle = BR.brown; x.font = F(800, 15); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('14:51', -150, -368);
    x.fillStyle = '#1d1511'; rr(x, -50, -384, 100, 26, 13); x.fill();
    x.fillStyle = BR.brown; rr(x, 118, -375, 30, 14, 4); x.fill(); x.fillStyle = C.green; rr(x, 121, -372, 20, 8, 2); x.fill();
    x.fillStyle = BR.beige; rr(x, -168, -346, 336, 36, 18); x.fill();
    x.strokeStyle = BR.brownL; x.lineWidth = 2; rr(x, -150, -330, 10, 8, 2); x.stroke(); x.beginPath(); x.arc(-145, -331, 4, Math.PI, 0); x.stroke();
    const url = st.url == null ? 'seminarski.in.rs' : st.url;
    x.fillStyle = BR.brownL; x.font = F(700, 16); x.fillText(url, -130, -327);
    if (st.caret) { const wv = x.measureText(url).width; if (Math.floor(t * 4) % 2 === 0) { x.fillStyle = BR.terra; x.fillRect(-129 + wv, -338, 2.5, 22); } }
    if (st.load != null && st.load < 1) { x.fillStyle = BR.terra; x.fillRect(-182, -305, 364 * st.load, 4); }
    x.fillStyle = BR.line; x.fillRect(-182, -302, 364, 2);
    // sent overlay (a chat bubble)
    if (st.sent > 0) {
      const u = eo(st.sent);
      x.fillStyle = H.rgba('#1d1511', 0.35 * u); x.fillRect(-182, -392, 364, 784);
      x.save(); x.translate(0, lerp(420, 120, u));
      x.fillStyle = '#e7fbe9'; rr(x, -150, -70, 300, 140, 26); x.fill();
      x.fillStyle = '#2fbf5b'; x.beginPath(); x.arc(-96, 0, 34, 0, TAU); x.fill();
      x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-112, 0); x.lineTo(-100, 13); x.lineTo(-80, -12); x.stroke();
      x.fillStyle = BR.brown; x.font = FH(26, 600); x.textAlign = 'left'; x.fillText('Upit poslat', -50, -12);
      x.fillStyle = '#2fbf5b'; x.font = F(900, 16); x.fillText('✓✓', -50, 20); x.fillStyle = BR.brownL; x.font = F(700, 14); x.fillText('odgovaramo čim vidimo', -20, 20);
      x.restore();
    }
    x.restore(); // screen clip
    // glass sheen
    x.fillStyle = 'rgba(255,255,255,0.06)'; x.beginPath(); x.moveTo(-182, -392); x.lineTo(40, -392); x.lineTo(-182, 120); x.closePath(); x.fill();
    x.restore();
  }
  // the hero's pointing hand: fingertip at (fx,fy) in screen space, arm from (ax,ay)
  function hand(x, ax, ay, fx, fy, press, tapAge) {
    const hx = fx + 26, hy = fy + 34;
    x.lineCap = 'round'; x.strokeStyle = H.rgba(H.mix(C.teal[1], C.teal[2], 0.55)); x.lineWidth = 22;
    x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo((ax + hx) / 2 + 40, (ay + hy) / 2 + 60, hx, hy); x.stroke();
    if (tapAge >= 0 && tapAge < 0.6) { const u = tapAge / 0.6; x.strokeStyle = H.rgba(BR.terra, 0.8 * (1 - u)); x.lineWidth = 6 * (1 - u) + 1; x.beginPath(); x.arc(fx, fy, 12 + 40 * eo(u), 0, TAU); x.stroke(); }
    x.save(); x.translate(hx, hy); x.scale(1 - 0.08 * press, 1 - 0.08 * press);
    // finger
    const fg = x.createLinearGradient(-26, -34, 0, 0); fg.addColorStop(0, C.teal[0]); fg.addColorStop(1, C.teal[1]);
    x.strokeStyle = fg; x.lineWidth = 20; x.beginPath(); x.moveTo(-4, -6); x.lineTo(-22, -30); x.stroke();
    ball(x, 0, 0, 30, PAL.hero, { sha: 0.4 });
    x.restore();
  }

  // ================= SCENE 1: the rake (doesn't learn from mistakes) =================
  const RAKE = [404, 1004];
  function sceneRake(x, W, H_, t) {
    night(x, W, H_, t);
    const hits = T.hits;
    // hero walks in, then gets hit three times
    const wu = eio(seg(t, T.walk[0], T.walk[1]));
    let hx = lerp(-130, 322, wu), rot = 0, sq = 0, mood = 'neutral', dizzy = 0;
    const bob = wu < 1 ? Math.abs(Math.sin(t * 9)) * 16 : 0;
    let ang = 0;
    hits.forEach((h, i) => {
      const up = ein(seg(t, h - 0.16, h)), down = eio(seg(t, h + 0.2, h + 0.62));
      if (t > h - 0.16 && t < h + 0.62) ang = -2.06 * up * (1 - down);
      const k = seg(t, h, h + 0.12) * (1 - eio(seg(t, h + 0.25, h + 0.7)));
      rot -= 0.28 * k; sq += 0.25 * k;
      if (t > h && t < h + 0.55) { mood = 'dizzy'; dizzy = 1; }
      // step back onto the tines between hits
      if (i > 0) { const pre = seg(t, h - 0.42, h - 0.2); hx += Math.sin(pre * Math.PI) * -18; }
    });
    rake(x, RAKE[0], RAKE[1], ang);
    blob(x, hx, 889 - bob, 95, PAL.hero, { t, mood, look: wu < 1 ? [1, 0] : [0.4, -0.2], blink: blinkAt(t, 0.4), rot, squash: sq, sweat: t > hits[1] ? 1 : 0, arms: dizzy ? [2.4, 2.4] : [0.5 + 0.4 * Math.sin(t * 9) * (1 - wu), 0.5 - 0.4 * Math.sin(t * 9) * (1 - wu)] });
    // stars around the head after each hit
    hits.forEach((h, i) => {
      const age = t - h; if (age < 0 || age > 0.9) return;
      burst(x, hx + 30, 830, age * 1.4, 300 + i, 150, ['#ffffff', C.yellow, '#ffe28a']);
      for (let k = 0; k < 3; k++) { const a = t * 6 + k * TAU / 3; spark(x, hx + Math.cos(a) * 80, 790 + Math.sin(a) * 18, 13 * (1 - seg(age, 0.6, 0.9)), C.yellow, 1); }
    });
    // counter: ×1 ×2 ×3 + "ista greška"
    let n = 0; hits.forEach((h) => { if (t > h - 0.12) n++; });
    if (n > 0) {
      const s = pop(t, hits[n - 1], 0.3, 2.2);
      x.save(); x.translate(360, 300); x.scale(s, s); text(x, '×' + n, 0, 0, 170, C.yellow); x.restore();
      const s2 = pop(t, hits[0] + 0.1, 0.4, 1.6);
      x.save(); x.translate(360, 430); x.scale(s2, s2); text(x, 'ista greška', 0, 0, 54, '#ffffff', { font: 'head' }); x.restore();
    }
  }

  // ================= SCENE 2: the calendar, OPET =================
  function sceneOpet(x, W, H_, t) {
    night(x, W, H_, t, 1060);
    const [sx, sy] = shake(t, T.opet, 16, 0.4);
    x.save(); x.translate(sx, sy);
    // calendar
    const cin = back(seg(t, T.cut1 - 0.05, T.cut1 + 0.35), 1.3);
    x.save(); x.translate(360, 430); x.rotate(-0.04); x.scale(cin, cin);
    x.fillStyle = 'rgba(10,8,46,0.45)'; rr(x, -262, -222, 540, 470, 28); x.fill();
    x.fillStyle = '#fffdf8'; rr(x, -270, -235, 540, 470, 28); x.fill();
    x.fillStyle = C.red; rr(x, -270, -235, 540, 92, 28); x.fill(); x.fillRect(-270, -175, 540, 32);
    for (const rx of [-160, 160]) { x.fillStyle = '#d7d2f0'; rr(x, rx - 9, -258, 18, 46, 9); x.fill(); }
    text(x, 'ROKOVI', 0, -188, 46, '#ffffff', { font: 'head', shadow: 'rgba(120,10,40,0.6)' });
    const dl = [5, 12, 19];
    for (let d = 1; d <= 30; d++) {
      const c = (d - 1) % 7, r = Math.floor((d - 1) / 7), dx = -228 + c * 76, dy = -100 + r * 64;
      x.fillStyle = '#3b3f6e'; x.font = F(800, 24); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(d), dx, dy);
      const k = dl.indexOf(d);
      if (k >= 0) {
        x.strokeStyle = C.red; x.lineWidth = 4; x.beginPath(); x.arc(dx, dy, 24, 0, TAU); x.stroke();
        const xs = k < 2 ? eo(seg(t, T.xs[0] + k * 0.18, T.xs[0] + k * 0.18 + 0.2)) : 0;
        if (xs > 0) { x.strokeStyle = H.rgba(C.red, 0.9); x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(dx - 20, dy - 20); x.lineTo(dx - 20 + 40 * xs, dy - 20 + 40 * xs); x.moveTo(dx + 20, dy - 20); x.lineTo(dx + 20 - 40 * cl(xs * 2 - 1), dy - 20 + 40 * cl(xs * 2 - 1)); x.stroke(); }
      }
    }
    // the stamp
    const st = seg(t, T.opet - 0.16, T.opet);
    if (st > 0) {
      const s = lerp(2.6, 1, ein(st));
      x.save(); x.translate(40, 70); x.rotate(-0.2); x.scale(s, s); x.globalAlpha = 0.25 + 0.75 * st;
      x.strokeStyle = C.red; x.lineWidth = 10; rr(x, -190, -72, 380, 144, 22); x.stroke();
      x.fillStyle = C.red; x.font = FH(118, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('OPET!', 0, 8);
      x.restore();
    }
    x.restore();
    if (t > T.opet) burst(x, 400, 500, (t - T.opet) * 1.3, 41, 260, ['#ffffff', C.red, '#ffb0bf']);
    // alarm clock rings on "nisi na vreme"
    const as = pop(t, T.nisi, 0.35, 1.8);
    if (as > 0) { x.save(); x.translate(610, 200); x.scale(as, as); alarm(x, 0, 0, 52, t, t < T.sem + 0.3); x.restore(); }
    // hero + the blank seminar paper
    blob(x, 200, 990, 100, PAL.hero, { t, mood: 'worry', look: t < T.sem ? [0.3, -1] : [1, -0.2], blink: blinkAt(t, 0.9), sweat: 1, arms: [0.3, 0.3], squash: 0.1 * seg(t, T.opet, T.opet + 0.1) * (1 - seg(t, T.opet + 0.1, T.opet + 0.4)) });
    const ps = pop(t, T.sem, 0.4, 1.5);
    if (ps > 0) {
      x.save(); x.translate(500, 960); x.rotate(0.05); x.scale(ps, ps);
      x.fillStyle = 'rgba(10,8,46,0.4)'; rr(x, -122, -158, 250, 320, 16); x.fill();
      x.fillStyle = BR.cream; rr(x, -128, -166, 250, 320, 16); x.fill();
      x.fillStyle = BR.terra; rr(x, -128, -166, 250, 26, 14); x.fill(); x.fillRect(-128, -152, 250, 12);
      text(x, 'SEMINARSKI', -3, -100, 30, BR.brown, { font: 'head', shadow: false });
      text(x, 'RAD', -3, -64, 36, BR.terra, { font: 'head', shadow: false });
      for (let k = 0; k < 5; k++) { x.fillStyle = BR.line; rr(x, -100, -20 + k * 26, 194 - (k % 2) * 40, 7, 3.5); x.fill(); }
      const zs = pop(t, T.rad, 0.3, 2);
      x.save(); x.translate(-3, 124); x.scale(zs, zs); text(x, '0 strana', 0, 0, 34, C.red, { shadow: false }); x.restore();
      x.restore();
    }
    x.restore();
  }

  // ================= SCENE 3: more luck than brains =================
  function sceneLuck(x, W, H_, t) {
    night(x, W, H_, t, 1080);
    const tilt = -0.3 * eo(seg(t, T.vise - 0.1, T.vise + 0.35)), wob = Math.sin((t - T.vise) * 12) * 0.06 * Math.exp(-Math.max(0, t - T.vise) * 3) * (t > T.vise ? 1 : 0);
    const th = tilt + wob, piv = [360, 520], L = 270, ins = back(seg(t, T.cut2 - 0.05, T.cut2 + 0.35), 1.2);
    x.save(); x.translate(360, 1080); x.scale(ins, ins); x.translate(-360, -1080);
    // stand
    x.fillStyle = '#c5cdf0'; x.beginPath(); x.moveTo(250, 1080); x.lineTo(470, 1080); x.lineTo(380, 1010); x.lineTo(340, 1010); x.closePath(); x.fill();
    x.fillStyle = '#9aa3d8'; rr(x, 348, 520, 24, 500, 12); x.fill();
    ball(x, piv[0], piv[1], 26, ['#ffffff', '#c5cdf0', '#3c4382'], { sha: 0.4 });
    const ends = [-1, 1].map((sd) => [piv[0] + Math.cos(th) * L * sd, piv[1] + Math.sin(th) * L * sd]);
    x.strokeStyle = '#c5cdf0'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(ends[0][0], ends[0][1]); x.lineTo(ends[1][0], ends[1][1]); x.stroke();
    ends.forEach(([ex, ey], i) => {
      const py = ey + 200;
      x.strokeStyle = 'rgba(200,210,255,0.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - 85, py); x.moveTo(ex, ey); x.lineTo(ex + 85, py); x.stroke();
      if (i === 0) clover(x, ex, py - 70, pop(t, T.cut2 + 0.15, 0.4, 1.6) * (1 + 0.15 * pop(t, T.sreca, 0.3, 2) * (1 - seg(t, T.sreca + 0.2, T.sreca + 0.5))));
      else brain(x, ex, py - 26 - Math.abs(Math.sin(seg(t, T.pamet - 0.1, T.pamet + 0.5) * Math.PI * 2)) * 30, 24 * pop(t, T.cut2 + 0.25, 0.4, 1.6));
      x.fillStyle = '#9aa3d8'; x.beginPath(); x.moveTo(ex - 100, py); x.lineTo(ex + 100, py); x.quadraticCurveTo(ex + 80, py + 40, ex, py + 40); x.quadraticCurveTo(ex - 80, py + 40, ex - 100, py); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.35)'; rr(x, ex - 80, py + 4, 160, 6, 3); x.fill();
      const ls = i === 0 ? pop(t, T.sreca, 0.35, 1.8) : pop(t, T.pamet, 0.35, 1.8);
      pill(x, ex, py + 92, i === 0 ? 'SREĆA' : 'PAMET', 36, { s: ls, bg: i === 0 ? C.green : '#ff8fb3' });
    });
    x.restore();
    // ">" between the labels
    const gs = pop(t, T.pamet + 0.15, 0.35, 2);
    if (gs > 0) { x.save(); x.translate(360, 260); x.scale(gs, gs); text(x, 'SREĆA > PAMET', 0, 0, 58, C.yellow, { font: 'head' }); x.restore(); }
    blob(x, 600, 1170, 78, PAL.hero, { t, mood: 'happy', blush: 0.6, arms: [2.2 + 0.2 * Math.sin(t * 6), 2.2 + 0.2 * Math.sin(t * 6 + 1)] });
  }

  // ================= SCENE 4: the phone (night): Hitno 24h, then Gori mi pod nogama 12h, the price =================
  const PH = [322, 590], PS = 1.2;
  const TAP = () => ({ hitna: T.hitna + 0.05, gori: T.gori + 0.05 });
  function phoneState(t) {
    const tp = TAP();
    const sel = t < tp.hitna ? 0 : t < tp.gori ? 1 : 2;
    const selA = [0, 1, 2].map((i) => (i === 0 ? 1 - seg(t, tp.hitna, tp.hitna + 0.1) : i === 1 ? seg(t, tp.hitna, tp.hitna + 0.25) * (1 - seg(t, tp.gori, tp.gori + 0.1)) : seg(t, tp.gori, tp.gori + 0.25)));
    let price = lerp(1700, 2550, eio(seg(t, tp.hitna + 0.05, tp.hitna + 0.5)));
    price = lerp(price, 3400, eio(seg(t, tp.gori + 0.05, tp.gori + 0.55)));
    const pricePulse = Math.max(seg(t, tp.hitna, tp.hitna + 0.1) * (1 - seg(t, tp.hitna + 0.5, tp.hitna + 0.9)), seg(t, tp.gori, tp.gori + 0.1) * (1 - seg(t, T.uz - 0.3, T.uz)), seg(t, T.uz, T.uz + 0.2));
    return { sel, selA, price, pricePulse };
  }
  function phoneCam(t) {
    // zoom into the price box on "uz adekvatnu novčanu kompenzaciju"
    const z = eio(seg(t, T.uz - 0.15, T.adekvatnu + 0.2));
    const [, py] = pricePos({});
    const s = lerp(PS, 1.6, z), cx = lerp(PH[0], 360, z), cy = lerp(PH[1], 640 - py * 1.6, z);
    return { cx, cy, s };
  }
  function scenePhone(x, W, H_, t) {
    night(x, W, H_, t, 1090);
    const fireA = Math.max(0.55 * eo(seg(t, T.bas1 - 0.1, T.bas1 + 0.3)), 1 * eo(seg(t, T.bas2 - 0.1, T.bas2 + 0.3)));
    const fireAmp = fireA * (1 + 0.25 * seg(t, T.gori, T.gori + 0.3));
    // fire glow tints the night
    if (fireA > 0) { x.fillStyle = H.rgba('#ff5a2a', 0.16 * fireA); x.fillRect(0, 0, W, H_); }
    const enter = back(seg(t, T.cut3 - 0.05, T.cut3 + 0.4), 1.2);
    const cam = phoneCam(t);
    const [shx, shy] = fireA > 0.5 ? [Math.sin(t * 40) * 2.5 * fireA, Math.cos(t * 33) * 2 * fireA] : [0, 0];
    const st = phoneState(t);
    const pcx = cam.cx + shx, pcy = cam.cy + lerp(1000, 0, enter) + shy, ps = cam.s;
    phone(x, pcx, pcy, ps, t, st);
    const L2S = (p) => [pcx + p[0] * ps, pcy + p[1] * ps];
    // stickers 24h / 12h next to their options
    const z = eio(seg(t, T.uz - 0.15, T.adekvatnu + 0.2));
    const s24 = pop(t, T.h24, 0.35, 1.8) * (1 - z), s12 = pop(t, T.h12, 0.35, 1.8) * (1 - z);
    { const [, oy] = L2S(optPos({}, 1)); sticker(x, 600, oy - 70, 66, '24h', ['#ffe28a', '#f0a91e', '#9a5a00'], s24 * (1 - 0.25 * seg(t, T.h12 - 0.1, T.h12 + 0.2)), 0.12, clockIcon(x)); }
    { const [, oy] = L2S(optPos({}, 2)); sticker(x, 604, oy + 70, 80, '12h', ['#ffb08a', '#ff5a2a', '#9c1e10'], s12, -0.1, flameIcon(x)); }
    // the hero, bottom right, with the pointing hand
    const heroY = 1110 + lerp(300, 0, enter);
    const mood = t < T.bas1 ? 'neutral' : t < T.uz ? 'worry' : 'happy';
    // hand keyframes (fingertip in phone-local coordinates)
    const rest = [110, 300], o1 = optPos({}, 1), o2 = optPos({}, 2), tp = TAP();
    const keys = [[0, rest], [tp.hitna - 0.45, rest], [tp.hitna - 0.1, [110, o1[1]]], [tp.hitna + 0.35, [110, o1[1]]], [tp.hitna + 0.8, rest], [T.stik - 0.05, rest], [tp.gori - 0.12, [140, o2[1]]], [tp.gori + 0.4, [140, o2[1]]], [tp.gori + 0.9, rest], [999, rest]];
    let fl = rest; for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t < keys[i + 1][0]) { const u = eio(seg(t, keys[i][0], keys[i + 1][0])); fl = [lerp(keys[i][1][0], keys[i + 1][1][0], u), lerp(keys[i][1][1], keys[i + 1][1][1], u)]; }
    const press = Math.max(...[tp.hitna, tp.gori].map((q) => seg(t, q - 0.08, q) * (1 - seg(t, q + 0.05, q + 0.2))));
    const age = Math.min(...[tp.hitna, tp.gori].map((q) => (t >= q ? t - q : 9)));
    const [fx, fy] = L2S(fl);
    const handA = 1 - z;
    blob(x, 600, heroY, 105, PAL.hero, { t, mood, look: [-0.8, -0.7], blink: blinkAt(t, 1.7), sweat: t > T.bas1 && t < T.uz ? 1 : 0, arms: [2.4, 2.7] });
    if (handA > 0.02) { x.save(); x.globalAlpha = handA; hand(x, 600 - 105 * 1.25, heroY - 31, fx, fy + press * 4, press, age); x.restore(); }
    // the fire under his feet
    fire(x, 360, 1330, 860, fireAmp, t);
    // "baš, baš u problemu": a little red alert pill
    { const s = pop(t, T.problemu, 0.3, 1.8) * (1 - seg(t, T.stik + 0.3, T.stik + 0.6)); pill(x, 360, 150, 'baš, baš u problemu', 40, { s, bg: C.red, fg: '#ffffff' }); }
    // money: banknotes fly into the price box
    if (t > T.uz - 0.2) {
      const [bx, by] = L2S(pricePos({}));
      [T.adekvatnu, T.novcanu, T.komp, T.komp + 0.25].forEach((q, i) => {
        const u = eo(seg(t, q - 0.12, q + 0.35)), sd = i % 2 ? 1 : -1;
        const nx = lerp(360 + sd * 520, bx + sd * (150 - i * 40), u), ny = lerp(by - 300 + i * 120, by + 80 + i * 10, u);
        banknote(x, nx, ny, sd * (0.5 - u * 0.4) + i * 0.08, u > 0 ? 1.1 : 0);
      });
      const ks = pop(t, T.komp, 0.35, 1.6);
      pill(x, 360, 940, 'adekvatna kompenzacija', 40, { s: ks, bg: C.yellow });
    }
  }

  // ================= SCENE 5: the team drops everything else (cream) =================
  const TEAM3 = [{ x: 140, y: 560, tx: 165, ty: 900 }, { x: 360, y: 470, tx: 360, ty: 640 }, { x: 580, y: 560, tx: 555, ty: 900 }];
  function sceneTeam(x, W, H_, t) {
    creamBg(x, W, H_);
    const em = 1 + 0.2 * (1 - eo(seg(t, T.flood[1], T.flood[1] + 0.7)));
    x.save(); x.translate(360, 640); x.scale(em, em); x.translate(-360, -640);
    x.fillStyle = BR.line; x.beginPath(); x.ellipse(360, 1230, 640, 250, 0, 0, TAU); x.fill();
    x.fillStyle = '#ecdcc9'; x.beginPath(); x.ellipse(360, 1240, 610, 230, 0, 0, TAU); x.fill();
    // spotlight on the hero ("samo za tebe")
    const spot = eo(seg(t, T.samo - 0.15, T.samo + 0.3));
    if (spot > 0) {
      const g = x.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, H.rgba('#ffffff', 0)); g.addColorStop(1, H.rgba('#ffffff', 0.85 * spot));
      x.fillStyle = g; x.beginPath(); x.moveTo(300, 0); x.lineTo(420, 0); x.lineTo(560, 1030); x.lineTo(160, 1030); x.closePath(); x.fill();
      x.fillStyle = H.rgba('#ffffff', 0.8 * spot); x.beginPath(); x.ellipse(360, 1030, 200, 34, 0, 0, TAU); x.fill();
    }
    const go = eio(seg(t, T.radi - 0.15, T.radi + 0.45));
    // desks with the other piles ("sve ostalo")
    TEAM3.forEach((m, i) => {
      const dA = 1 - seg(t, T.radi - 0.1, T.radi + 0.2);
      if (dA > 0) { x.save(); x.globalAlpha = dA; x.fillStyle = BR.terraD; rr(x, m.x - 95, m.y + 70, 190, 18, 9); x.fill(); x.fillRect(m.x - 80, m.y + 86, 10, 70); x.fillRect(m.x + 70, m.y + 86, 10, 70); x.restore(); }
      // papers: on the desk, then thrown away
      const th = seg(t, T.ostavlja - 0.1, T.ostavlja + 0.7);
      for (let k = 0; k < 4; k++) {
        const r = H.rng(500 + i * 10 + k), dir = i === 0 ? -1 : i === 2 ? 1 : (k % 2 ? 1 : -1);
        const px = m.x - 50 + k * 30 + dir * eo(th) * r.range(250, 420), py = m.y + 52 - k * 4 - Math.sin(th * Math.PI) * r.range(150, 280) + th * 260, rot = th * r.range(-6, 6) + (k - 1.5) * 0.08;
        const a = 1 - seg(th, 0.6, 1);
        if (a <= 0) continue;
        x.save(); x.globalAlpha = a; x.translate(px, py); x.rotate(rot); x.fillStyle = k % 2 ? '#ffffff' : BR.beige; rr(x, -30, -20, 60, 40, 5); x.fill(); x.fillStyle = BR.line; rr(x, -22, -10, 40, 4, 2); x.fill(); rr(x, -22, 0, 30, 4, 2); x.fill(); x.restore();
      }
      const ls = pop(t, T.ostalo - 0.05, 0.3, 1.6) * (1 - seg(t, T.ostavlja + 0.15, T.ostavlja + 0.35));
      if (i === 1) pill(x, 360, 330, 'sve ostalo', 34, { s: Math.max(ls, pop(t, T.nas + 0.1, 0.3, 1.6) * (1 - seg(t, T.ostavlja + 0.15, T.ostavlja + 0.35))), bg: BR.brown, fg: BR.cream, flat: true });
      // the team member
      const s = pop(t, T.flood[1] + i * 0.08, 0.4, 1.6);
      const jx = lerp(m.x, m.tx, go), jy = lerp(m.y, m.ty, go) - Math.sin(go * Math.PI) * 120;
      blob(x, jx, jy - (t > T.radi + 0.5 ? Math.abs(Math.sin(t * 4.5 + i)) * 10 : 0), 72 * s, PAL.terra, { t: t + i, mood: t > T.radi ? 'happy' : 'neutral', look: t < T.ostavlja ? [0, 0.6] : [(360 - jx) / 200, 0.6], arms: t < T.ostavlja ? [0.9, 0.9] : t < T.radi ? [2.6, 2.6] : i === 1 ? [1.6, 1.6] : i === 0 ? [0.6, 1.9] : [1.9, 0.6] });
    });
    // the hero: fire out, a bit of smoke, relieved
    smoke(x, 360, 1050, t, T.flood[1], 1 - seg(t, T.tebe, T.tebe + 0.6));
    blob(x, 360, 900, 110, PAL.hero, { t, mood: t < T.radi ? 'worry' : 'happy', look: [0, -0.8], blink: blinkAt(t, 0.3), blush: t > T.samo ? 0.6 : 0, sweat: t < T.radi ? 1 : 0, arms: t > T.samo ? [2.6 + 0.2 * Math.sin(t * 8), 2.6 + 0.2 * Math.sin(t * 8 + 1)] : [0.4, 0.4] });
    for (let k = 0; k < 4; k++) { const ag = ((t - T.tebe + k * 0.4) % 1.6); if (t > T.tebe - 0.1) heart(x, 230 + k * 87, 760 - ag * 90, 24 * back(cl(ag / 0.3)), k % 2 ? BR.terra : BR.terraD, 1 - seg(ag, 1.0, 1.6)); }
    x.restore();
    const ps = pop(t, T.samo, 0.4, 1.6);
    if (ps > 0) { x.save(); x.translate(360, 210); x.scale(ps, ps); text(x, 'samo za tebe', 0, 0, 84, BR.terra, { font: 'head', shadow: false }); x.restore(); }
  }

  // ================= SCENE 6: order on the site (cream) =================
  function scene2Phone(x, W, H_, t) {
    creamBg(x, W, H_);
    x.fillStyle = BR.beige; x.beginPath(); x.arc(360, 600, 330, 0, TAU); x.fill();
    x.strokeStyle = BR.line; x.lineWidth = 6; x.setLineDash([0.01, 22]); x.lineCap = 'round'; x.beginPath(); x.arc(360, 600, 380, 0, TAU); x.stroke(); x.setLineDash([]);
    const enter = back(seg(t, T.cut5 - 0.05, T.cut5 + 0.4), 1.2);
    const url = 'seminarski.in.rs', ty = seg(t, T.udji - 0.05, T.sajt + 0.05), nch = Math.round(ty * url.length);
    const load = seg(t, T.sajt + 0.05, T.sajt + 0.35);
    const scroll = HOME_H * eio(seg(t, T.izaberi - 0.1, T.izaberi + 0.4));
    const tapR = T.rok, tapB = T.posalji + 0.1;
    const selA = [1 - seg(t, tapR, tapR + 0.1), 0, seg(t, tapR, tapR + 0.25)];
    const price = lerp(1700, 3400, eio(seg(t, tapR + 0.05, tapR + 0.5)));
    const st = { home: true, scroll, url: url.slice(0, nch), caret: ty < 1, load: t > T.sajt ? load : null, pageA: eo(seg(t, T.sajt + 0.05, T.sajt + 0.3)), selA, price, pricePulse: seg(t, tapR, tapR + 0.1) * (1 - seg(t, tapR + 0.6, tapR + 0.9)), btnPress: seg(t, tapB - 0.08, tapB) * (1 - seg(t, tapB + 0.1, tapB + 0.3)), sent: seg(t, T.upit - 0.05, T.upit + 0.35) };
    const pcx = 322, pcy = 590 + lerp(1000, 0, enter), ps = PS;
    phone(x, pcx, pcy, ps, t, st);
    const L2S = (p) => [pcx + p[0] * ps, pcy + p[1] * ps];
    const rest = [110, 300], o2 = optPos(st, 2), bt = btnPos({ home: true, scroll: HOME_H });
    const o2f = optPos({ home: true, scroll: HOME_H }, 2);
    const keys = [[0, rest], [tapR - 0.45, rest], [tapR - 0.1, [140, o2f[1]]], [tapR + 0.3, [140, o2f[1]]], [tapB - 0.12, [100, bt[1]]], [tapB + 0.12, [100, bt[1]]], [tapB + 0.45, rest], [999, rest]];
    let fl = rest; for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t < keys[i + 1][0]) { const u = eio(seg(t, keys[i][0], keys[i + 1][0])); fl = [lerp(keys[i][1][0], keys[i + 1][1][0], u), lerp(keys[i][1][1], keys[i + 1][1][1], u)]; }
    const press = Math.max(...[tapR, tapB].map((q) => seg(t, q - 0.08, q) * (1 - seg(t, q + 0.05, q + 0.2))));
    const age = Math.min(...[tapR, tapB].map((q) => (t >= q ? t - q : 9)));
    const [fx, fy] = L2S(fl);
    const heroY = 1160 + lerp(300, 0, enter);
    blob(x, 600, heroY, 105, PAL.hero, { t, mood: 'happy', look: [-0.8, -0.7], blink: blinkAt(t, 0.7), arms: [2.4, 2.7] });
    hand(x, 600 - 105 * 1.25, heroY - 31, fx, fy + press * 4, press, age);
    if (t > T.upit) burst(x, 330, 720, (t - T.upit) * 1.2, 95, 220, [BR.terra, '#2fbf5b', '#ffffff']);
    void o2;
  }

  // ================= SCENE 7: logo (cream) =================
  const TEAM2 = [{ x: 140, y: 960, r: 80, ph: 0 }, { x: 580, y: 960, r: 80, ph: 1.7 }];
  function sceneEnd(x, W, H_, t) {
    creamBg(x, W, H_);
    const em = 1 + 0.15 * (1 - eo(seg(t, T.cut6, T.cut6 + 0.6)));
    x.save(); x.translate(360, 640); x.scale(em, em); x.translate(-360, -640);
    x.fillStyle = BR.beige; x.beginPath(); x.arc(360, 560, 300, 0, TAU); x.fill();
    x.strokeStyle = BR.line; x.lineWidth = 6; x.setLineDash([0.01, 22]); x.lineCap = 'round'; x.beginPath(); x.arc(360, 560, 350 + 6 * Math.sin(t * 2), 0, TAU); x.stroke(); x.setLineDash([]);
    const r = H.rng(808);
    for (let i = 0; i < 12; i++) { const sx = r.range(40, 680), sy = r.range(140, 760), sz = r.range(8, 16) * (0.6 + 0.4 * Math.sin(t * 3 + i)); spark(x, sx, sy, sz * pop(t, T.cut6 + 0.1 + i * 0.05, 0.4), i % 3 ? BR.terra : BR.line, 1); }
    x.fillStyle = BR.line; x.beginPath(); x.ellipse(360, 1230, 640, 260, 0, 0, TAU); x.fill();
    x.fillStyle = '#ecdcc9'; x.beginPath(); x.ellipse(360, 1242, 610, 236, 0, 0, TAU); x.fill();
    TEAM2.forEach((m, i) => { const s = pop(t, T.cut6 + 0.1 + i * 0.08, 0.4, 1.6); blob(x, m.x, m.y - Math.abs(Math.sin(t * 4.5 + m.ph)) * 12, m.r * s, PAL.terra, { t: t + i, mood: 'happy', arms: i === 0 ? [2.5 + 0.3 * Math.sin(t * 7), 1.7] : [1.7, 2.5 + 0.3 * Math.sin(t * 7 + 1)], rot: (i ? -1 : 1) * 0.12 }); });
    blob(x, 360, 900 - Math.abs(Math.sin(t * 4.5)) * 16, 118 * pop(t, T.cut6, 0.4, 1.6), PAL.hero, { t, mood: 'happy', blush: 0.6, arms: [2.7 + 0.25 * Math.sin(t * 8), 2.7 + 0.25 * Math.sin(t * 8 + 1.3)] });
    x.restore();
    // www.seminarski.in.rs (logo colours)
    const px = 76, yy = 400;
    x.font = FH(px); const wS = x.measureText('seminarski').width, wI = x.measureText('.in').width, wR = x.measureText('.rs').width, x0 = 360 - (wS + wI + wR) / 2;
    const sW = pop(t, T.www, 0.35, 1.6); x.save(); x.translate(360, yy - 92); x.scale(sW, sW); text(x, 'www.', 0, 0, 48, BR.brownL, { font: 'head', shadow: false }); x.restore();
    const sS = pop(t, T.sem2, 0.4, 1.5); x.save(); x.translate(x0 + wS / 2, yy); x.scale(sS, sS); text(x, 'seminarski', 0, 0, px, BR.brown, { font: 'head', shadow: false }); x.restore();
    const sI = pop(t, T.in, 0.35, 1.8); x.save(); x.translate(x0 + wS + wI / 2, yy); x.scale(sI, sI); text(x, '.in', 0, 0, px, BR.terra, { font: 'head', shadow: false }); x.restore();
    const sR = pop(t, T.rs, 0.35, 1.8); x.save(); x.translate(x0 + wS + wI + wR / 2, yy); x.scale(sR, sR); text(x, '.rs', 0, 0, px, BR.terra, { font: 'head', shadow: false }); x.restore();
    arrow(x, [[110, yy + 82], [260, yy + 128], [460, yy + 128], [610, yy + 78]], eio(seg(t, T.rs + 0.25, T.rs + 0.85)), BR.terra, 10, { dots: true, head: false });
    burst(x, x0 + wS + wI + wR / 2, yy, (t - T.rs) * 1.1, 88, 200, [BR.terra, BR.terraD, BR.line]);
    // the two options, as on the site
    pill(x, 360, 610, 'Hitno · 24h', 30, { s: pop(t, T.rs + 0.35, 0.35, 1.6), bg: '#ffffff', fg: BR.brown, flat: true });
    pill(x, 360, 680, 'Gori mi pod nogama · 12h', 30, { s: pop(t, T.rs + 0.5, 0.35, 1.6), bg: BR.terra, fg: BR.cream, flat: true });
  }

  // ================= explainer =================
  const SCENES = [[0, sceneRake], [T.cut1, sceneOpet], [T.cut2, sceneLuck], [T.cut3, scenePhone], [T.flood[1], sceneTeam], [T.cut5, scene2Phone], [T.cut6, sceneEnd]];
  const SLIDE = 0.28; // quick push between the night scenes
  function explainer(ctx, W, H_, t) {
    const x = ctx;
    let k = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i][0]) k = i;
    const [t0, fn] = SCENES[k];
    const slide = k > 0 && k <= 3 && t < t0 + SLIDE;
    if (slide) {
      const u = eio(seg(t, t0, t0 + SLIDE));
      x.save(); x.translate(-W * u, 0); SCENES[k - 1][1](x, W, H_, t); x.restore();
      x.save(); x.translate(W * (1 - u), 0); fn(x, W, H_, t); x.restore();
      // a soft vertical streak to sell the push
      glow(x, W * (1 - u), 640, 420, '#bfa8ff', 0.25 * Math.sin(u * Math.PI));
    } else if (k >= 5 && t < t0 + 0.3) {
      const u = eio(seg(t, t0, t0 + 0.3));
      SCENES[k - 1][1](x, W, H_, t);
      x.save(); x.beginPath(); x.arc(360, 640, 1500 * u, 0, TAU); x.clip(); fn(x, W, H_, t); x.restore();
    } else fn(x, W, H_, t);
    // warm flood from the brand terracotta into the cream world (night -> team)
    const wo = seg(t, T.flood[0], T.flood[1]) * (1 - seg(t, T.flood[1], T.flood[2]));
    if (wo > 0) {
      const g = x.createRadialGradient(360, 700, 0, 360, 700, 1100);
      g.addColorStop(0, H.rgba('#ffffff', wo)); g.addColorStop(0.45, H.rgba(BR.cream, wo)); g.addColorStop(1, H.rgba('#f2b9a6', wo * 0.95));
      x.fillStyle = g; x.fillRect(0, 0, W, H_);
    }
    finish(x, W, H_, t);
  }

  window.FVS = { explainer, DURATION, BEATS, WORDS, T, wd, BR, PAL };
})();
