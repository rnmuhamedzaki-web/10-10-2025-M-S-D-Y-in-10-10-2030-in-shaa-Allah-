// ====== EDIT HERE ======
var YEAR = 2027, TARGET = Date.UTC(2026, 11, 31, 22, 0, 0); // = Jan 1 2027, 00:00 Cairo time (UTC+2)
var synced = false, base = 0, p0 = 0, ready = false;
function now(){return synced ? base + (performance.now() - p0) : Date.now()}
function sync(){
  var t0 = Date.now(), q = '?_=' + t0;
  function read(r){var d = r.headers.get('date'); if (!d) throw 0;
    var t1 = Date.now(), age = parseInt(r.headers.get('age') || '0', 10) || 0;
    base = new Date(d).getTime() + age * 1000 + (t1 - t0) / 2; p0 = performance.now(); synced = true}
  return fetch('/robots.txt' + q, {cache:'no-store'}).then(read)
    .catch(function(){return fetch(location.pathname + q, {method:'HEAD', cache:'no-store'}).then(read)})
    .catch(function(){});
}
sync().then(function(){ready = true});
setTimeout(function(){ready = true}, 4000);
setInterval(sync, 60000);
document.addEventListener('visibilitychange', function(){if (!document.hidden) sync()}); // midnight: Dec 31 → Jan 1
var PREVIEW = location.hash === '#preview'; // add #preview to the link to test the opened page
var MEMORIES = [["Us", "p1.jpg"], ["Sweet", "p2.jpg"], ["Always", "p3.jpg"], ["Together", "p4.jpg"], ["Mine", "p5.jpg"], ["Hand in hand", "p6.jpg"], ["Forever", "p7.jpg"], ["My person", "p8.jpg"]];
// =======================
var $ = function(i){return document.getElementById(i)}, pad = function(n){return String(n).padStart(2,'0')};
var cv = $('c'), cx = cv.getContext('2d'), W, H, P = [], opened = false;
function size(){W = cv.width = innerWidth; H = cv.height = innerHeight}
size(); addEventListener('resize', size);
var dust = []; for (var i=0;i<60;i++) dust.push({x:Math.random(),y:Math.random(),r:Math.random()*1.2+.3,p:Math.random()*6});

function burst(x,y){
  var h = 330 + Math.random()*50;
  for (var i=0;i<70;i++){var a=Math.random()*6.283,v=Math.random()*4.5+1;
    P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:80+Math.random()*30,c:'hsl('+(h+Math.random()*50-20)+',85%,'+(60+Math.random()*25)+'%)',g:.05,s:1.6})}
}
function confetti(n){
  for (var i=0;i<n;i++) P.push({x:Math.random()*W,y:-10-Math.random()*H*.4,vx:Math.random()-.5,vy:Math.random()*2+1.2,l:360,c:Math.random()<.5?'#f6ecdd':'hsl('+(335+Math.random()*30)+',70%,70%)',g:.004,s:4,r:1,a:Math.random()*6})
}
function loop(t){
  cx.clearRect(0,0,W,H);
  dust.forEach(function(s){cx.globalAlpha=.15+.5*Math.abs(Math.sin(t/1500+s.p));cx.fillStyle='#f6ecdd';cx.beginPath();cx.arc(s.x*W,s.y*H,s.r,0,6.283);cx.fill()});
  P = P.filter(function(p){return p.l>0});
  P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.l--;cx.globalAlpha=Math.min(1,p.l/35);cx.fillStyle=p.c;
    if(p.r){p.a+=.1;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillRect(-1,-p.s,2,p.s*2);cx.restore()}
    else{cx.beginPath();cx.arc(p.x,p.y,p.s,0,6.283);cx.fill()}});
  cx.globalAlpha=1; requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
function show(n){for(var i=0;i<n;i++)setTimeout(function(){burst(W*(.12+Math.random()*.76),H*(.1+Math.random()*.4))},i*500)}

function openIt(){
  if (opened) return; opened = true;
  var y = YEAR;
  $('lock').style.display='none'; $('open').style.display='block'; $('wel').textContent='Welcome '+y;
  var r = $('rail');
  MEMORIES.forEach(function(m){
    var d = document.createElement('div'); d.className='pol';
    d.innerHTML = '<div class="pic">'+(m[1]?'<img alt="" src="'+m[1]+'">':'♡')+'</div><div class="mo script">'+m[0]+'</div>';
    r.appendChild(d);
  });
  var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)e.target.classList.add('in')})},{threshold:.25});
  document.querySelectorAll('.reveal').forEach(function(e){io.observe(e)});
  prepType(); confetti(160); show(12);
  setInterval(function(){burst(Math.random()*W,Math.random()*H*.5)},3500);
}
function tick(){
  var df = TARGET - now();
  if (PREVIEW || (ready && df <= 0)) return openIt();
  var s = Math.floor(df/1000);
  $('d').textContent=pad(Math.floor(s/86400));$('h').textContent=pad(Math.floor(s%86400/3600));
  $('m').textContent=pad(Math.floor(s%3600/60));$('s').textContent=pad(s%60);
}
$('yr1').textContent = YEAR;
tick(); setInterval(tick,1000);
$('again').onclick=function(){confetti(120);show(6)};
// ===== song + typewriter =====
var SONG_SRC = 'song.mp3'; // mp3 goes here (data URI) — the arrow starts it
var au = SONG_SRC ? new Audio(SONG_SRC) : null; if (au) au.loop = true;
var SECRET = 'وعد مني: كل يوم في السنة دي هختارك من جديد، زي أول يوم بالظبط. وإنتِ لسه ليا، وأنا لسه ليكي ♥';
var typed, skip, ps, texts;
function prepType(){
  var c = $('lcard'); ps = [].slice.call(c.querySelectorAll('p'));
  texts = ps.map(function(p){return Array.from(p.textContent)});
  c.style.minHeight = (c.offsetHeight + 40) + 'px';
  ps.forEach(function(p){p.textContent=''});
  c.querySelector('.sig').style.opacity = 0;
}
function follow(el){var r = el.getBoundingClientRect(); if (r.bottom > innerHeight - 90) scrollBy({top: r.bottom - innerHeight + 170, behavior:'smooth'})}
function startType(){
  if (typed || !ps) return; typed = true;
  var sig = $('lcard').querySelector('.sig'), i = 0, j = 0, caret = document.createElement('span');
  caret.textContent = '|'; caret.style.opacity = .55;
  (function step(){
    if (skip){ps.forEach(function(p,k){p.textContent = texts[k].join('')}); sig.style.opacity = 1; return}
    if (i >= ps.length){caret.remove(); sig.style.transition = 'opacity 2s'; sig.style.opacity = 1; confetti(40); return}
    ps[i].appendChild(caret);
    if (j < texts[i].length){
      var ch = texts[i][j++]; if (!ps[i].tn){ps[i].tn = document.createTextNode(''); ps[i].insertBefore(ps[i].tn, caret)} ps[i].tn.data += ch; follow(caret);
      setTimeout(step, ch === '.' ? 450 : (ch === '،' || ch === ':') ? 240 : 38);
    } else {i++; j = 0; setTimeout(step, 1000)}
  })();
}
$('lcard').addEventListener('click', function(){skip = true});
new IntersectionObserver(function(es){es.forEach(function(e){if (e.isIntersecting) startType()})}, {threshold:.05}).observe($('lcard'));
$('go').onclick = function(){
  if (au) au.play().catch(function(){});
  $('lcard').scrollIntoView({behavior:'smooth', block:'start'});
  setTimeout(startType, 1100);
};
document.querySelector('.song').onclick = function(){if (au) au.paused ? au.play() : au.pause()};
var SINCE = Date.UTC(2025, 9, 9, 22, 0, 0); // Oct 10 2025, 00:00 Cairo
function together(){
  var n = new Date(now() + 7200000), s = new Date(SINCE + 7200000);
  var y = n.getUTCFullYear() - s.getUTCFullYear(), m = n.getUTCMonth() - s.getUTCMonth(), d = n.getUTCDate() - s.getUTCDate();
  if (d < 0){m--; d += new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 0)).getUTCDate()}
  if (m < 0){y--; m += 12}
  var v = [y, m, Math.floor(d / 7), d % 7, n.getUTCHours(), pad(n.getUTCMinutes()), pad(n.getUTCSeconds())];
  for (var i = 0; i < 7; i++){var e = $('t' + i); if (e) e.textContent = v[i]}
}
together(); setInterval(together, 1000);
$('heart').onclick = function(){
  if (this.dataset.d) return; this.dataset.d = 1; show(6); confetti(80);
  var el = $('secret'), a = Array.from(SECRET), k = 0;
  (function t(){if (k < a.length){el.textContent += a[k++]; setTimeout(t, 55)}})();
};
addEventListener('hashchange',function(){location.reload()});
