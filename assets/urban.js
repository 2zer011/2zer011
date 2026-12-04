/* urban.js - GIAO DIEN "DO THI" rieng cho deck Bai 10.2 (do thi hoa). ES5 thuan, khong thu vien.
   Nap SAU fx4.js va TRUOC engine.js. Khong sua engine.js / fx3.js / fx4.js; deck khac (10.1) khong nap file nay nen khong doi.
   Gom:
   1) Moi slide co 1 canh nen do thi sinh bang toan (theo data-urb): duong chan troi nhieu lop, cua so den nhap nhay,
      den bao do tren dinh toa nha, may bay, xe chay tren duong, xe may, long phuong... Moi slide mot hinh khac nhau.
   2) Thay duong dong muc (fx4) bang ban do duong pho; thay dia cau o bia/ket bang bieu tuong "toa nha moc len + dan cu do ve".
   3) Hai kieu chuyen slide moi: data-t="skyline" (duong chan troi nhu len) va "lane" (dai den xe quet ngang).
   4) Moi lan bam hien 1 khoi: cac cua so toa nha sang len mot nhip.
   Tat ca bo try/catch: loi thi bai van chay. Phim L (Lite) tat chuyen dong nen. */
(function (w, d) {
  'use strict';
  var stage = d.getElementById('stage');
  if (!stage) return;
  var W = 1280, H = 720, SV = 'xmlns="http://www.w3.org/2000/svg"';

  function rng(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function f(n) { return String(Math.round(n * 10) / 10); }
  function I(n) { return String(Math.round(n)); }
  function lite() { return /\blite\b/.test(d.body.className); }

  /* ---------- duong chan troi: 1 path than nha + 5 path cua so (dung chung 1 phan tu, nhe DOM) ---------- */
  function skyline(R, o) {
    var body = '', ph = ['', '', '', '', ''], bk = '', x = o.x0 === undefined ? -20 : o.x0, x1 = o.x1 === undefined ? W + 20 : o.x1;
    var wn = o.win, bt = o.base + 6, bw, t, k, bh, top, st, xe, iw, ix, ih, ah, ax, cols, rows, sx, r, c, q, ix2, rect;
    while (x < x1) {
      bw = o.wmin + R() * (o.wmax - o.wmin);
      t = (x + bw / 2) / W; if (t < 0) t = 0; if (t > 1) t = 1;
      k = o.lm + (o.rm - o.lm) * t;
      bh = (o.hmin + R() * (o.hmax - o.hmin)) * k;
      top = o.base - bh; st = R(); xe = x + bw;
      rect = 'M' + I(x) + ' ' + I(bt) + 'V' + I(top) + 'H' + I(xe) + 'V' + I(bt) + 'Z';
      if (st < .40) body += rect;
      else if (st < .66) {
        iw = bw * (.4 + R() * .25); ix = x + (bw - iw) / 2; ih = 12 + R() * 34;
        body += rect + 'M' + I(ix) + ' ' + I(top) + 'V' + I(top - ih) + 'H' + I(ix + iw) + 'V' + I(top) + 'Z';
      } else if (st < .84) {
        ah = 16 + R() * 46; ax = x + bw / 2;
        body += rect + 'M' + f(ax - 1.2) + ' ' + I(top) + 'V' + I(top - ah) + 'h2.4V' + I(top) + 'Z';
        if (o.beacons && R() < .85) bk += '<circle class="bk" cx="' + f(ax) + '" cy="' + I(top - ah) + '" r="2.6" style="animation-delay:-' + f(R() * 2) + 's"/>';
      } else {
        body += 'M' + I(x) + ' ' + I(bt) + 'V' + I(top + 8 + R() * 16) + 'L' + I(xe) + ' ' + I(top) + 'V' + I(bt) + 'Z';
      }
      if (wn) {
        cols = Math.floor((bw - 6) / wn.gx); rows = Math.floor((bh - 12) / wn.gy);
        sx = x + (bw - cols * wn.gx + (wn.gx - wn.w)) / 2;
        for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) if (R() < wn.p) {
          q = R(); ix2 = q < .5 ? 0 : q < .62 ? 1 : q < .76 ? 2 : q < .89 ? 3 : 4;
          ph[ix2] += 'M' + I(sx + c * wn.gx) + ' ' + I(top + 9 + r * wn.gy) + 'h' + wn.w + 'v' + wn.h + 'h-' + wn.w + 'z';
        }
      }
      x = xe + (o.gap === undefined ? 3 : o.gap) * R() - 1;
    }
    return { body: body, ph: ph, bk: bk };
  }
  function sk(R, o, fill, opa) {
    var s = skyline(R, o);
    return '<g><path d="' + s.body + '" fill="' + fill + '"' + (opa ? ' opacity="' + opa + '"' : '') + '/>' +
      (o.win ? '<path class="w0" d="' + s.ph[0] + '"/><path class="w1" d="' + s.ph[1] + '"/><path class="w2" d="' + s.ph[2] + '"/><path class="w3" d="' + s.ph[3] + '"/><path class="w4" d="' + s.ph[4] + '"/>' : '') +
      s.bk + '</g>';
  }

  function stars(R, n, ymax) {
    var s = '', i;
    for (i = 0; i < n; i++) s += '<circle class="' + (R() < .35 ? 'a-tw' : '') + '" cx="' + I(R() * W) + '" cy="' + I(R() * ymax) + '" r="' + f(.6 + R() * 1.3) + '" fill="#fff" opacity="' + f(.35 + R() * .5) + '" style="animation-delay:-' + f(R() * 3) + 's"/>';
    return s;
  }
  function plane(y, dur, delay) {
    return '<g class="u-fly" style="animation-duration:' + dur + 's;animation-delay:' + delay + 's"><line x1="-46" y1="' + y + '" x2="0" y2="' + y + '" stroke="rgba(255,255,255,.28)" stroke-width="1.4"/><circle cx="0" cy="' + y + '" r="1.8" fill="#fff"/><circle class="bk" cx="-8" cy="' + y + '" r="1.8" fill="#ff5d73"/></g>';
  }
  function moon(x, y, r, c1, c2) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 3.2) + '" fill="url(#umoon)" opacity=".55"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c1 + '"/><circle cx="' + (x - r * .28) + '" cy="' + (y - r * .2) + '" r="' + (r * .2) + '" fill="' + c2 + '" opacity=".35"/>';
  }

  /* ---------- duong + xe chay (nam trong svg.sc o day slide, co parallax theo chuot) ---------- */
  function road(R, o) {
    var y0 = o.y0, h = o.h, s = '', i, y, len, dur, del, n = o.cars || 7, cls;
    s += '<rect x="-30" y="' + y0 + '" width="1340" height="' + (h + 12) + '" fill="' + (o.col || '#04060d') + '"/>';
    s += '<rect x="-30" y="' + y0 + '" width="1340" height="2.5" fill="' + (o.edge || 'rgba(255,230,170,.22)') + '"/>';
    s += '<line class="u-dash" x1="-30" y1="' + f(y0 + h * .55) + '" x2="1310" y2="' + f(y0 + h * .55) + '" stroke="rgba(255,255,255,.3)" stroke-width="2" stroke-dasharray="26 24"/>';
    for (i = 0; i < n; i++) {
      cls = i % 2 ? 'u-cl' : 'u-cr';
      y = i % 2 ? y0 + h * .76 + R() * h * .1 : y0 + h * .22 + R() * h * .12;
      len = 60 + R() * 110; dur = 5 + R() * 7; del = -R() * 12;
      s += '<g class="' + cls + '" style="animation-duration:' + f(dur) + 's;animation-delay:' + f(del) + 's"><rect x="0" y="' + f(y) + '" width="' + I(len) + '" height="3.4" rx="1.7" fill="url(#' + (i % 2 ? 'uhl2' : 'uhl') + ')"/></g>';
    }
    return s;
  }
  function lamps(R, y0, n, h) {
    var s = '', i, x;
    for (i = 0; i < n; i++) {
      x = 80 + i * (1120 / Math.max(1, n - 1)) + (R() - .5) * 40;
      s += '<g><polygon points="' + f(x + 14) + ',' + (y0 - h + 4) + ' ' + f(x - 34) + ',' + y0 + ' ' + f(x + 62) + ',' + y0 + '" fill="url(#ulamp)" opacity=".9"/><path d="M' + f(x) + ' ' + y0 + 'V' + (y0 - h) + 'q0 -8 14 -8" stroke="#0a0c16" stroke-width="3" fill="none"/><circle cx="' + f(x + 14) + '" cy="' + (y0 - h) + '" r="3.2" fill="#ffe2a0"/></g>';
    }
    return s;
  }
  function bikes(R, y0, h, n) {
    var s = '', i, y, dur, del, back;
    for (i = 0; i < n; i++) {
      back = i % 3 === 0; y = y0 + h * (.18 + R() * .66); dur = 6 + R() * 7; del = -R() * 12;
      s += '<g class="' + (back ? 'u-cl' : 'u-cr') + '" style="animation-duration:' + f(dur) + 's;animation-delay:' + f(del) + 's">' +
        '<circle cx="' + (back ? 0 : 26) + '" cy="' + f(y) + '" r="9" fill="#ffe9a8" opacity=".22"/><circle cx="' + (back ? 0 : 26) + '" cy="' + f(y) + '" r="3" fill="#fff3c4"/>' +
        '<rect x="' + (back ? 6 : 0) + '" y="' + f(y - 2) + '" width="20" height="4" rx="2" fill="' + (back ? '#ff5d73' : '#1a1522') + '"/>' +
        (back ? '' : '<circle cx="0" cy="' + f(y) + '" r="2.2" fill="#ff5d73"/>') + '</g>';
    }
    return s;
  }

  /* ---------- ban do / mang luoi ---------- */
  function pulseLine(d, col, dur, del, w) {
    return '<path class="u-pulse" pathLength="100" d="' + d + '" stroke="' + col + '" stroke-width="' + (w || 2.2) + '" fill="none" stroke-dasharray="7 93" style="animation-duration:' + dur + 's;animation-delay:-' + del + 's"/>';
  }
  function node(x, y, r, col, del) {
    return '<circle cx="' + I(x) + '" cy="' + I(y) + '" r="' + (r * 3) + '" fill="' + col + '" class="u-tw" style="animation-delay:-' + f(del) + 's"/><circle cx="' + I(x) + '" cy="' + I(y) + '" r="' + r + '" fill="' + col + '"/>';
  }
  function gridMap(R, col) {
    var s = '', xs = [-10], ys = [-10], i, j, x, y, a, b, n = 0, lit = '', ln = '';
    while (xs[xs.length - 1] < W + 20) xs.push(xs[xs.length - 1] + 44 + R() * 48);
    while (ys[ys.length - 1] < H + 20) ys.push(ys[ys.length - 1] + 38 + R() * 42);
    for (i = 0; i < xs.length - 1; i++) for (j = 0; j < ys.length - 1; j++) {
      a = xs[i] + 5; b = ys[j] + 5;
      s += '<rect x="' + I(a) + '" y="' + I(b) + '" width="' + I(xs[i + 1] - xs[i] - 10) + '" height="' + I(ys[j + 1] - ys[j] - 10) + '" rx="3" fill="rgba(255,255,255,' + f(.018 + R() * .04) + ')"/>';
      if (R() < .09) lit += '<rect class="u-tw" x="' + I(a) + '" y="' + I(b) + '" width="' + I(xs[i + 1] - xs[i] - 10) + '" height="' + I(ys[j + 1] - ys[j] - 10) + '" rx="3" fill="' + col + '" style="animation-delay:-' + f(R() * 3) + 's"/>';
    }
    for (n = 0; n < 5; n++) {
      if (n % 2) { x = xs[1 + Math.floor(R() * (xs.length - 3))]; ln += pulseLine('M' + I(x) + ' -10V' + (H + 10), col, 5 + R() * 4, R() * 8); }
      else { y = ys[1 + Math.floor(R() * (ys.length - 3))]; ln += pulseLine('M-10 ' + I(y) + 'H' + (W + 10), col, 6 + R() * 4, R() * 8); }
    }
    for (n = 0; n < 16; n++) s += node(xs[1 + Math.floor(R() * (xs.length - 2))], ys[1 + Math.floor(R() * (ys.length - 2))], 3, n % 3 ? col : '#ffd27a', R() * 3);
    return s + lit + ln;
  }
  function ringMap(R, cx, cy, col) {
    var s = '', i, a, r;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="300" fill="url(#uheat)" opacity=".8"/>';
    for (i = 1; i <= 6; i++) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (i * 62) + '" fill="none" stroke="' + col + '" stroke-width="' + (i % 2 ? 1.2 : 2) + '" opacity="' + f(.34 - i * .03) + '" stroke-dasharray="' + (i % 2 ? '3 9' : 'none') + '"/>';
    for (i = 0; i < 14; i++) { a = i / 14 * 6.2832 + .2; s += '<line x1="' + I(cx + Math.cos(a) * 30) + '" y1="' + I(cy + Math.sin(a) * 30) + '" x2="' + I(cx + Math.cos(a) * 400) + '" y2="' + I(cy + Math.sin(a) * 400) + '" stroke="' + col + '" stroke-width="1.2" opacity=".22"/>'; }
    for (i = 0; i < 3; i++) s += '<circle class="u-ring" cx="' + cx + '" cy="' + cy + '" r="240" fill="none" stroke="' + col + '" stroke-width="2.4" style="animation-delay:-' + (i * 2.2) + 's"/>';
    for (i = 0; i < 22; i++) { a = R() * 6.2832; r = (1 + Math.floor(R() * 6)) * 62; s += node(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.4, i % 3 ? col : '#ffd27a', R() * 3); }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="12" fill="#ffd27a"/><circle class="u-ring" cx="' + cx + '" cy="' + cy + '" r="70" fill="none" stroke="#ffd27a" stroke-width="3"/>';
    return s;
  }
  function hubNet(R, cx, cy, col) {
    var s = '', ln = '', nd = '', i, a, r, x, y, mx, my, dd, n = 8;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="260" fill="url(#uheat)" opacity=".7"/>';
    for (i = 0; i < n; i++) {
      a = i / n * 6.2832 + R() * .5; r = 190 + R() * 130; x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r * .8;
      mx = (cx + x) / 2 + (R() - .5) * 90; my = (cy + y) / 2 + (R() - .5) * 90;
      dd = 'M' + I(cx) + ' ' + I(cy) + 'Q' + I(mx) + ' ' + I(my) + ' ' + I(x) + ' ' + I(y);
      s += '<path d="' + dd + '" fill="none" stroke="' + col + '" stroke-width="1.4" opacity=".34"/>';
      ln += pulseLine(dd, '#ffe6a8', 4 + R() * 3, R() * 6, 2.6);
      nd += node(x, y, 7, col, R() * 3) + '<circle cx="' + I(x) + '" cy="' + I(y) + '" r="18" fill="none" stroke="' + col + '" stroke-width="1.2" opacity=".45"/>';
    }
    for (i = 0; i < 3; i++) s += '<circle class="u-ring" cx="' + cx + '" cy="' + cy + '" r="200" fill="none" stroke="#ffd27a" stroke-width="2.4" style="animation-delay:-' + (i * 2) + 's"/>';
    return s + ln + nd + '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="#ffd27a"/><circle cx="' + cx + '" cy="' + cy + '" r="34" fill="none" stroke="#ffd27a" stroke-width="2" opacity=".6"/>';
  }

  /* ---------- dan cu do ve thanh pho: cham sang chay doc duong cong ---------- */
  function flow(R, paths, per, col) {
    var s = '', i, j, dur;
    for (i = 0; i < paths.length; i++) for (j = 0; j < per; j++) {
      dur = 6 + R() * 3;
      s += '<circle r="' + f(2.4 + R() * 1.4) + '" fill="' + col + '"><animateMotion dur="' + f(dur) + 's" begin="-' + f(R() * dur) + 's" repeatCount="indefinite" path="' + paths[i] + '"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur="' + f(dur) + 's" begin="-' + f(R() * dur) + 's" repeatCount="indefinite"/></circle>';
    }
    return s;
  }

  /* ---------- khu o chuot tu phat: mai ton + day dien ---------- */
  function shanty(R) {
    var s = '', rows = 9, r, x, bw, bh, y, col, i, t, roofs = '', roofs2 = '', wins = '', cols = ['#4a2a3a', '#573340', '#6a3c3c', '#3d2a48', '#7a4a42', '#5a3a30'];
    for (r = 0; r < rows; r++) {
      x = -30 - R() * 40;
      while (x < W + 30) {
        bw = 30 + R() * 40; bh = 28 + R() * 26; t = Math.max(0, Math.min(1, (x + bw / 2) / W));
        y = 712 - r * 32 - Math.pow(t, 1.6) * 330 + R() * 6;
        col = cols[Math.floor(R() * cols.length)];
        s += '<rect x="' + I(x) + '" y="' + I(y - bh) + '" width="' + I(bw) + '" height="' + I(bh + 44) + '" fill="' + col + '"/>';
        roofs += R() < .5 ? 'M' + I(x - 3) + ' ' + I(y - bh) + 'L' + I(x + bw + 3) + ' ' + I(y - bh - 8) + 'V' + I(y - bh - 2) + 'H' + I(x - 3) + 'Z' : 'M' + I(x - 3) + ' ' + I(y - bh - 7) + 'H' + I(x + bw + 3) + 'V' + I(y - bh) + 'H' + I(x - 3) + 'Z';
        if (R() < .3) roofs2 += 'M' + I(x + 4) + ' ' + I(y - bh - 4) + 'h' + I(bw * .5) + 'v-4h-' + I(bw * .5) + 'z';
        if (R() < .6) wins += 'M' + I(x + 6 + R() * (bw - 20)) + ' ' + I(y - bh + 9 + R() * (bh - 24)) + 'h6v8h-6z';
        x += bw + 2 + R() * 4;
      }
    }
    s += '<path d="' + roofs + '" fill="#9a7a70"/><path d="' + roofs2 + '" fill="#3a6a8a"/><path class="w0" d="' + wins + '"/>';
    for (i = 0; i < 5; i++) {
      x = 120 + i * 230 + R() * 60; t = x / W; y = 560 - Math.pow(t, 1.6) * 330;
      s += '<path d="M' + I(x) + ' ' + I(y + 120) + 'V' + I(y - 110) + 'M' + I(x - 22) + ' ' + I(y - 92) + 'H' + I(x + 22) + '" stroke="#1a0e18" stroke-width="3" fill="none"/>';
      if (i < 4) s += '<path d="M' + I(x + 22) + ' ' + I(y - 92) + 'Q' + I(x + 120) + ' ' + I(y - 52 - 28) + ' ' + I(x + 252) + ' ' + I(y - 92 - 40) + '" stroke="#1a0e18" stroke-width="1.6" fill="none"/>';
    }
    for (i = 0; i < 4; i++) s += '<circle class="u-smoke" cx="' + I(900 + i * 110 + R() * 60) + '" cy="' + I(400 - i * 40) + '" r="9" fill="#e8d0c8" style="animation-delay:-' + f(R() * 6) + 's"/>';
    return s;
  }

  /* ---------- duong chan troi tong hop theo tung "kieu" canh ---------- */
  function winOpt(w0, h0, gx, gy, p) { return { w: w0, h: h0, gx: gx, gy: gy, p: p }; }

  function scene(kind, idx) {
    var R = rng(idx * 13 + 5), bg = '', fg = '', i, a, b;
    var defsBg = '<defs><radialGradient id="umoon"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="uheat"><stop offset="0" stop-color="#ffd27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="uhaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb066" stop-opacity="0"/><stop offset="1" stop-color="#ffb066" stop-opacity=".5"/></linearGradient>' +
      '<radialGradient id="usun"><stop offset="0" stop-color="#fff6d0"/><stop offset=".55" stop-color="#ffc874"/><stop offset="1" stop-color="#ff8f5a"/></radialGradient>' +
      '<linearGradient id="usunneon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff25e"/><stop offset=".55" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ff2d95"/></linearGradient></defs>';
    var fgRoad = function (o) { return road(R, o); };

    if (kind === 'dusk' || kind === 'rise' || kind === 'night') {
      var rise = kind === 'rise', nt = kind === 'night', cover = (idx === 0 || idx === 14);
      bg += stars(R, nt ? 34 : 46, 330);
      if (cover) bg += moon(1010, 130, 44, '#fff3d6', '#c9b79a');
      bg += plane(110 + R() * 50, 34, -6) + plane(230, 46, -22);
      a = cover ? [.28, 1.0] : rise ? [.35, 1.7] : nt ? [.35, .75] : [.4, 1.05];
      bg += sk(R, { base: 700, hmin: 100, hmax: 230, wmin: 40, wmax: 90, lm: a[0], rm: a[1], gap: 6 }, nt ? '#1a2a5a' : '#3a2f78', .55);
      bg += sk(R, { base: 710, hmin: 90, hmax: 230, wmin: 36, wmax: 74, lm: a[0], rm: a[1], gap: 5, win: winOpt(3, 4, 6, 9, nt ? .3 : .42), beacons: !nt }, nt ? '#0e1736' : '#1a1650');
      bg += '<rect x="-20" y="560" width="1320" height="180" fill="url(#uhaze)" opacity="' + (nt ? .25 : .5) + '"/>';
      fg += sk(R, { base: 150, hmin: 30, hmax: cover ? 70 : 60, wmin: 50, wmax: 110, lm: cover ? .22 : .5, rm: cover ? 1.4 : 1.2, gap: 20, win: winOpt(5, 7, 10, 14, .5), x0: -20, x1: W + 20 }, '#07081c');
      fg += fgRoad({ y0: 112, h: 40, cars: 7 }) + lamps(R, 112, 5, 62);
    } else if (kind === 'mega') {
      bg += stars(R, 22, 260) + plane(120, 38, -8) + plane(200, 52, -26);
      bg += sk(R, { base: 700, hmin: 140, hmax: 300, wmin: 28, wmax: 56, lm: .75, rm: 1.25, gap: 2, beacons: true }, '#6b4414', .6);
      bg += sk(R, { base: 710, hmin: 120, hmax: 300, wmin: 26, wmax: 54, lm: .8, rm: 1.3, gap: 2, win: winOpt(3, 4, 6, 8, .5), beacons: true }, '#24140a');
      bg += '<rect x="-20" y="520" width="1320" height="220" fill="url(#uhaze)" opacity=".75"/>';
      fg += sk(R, { base: 150, hmin: 40, hmax: 80, wmin: 40, wmax: 90, lm: .8, rm: 1.3, gap: 12, win: winOpt(4, 6, 9, 12, .55), beacons: true }, '#100804');
      fg += fgRoad({ y0: 114, h: 38, cars: 9, col: '#080503' });
    } else if (kind === 'informal') {
      bg += stars(R, 26, 250);
      bg += sk(R, { base: 620, hmin: 120, hmax: 260, wmin: 40, wmax: 80, lm: .3, rm: 1.5, gap: 6, beacons: true }, '#5a2a52', .6);
      bg += sk(R, { base: 640, hmin: 100, hmax: 230, wmin: 36, wmax: 70, lm: .3, rm: 1.4, gap: 5, win: winOpt(3, 4, 6, 9, .35) }, '#2a1236');
      bg += shanty(R);
      fg += '<rect x="-30" y="126" width="1340" height="30" fill="#0a050c"/><rect x="-30" y="126" width="1340" height="2" fill="rgba(255,190,150,.2)"/>';
      for (i = 0; i < 6; i++) fg += '<circle class="u-rain" cx="' + I(R() * W) + '" cy="130" r="0" fill="none" stroke="#ffd0a0" stroke-width="1.4" style="animation-delay:-' + f(R() * 3) + 's"/>';
    } else if (kind === 'commute') {
      bg += stars(R, 44, 300);
      bg += '<path d="M-20 700V560C120 520 260 590 420 560C520 540 620 580 700 610V700Z" fill="#14281f"/><path d="M-20 700V610C140 580 300 640 470 610V700Z" fill="#0d1e17"/>';
      for (i = 0; i < 9; i++) { a = 40 + R() * 520; b = 640 - R() * 14; bg += '<path d="M' + I(a) + ' ' + I(b) + 'v-12l9 -9l9 9v12z" fill="#1d2d2a"/><rect class="w0" x="' + I(a + 6) + '" y="' + I(b - 8) + '" width="4" height="5"/>'; }
      bg += '<ellipse cx="1050" cy="640" rx="520" ry="260" fill="url(#uheat)" opacity=".9"/>';
      bg += sk(R, { base: 710, hmin: 90, hmax: 240, wmin: 36, wmax: 74, lm: 1.0, rm: 1.3, gap: 4, win: winOpt(3, 4, 6, 9, .45), beacons: true, x0: 600 }, '#241022');
      fg += fgRoad({ y0: 108, h: 44, cars: 12, col: '#050407' });
    } else if (kind === 'vn') {
      bg += stars(R, 30, 260);
      bg += sk(R, { base: 700, hmin: 90, hmax: 230, wmin: 38, wmax: 80, lm: .45, rm: 1.0, gap: 6 }, '#5b2236', .6);
      bg += sk(R, { base: 710, hmin: 80, hmax: 220, wmin: 34, wmax: 70, lm: .45, rm: 1.0, gap: 5, win: winOpt(3, 4, 6, 9, .4), beacons: true }, '#2a1220');
      // toa thap cao (diem nhan) ben phai
      bg += '<path d="M958 710 L972 330 L988 150 L1002 330 L1016 710Z" fill="#2a1226" stroke="rgba(255,190,150,.35)" stroke-width="1.4"/><path d="M996 150 V92" stroke="#2a1226" stroke-width="3"/><circle class="bk" cx="996" cy="90" r="3.4"/>';
      b = '';
      for (i = 0; i < 26; i++) b += 'M' + I(968 + R() * 40) + ' ' + I(260 + i * 16) + 'h4v6h-4z';
      bg += '<path class="w0" d="' + b + '"/><polygon points="996,150 940,710 1052,710" fill="url(#uheat)" opacity=".18"/>';
      bg += '<rect x="-20" y="560" width="1320" height="180" fill="url(#uhaze)" opacity=".55"/>';
      fg += sk(R, { base: 150, hmin: 26, hmax: 50, wmin: 50, wmax: 100, lm: .6, rm: 1.0, gap: 18, win: winOpt(5, 7, 10, 14, .5) }, '#0c0610');
      fg += '<rect x="-30" y="104" width="1340" height="52" fill="#060309"/><rect x="-30" y="104" width="1340" height="2.5" fill="rgba(255,200,150,.25)"/>' + bikes(R, 104, 52, 18);
    } else if (kind === 'dawn') {
      bg += moon(0, 0, 0.1, 'none', 'none');
      bg += '<circle cx="900" cy="630" r="300" fill="url(#uheat)" opacity=".9"/><g class="a-ray">';
      for (i = 0; i < 14; i++) { a = -3.14 + i / 13 * 3.14; bg += '<line x1="' + I(900 + Math.cos(a) * 120) + '" y1="' + I(630 + Math.sin(a) * 120) + '" x2="' + I(900 + Math.cos(a) * 620) + '" y2="' + I(630 + Math.sin(a) * 620) + '" stroke="#ffe3a8" stroke-width="2" opacity=".28"/>'; }
      bg += '</g><circle class="u-sunrise" cx="900" cy="628" r="104" fill="url(#usun)"/>';
      bg += '<g class="u-fly" style="animation-duration:30s;animation-delay:-5s"><path d="M0 120q7 -9 14 0q7 -9 14 0" stroke="#3a2a50" stroke-width="2" fill="none"/></g><g class="u-fly" style="animation-duration:38s;animation-delay:-18s"><path d="M0 170q7 -9 14 0q7 -9 14 0" stroke="#3a2a50" stroke-width="2" fill="none"/></g>';
      bg += sk(R, { base: 700, hmin: 60, hmax: 150, wmin: 40, wmax: 84, lm: .5, rm: .8, gap: 6 }, '#7b5a9a', .6);
      bg += sk(R, { base: 710, hmin: 50, hmax: 140, wmin: 36, wmax: 72, lm: .5, rm: .8, gap: 5, win: winOpt(3, 4, 6, 9, .16) }, '#2f2350');
      fg += sk(R, { base: 150, hmin: 30, hmax: 60, wmin: 50, wmax: 110, lm: .6, rm: 1.2, gap: 20, win: winOpt(5, 7, 10, 14, .22) }, '#140f2c');
      fg += fgRoad({ y0: 114, h: 38, cars: 6, col: '#0a0818' });
    } else if (kind === 'neon') {
      var hy = 470, g = '', y1, y2, k;
      bg += stars(R, 40, 300);
      bg += '<circle cx="640" cy="' + hy + '" r="150" fill="url(#usunneon)"/>';
      for (i = 0; i < 6; i++) bg += '<rect x="480" y="' + (hy - 150 + 40 + i * 20) + '" width="320" height="' + (3 + i * 1.6) + '" fill="#2a0a5a"/>';
      b = skyline(R, { base: hy + 10, hmin: 60, hmax: 190, wmin: 36, wmax: 80, lm: .6, rm: .6, gap: 4, beacons: true });
      bg += '<path d="' + b.body + '" fill="#0a0420" stroke="#ff4fd8" stroke-width="1.6"/>' + b.bk;
      bg += '<rect x="-20" y="' + (hy + 6) + '" width="1320" height="260" fill="#0a0420"/>';
      for (k = -14; k <= 14; k++) bg += '<line x1="640" y1="' + hy + '" x2="' + (640 + k * 150) + '" y2="' + (H + 40) + '" stroke="#36e6ff" stroke-width="1.4" opacity=".5"/>';
      for (k = 0; k < 9; k++) {
        y1 = hy + 250 * Math.pow(k / 9, 2.1) + 4; y2 = hy + 250 * Math.pow((k + 1) / 9, 2.1) + 4;
        g += '<g><line x1="-20" x2="1300" y1="' + f(y1) + '" y2="' + f(y1) + '" stroke="#36e6ff" stroke-width="1.6" opacity=".6"><animate attributeName="y1" values="' + f(y1) + ';' + f(y2) + '" dur="2.4s" repeatCount="indefinite"/><animate attributeName="y2" values="' + f(y1) + ';' + f(y2) + '" dur="2.4s" repeatCount="indefinite"/></line></g>';
      }
      bg += g;
      fg += '<rect x="-30" y="140" width="1340" height="16" fill="#0a0420"/>';
    } else if (kind === 'grid') {
      bg += gridMap(R, '#9fe8ff');
      fg += sk(R, { base: 150, hmin: 24, hmax: 46, wmin: 50, wmax: 100, lm: .8, rm: 1.0, gap: 16, win: winOpt(5, 7, 10, 14, .4) }, '#0a0830');
      fg += fgRoad({ y0: 120, h: 32, cars: 5, col: '#06041a' });
    } else if (kind === 'ring') {
      bg += ringMap(R, 960, 330, '#7ff0d8');
      fg += sk(R, { base: 150, hmin: 24, hmax: 50, wmin: 50, wmax: 100, lm: .8, rm: 1.1, gap: 16, win: winOpt(5, 7, 10, 14, .4) }, '#031a20');
      fg += fgRoad({ y0: 120, h: 32, cars: 5, col: '#021016' });
    } else if (kind === 'network') {
      bg += hubNet(R, 930, 330, '#7ff0d8');
      fg += sk(R, { base: 150, hmin: 24, hmax: 50, wmin: 50, wmax: 100, lm: .8, rm: 1.1, gap: 16, win: winOpt(5, 7, 10, 14, .4) }, '#031a20');
      fg += fgRoad({ y0: 120, h: 32, cars: 5, col: '#021016' });
    } else if (kind === 'crowd') {
      bg += stars(R, 34, 280);
      bg += sk(R, { base: 700, hmin: 90, hmax: 220, wmin: 40, wmax: 84, lm: .5, rm: 1.1, gap: 6 }, '#1c5a66', .55);
      bg += sk(R, { base: 710, hmin: 80, hmax: 210, wmin: 36, wmax: 72, lm: .5, rm: 1.1, gap: 5, win: winOpt(3, 4, 6, 9, .4), beacons: true }, '#082a34');
      bg += flow(R, ['M-20 640C200 625 420 650 640 640', 'M1300 640C1060 625 860 650 640 640', 'M-20 520C160 570 420 610 640 640', 'M1300 500C1120 570 860 610 640 640', 'M300 470C380 560 520 610 640 640', 'M980 470C900 560 760 610 640 640'], 7, '#ffe6a8') + '<circle class="u-ring" cx="640" cy="640" r="170" fill="none" stroke="#ffe6a8" stroke-width="2.4"/>';
      fg += sk(R, { base: 150, hmin: 26, hmax: 50, wmin: 50, wmax: 110, lm: .6, rm: 1.1, gap: 20, win: winOpt(5, 7, 10, 14, .5) }, '#031a20');
      fg += fgRoad({ y0: 116, h: 36, cars: 6, col: '#021016' });
    }
    return {
      bg: '<svg class="bg urb" ' + SV + ' viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + defsBg + bg + '</svg>',
      fg: '<svg class="sc urb" ' + SV + ' viewBox="0 0 1280 156" height="156" aria-hidden="true">' + fg + '</svg>'
    };
  }

  /* ---------- ban do duong pho thay cho duong dong muc cua fx4 ---------- */
  function streets(seed) {
    var R = rng(seed + 40), out = '', n = 0, i, j, x, y, pts, ax, ay;
    function P(d) { out += '<path pathLength="1" style="animation-delay:' + (n++ * .08).toFixed(2) + 's;opacity:' + (.55 + R() * .45).toFixed(2) + '" d="' + d + '"/>'; }
    for (i = 0; i < 6; i++) {
      x = 80 + i * 210 + R() * 60; pts = 'M' + I(x) + ' -10';
      for (j = 1; j <= 5; j++) pts += 'L' + I(x + (R() - .5) * 90) + ' ' + I(j * 150 - 20);
      P(pts);
    }
    for (i = 0; i < 4; i++) {
      y = 70 + i * 190 + R() * 50; pts = 'M-10 ' + I(y);
      for (j = 1; j <= 8; j++) pts += 'L' + I(j * 170 - 20) + ' ' + I(y + (R() - .5) * 70);
      P(pts);
    }
    ax = 200 + R() * 880; ay = 160 + R() * 400;
    for (i = 1; i <= 3; i++) {
      pts = '';
      for (j = 0; j <= 48; j++) { x = ax + Math.cos(j / 48 * 6.2832) * i * 90 * (1 + .06 * Math.sin(j / 48 * 18)); y = ay + Math.sin(j / 48 * 6.2832) * i * 62; pts += (j ? 'L' : 'M') + I(x) + ' ' + I(y); }
      P(pts + 'Z');
    }
    P('M-10 ' + I(60 + R() * 200) + 'L' + I(1290) + ' ' + I(420 + R() * 260));
    return '<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + out + '</svg>';
  }

  /* ---------- bieu tuong bia/ket: toa nha moc len + dan cu do ve (thay dia cau) ---------- */
  function emblem() {
    var T = [[34, 44, 118], [84, 40, 186], [130, 54, 266], [190, 50, 330], [246, 58, 236], [310, 42, 168], [358, 38, 112]], s = '', i, t, bx, bw, bh, y0 = 392, rows, r, wd, c, dl, paths;
    s += '<svg class="embsvg" ' + SV + ' viewBox="0 0 460 460" aria-hidden="true">';
    s += '<ellipse cx="230" cy="' + (y0 + 6) + '" rx="210" ry="22" fill="rgba(255,210,122,.16)"/>';
    s += '<g class="emb-halo"><circle cx="230" cy="230" r="218" fill="none" stroke="#ffd27a" stroke-width="1.4" stroke-dasharray="2 10" opacity=".5"/><circle cx="230" cy="12" r="6" fill="#ffd27a"/><animateTransform attributeName="transform" type="rotate" from="0 230 230" to="360 230 230" dur="26s" repeatCount="indefinite"/></g>';
    for (i = 0; i < T.length; i++) {
      t = T[i]; bx = t[0]; bw = t[1]; bh = t[2]; wd = '';
      rows = Math.floor((bh - 22) / 15);
      for (r = 0; r < rows; r++) for (c = 0; c < Math.floor((bw - 10) / 11); c++) if ((r * 7 + c * 5 + i * 3) % 4 !== 0) wd += 'M' + (bx + 8 + c * 11) + ' ' + (y0 - bh + 16 + r * 15) + 'h5v7h-5z';
      s += '<g class="emb-t" style="animation-delay:' + (.2 + i * .16).toFixed(2) + 's"><rect x="' + bx + '" y="' + (y0 - bh) + '" width="' + bw + '" height="' + bh + '" fill="rgba(95,208,197,.12)" stroke="#5fd0c5" stroke-width="2"/>' +
        '<path class="w0" d="' + wd + '"/>' + (i === 3 ? '<path d="M215 ' + (y0 - bh) + 'V' + (y0 - bh - 44) + '" stroke="#5fd0c5" stroke-width="2.4"/><circle class="bk" cx="215" cy="' + (y0 - bh - 46) + '" r="3.6"/>' : '') + '</g>';
    }
    s += '<line x1="6" y1="' + y0 + '" x2="454" y2="' + y0 + '" stroke="#5fd0c5" stroke-width="2.4"/>';
    paths = ['M-10 420C60 430 140 412 214 402', 'M470 420C400 430 320 412 246 402', 'M-10 340C40 380 130 408 214 402', 'M470 340C420 380 330 408 246 402'];
    s += '<g class="mig">';
    for (i = 0; i < paths.length; i++) for (dl = 0; dl < 4; dl++) s += '<circle r="3.2" fill="#f2e3b3"><animateMotion dur="5.2s" begin="' + (dl * 1.3 + i * .35).toFixed(2) + 's" repeatCount="indefinite" path="' + paths[i] + '"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.82;1" dur="5.2s" begin="' + (dl * 1.3 + i * .35).toFixed(2) + 's" repeatCount="indefinite"/></circle>';
    s += '</g></svg>';
    return s;
  }

  /* ---------- lap ghep vao tung slide ---------- */
  var defsShared = '<svg ' + SV + ' width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="uhl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0"/><stop offset="1" stop-color="#fff6d6"/></linearGradient>' +
    '<linearGradient id="uhl2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ff5d73" stop-opacity="0"/><stop offset="1" stop-color="#ff6b7a"/></linearGradient>' +
    '<linearGradient id="ulamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd890" stop-opacity=".34"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></linearGradient></defs></svg>';

  function build() {
    var slides = stage.querySelectorAll('.slide'), i, el, kind, sc, fx, e, ph;
    stage.insertAdjacentHTML('afterbegin', defsShared);
    for (i = 0; i < slides.length; i++) {
      el = slides[i]; el.setAttribute('data-fx', 'none');
      kind = el.getAttribute('data-urb') || 'dusk';
      try {
        sc = scene(kind, i);
        el.insertAdjacentHTML('afterbegin', sc.bg);
        fx = el.querySelector('.fx4l');
        if (fx) { fx.innerHTML = '<i class="o1"></i><i class="o2"></i><i class="o3"></i>' + streets(i); fx.insertAdjacentHTML('afterend', sc.fg); }
        else el.insertAdjacentHTML('beforeend', sc.fg);
        ph = el.querySelector('.emb');
        if (ph) ph.innerHTML = emblem();
      } catch (e2) {}
    }
  }

  /* ---------- chuyen slide: skyline + lane ---------- */
  var NEW = { skyline: 1, lane: 1 }, tClean = 0, pingT = 0;
  function clean() {
    var all = stage.querySelectorAll('.slide'), i;
    for (i = 0; i < all.length; i++) all[i].setAttribute('class', (all[i].getAttribute('class') || '').replace(/(^|\s)(in|out)-[a-z]+|(^|\s)rev(?=\s|$)/g, ''));
  }
  function trans(s, back) {
    var t = s.getAttribute('data-t'), old = stage.querySelector('.leave');
    if (!t || !NEW[t] || !old || lite()) return;
    s.setAttribute('class', s.getAttribute('class') + ' in-' + t + (back ? ' rev' : ''));
    old.setAttribute('class', old.getAttribute('class') + ' out-' + t + (back ? ' rev' : ''));
    tClean = setTimeout(clean, 1700);
  }
  function ping() {
    var s = stage.querySelector('.slide.on'); if (!s || lite()) return;
    clearTimeout(pingT);
    s.setAttribute('class', (s.getAttribute('class') || '').replace(/(^|\s)ping(?=\s|$)/g, ''));
    void s.offsetWidth;
    s.setAttribute('class', s.getAttribute('class') + ' ping');
    pingT = setTimeout(function () { s.setAttribute('class', (s.getAttribute('class') || '').replace(/(^|\s)ping(?=\s|$)/g, '')); }, 1300);
  }

  try {
    build();
    if (w.FX && !w.FX.u1) {
      var oe = w.FX.enter, os = w.FX.step;
      w.FX.enter = function (s, dir) {
        clearTimeout(tClean);
        oe.apply(this, arguments);
        try { trans(s, typeof dir === 'number' ? dir < 0 : !!dir); } catch (e) {}
      };
      w.FX.step = function () { os.apply(this, arguments); try { ping(); } catch (e) {} };
      w.FX.u1 = 1;
    }
  } catch (e) {}
})(window, document);
