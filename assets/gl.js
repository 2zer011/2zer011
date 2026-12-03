/* Nen dien anh WebGL: Trai Dat thu tuc (shader), may bay camera theo slide, flare, warp, grain. ES5, khong thu vien. */
(function () {
  var stage = document.getElementById('stage');
  if (!window.FX) window.FX = { enter: function () {}, step: function () {} };
  if (/[?&]nogl/.test(location.search)) return;
  var c = document.createElement('canvas'); c.id = 'gl';
  var gl = null;
  try { gl = c.getContext('webgl', { antialias: false, alpha: false }) || c.getContext('experimental-webgl'); } catch (e) {}
  if (!gl) return;

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 R,pos;uniform float T,rot,tilt,size,flash,mood,warp;',
    'float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
    'float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);',
    ' return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),',
    '            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+1.7;a*=.5;}return s;}',
    'void main(){',
    ' vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;',
    ' vec3 L=normalize(vec3(-.7,.35,.6));',
    ' float ng=fbm(vec3(uv*1.8,T*.02+mood));',
    ' vec3 col=mix(vec3(.01,.02,.05),vec3(.04,.09,.16),uv.y+.5)+vec3(.10,.22,.30)*pow(ng,3.)*1.6*(1.-mood*.4)',
    '   +vec3(.30,.13,.04)*pow(fbm(vec3(uv*2.5+9.,T*.015)),3.)*mood*2.2;',
    ' vec2 g=uv*140.;float sv=h(vec3(floor(g),1.));vec2 f=fract(g)-.5;',
    ' col+=step(.985,sv)*(1.-smoothstep(0.,.35,length(f)))*(.6+.4*sin(T*3.+sv*60.))*vec3(.8,.9,1.);',
    ' vec2 p=(uv-pos)/size;float r2=dot(p,p);float r=sqrt(r2);',
    ' float sunside=.35+.65*clamp(dot(normalize(p+1e-5),normalize(L.xy))*.5+.5,0.,1.);',
    ' col+=vec3(.12,.42,1.)*exp(-(r-1.)*9.)*step(1.,r)*.6*sunside;',
    ' if(r2<1.){',
    '  vec3 N=vec3(p,sqrt(1.-r2));vec3 q=N;',
    '  float ct=cos(tilt),st=sin(tilt),ca=cos(rot),sa=sin(rot);',
    '  q=vec3(q.x,ct*q.y-st*q.z,st*q.y+ct*q.z);q=vec3(ca*q.x+sa*q.z,q.y,-sa*q.x+ca*q.z);',
    '  float c1=fbm(q*2.4+4.);float land=smoothstep(.52,.56,c1);float lat=abs(q.y);float dry=fbm(q*3.+11.);',
    '  vec3 lc=mix(vec3(.08,.30,.10),vec3(.55,.45,.22),smoothstep(.45,.65,dry));',
    '  lc=mix(lc,vec3(.28,.22,.16),smoothstep(.62,.72,c1));',
    '  lc=mix(lc,vec3(.66,.52,.28),(1.-smoothstep(.2,.6,lat))*smoothstep(.5,.65,dry)*.7);',
    '  vec3 oc=mix(vec3(0.,.03,.14),vec3(.02,.24,.44),smoothstep(.40,.54,c1));',
    '  vec3 sc=mix(oc,lc,land);float ice=smoothstep(.82,.93,lat+(c1-.5)*.25);sc=mix(sc,vec3(.92,.96,1.),ice);',
    '  float d=dot(N,L);float day=smoothstep(-.08,.28,d);',
    '  float cl=smoothstep(.5,.75,fbm(q*3.2+vec3(T*.03,0.,T*.02)));',
    '  vec3 lit=sc*(.08+1.15*max(d,0.));',
    '  float spec=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),240.)*(1.-land)*(1.-ice);',
    '  lit+=vec3(1.,.9,.7)*spec*.7;',
    '  lit=mix(lit,vec3(.12+1.1*max(d,0.)),cl*.85);',
    '  float city=step(.74,n(q*38.))*land*(1.-ice)*smoothstep(.55,.6,fbm(q*5.));',
    '  lit+=vec3(1.,.75,.35)*city*(1.-day)*1.4*(1.-cl*.8);',
    '  lit+=vec3(.9,.35,.1)*exp(-abs(d)*9.)*.12;',
    '  lit+=vec3(.2,.55,1.)*pow(1.-N.z,2.6)*(.25+1.3*day);',
    '  col=lit;}',
    ' vec2 sp=vec2(-.78+mood*.1,.34);vec2 sd=uv-sp;float sl=length(sd);float fl=.9+.1*sin(T*2.3);',
    ' col+=vec3(1.,.82,.55)*(.018/(sl+.02))*.5*fl;',
    ' col+=vec3(.5,.7,1.)*exp(-abs(sd.y)*55.)*exp(-abs(sd.x)*1.6)*.55*fl*(1.+mood);',
    ' col+=vec3(.2,.5,1.)*(1.-smoothstep(0.,.1,abs(length(uv+sp*.6)-.09)))*.14;',
    ' float ang=atan(uv.y,uv.x);float rr=length(uv);float sh=h(vec3(floor(ang*70.),5.,2.));',
    ' float stk=step(.8,sh)*smoothstep(.05,.8,rr)*step(.5,fract(rr*2.-T*7.*(.5+sh)+sh*9.));',
    ' col+=warp*stk*vec3(.7,.9,1.)*.8+flash*vec3(.8,.9,1.)*exp(-rr*2.2)*.9;',
    ' col*=1.-.6*smoothstep(.35,1.1,length(uv*vec2(.9,1.1)));',
    ' col+=(h(vec3(gl_FragCoord.xy,floor(T*24.)))-.5)*.05;',
    ' col=1.-exp(-col*1.35);col=pow(col,vec3(.92));col*=mix(vec3(1.),vec3(1.06,1.,.9),mood);',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { if (window.console) console.log(gl.getShaderInfoLog(o)); return null; } return o; }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  var U = {}, names = ['R', 'pos', 'T', 'rot', 'tilt', 'size', 'flash', 'mood', 'warp'];
  for (var i = 0; i < names.length; i++) U[names[i]] = gl.getUniformLocation(pr, names[i]);

  stage.insertBefore(c, stage.firstChild);
  var lb1 = document.createElement('div'), lb2 = document.createElement('div'), fade = document.createElement('div');
  lb1.className = 'lb t'; lb2.className = 'lb b'; fade.id = 'fade';
  stage.appendChild(lb1); stage.appendChild(lb2); stage.appendChild(fade);
  document.body.className += ' gl';

  var q = 1, slides = [].slice.call(document.querySelectorAll('.slide'));
  var cur = { size: .5, x: .42, y: -.02, rot: .4, tilt: .35, mood: 0 }, tgt = { size: .5, x: .42, y: -.02, rot: .4, tilt: .35, mood: 0 };
  var flash = 0, warp = 0, mx = 0, my = 0, last = 0, last2 = 0, acc = 0, frames = 0, was = false;
  var KEYS = ['size', 'x', 'y', 'rot', 'tilt', 'mood'];

  function resize() { c.width = Math.round(1280 * q); c.height = Math.round(720 * q); gl.viewport(0, 0, c.width, c.height); }
  resize();

  var enter = window.FX.enter;
  window.FX.enter = function (slide, dir) {
    enter(slide, dir);
    var a = (slide.getAttribute('data-cam') || '').split(','), idx = slides.indexOf(slide), k;
    var def = [1.0, .95, -.85, idx * .9 + .5, .3, 0];
    for (k = 0; k < KEYS.length; k++) { var v = parseFloat(a[k]); tgt[KEYS[k]] = isNaN(v) ? def[k] : v; }
    cur.size *= 1.3; cur.rot += .6; flash = .85; warp = 1;
  };
  document.addEventListener('mousemove', function (e) {
    var sr = stage.getBoundingClientRect(), s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    mx = ((e.clientX - sr.left) / s / 1280 - .5) * 2; my = ((e.clientY - sr.top) / s / 720 - .5) * 2;
  }, false);

  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(new Date().getTime()); }, 16); };
  function frame(ms) {
    raf(frame);
    var lite = document.body.className.indexOf('lite') >= 0 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (lite !== was) { was = lite; c.style.display = lite ? 'none' : 'block'; document.body.className = document.body.className.replace(/\s?gl\b/g, '') + (lite ? '' : ' gl'); }
    if (lite) return;
    var dt = last ? Math.min((ms - last) / 1000, .1) : .016; last = ms;
    var k = 1 - Math.exp(-dt * 2.4);
    for (var j = 0; j < KEYS.length; j++) cur[KEYS[j]] += (tgt[KEYS[j]] - cur[KEYS[j]]) * k;
    var rd = last2 ? (ms - last2) / 1000 : .016; last2 = ms;
    flash *= Math.exp(-rd * 3.5); warp *= Math.exp(-rd * 2.2);
    var t = ms / 1000;
    gl.uniform2f(U.R, c.width, c.height);
    gl.uniform2f(U.pos, cur.x - mx * .02, cur.y + my * .015);
    gl.uniform1f(U.T, t); gl.uniform1f(U.rot, cur.rot + t * .035 + mx * .08); gl.uniform1f(U.tilt, cur.tilt);
    gl.uniform1f(U.size, cur.size); gl.uniform1f(U.flash, flash); gl.uniform1f(U.mood, cur.mood); gl.uniform1f(U.warp, warp);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    acc += dt; frames++;
    if (frames === 90) { if (acc / 90 > .032 && q > .5) { q -= .25; resize(); } acc = 0; frames = 0; }
  }
  raf(frame);
})();
