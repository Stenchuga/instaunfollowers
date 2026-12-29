// "Januar, ponoć" — seminarski.in.rs, video 3 (Nova godina). Flat-Vector Science style, portrait 720x1280 (rendered at 1080x1920).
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
    clover: ['#b8ffb0', '#3fbf5a', '#16703a'], brain: ['#ffd6e4', '#ff8fb3', '#b04a78'], violet: ['#ded0ff', '#8b5cff', '#4a2ba8'],
  };

  // ================= VOICEOVER: word times (the only source of timing) =================
  const WORDS = [
    [0.00, 0.76, 'januar'], [0.96, 1.52, 'januar'], [1.68, 2.39, 'januar'], [2.66, 3.26, 'ponoć'], [3.26, 3.36, 'je'], [3.36, 3.70, 'ljube'], [3.70, 3.96, 'se'], [3.96, 4.39, 'svi'],
    [5.35, 5.60, 'sem'], [5.60, 5.98, 'tebe'], [6.70, 7.14, 'nemaš'], [7.14, 7.86, 'vremena'], [7.98, 8.10, 'jer'], [8.10, 8.38, 'pišeš'], [8.38, 9.22, 'seminarski'], [9.22, 9.50, 'koji'], [9.50, 9.58, 'ti'], [9.58, 9.68, 'je'], [9.68, 10.00, 'uslov'], [10.00, 10.14, 'za'], [10.14, 10.51, 'ispit'],
    [11.39, 11.82, 'prepusti'], [11.82, 11.92, 'to'], [11.92, 12.31, 'nama'], [12.59, 12.70, 'da'], [12.70, 12.82, 'ne'], [12.82, 13.26, 'propusti'], [13.26, 13.70, 'šansu'], [13.70, 13.78, 'da'], [13.78, 14.48, 'upoznaš'], [14.48, 14.90, 'ljubav'], [14.90, 15.16, 'svog'], [15.16, 15.60, 'života'],
    [16.30, 16.60, 'život'], [16.60, 16.76, 'u'], [16.76, 17.30, 'samoći'], [17.43, 17.66, 'ili'], [17.66, 17.72, 'da'], [17.72, 17.86, 'nam'], [17.86, 18.32, 'poveriš'], [18.32, 18.93, 'seminarski'], [19.26, 19.32, 'ti'], [19.32, 19.87, 'odlučuješ'],
    [20.61, 21.98, 'www'], [22.00, 22.38, 'tačka'], [22.38, 23.04, 'seminarski'], [23.14, 23.44, 'tačka'], [23.44, 23.68, 'in'], [23.86, 24.12, 'tačka'], [24.12, 24.45, 'rs'],
    [25.10, 25.24, 'jer'], [25.24, 25.70, 'brinemo'], [25.70, 25.96, 'i'], [25.96, 26.08, 'za'], [26.08, 26.32, 'tvoj'], [26.32, 26.68, 'ljubavni'], [26.68, 27.00, 'život'],
  ];
  function wd(word, n = 0) {
    let k = 0;
    for (const w of WORDS) if (w[2] === word) { if (k === n) return { s: w[0], e: w[1] }; k++; }
    throw new Error('no word ' + word + ' #' + n);
  }
  const BEATS = [
    { id: 'ponoc', t0: 0, t1: wd('svi').e, screen: 'januar ×3 · 23:59 → 00:00 · vatromet · parovi se ljube' },
    { id: 'alone', t0: wd('sem').s, t1: wd('ispit').e, screen: 'sem tebe · nemaš vremena · SEMINARSKI RAD · uslov za ispit' },
    { id: 'team', t0: wd('prepusti').s, t1: wd('nama').e, screen: 'tim uzima rad i laptop · prepusti to nama' },
    { id: 'love', t0: wd('da').s, t1: wd('života').e, screen: 'susret pod vatrometom · ljubav svog života' },
    { id: 'choice', t0: wd('život', 0).s, t1: wd('odlučuješ').e, screen: 'život u samoći · ILI · da nam poveriš seminarski · ti odlučuješ?' },
    { id: 'url', t0: wd('www').s, t1: wd('život', 1).e, screen: 'www.seminarski.in.rs · jer brinemo i za tvoj ljubavni život' },
  ];
  const B = Object.fromEntries(BEATS.map((b) => [b.id, b]));
  const DURATION = Math.round((B.url.t1 + 1.1) * 10) / 10;
  const T = {
    jan: [wd('januar', 0).s, wd('januar', 1).s, wd('januar', 2).s], ponoc: wd('ponoć').s, ljube: wd('ljube').s, svi: wd('svi').s,
    cut2: wd('sem').s - 0.3, sem: wd('sem').s, tebe: wd('tebe').s, nemas: wd('nemaš').s, vremena: wd('vremena').s, pises: wd('pišeš').s, semi: wd('seminarski', 0).s, uslov: wd('uslov').s, ispit: wd('ispit').s,
    prepusti: wd('prepusti').s, semi2: wd('to').s, nama: wd('nama').s,
    cut3: wd('da', 0).s - 0.15, propusti: wd('propusti').s, sansu: wd('šansu').s, upoznas: wd('upoznaš').s, ljubav: wd('ljubav').s, zivota: wd('života').s,
    cut5: wd('život', 0).s - 0.25, zivot0: wd('život', 0).s, samoci: wd('samoći').s, ili: wd('ili').s, da2: wd('da', 2).s, poveris: wd('poveriš').s, odlucujes: wd('odlučuješ').s, choiceEnd: wd('odlučuješ').e,
    cut4: wd('www').s - 0.3, www: wd('www').s, sem3: wd('seminarski', 2).s, in: wd('in').s, rs: wd('rs').s,
    jer: wd('jer', 1).s, brinemo: wd('brinemo').s, tvoj: wd('tvoj').s, ljubavni: wd('ljubavni').s, zivot: wd('život', 1).s,
  };
  const LEAD = 0.05; // a label is fully readable right as its word is heard
  const pop = (t, s, d = 0.3, k = 1.6) => back(seg(t, s - LEAD, s - LEAD + d), k);
  const gone = (t, e, d = 0.2) => 1 - seg(t, e, e + d); // and leaves when its phrase ends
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


  // ================= fireworks =================
  const COLS = [C.yellow, C.pink, C.cyan, '#ffffff', '#ff9a7a', C.violet];
  function firework(x, f, t, k = 1) {
    const a = t - f.tb; if (a < -0.45 || a > 1.9) return;
    const R = f.R * k;
    x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    if (a < 0) {
      const yy = lerp(f.y + 420 * k, f.y, eo(1 + a / 0.45));
      x.strokeStyle = H.rgba(f.col, 0.55); x.lineWidth = 3 * k; x.beginPath(); x.moveTo(f.x, yy + 46 * k); x.lineTo(f.x, yy); x.stroke();
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(f.x, yy, 4 * k, 0, TAU); x.fill(); x.restore(); return;
    }
    if (a < 0.3) glow(x, f.x, f.y, R * 1.4, f.col, 0.55 * (1 - a / 0.3));
    const r = H.rng(f.seed), n = 22, al = 1 - cl((a - 0.5) / 1.3);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * TAU + r.range(-0.12, 0.12), d = R * r.range(0.72, 1) * eo(cl(a / 0.8)), sag = 55 * k * a * a;
      const px = f.x + Math.cos(ang) * d, py = f.y + Math.sin(ang) * d + sag, d0 = d * 0.7;
      x.strokeStyle = H.rgba(i % 3 ? f.col : '#ffffff', al * 0.8); x.lineWidth = 3.6 * k;
      x.beginPath(); x.moveTo(f.x + Math.cos(ang) * d0, f.y + Math.sin(ang) * d0 + sag * 0.8); x.lineTo(px, py); x.stroke();
      x.fillStyle = H.rgba('#ffffff', al); x.beginPath(); x.arc(px, py, 3.2 * k, 0, TAU); x.fill();
    }
    x.restore();
  }
  function makeFW(t0, t1, step, seed, box, R = [110, 170]) {
    const r = H.rng(seed), out = [];
    for (let tb = t0, i = 0; tb < t1; tb += step * r.range(0.75, 1.25), i++) out.push({ tb, x: r.range(box[0], box[2]), y: r.range(box[1], box[3]), col: COLS[i % COLS.length], seed: seed * 100 + i, R: r.range(R[0], R[1]) });
    return out;
  }
  const FW1 = makeFW(T.ponoc + 0.3, T.cut2 + 0.6, 0.34, 11, [110, 190, 610, 540]);
  FW1.unshift({ tb: T.ponoc, x: 360, y: 400, col: C.yellow, seed: 7, R: 230 });
  const FW2 = makeFW(T.cut2 - 0.6, T.cut3 + 0.4, 0.6, 22, [250, 190, 470, 360], [60, 90]);
  const FW3 = makeFW(T.cut3 - 0.3, T.cut5 + 0.5, 0.42, 33, [110, 170, 610, 480]);
  FW3.push({ tb: T.zivota, x: 360, y: 330, col: C.pink, seed: 9, R: 240 });

  // ================= backgrounds and props =================
  function skyline(x, base, dim = 1) {
    const r = H.rng(5); let X = -30;
    while (X < 740) {
      const w = r.range(70, 130), h = r.range(170, 360), dark = r() < 0.5;
      x.fillStyle = dark ? '#16124a' : '#1f1a5c'; x.fillRect(X, base - h, w, h + 60);
      for (let yy = base - h + 22; yy < base - 20; yy += 34) for (let xx = X + 14; xx < X + w - 20; xx += 26) {
        if (r() < 0.42) { x.fillStyle = H.rgba('#ffd98a', 0.85 * dim); x.fillRect(xx, yy, 11, 15); }
      }
      X += w + r.range(-12, 6);
    }
  }
  function ground(x, gy) {
    x.fillStyle = '#231a5e'; x.beginPath(); x.ellipse(360, gy + 520, 900, 540, 0, 0, TAU); x.fill();
    x.fillStyle = '#2c2270'; x.beginPath(); x.ellipse(360, gy + 540, 860, 530, 0, 0, TAU); x.fill();
  }
  function creamBg(x, W, H_) {
    const g = x.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, BR.cream); g.addColorStop(1, BR.beige);
    x.fillStyle = g; x.fillRect(0, 0, W, H_);
  }
  // two characters side by side; k = 0 apart, 1 kissing
  function pair(x, cx, cy, r, pa, pb, k, t, look, ph) {
    const d = lerp(r * 1.3, r * 0.92, k), rot = 0.24 * k, hp = k > 0.5;
    const bounce = hp ? Math.abs(Math.sin(t * 4 + ph)) * 6 : 0;
    blob(x, cx - d, cy - bounce, r, pa, { t: t + ph, rot, mood: hp ? 'happy' : 'neutral', blush: k, look, blink: blinkAt(t, ph), arms: [0.4, lerp(0.4, 1.7, k)] });
    blob(x, cx + d, cy - bounce, r, pb, { t: t + ph + 1, rot: -rot, mood: hp ? 'happy' : 'neutral', blush: k, look, blink: blinkAt(t, ph + 1.1), arms: [lerp(0.4, 1.7, k), 0.4] });
  }
  function hearts(x, cx, cy, t, t0, n = 3, cols = [C.pink, '#ff8fb3']) {
    if (t < t0) return;
    for (let i = 0; i < n; i++) {
      const ag = (t - t0 + i * 0.45) % 1.35, sx = cx + (i - (n - 1) / 2) * 34 + Math.sin(ag * 6 + i) * 8;
      heart(x, sx, cy - ag * 110, 22 * back(cl(ag / 0.3)), cols[i % cols.length], 1 - seg(ag, 0.9, 1.35));
    }
  }
  function wallClock(x, cx, cy, r, m) {
    x.fillStyle = '#0f0c38'; x.beginPath(); x.arc(cx, cy + 6, r + 8, 0, TAU); x.fill();
    x.fillStyle = '#F4F2FF'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    x.strokeStyle = '#3a3590'; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#3a3590'; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; x.beginPath(); x.arc(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, 3.5, 0, TAU); x.fill(); }
    x.lineCap = 'round'; x.strokeStyle = C.ink;
    const hand = (a, L, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(a) * L, cy - Math.cos(a) * L); x.stroke(); };
    hand(m * TAU / 12, r * 0.5, 7); hand(m * TAU, r * 0.72, 5);
    x.fillStyle = C.pink; x.beginPath(); x.arc(cx, cy, 6, 0, TAU); x.fill();
  }
  function laptop(x, cx, by, s, a = 1) {
    if (s <= 0.01) return;
    x.save(); x.globalAlpha *= a; x.translate(cx, by); x.scale(s, s);
    x.fillStyle = '#8c88c9'; rr(x, -125, -8, 250, 14, 7); x.fill();
    x.fillStyle = '#c9c5f0'; rr(x, -105, -122, 210, 116, 12); x.fill();
    x.fillStyle = '#b3aee8'; rr(x, -105, -122, 210, 14, 7); x.fill();
    x.fillStyle = BR.terra; x.beginPath(); x.arc(0, -64, 13, 0, TAU); x.fill();
    x.restore();
  }
  function lock(x, cx, cy, s, col) {
    x.save(); x.translate(cx, cy); x.scale(s, s);
    x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.arc(0, -6, 9, Math.PI, 0); x.lineTo(9, 0); x.moveTo(-9, 0); x.lineTo(-9, -6); x.stroke();
    x.fillStyle = col; rr(x, -13, -1, 26, 20, 4); x.fill(); x.restore();
  }
  function paperTag(x, cx, cy, s, rot) {
    if (s <= 0.01) return;
    x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s);
    x.fillStyle = 'rgba(10,8,46,0.4)'; rr(x, -168, -42, 336, 92, 14); x.fill();
    x.fillStyle = '#ffffff'; rr(x, -170, -50, 340, 92, 14); x.fill();
    x.fillStyle = BR.line; rr(x, -150, 24, 210, 7, 3.5); x.fill();
    x.font = FH(40); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = BR.brown; headFill(x, 'SEMINARSKI RAD', 0, -8, 40);
    x.restore();
  }

  // ================= SCENE 1: the city at midnight =================
  const PAIRS = [{ x: 126, a: PAL.terra, b: PAL.brain, ph: 0 }, { x: 360, a: PAL.violet, b: C.tan, ph: 0.8 }, { x: 594, a: PAL.clover, b: PAL.terra, ph: 1.6 }];
  function scene1(x, W, H_, t) {
    sky(x, W, H_, t, { x: t * 6, y: 0 });
    FW1.forEach((f) => firework(x, f, t));
    skyline(x, 1010);
    ground(x, 1040);
    // the clock: 23:59 -> 00:00
    const mid = t >= T.ponoc, fl = pop(t, T.ponoc + 0.12, 0.4, 2);
    x.save(); x.translate(360, 210); const cs = mid ? 0.85 + 0.25 * fl : 0.85; x.scale(cs, cs);
    x.fillStyle = '#0f0c38'; rr(x, -170, -78, 340, 156, 34); x.fill(); x.strokeStyle = mid ? C.yellow : '#3a3590'; x.lineWidth = 6; x.stroke();
    const colon = mid || Math.floor(t * 2) % 2 === 0;
    x.font = FH(104, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = mid ? C.yellow : '#F4F2FF';
    x.fillText(mid ? '00' : '23', -78, 6); x.fillText(mid ? '00' : '59', 78, 6); if (colon) x.fillText(':', 0, 0);
    x.restore();
    // "januar" ×3, then they fly away at midnight
    const out = seg(t, T.ponoc - 0.1, T.ponoc + 0.3);
    [[-70, 410, 60, '#F4F2FF', -0.08], [60, 500, 72, C.cyan, 0.06], [0, 600, 88, C.yellow, -0.04]].forEach(([dx, y, px, col, rot], i) => {
      const s = pop(t, T.jan[i], 0.35, 1.8) * (1 + 0.4 * out);
      if (s <= 0.01 || out >= 1) return;
      x.save(); x.globalAlpha = 1 - out; x.translate(360 + dx, y - out * 120); x.rotate(rot); x.scale(s, s); text(x, 'januar', 0, 0, px, col, { font: 'head' }); x.restore();
    });
    // the couples: look up at the fireworks, then kiss
    const kiss = eio(seg(t, T.ljube - 0.1, T.ljube + 0.35));
    PAIRS.forEach((p, i) => {
      const k = kiss * (i === 1 ? 1 : eio(seg(t, T.ljube - 0.1 + i * 0.06, T.ljube + 0.35 + i * 0.06)));
      pair(x, p.x, 1074, 52, p.a, p.b, k, t, mid ? [0, -1] : [0, 0], p.ph);
      hearts(x, p.x, 1000, t, T.ljube + 0.25 + i * 0.07);
    });
  }

  // ================= SCENE 2: you, alone, writing (night room) =================
  function room(x, W, H_, t) {
    const g = x.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, '#1d1957'); g.addColorStop(1, '#141046');
    x.fillStyle = g; x.fillRect(0, 0, W, H_);
    // window with the fireworks outside
    x.save(); rr(x, 200, 120, 320, 330, 20); x.clip();
    const sg = x.createLinearGradient(0, 120, 0, 450); sg.addColorStop(0, '#090b2c'); sg.addColorStop(1, '#3a1a6c'); x.fillStyle = sg; x.fillRect(200, 120, 320, 330);
    const r = H.rng(3); for (let i = 0; i < 18; i++) { x.fillStyle = H.rgba('#ffffff', 0.4 + 0.4 * Math.sin(t * 3 + i)); x.beginPath(); x.arc(r.range(205, 515), r.range(125, 445), r.range(1, 2.4), 0, TAU); x.fill(); }
    FW2.forEach((f) => firework(x, f, t, 0.55));
    x.save(); x.translate(360, 445); x.scale(0.5, 0.5); x.translate(-360, -1010); skyline(x, 1010, 0.8); x.restore();
    x.restore();
    x.strokeStyle = '#3a3590'; x.lineWidth = 16; rr(x, 200, 120, 320, 330, 20); x.stroke();
    x.lineWidth = 8; x.beginPath(); x.moveTo(360, 120); x.lineTo(360, 450); x.moveTo(200, 285); x.lineTo(520, 285); x.stroke();
    // floor, lamp light, desk
    x.fillStyle = '#120e3c'; x.fillRect(0, 1100, W, H_ - 1100);
    glow(x, 360, 880, 420, '#ffd98a', 0.14);
  }
  function desk(x) {
    x.fillStyle = '#4b2d7a'; rr(x, 60, 948, 600, 30, 12); x.fill();
    x.fillStyle = '#3b2363'; x.fillRect(100, 976, 20, 150); x.fillRect(600, 976, 20, 150);
  }
  const TEAM = [{ x0: -130, x: 140, ph: 0 }, { x0: 850, x: 580, ph: 1.3 }];
  function scene2(x, W, H_, t) {
    room(x, W, H_, t);
    // the clock runs away while you write
    wallClock(x, 615, 250, 58, 0.25 * t + 6 * cl(t - T.nemas, 0, 1.6) + 2 * cl(t - T.pises, 0, 2.4));
    const tm = seg(t, T.prepusti - 0.12, T.prepusti + 0.35), take = eio(seg(t, T.semi2 - 0.05, T.semi2 + 0.4));
    const happy = t > T.nama + 0.1, typing = t > T.pises - 0.1 && t < T.prepusti;
    const jump = happy ? Math.abs(Math.sin((t - T.nama) * 7)) * 34 * (1 - seg(t, T.cut3, T.cut3 + 0.2)) : 0;
    // the hero
    blob(x, 360, 790 - jump, 100, PAL.hero, {
      t, mood: happy ? 'happy' : t > T.sem - 0.1 ? (t > T.nemas ? 'worry' : 'sad') : 'neutral', blush: happy ? 0.6 : 0,
      look: t < T.sem - 0.1 ? [0.2, -1] : typing ? [0, 0.9] : t < T.prepusti ? [0, 0.2] : [t < T.nama ? -0.8 : 0, 0], blink: blinkAt(t, 0.4),
      sweat: t > T.nemas && t < T.prepusti ? 1 : 0,
      arms: happy ? [2.7 + 0.25 * Math.sin(t * 9), 2.7 + 0.25 * Math.sin(t * 9 + 1.3)] : typing ? [1.25 + 0.2 * Math.sin(t * 30), 1.25 + 0.2 * Math.sin(t * 30 + 2)] : [0.5, 0.5],
    });
    desk(x);
    // the team runs in, takes the paper and the laptop
    const tp = TEAM.map((m, i) => {
      const bx = lerp(m.x0, m.x, eo(tm)), by = 880 - Math.sin(tm * Math.PI) * 90 - (t > T.semi2 + 0.4 ? Math.abs(Math.sin(t * 5 + m.ph)) * 12 : 0);
      return [bx, by];
    });
    // the paper stack: on the desk, then over the left teammate's head
    const sx = lerp(150, tp[0][0], take), sy = lerp(950, tp[0][1] - 112, take);
    stack(x, sx, sy, 0.42);
    // the laptop: in front of you, then over the right teammate's head
    laptop(x, lerp(360, tp[1][0], take), lerp(950, tp[1][1] - 96, take), lerp(0.85, 0.7, take));
    if (tm > 0) TEAM.forEach((m, i) => blob(x, tp[i][0], tp[i][1], 72, PAL.terra, { t: t + i, mood: t > T.semi2 ? 'happy' : 'neutral', look: [i ? -1 : 1, 0], blink: blinkAt(t, m.ph), arms: take > 0.3 ? [2.75, 2.75] : [i ? 1.6 : 0.6, i ? 0.6 : 1.6] }));
    // words
    // every label: in on its first word, out when its phrase ends
    const s1 = pop(t, T.sem, 0.3, 1.6) * gone(t, T.nemas - 0.25);
    if (s1 > 0.01) { x.save(); x.translate(360, 590); x.scale(s1, s1); text(x, 'sem tebe', 0, 0, 82, '#F4F2FF', { font: 'head' }); x.restore(); }
    pill(x, 360, 590, 'nemaš vremena', 40, { s: pop(t, T.nemas, 0.3, 1.6) * gone(t, wd('vremena').e), bg: C.pink, fg: '#ffffff' });
    paperTag(x, 360, 585, pop(t, T.semi, 0.3, 1.6) * gone(t, T.uslov - 0.2), -0.05);
    const ls = pop(t, T.uslov, 0.3, 1.7) * gone(t, wd('ispit').e + 0.2);
    if (ls > 0.01) { const w = pill(x, 384, 590, 'uslov za ispit', 32, { s: ls, bg: C.yellow, fg: C.ink }); x.save(); x.translate(384, 590); x.scale(ls, ls); lock(x, -w / 2 - 6, 0, 1.3, C.yellow); x.restore(); }
    pill(x, 360, 590, 'prepusti to nama', 44, { s: pop(t, T.prepusti, 0.3, 1.6), bg: BR.terra, fg: BR.cream });
  }

  // ================= SCENE 3: outside, the one =================
  const P2 = 470, H0 = 250;
  function scene3(x, W, H_, t) {
    sky(x, W, H_, t, { x: t * 6, y: 0 });
    FW3.forEach((f) => firework(x, f, t));
    // a shooting star on "šansu"
    const ss = seg(t, T.sansu - 0.1, T.sansu + 0.5);
    if (ss > 0 && ss < 1) { const sx = lerp(700, 260, eo(ss)), sy = lerp(110, 300, eo(ss)); x.strokeStyle = H.rgba('#ffffff', 0.7 * (1 - ss)); x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 120, sy - 52); x.stroke(); spark(x, sx, sy, 16, C.yellow, 1); }
    x.save(); x.translate(360, 1030); x.scale(0.8, 0.8); x.translate(-360, -1030); skyline(x, 1030, 0.7); x.restore();
    ground(x, 1040);
    const walk = eo(seg(t, T.cut3, T.cut3 + 0.8)), meet = eio(seg(t, T.upoznas - 0.1, T.upoznas + 0.3)), kiss = eio(seg(t, T.zivota - 0.15, T.zivota + 0.25));
    const hx = lerp(-140, H0, walk) + 46 * kiss, px = P2 - 46 * kiss;
    const hop = walk < 1 ? Math.abs(Math.sin(t * 10)) * 22 : 0, ok = kiss > 0.5;
    blob(x, hx, 990 - hop, 100, PAL.hero, { t, rot: 0.2 * kiss, mood: ok ? 'happy' : 'neutral', blush: lerp(0, 0.9, meet), look: walk < 1 ? [1, 0] : [1, -0.1], blink: blinkAt(t, 0.2), arms: [0.4, lerp(0.4, 1.7, kiss)] });
    blob(x, px, 1000 - (ok ? Math.abs(Math.sin(t * 4)) * 6 : 0), 92, PAL.brain, { t: t + 2, rot: -0.2 * kiss, mood: ok ? 'happy' : 'neutral', blush: lerp(0, 0.9, meet), look: meet > 0.5 ? [-1, -0.1] : [0, -1], blink: blinkAt(t, 1.4), arms: [lerp(0.4, 1.7, kiss), 0.4] });
    // the heart between them
    const hs = pop(t, T.ljubav, 0.45, 1.8);
    if (hs > 0.01) heart(x, 360, lerp(820, 760, hs) - (kiss * 40), 70 * hs * (1 + 0.08 * Math.sin(t * 10)), C.pink, 1);
    hearts(x, 360, 700, t, T.zivota + 0.1, 5, [C.pink, '#ff8fb3', C.yellow]);
    const ts = pop(t, T.ljubav, 0.3, 1.6);
    if (ts > 0.01) { x.save(); x.translate(360, 520); x.scale(ts, ts); text(x, 'ljubav svog života', 0, 0, 64, '#F4F2FF', { font: 'head' }); x.restore(); }
  }


  // ================= SCENE 5: the choice. Life alone, OR leave the paper to us =================
  function cat(x, cx, by, s, t) {
    x.save(); x.translate(cx, by); x.scale(s, s);
    const g = '#8c88a8', d = '#5f5b7d';
    x.strokeStyle = d; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(34, -10); x.quadraticCurveTo(70, -20 + 8 * Math.sin(t * 3), 60, -60); x.stroke();
    x.fillStyle = g; x.beginPath(); x.ellipse(0, -30, 46, 32, 0, 0, TAU); x.fill();
    x.beginPath(); x.arc(-30, -70, 28, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(-54, -82); x.lineTo(-50, -112); x.lineTo(-34, -94); x.fill(); x.beginPath(); x.moveTo(-26, -96); x.lineTo(-10, -112); x.lineTo(-6, -80); x.fill();
    x.strokeStyle = C.ink; x.lineWidth = 3.5; x.beginPath(); x.arc(-40, -70, 6, 0.1 * Math.PI, 0.9 * Math.PI); x.stroke(); x.beginPath(); x.arc(-20, -70, 6, 0.1 * Math.PI, 0.9 * Math.PI); x.stroke();
    x.restore();
  }
  function cobweb(x, cx, cy, s) {
    x.save(); x.translate(cx, cy); x.scale(s, Math.abs(s)); x.strokeStyle = 'rgba(220,216,240,0.7)'; x.lineWidth = 2;
    for (let i = 0; i <= 5; i++) { const a = Math.PI / 2 + (i / 5) * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * -110, Math.sin(a) * 110); x.stroke(); }
    for (let r = 30; r <= 110; r += 26) { x.beginPath(); for (let i = 0; i <= 5; i++) { const a = Math.PI / 2 + (i / 5) * Math.PI / 2, px = Math.cos(a) * -r, py = Math.sin(a) * r; i ? x.quadraticCurveTo(Math.cos(a - 0.16) * -r * 0.85, Math.sin(a - 0.16) * r * 0.85, px, py) : x.moveTo(px, py); } x.stroke(); }
    x.restore();
  }
  function scene5(x, W, H_, t) {
    const u = eio(seg(t, T.ili - LEAD - 0.05, T.ili + 0.3)), edge = H_ - 640 * u;
    // top: life alone (grey, a cat, cobwebs)
    x.save(); x.beginPath(); x.rect(0, 0, W, edge); x.clip(); x.translate(0, -320 * u);
    const g = x.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, '#3a3852'); g.addColorStop(1, '#26243a'); x.fillStyle = g; x.fillRect(0, 0, W, H_ + 320);
    cobweb(x, W, 320 * u, -1.3); cobweb(x, 0, 320 * u, 1.1);
    x.fillStyle = '#2f2d47'; x.fillRect(0, 800, W, 800);
    blob(x, 320, 690, 95, PAL.hero, { t, mood: 'sad', look: [0, 0.4], blink: blinkAt(t, 0.7), arms: [0.3, 0.3] });
    x.fillStyle = 'rgba(58,56,82,0.35)'; x.beginPath(); x.arc(320, 690, 97, 0, TAU); x.fill();
    cat(x, 520, 800, 1, t);
    const s1 = pop(t, T.zivot0, 0.3, 1.6);
    if (s1 > 0.01) { x.save(); x.translate(360, 470); x.scale(s1, s1); text(x, 'život u samoći', 0, 0, 64, '#d6d3ee', { font: 'head' }); x.restore(); }
    x.restore();
    // bottom: with us (warm, the couple, the team with the paper)
    if (u > 0) {
      x.save(); x.beginPath(); x.rect(0, edge, W, 640); x.clip(); x.translate(0, edge);
      const g2 = x.createLinearGradient(0, 0, 0, 640); g2.addColorStop(0, BR.cream); g2.addColorStop(1, BR.beige); x.fillStyle = g2; x.fillRect(0, 0, W, 640);
      x.fillStyle = BR.line; x.beginPath(); x.ellipse(360, 860, 640, 330, 0, 0, TAU); x.fill();
      blob(x, 105, 470 - Math.abs(Math.sin(t * 5)) * 10, 58, PAL.terra, { t, mood: 'happy', arms: [2.8, 2.8] });
      stack(x, 105, 470 - Math.abs(Math.sin(t * 5)) * 10 - 92, 0.32);
      blob(x, 615, 470 - Math.abs(Math.sin(t * 5 + 1.3)) * 10, 58, PAL.terra, { t: t + 1, mood: 'happy', arms: [2.5 + 0.3 * Math.sin(t * 8), 1.6] });
      pair(x, 360, 440, 78, PAL.hero, PAL.brain, 0.9, t, [0, 0], 0);
      hearts(x, 360, 330, t, T.ili + 0.1, 3, [BR.terra, '#ff8fb3', BR.terraD]);
      const s2 = pop(t, T.da2, 0.3, 1.6);
      if (s2 > 0.01) { x.save(); x.translate(360, 160); x.scale(s2, s2); text(x, 'da nam poveriš seminarski', 0, 0, 46, BR.terra, { font: 'head', shadow: false }); x.restore(); }
      x.restore();
      // the divider: "ILI", then "ti odlučuješ?"
      x.fillStyle = BR.terra; x.fillRect(0, edge - 4, W, 8);
      const bi = pop(t, T.ili, 0.3, 1.8) * gone(t, wd('ti', 1).s - 0.2, 0.15);
      if (bi > 0.01) { x.save(); x.translate(360, edge); x.scale(bi, bi); x.fillStyle = BR.terra; x.beginPath(); x.arc(0, 0, 54, 0, TAU); x.fill(); x.strokeStyle = BR.cream; x.lineWidth = 6; x.stroke(); text(x, 'ILI', 0, 2, 44, BR.cream, { font: 'head', shadow: false }); x.restore(); }
      pill(x, 360, edge, 'ti odlučuješ', 44, { s: pop(t, wd('ti', 1).s, 0.3, 1.7), bg: BR.brown, fg: BR.cream });
    }
  }

  // ================= SCENE 4: logo (cream) =================
  function scene4(x, W, H_, t) {
    creamBg(x, W, H_);
    const em = 1 + 0.15 * (1 - eo(seg(t, T.cut4, T.cut4 + 0.6)));
    x.save(); x.translate(360, 640); x.scale(em, em); x.translate(-360, -640);
    x.fillStyle = BR.beige; x.beginPath(); x.arc(360, 520, 300, 0, TAU); x.fill();
    x.strokeStyle = BR.line; x.lineWidth = 6; x.setLineDash([0.01, 22]); x.lineCap = 'round'; x.beginPath(); x.arc(360, 520, 350 + 6 * Math.sin(t * 2), 0, TAU); x.stroke(); x.setLineDash([]);
    const r = H.rng(808);
    for (let i = 0; i < 12; i++) { const sx = r.range(40, 680), sy = r.range(110, 760), sz = r.range(8, 16) * (0.6 + 0.4 * Math.sin(t * 3 + i)); spark(x, sx, sy, sz * pop(t, T.cut4 + 0.1 + i * 0.05, 0.4), i % 3 ? BR.terra : BR.line, 1); }
    x.fillStyle = BR.line; x.beginPath(); x.ellipse(360, 1230, 640, 260, 0, 0, TAU); x.fill();
    x.fillStyle = '#ecdcc9'; x.beginPath(); x.ellipse(360, 1242, 610, 236, 0, 0, TAU); x.fill();
    // the team, happy, and the couple in the middle
    [[110, 0], [610, 1]].forEach(([mx, i]) => { const s = pop(t, T.cut4 + 0.1 + i * 0.08, 0.4, 1.6); blob(x, mx, 990 - Math.abs(Math.sin(t * 4.5 + i * 1.7)) * 12, 68 * s, PAL.terra, { t: t + i, mood: 'happy', arms: i === 0 ? [2.5 + 0.3 * Math.sin(t * 7), 1.7] : [1.7, 2.5 + 0.3 * Math.sin(t * 7 + 1)], rot: (i ? -1 : 1) * 0.12 }); });
    const cs = pop(t, T.cut4, 0.45, 1.6);
    pair(x, 360, 950, 92 * cs, PAL.hero, PAL.brain, 0.85, t, [0, 0], 0);
    hearts(x, 360, 820, t, T.cut4 + 0.2, 3, [BR.terra, '#ff8fb3', BR.terraD]);
    x.restore();
    // www.seminarski.in.rs (logo colours)
    const px = 76, yy = 330;
    x.font = FH(px); const wS = x.measureText('seminarski').width, wI = x.measureText('.in').width, wR = x.measureText('.rs').width, x0 = 360 - (wS + wI + wR) / 2;
    const sW = pop(t, T.www, 0.35, 1.6); x.save(); x.translate(360, yy - 92); x.scale(sW, sW); text(x, 'www.', 0, 0, 48, BR.brownL, { font: 'head', shadow: false }); x.restore();
    const sS = pop(t, T.sem3, 0.4, 1.5); x.save(); x.translate(x0 + wS / 2, yy); x.scale(sS, sS); text(x, 'seminarski', 0, 0, px, BR.brown, { font: 'head', shadow: false }); x.restore();
    const sI = pop(t, T.in, 0.35, 1.8); x.save(); x.translate(x0 + wS + wI / 2, yy); x.scale(sI, sI); text(x, '.in', 0, 0, px, BR.terra, { font: 'head', shadow: false }); x.restore();
    const sR = pop(t, T.rs, 0.35, 1.8); x.save(); x.translate(x0 + wS + wI + wR / 2, yy); x.scale(sR, sR); text(x, '.rs', 0, 0, px, BR.terra, { font: 'head', shadow: false }); x.restore();
    arrow(x, [[110, yy + 82], [260, yy + 128], [460, yy + 128], [610, yy + 78]], eio(seg(t, T.rs + 0.25, T.rs + 0.85)), BR.terra, 10, { dots: true, head: false });
    burst(x, x0 + wS + wI + wR / 2, yy, (t - T.rs) * 1.1, 88, 200, [BR.terra, BR.terraD, BR.line]);
    // "jer brinemo i za tvoj / ljubavni život"
    const l1 = pop(t, T.jer, 0.3, 1.6);
    if (l1 > 0.01) { x.save(); x.translate(360, 545); x.scale(l1, l1); text(x, 'jer brinemo i za tvoj', 0, 0, 48, BR.brown, { font: 'head', shadow: false }); x.restore(); }
    const l2 = pop(t, T.ljubavni, 0.35, 1.8);
    if (l2 > 0.01) {
      x.save(); x.translate(360, 625); x.scale(l2, l2); text(x, 'ljubavni život', -30, 0, 70, BR.terra, { font: 'head', shadow: false });
      x.font = FH(70); heart(x, 30 + x.measureText('ljubavni život').width / 2, -4, 30 * (1 + 0.1 * Math.sin(t * 9)), BR.terra, 1); x.restore();
    }
  }

  // ================= explainer =================
  const SCENES = [[0, scene1], [T.cut2, scene2], [T.cut3, scene3], [T.cut5, scene5], [T.cut4, scene4]];
  function explainer(ctx, W, H_, t) {
    const x = ctx;
    let k = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i][0]) k = i;
    const [t0, fn] = SCENES[k];
    if (k > 0 && t < t0 + 0.3) {
      const u = eio(seg(t, t0, t0 + 0.3));
      SCENES[k - 1][1](x, W, H_, t);
      x.save(); x.beginPath(); x.arc(360, 640, 1500 * u, 0, TAU); x.clip(); fn(x, W, H_, t); x.restore();
    } else fn(x, W, H_, t);
    finish(x, W, H_, t);
  }

  window.FVS = { explainer, DURATION, BEATS, WORDS, T, wd, BR, PAL, FW: { s1: FW1, win: FW2, s3: FW3 } };
})();
