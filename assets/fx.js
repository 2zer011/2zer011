/* Hieu ung: hat nen, no tia khi hien buoc, phao hoa slide ket, tach chu, parallax. ES5. */
(function () {
  var stage = document.getElementById('stage'), W = 1280, H = 720;
  var cv = document.createElement('canvas'); cv.id = 'cv'; cv.width = W; cv.height = H;
  var ctx = cv.getContext && cv.getContext('2d');
  var sweep = document.createElement('div'); sweep.id = 'sweep';
  var spot = document.createElement('div'); spot.id = 'spot';
  stage.appendChild(cv); stage.appendChild(sweep); stage.appendChild(spot);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COL = ['#5fd0c5', '#f2e3b3', '#ffffff', '#ff9f6b', '#7aa8ff'];
  var stars = [], P = [], timers = [], mx = 0, my = 0, next = 0, hide = 0, i;
  for (i = 0; i < 90; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, z: .3 + Math.random() * .7, p: Math.random() * 6.28 });

  function lite() { return reduce || document.body.className.indexOf('lite') >= 0; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function burst(x, y, n, sp, g) {
    for (var k = 0; k < n; k++) {
      var a = Math.PI * 2 * k / n + Math.random() * .2, v = rnd(sp * .4, sp);
      P.push({ t: 'd', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: g, l: 0, m: rnd(45, 85), r: rnd(1.5, 3), c: COL[(Math.random() * COL.length) | 0] });
    }
  }
  function confetti(n) {
    for (var k = 0; k < n; k++)
      P.push({ t: 'c', x: rnd(0, W), y: rnd(-200, -10), vx: rnd(-1, 1), vy: rnd(1.5, 4), g: .02, l: 0, m: 260, r: rnd(5, 10), a: rnd(0, 6), va: rnd(-.2, .2), c: COL[(Math.random() * COL.length) | 0] });
  }
  function finale() {
    confetti(140);
    var t = 250;
    for (var k = 0; k < 9; k++) {
      (function (d) { timers.push(setTimeout(function () { burst(rnd(220, 1060), rnd(120, 360), 80, 7, .07); }, d)); })(t);
      t += 650;
    }
  }
  function ripple(x, y) {
    var d = document.createElement('div'); d.className = 'rp'; d.style.left = x + 'px'; d.style.top = y + 'px';
    stage.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 950);
  }
  function split(el) {
    if (el.getAttribute('data-sp')) return; el.setAttribute('data-sp', '1');
    var idx = 0;
    (function walk(node) {
      var kids = [].slice.call(node.childNodes);
      for (var a = 0; a < kids.length; a++) {
        var c = kids[a];
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment(), words = c.nodeValue.split(/(\s+)/);
          for (var w = 0; w < words.length; w++) {
            if (!words[w]) continue;
            if (/^\s+$/.test(words[w])) { frag.appendChild(document.createTextNode(' ')); continue; }
            var ws = document.createElement('span'); ws.className = 'w';
            for (var q = 0; q < words[w].length; q++) {
              var s = document.createElement('span'); s.className = 'ch'; s.textContent = words[w].charAt(q);
              var d = 250 + idx * 38; s.style.animationDelay = d + 'ms,' + (d + 900) + 'ms'; idx++;
              ws.appendChild(s);
            }
            frag.appendChild(ws);
          }
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      }
    })(el);
  }

  window.FX = {
    enter: function (slide, dir) {
      for (var k = 0; k < timers.length; k++) clearTimeout(timers[k]); timers = [];
      if (lite()) return;
      var sp = slide.querySelectorAll('.split'); for (var j = 0; j < sp.length; j++) split(sp[j]);
      sweep.className = ''; void sweep.offsetWidth; sweep.className = 'go';
      if (slide.getAttribute('data-finale') && dir >= 0) finale();
    },
    step: function (el) {
      if (!el || lite()) return;
      var s = Math.min(window.innerWidth / W, window.innerHeight / H), sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      var x = (r.left + r.width / 2 - sr.left) / s, y = (r.top + r.height / 2 - sr.top) / s;
      ripple(x, y); burst(x, y, 26, 5, .05);
    }
  };

  document.addEventListener('mousemove', function (e) {
    var sr = stage.getBoundingClientRect(), s = Math.min(window.innerWidth / W, window.innerHeight / H);
    mx = ((e.clientX - sr.left) / s / W - .5) * 2; my = ((e.clientY - sr.top) / s / H - .5) * 2;
    stage.style.setProperty('--mx', mx); stage.style.setProperty('--my', my);
    spot.style.left = (e.clientX - sr.left) / s + 'px'; spot.style.top = (e.clientY - sr.top) / s + 'px'; spot.style.opacity = 1;
    clearTimeout(hide); hide = setTimeout(function () { spot.style.opacity = 0; }, 2500);
  }, false);

  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(new Date().getTime()); }, 16); };
  function frame(t) {
    raf(frame);
    if (!ctx || lite()) return;
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var G = /(^|\s)gl(\s|$)/.test(document.body.className);
    for (var k = 0; k < (G ? 0 : stars.length); k++) {
      var st = stars[k]; ctx.globalAlpha = .25 + .4 * (.5 + .5 * Math.sin(t / 700 + st.p));
      ctx.fillStyle = '#bfe9e6'; ctx.fillRect(st.x - mx * st.z * 22, st.y - my * st.z * 14, st.z * 2.2, st.z * 2.2);
    }
    if (!G && t > next) { P.push({ t: 's', x: rnd(500, W), y: rnd(0, 260), vx: -16, vy: 7, g: 0, l: 0, m: 34 }); next = t + rnd(3000, 6500); }
    for (k = P.length - 1; k >= 0; k--) {
      var p = P[k]; p.l++; p.x += p.vx; p.y += p.vy; p.vy += p.g;
      if (p.t === 'd') { p.vx *= .985; }
      if (p.l > p.m || p.y > H + 30) { P.splice(k, 1); continue; }
      var f = 1 - p.l / p.m;
      if (p.t === 's') { ctx.globalAlpha = f; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 5, p.y - p.vy * 5); ctx.stroke(); }
      else if (p.t === 'c') { p.a += p.va; ctx.globalAlpha = .9; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); }
      else { ctx.globalAlpha = f; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.5 + f), 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  raf(frame);
})();
