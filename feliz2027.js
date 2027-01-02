/* Feliz 2027: botón y animación de papel recortado para Chofer, Cargador y Oficina.
   Solo aparece el 1, 2 y 3 de enero de 2027 (fecha del teléfono) y después se quita solo.
   No lee ni guarda ningún dato de las apps. Si este archivo no carga, las apps siguen igual. */
(function(){
  'use strict';
  var INI = new Date(2027, 0, 1).getTime(), FIN = new Date(2027, 0, 4).getTime();
  function activo(){ var t = Date.now(); return t >= INI && t < FIN; }

  /* ---------- botón ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.fz27{position:relative;display:block;flex:none;width:100%;height:112px;padding:0;border:0;border-radius:24px;overflow:hidden;cursor:pointer;background:#232152;color:#FFF6E0;font:inherit;text-align:left;-webkit-tap-highlight-color:transparent}' +
    '.fz27:active{transform:scale(.98)}' +
    '.fz27 svg{position:absolute;inset:0;width:100%;height:100%}' +
    '.fz27 .fzt{position:absolute;left:20px;top:20px;display:flex;flex-direction:column;gap:4px}' +
    '.fz27 .fzt b{font-size:28px;font-weight:900;line-height:1;letter-spacing:-.5px;text-shadow:0 2px 0 rgba(0,0,0,.35)}' +
    '.fz27 .fzt span{font-size:16px;font-weight:800;color:#FFD566;text-shadow:0 1px 0 rgba(0,0,0,.35)}';
  document.head.appendChild(css);

  function boton(){
    if(!activo()) return '';
    return '<button type="button" class="fz27" data-feliz27 aria-label="Feliz 2027. Toca para ver la animación">' +
      '<svg viewBox="0 0 360 112" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">' +
      '<circle cx="292" cy="62" r="92" fill="#4A2A6E"/><circle cx="292" cy="62" r="70" fill="#A8325F"/><circle cx="292" cy="62" r="50" fill="#EF6B2E"/><circle cx="292" cy="62" r="32" fill="#FFC531"/>' +
      '<path d="M-600 96C-300 70-100 100 60 92S220 74 360 88V120H-600Z" fill="#141234"/>' +
      '<g transform="translate(252 18) scale(.43)">' + gallo() + '</g></svg>' +
      '<span class="fzt"><b>¡Feliz 2027!</b><span>Toca aquí</span></span></button>';
  }

  /* ---------- figuras de papel ---------- */
  function p(d, c){ return '<path d="' + d + '" fill="#0B0A20" opacity=".3" transform="translate(2 3.5)"/><path d="' + d + '" fill="' + c + '"/>'; }
  function gallo(){
    return '<path d="M108 148V184M98 186L108 182L120 186M128 148V184M118 186L128 182L140 186" stroke="#F29A1F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      p('M80 122C38 126 2 96 8 50C24 80 50 92 88 98Z', '#0F7C7A') + p('M82 114C46 102 22 64 40 20C48 60 66 78 94 90Z', '#D3261E') + p('M88 106C62 86 54 48 78 14C76 52 86 72 104 84Z', '#FFC531') +
      p('M70 100C74 138 94 158 122 156C152 154 164 128 159 98C156 78 158 64 161 50C150 34 132 36 126 54C120 78 102 92 70 100Z', '#FFF3DA') +
      p('M134 34C126 22 134 14 140 23C140 8 151 8 152 21C156 9 167 14 161 31L157 37C149 30 142 30 134 34Z', '#D3261E') +
      p('M126 54C132 36 152 34 161 50C157 66 161 84 165 100L154 92L147 106L139 92L128 104L124 88L111 94C122 80 124 66 126 54Z', '#EF7A2A') +
      p('M84 108C98 94 128 96 138 112C128 138 102 142 84 108Z', '#0F7C7A') + p('M96 110C106 102 122 103 128 112C122 126 106 128 96 110Z', '#FFC531') +
      '<g class="pico">' + p('M158 47L175 53L157 55Z', '#F29A1F') + '</g>' + p('M159 38L181 46L159 50Z', '#FFC531') +
      p('M156 54C167 58 165 74 157 74C150 72 151 60 156 54Z', '#D3261E') + '<circle cx="149" cy="44" r="4" fill="#141234"/>';
  }
  function pollito(){
    return '<path d="M26 50V60M36 50V60" stroke="#F29A1F" stroke-width="3.5" stroke-linecap="round"/>' + p('M8 32C2 26 2 20 4 18C10 22 14 22 18 20C20 8 32 2 42 8C52 14 52 24 48 30C52 44 42 54 28 53C16 52 8 44 8 32Z', '#FFD04A') +
      p('M16 32C22 26 32 28 34 34C30 42 20 42 16 32Z', '#F2A21F') + p('M49 17L60 21L49 25Z', '#EF6B2E') + '<circle cx="42" cy="17" r="2.6" fill="#141234"/>';
  }
  function cohete(c1, c2, c3){
    function flor(n, R, r, c){ var d = ''; for(var i = 0; i < n * 2; i++){ var a = Math.PI * i / n, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (50 + Math.cos(a) * q).toFixed(1) + ' ' + (50 + Math.sin(a) * q).toFixed(1); } return p(d + 'Z', c); }
    return '<svg viewBox="-4 -4 110 110" aria-hidden="true">' + flor(14, 48, 20, c1) + flor(14, 33, 14, c2) + flor(10, 19, 8, c3) + '</svg>';
  }
  /* papel picado: los huecos son huecos de verdad */
  function picado(c, k){
    var h = '';
    function rombo(x, y, a, b){ h += 'M' + x + ' ' + (y - b) + 'L' + (x + a) + ' ' + y + 'L' + x + ' ' + (y + b) + 'L' + (x - a) + ' ' + y + 'Z'; }
    function bola(x, y, r){ h += 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }
    for(var i = 0; i < 6; i++) bola(10 + i * 12, 9, 2.6);
    if(k % 2){ for(var j = 0; j < 8; j++){ var a = Math.PI * j / 4, x = 40 + Math.cos(a) * 15, y = 42 + Math.sin(a) * 15; bola(+x.toFixed(1), +y.toFixed(1), 4.4); } bola(40, 42, 6); }
    else { rombo(40, 42, 8, 13); rombo(22, 42, 5, 9); rombo(58, 42, 5, 9); rombo(40, 22, 5, 4); rombo(40, 62, 5, 4); bola(24, 25, 3); bola(56, 25, 3); bola(24, 59, 3); bola(56, 59, 3); }
    for(var m = 0; m < 5; m++) bola(8 + m * 16, 78, 3);
    return '<svg viewBox="0 0 80 96" aria-hidden="true"><path fill-rule="evenodd" fill="' + c + '" d="M0 0H80V80' + 'a8 8 0 0 1 -16 0'.repeat(5) + 'Z' + h + '"/></svg>';
  }
  function nopal(x, y, s, c){ return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + c + '"><ellipse cx="0" cy="-22" rx="14" ry="24"/><ellipse cx="-17" cy="-50" rx="11" ry="17" transform="rotate(-24 -17 -50)"/><ellipse cx="14" cy="-56" rx="12" ry="18" transform="rotate(18 14 -56)"/><ellipse cx="27" cy="-82" rx="8" ry="12" transform="rotate(26 27 -82)"/><circle cx="-25" cy="-68" r="4" fill="#E5352B"/><circle cx="19" cy="-76" r="4" fill="#E5352B"/></g>'; }
  function maguey(x, y, s, c){ var g = ''; [-74,-52,-30,-10,10,30,52,74].forEach(function(a){ g += '<path d="M-6 0C-8 -24 -3 -44 0 -60C3 -44 8 -24 6 0Z" transform="rotate(' + a + ')"/>'; }); return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + c + '">' + g + '</g>'; }
  function casa(x, y, w, h, c, t){ return '<path d="M' + (x - 4) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - 18) + 'L' + (x + w + 4) + ' ' + y + 'Z" fill="' + t + '"/><path d="M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z" fill="' + c + '"/><rect x="' + (x + w / 2 - 5) + '" y="' + (y + 9) + '" width="10" height="12" rx="1" fill="#FFD566"/>'; }
  function cerro(cl, dentro){ return '<div class="cerro ' + cl + '"><svg viewBox="0 0 400 400" aria-hidden="true">' + dentro + '</svg></div>'; }

  var ESTILO =
    ':host{all:initial}' +
    '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}' +
    '.esc{--w:min(100vw,58vh);position:fixed;inset:0;z-index:99999;overflow:hidden;background:#232152;color:#FFF6E0;font-family:Figtree,"Segoe UI",Roboto,system-ui,sans-serif;touch-action:manipulation;user-select:none;-webkit-user-select:none;animation:ver .35s both;transition:opacity .35s}' +
    '.esc.fuera{opacity:0}' +
    '.aro{position:absolute;left:50%;top:41%;width:calc(var(--w)*var(--d));height:calc(var(--w)*var(--d));margin:calc(var(--w)*var(--d)/-2) 0 0 calc(var(--w)*var(--d)/-2);box-shadow:inset 0 calc(var(--w)*.022) calc(var(--w)*.045) rgba(8,6,30,.55);animation:abre 1s var(--t) cubic-bezier(.2,1.25,.4,1) both}' +
    '.rayos{position:absolute;left:50%;top:41%;width:calc(var(--w)*1.02);margin:calc(var(--w)*-.51) 0 0 calc(var(--w)*-.51);animation:abre 1s .95s cubic-bezier(.2,1.25,.4,1) both}' +
    '.rayos svg{display:block;width:100%;animation:gira 60s linear infinite}' +
    '.cerro{position:absolute;left:50%;bottom:calc(var(--w)*.07);width:var(--w);margin-left:calc(var(--w)/-2);animation:sube .9s var(--t) cubic-bezier(.2,1.15,.4,1) both}' +
    '.cerro>svg{display:block;width:100%;overflow:visible;filter:drop-shadow(0 -3px 5px rgba(8,6,30,.45))}' +
    '.c1{--t:.55s}.c2{--t:.75s}.c3{--t:.95s}.c4{--t:1.15s}' +
    '.tit{position:absolute;left:0;right:0;top:41%;transform:translateY(-56%);text-align:center;font-weight:900;line-height:.95;perspective:700px}' +
    '.tit .fe{display:block;font-size:calc(var(--w)*.165);letter-spacing:-.02em;color:#FFF6E0;text-shadow:0 1px 0 #D3261E,0 2px 0 #D3261E,0 4px 0 #D3261E,0 5px 0 #8E1712,0 9px 10px rgba(8,6,30,.5);animation:dobla .8s 1.75s cubic-bezier(.2,1.5,.4,1) both;transform-origin:50% 100%}' +
    '.tit .an{display:flex;justify-content:center;font-size:calc(var(--w)*.305);letter-spacing:0}' +
    '.tit .an i{font-style:normal;display:block;transform-origin:50% 100%;text-shadow:-2px -2px 0 #FFF6E0,2px -2px 0 #FFF6E0,-2px 2px 0 #FFF6E0,2px 2px 0 #FFF6E0,0 4px 0 #FFF6E0,0 7px 0 rgba(8,6,30,.35),0 12px 14px rgba(8,6,30,.5);animation:dobla .85s var(--t) cubic-bezier(.2,1.5,.4,1) both}' +
    '.tira{position:absolute;left:0;right:0;top:0;display:flex;justify-content:center;animation:baja .9s var(--t) cubic-bezier(.2,1.2,.4,1) both}' +
    '.tira:before{content:"";position:absolute;left:0;right:0;top:var(--y);height:2px;background:#FFF6E0;opacity:.8}' +
    '.tira span{flex:none;width:calc(var(--w)*.2);margin:var(--y) calc(var(--w)*.008) 0;transform-origin:50% 0;animation:mece 3.2s var(--r) ease-in-out infinite alternate}' +
    '.tira svg{display:block;width:100%;filter:drop-shadow(0 4px 4px rgba(8,6,30,.45))}' +
    '.coh{position:absolute;width:calc(var(--w)*var(--s));margin:calc(var(--w)*var(--s)/-2) 0 0 calc(var(--w)*var(--s)/-2);pointer-events:none;opacity:0;animation:truena 3.8s var(--t) ease-out infinite both}' +
    '.coh.una{animation:truena 1.5s ease-out both}' +
    '.coh svg{display:block;width:100%}' +
    '.gal{position:absolute;left:50%;bottom:calc(var(--w)*.37);width:calc(var(--w)*.4);margin-left:calc(var(--w)*-.43);animation:brinca .8s 2.7s cubic-bezier(.2,1.5,.4,1) both;transform-origin:50% 100%}' +
    '.gal>svg{display:block;width:100%;overflow:visible;transform-origin:55% 92%;animation:canta 3.4s 3.4s ease-in-out infinite}' +
    '.pico{transform-origin:158px 48px;animation:pico 3.4s 3.4s ease-in-out infinite}' +
    '.glo{position:absolute;left:50%;bottom:calc(var(--w)*.655);margin-left:calc(var(--w)*-.03);padding:.45em .8em;border-radius:1.1em 1.1em 1.1em .15em;background:#FFF6E0;color:#141234;font-size:calc(var(--w)*.05);font-weight:900;box-shadow:0 5px 8px rgba(8,6,30,.4);transform-origin:0 100%;animation:habla 3.4s 3.4s ease-in-out infinite both}' +
    '.pol{position:absolute;left:50%;bottom:calc(var(--w)*var(--b));width:calc(var(--w)*var(--s));margin-left:calc(var(--w)*var(--x));animation:brinca .6s var(--t) cubic-bezier(.2,1.5,.4,1) both}' +
    '.pol svg{display:block;width:100%;overflow:visible;animation:salta 1.3s var(--t) ease-in-out infinite}' +
    '.pap{position:absolute;top:-5%;left:var(--x);width:var(--a);height:var(--h);background:var(--c);opacity:0;animation:cae var(--v) var(--t) linear infinite}' +
    '.pie{position:absolute;left:0;right:0;bottom:0;padding:0 18px calc(18px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:12px;animation:ver .6s 3.1s both}' +
    '.pie b{font-size:20px;font-weight:900;letter-spacing:-.2px}' +
    '.pie div{display:flex;gap:10px;width:100%;max-width:400px}' +
    'button{flex:1;height:56px;border:0;border-radius:999px;font:inherit;font-size:17px;font-weight:900;cursor:pointer;background:#FFC531;color:#111}' +
    'button.o{background:#35326B;color:#FFF6E0}' +
    'button:focus-visible{outline:3px solid #FFF6E0;outline-offset:2px}' +
    '@keyframes ver{from{opacity:0}}' +
    '@keyframes abre{from{transform:scale(0) rotate(-25deg)}}' +
    '@keyframes gira{to{transform:rotate(360deg)}}' +
    '@keyframes sube{from{transform:translateY(130%)}}' +
    '@keyframes baja{from{transform:translateY(-110%)}}' +
    '@keyframes dobla{from{transform:rotateX(-95deg);opacity:0}30%{opacity:1}}' +
    '@keyframes mece{from{transform:rotate(-3.5deg)}to{transform:rotate(3.5deg)}}' +
    '@keyframes brinca{from{transform:translateY(40%) scale(0)}}' +
    '@keyframes canta{0%,55%,100%{transform:rotate(0)}8%,40%{transform:rotate(-9deg) translateY(-2%)}}' +
    '@keyframes pico{0%,55%,100%{transform:rotate(-6deg)}8%,40%{transform:rotate(20deg)}}' +
    '@keyframes habla{0%,58%,100%{transform:scale(0)}10%,48%{transform:scale(1) rotate(-3deg)}}' +
    '@keyframes salta{0%,45%,100%{transform:none}20%{transform:translateY(-16%) rotate(-5deg)}}' +
    '@keyframes truena{0%{transform:scale(0) rotate(-120deg);opacity:1}22%{transform:scale(1) rotate(0);opacity:1}42%{transform:scale(1.04) rotate(6deg);opacity:1}60%,100%{transform:scale(1.15) rotate(12deg);opacity:0}}' +
    '@keyframes cae{0%{transform:translate3d(0,0,0) rotate3d(1,.6,.2,0deg);opacity:1}100%{transform:translate3d(var(--dx),112vh,0) rotate3d(1,.6,.2,900deg);opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}.glo{display:none}}';

  var COL = ['#FFC531', '#E5352B', '#12908C', '#FFF6E0', '#E0508A', '#EF7A2A'];
  function az(a, b){ return a + Math.random() * (b - a); }

  function escena(){
    var h = '', i;
    [[2.3,'#35286B','.05s','49% 51% 48% 52%/52% 48% 51% 49%'],[1.86,'#5B2C74','.18s','52% 48% 51% 49%/48% 52% 49% 51%'],[1.5,'#96305F','.31s','48% 52% 50% 50%/51% 49% 52% 48%'],[1.2,'#D3432F','.44s','51% 49% 52% 48%/49% 51% 48% 52%']]
      .forEach(function(a){ h += '<div class="aro" style="--d:' + a[0] + ';background:' + a[1] + ';--t:' + a[2] + ';border-radius:' + a[3] + '"></div>'; });
    var d = ''; for(i = 0; i < 40; i++){ var an = Math.PI * i / 20, q = i % 2 ? 76 : 98; d += (i ? 'L' : 'M') + (100 + Math.cos(an) * q).toFixed(1) + ' ' + (100 + Math.sin(an) * q).toFixed(1); }
    h += '<div class="rayos"><svg viewBox="-4 -4 208 208" aria-hidden="true"><path d="' + d + 'Z" fill="#EF7A2A"/></svg></div>';
    h += '<div class="aro" style="--d:.78;background:#FFC531;--t:1.1s;border-radius:50%"></div>';
    [[14,30,.3,'2.6s',0,3,1],[86,27,.26,'3.5s',2,3,0],[10,55,.2,'4.4s',4,3,0],[91,52,.24,'5.1s',3,1,0]].forEach(function(c){
      h += '<div class="coh" style="left:' + c[0] + '%;top:' + c[1] + '%;--s:' + c[2] + ';--t:' + c[3] + '">' + cohete(COL[c[4]], COL[c[5]], COL[c[6]]) + '</div>'; });
    h += cerro('c1', '<path d="M-1600 190C-900 120-400 210-120 170C-40 140 20 130 70 160C130 196 190 130 260 138C330 146 380 190 480 168C900 110 1500 200 2000 160V420H-1600Z" fill="#6B2A63"/>');
    h += cerro('c2', casa(288, 190, 34, 50, '#F3E3C2', '#B3322A') + casa(326, 200, 30, 50, '#E0A93B', '#7A2130') + casa(252, 204, 30, 50, '#D9738F', '#7A2130') +
      '<path d="M-1600 240C-900 180-300 250-60 210C40 196 100 236 180 232C260 226 330 210 430 228C900 180 1500 250 2000 210V420H-1600Z" fill="#8F2F3C"/>');
    h += cerro('c3', nopal(372, 262, .8, '#0E6E5E') + nopal(-60, 262, 1, '#0E6E5E') + maguey(470, 266, .9, '#0E6E5E') +
      '<path d="M-1600 290C-900 230-300 300-80 262C20 246 120 276 200 274C290 270 340 250 440 262C900 230 1500 290 2000 260V420H-1600Z" fill="#0B5A52"/>');
    h += '<div class="gal"><svg viewBox="0 0 190 190" aria-hidden="true">' + gallo() + '</svg></div><div class="glo" aria-hidden="true">¡Quiquiriquí!</div>';
    h += '<div class="pol" style="--b:.34;--s:.15;--x:.06;--t:3s"><svg viewBox="0 0 62 62" aria-hidden="true">' + pollito() + '</svg></div><div class="pol" style="--b:.325;--s:.12;--x:.25;--t:3.25s"><svg viewBox="0 0 62 62" aria-hidden="true">' + pollito() + '</svg></div>';
    h += cerro('c4', maguey(385, 312, .75, '#1F1C4C') + maguey(8, 312, .6, '#1F1C4C') + '<path d="M-1600 320C-900 280-300 330-40 300C80 288 180 306 260 302C330 298 380 292 460 302C900 280 1500 320 2000 300V520H-1600Z" fill="#141234"/>');
    h += '<div class="tit"><span class="fe">¡Feliz</span><span class="an">' + '2027!'.split('').map(function(c, k){ return '<i style="--t:' + (2 + k * .13) + 's;color:' + ['#D3261E','#0F7C7A','#4A2A6E','#D3261E','#0F7C7A'][k] + '">' + c + '</i>'; }).join('') + '</span></div>';
    function tira(y, t, k0){ var s = '<div class="tira" style="--y:' + y + ';--t:' + t + '">'; for(var k = 0; k < 15; k++) s += '<span style="--r:-' + (k * .37 % 3).toFixed(2) + 's">' + picado(COL[(k + k0) % COL.length], k + k0) + '</span>'; return s + '</div>'; }
    h += tira('calc(env(safe-area-inset-top,0px) + 8px)', '1.35s', 1);
    for(i = 0; i < 26; i++) h += '<div class="pap" style="--x:' + az(0, 100).toFixed(1) + '%;--a:' + az(7, 13).toFixed(0) + 'px;--h:' + az(9, 18).toFixed(0) + 'px;--c:' + COL[i % COL.length] + ';--v:' + az(5, 9).toFixed(1) + 's;--t:' + az(2.4, 9).toFixed(1) + 's;--dx:' + az(-70, 70).toFixed(0) + 'px"></div>';
    return h + '<div class="pie"><b>Pollos La Roca</b><div><button type="button" class="o" data-b="otra">Ver otra vez</button><button type="button" data-b="cerrar">Cerrar</button></div></div>';
  }

  /* ---------- abrir y cerrar ---------- */
  var host = null;
  function abrir(){
    if(host) return;
    var previo = document.activeElement;
    host = document.createElement('div'); host.id = 'feliz2027';
    var r = host.attachShadow({mode:'open'});
    r.innerHTML = '<style>' + ESTILO + '</style><div class="esc" role="dialog" aria-modal="true" aria-label="¡Feliz 2027! Pollos La Roca"></div>';
    var esc = r.querySelector('.esc');
    function pinta(){ esc.innerHTML = escena(); }
    function tecla(e){ if(e.key === 'Escape'){ e.stopPropagation(); cerrar(); } }
    function cerrar(){
      if(!host) return; var h = host; host = null;
      document.removeEventListener('keydown', tecla, true); esc.classList.add('fuera');
      setTimeout(function(){ h.remove(); if(previo && previo.isConnected && previo.focus) previo.focus({preventScroll:true}); }, 350);
    }
    host.addEventListener('click', function(e){ e.stopPropagation(); });
    host.addEventListener('touchmove', function(e){ e.preventDefault(); }, {passive:false});
    esc.addEventListener('click', function(e){
      var b = e.target.closest('[data-b]');
      if(b){ if(b.getAttribute('data-b') === 'cerrar') cerrar(); else pinta(); return; }
      /* donde toques truena un cohete de papel */
      if(esc.querySelectorAll('.una').length > 7) return;
      var k = Math.floor(az(0, 6)), c = document.createElement('div'); c.className = 'coh una';
      c.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;--s:' + az(.24, .4).toFixed(2);
      c.innerHTML = cohete(COL[k], COL[(k + 3) % 6], COL[(k + 1) % 6]); esc.appendChild(c); setTimeout(function(){ c.remove(); }, 1500);
    });
    document.addEventListener('keydown', tecla, true);
    pinta(); document.body.appendChild(host);
  }
  function revisa(){ if(!activo()) document.querySelectorAll('[data-feliz27]').forEach(function(b){ b.remove(); }); }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-feliz27]'); if(!b) return;
    e.stopPropagation(); if(activo()) abrir(); else revisa();
  }, true);
  document.addEventListener('visibilitychange', revisa);
  setInterval(revisa, 60000);

  window.FELIZ27 = {boton: function(){ try { return boton(); } catch(e){ return ''; } }};
})();
