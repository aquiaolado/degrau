// Mapa de interesses: interesses -> áreas -> UFCD, cursos e ensino superior por nível.
(function () {
  'use strict';
  var BASE = window.DEGRAU_BASE || '';
  var INLINE = window.DEGRAU_DADOS || null;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('mapa');
  var painel = document.getElementById('painel');
  var campo = document.getElementById('gosto');
  var dica = document.getElementById('dica');
  var chips = document.getElementById('chips');
  var voltar = document.getElementById('voltar');
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cache = {};
  function get(nome) {
    if (INLINE) return Promise.resolve(INLINE[nome]);
    if (!cache[nome]) cache[nome] = fetch('/interesses/dados/' + nome + '.json').then(function (r) { return r.json(); });
    return cache[nome];
  }

  var W, H, nos, ligs, foco = null, termo = '', palavras = [], busca = null, areaFil = null, sat = [];
  var gL, gS, gN;

  function el(tag, at, pai) {
    var e = document.createElementNS(NS, tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  function linhas(t, max) {
    var out = [], cur = '';
    t.split(' ').forEach(function (w) {
      if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    });
    if (cur) out.push(cur);
    return out;
  }
  function total(n) { var c = n.c; return c.ufcd + 20 * (c.n2 + c.n4 + c.n5) + c.ctesp + c.lic + c.mest + c.iefp; }

  // ---------- layout ----------
  function arrumar() {
    var n = nos.length, cx = W / 2, cy = H / 2;
    nos.forEach(function (d, i) {
      var a = i / n * 2 * Math.PI - Math.PI / 2;
      d.x = cx + W * 0.32 * Math.cos(a); d.y = cy + H * 0.32 * Math.sin(a);
    });
    for (var it = 0; it < 500; it++) {
      var al = 1 - it / 500;
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) {
        var a = nos[i], b = nos[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var min = a.r0 + b.r0 + (W < 600 ? 62 : 78);
        var f = (d < min ? (min - d) * 0.5 : 0) + (W < 600 ? 3000 : 2400) / (d * d) * al;
        a.x -= dx / d * f; a.y -= dy / d * f; b.x += dx / d * f; b.y += dy / d * f;
      }
      ligs.forEach(function (l) {
        var a = nos[l[0]], b = nos[l[1]], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var f = (d - (W < 600 ? 120 : 190)) * 0.004 * Math.min(3, Math.log(1 + l[2])) * al;
        a.x += dx / d * f; a.y += dy / d * f; b.x -= dx / d * f; b.y -= dy / d * f;
      });
      nos.forEach(function (d) {
        d.x += (cx - d.x) * 0.003; d.y += (cy - d.y) * 0.003;
        var m = d.r0 + 34;
        d.x = Math.max(m, Math.min(W - m, d.x)); d.y = Math.max(d.r0 + 8, Math.min(H - m - 10, d.y));
      });
    }
    nos.forEach(function (d) { d.hx = d.x; d.hy = d.y; d.r = d.r0; d.op = 1; });
  }

  // ---------- drawing ----------
  function desenhar() {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    gL = el('g', { 'class': 'ligs' }, svg); gS = el('g', { 'class': 'sats' }, svg); gN = el('g', { 'class': 'nos' }, svg);
    ligs.forEach(function (l) { l.e = el('line', { 'stroke-width': Math.min(4, 0.6 + Math.log(l[2]) * 0.6) }, gL); });
    nos.forEach(function (d, i) {
      var g = el('g', { 'class': 'no', tabindex: 0, role: 'button', 'aria-label': d.n + '. ' + d.d }, gN);
      d.g = g;
      d.c = el('circle', { r: d.r0 }, g);
      d.badge = el('g', { 'class': 'badge', visibility: 'hidden' }, g);
      el('circle', { r: 15 }, d.badge);
      d.bt = el('text', { 'text-anchor': 'middle', dy: '0.35em' }, d.badge);
      d.t = el('text', { 'class': 'rot', 'text-anchor': 'middle' }, g);
      linhas(d.n, W < 600 ? 13 : 16).forEach(function (s, k) {
        var ts = el('tspan', { x: 0, dy: k ? '1.15em' : 0 }, d.t); ts.textContent = s;
      });
      g.addEventListener('click', function () { focar(i); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focar(i); } });
    });
    pintar();
  }
  function pintar() {
    nos.forEach(function (d) {
      d.g.setAttribute('transform', 'translate(' + d.x.toFixed(1) + ',' + d.y.toFixed(1) + ')');
      d.g.style.opacity = d.op;
      d.c.setAttribute('r', d.r.toFixed(1));
      d.t.setAttribute('y', (d.r + 16).toFixed(1));
      d.t.style.fontSize = d.small ? '0.8em' : '';
      d.t.style.visibility = d.small && d.op < 0.6 ? 'hidden' : '';
      d.badge.setAttribute('transform', 'translate(' + (d.r * 0.72).toFixed(1) + ',' + (-d.r * 0.72).toFixed(1) + ')');
    });
    ligs.forEach(function (l) {
      var a = nos[l[0]], b = nos[l[1]];
      l.e.setAttribute('x1', a.x); l.e.setAttribute('y1', a.y); l.e.setAttribute('x2', b.x); l.e.setAttribute('y2', b.y);
      var on = foco === null || l[0] === foco || l[1] === foco;
      l.e.style.opacity = on ? Math.min(a.op, b.op) * (foco === null ? 0.55 : 0.45) : 0;
    });
    sat.forEach(function (s) {
      s.g.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ',' + s.y.toFixed(1) + ')');
      s.g.style.opacity = s.op;
      s.line.setAttribute('x2', (nos[foco] ? nos[foco].x - s.x : 0).toFixed(1));
      s.line.setAttribute('y2', (nos[foco] ? nos[foco].y - s.y : 0).toFixed(1));
    });
  }
  var anim = null;
  function animar(alvos, ms) {
    if (anim) cancelAnimationFrame(anim);
    var t0 = performance.now(), ini = alvos.map(function (a) { return { x: a.o.x, y: a.o.y, r: a.o.r, op: a.o.op }; });
    var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function passo(t) {
      var p = reduz ? 1 : Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      alvos.forEach(function (a, i) {
        ['x', 'y', 'r', 'op'].forEach(function (k) { if (a[k] !== undefined) a.o[k] = ini[i][k] + (a[k] - ini[i][k]) * e; });
      });
      pintar();
      if (p < 1) anim = requestAnimationFrame(passo);
    }
    anim = requestAnimationFrame(passo);
  }

  // ---------- focus on an interest ----------
  function focar(i) {
    foco = i; areaFil = null;
    var d = nos[i], cx = W / 2, cy = H * 0.47, R = Math.min(W, H) * (W < 600 ? 0.3 : 0.29);
    var viz = {}; ligs.forEach(function (l) { if (l[0] === i) viz[l[1]] = 1; if (l[1] === i) viz[l[0]] = 1; });
    var alvos = [{ o: d, x: cx, y: cy, r: d.r0 * 1.15, op: 1 }];
    var borda = Math.min(W, H) / 2 - 26;
    nos.forEach(function (o, k) {
      if (k === i) return;
      var a = Math.atan2(o.hy - H / 2, o.hx - W / 2);
      var rx = W / 2 - 34, ry = H / 2 - 34;
      o.small = true;
      alvos.push({ o: o, x: W / 2 + rx * Math.cos(a), y: H / 2 + ry * Math.sin(a) * 0.95, r: Math.max(10, o.r0 * 0.42), op: viz[k] ? 0.9 : 0.4 });
    });
    d.small = false;
    // area satellites
    gS.innerHTML = ''; sat = [];
    var ar = d.areas, maxu = Math.max.apply(null, ar.map(function (a) { return a[2]; }).concat([1]));
    ar.forEach(function (a, k) {
      var ang = k / ar.length * 2 * Math.PI - Math.PI / 2 + (ar.length % 2 ? 0 : Math.PI / ar.length);
      var s = { a: a, x: cx, y: cy, op: 0, r: 9 + 17 * Math.sqrt(a[2] / maxu) };
      s.g = el('g', { 'class': 'sat', tabindex: 0, role: 'button', 'aria-label': 'Área ' + a[1] + ', ' + a[2] + ' UFCD' }, gS);
      s.line = el('line', { x1: 0, y1: 0 }, s.g);
      el('circle', { r: s.r }, s.g);
      var t = el('text', { 'text-anchor': Math.cos(ang) > 0.3 ? 'start' : Math.cos(ang) < -0.3 ? 'end' : 'middle' }, s.g);
      var off = s.r + 6, tx = Math.cos(ang) > 0.3 ? off : Math.cos(ang) < -0.3 ? -off : 0, ty = Math.abs(Math.cos(ang)) <= 0.3 ? (Math.sin(ang) > 0 ? off + 10 : -off - 14) : -2;
      linhas(a[1].replace(/ - Programas.*$/i, '').replace(/ \(.*\)$/, ''), W < 600 ? 16 : 22).slice(0, 3).forEach(function (l, j) {
        var ts = el('tspan', { x: tx, y: ty + j * 13 }, t); ts.textContent = l;
      });
      s.g.addEventListener('click', function (e) { e.stopPropagation(); filtrarArea(a[0]); });
      s.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); filtrarArea(a[0]); } });
      sat.push(s);
      alvos.push({ o: s, x: cx + R * Math.cos(ang) * (W < 600 ? 0.62 : 1), y: cy + R * Math.sin(ang) * (W < 600 ? 1.3 : 0.92), op: 1 });
    });
    animar(alvos, 650);
    svg.classList.add('focado');
    voltar.hidden = false;
    marcarChips();
    abrirPainel(i);
    try { document.dispatchEvent(new CustomEvent('degrau:interesse', { detail: { id: d.id, n: d.n } })); } catch (e) {}
  }
  function desfocar() {
    foco = null; areaFil = null; sat.forEach(function (s) { s.g.remove(); }); sat = [];
    animar(nos.map(function (o) { o.small = false; return { o: o, x: o.hx, y: o.hy, r: o.r0, op: 1 }; }), 550);
    svg.classList.remove('focado'); voltar.hidden = true; marcarChips(); calor();
    painel.innerHTML = '<p class="vazio">Toca num interesse no mapa ou escreve uma coisa de que gostas.</p>';
    try { document.dispatchEvent(new CustomEvent('degrau:interesse', { detail: null })); } catch (e) {}
  }
  function filtrarArea(c) {
    areaFil = areaFil === c ? null : c;
    sat.forEach(function (s) { s.g.classList.toggle('on', s.a[0] === areaFil); s.g.style.opacity = !areaFil || s.a[0] === areaFil ? 1 : 0.45; });
    abrirPainel(foco);
  }

  // ---------- search ----------
  function bate(txt) { var n = norm(txt); return palavras.every(function (p) { return n.indexOf(p) >= 0; }); }
  function calor() {
    if (!palavras.length) {
      nos.forEach(function (d) { d.score = 0; d.badge.setAttribute('visibility', 'hidden'); d.g.classList.remove('quente', 'frio'); });
      dica.textContent = 'Experimenta: animais, carros, cozinhar, crianças, desenhar, computadores.';
      return;
    }
    nos.forEach(function (d) {
      var kw = norm(d.kw + ' ' + d.n).split(/\s+/);
      d.score = palavras.some(function (p) { return kw.some(function (k) { return k.indexOf(p) === 0; }); }) ? 25 : 0;
      d.areas.forEach(function (a) { if (bate(a[1])) d.score += 25; });
    });
    if (busca) busca.forEach(function (b) { if (b[2].indexOf(palavras[0]) >= 0 && bate(b[0])) b[1].forEach(function (k) { nos[k].score++; }); });
    var max = Math.max.apply(null, nos.map(function (d) { return d.score; }));
    var orden = nos.map(function (d, i) { return i; }).filter(function (i) { return nos[i].score > 0; }).sort(function (a, b) { return nos[b].score - nos[a].score; });
    nos.forEach(function (d, i) {
      var on = d.score > 0;
      d.g.classList.toggle('quente', on && d.score >= max * 0.35);
      d.g.classList.toggle('frio', !on);
      d.badge.setAttribute('visibility', on ? 'visible' : 'hidden');
      d.bt.textContent = d.score > 99 ? '99+' : d.score;
    });
    if (!orden.length) dica.textContent = 'Não encontrámos «' + termo + '». Tenta outra palavra, ou toca num interesse.';
    else dica.innerHTML = '«' + esc(termo) + '» está mais perto de <b>' + orden.slice(0, 3).map(function (i) { return esc(nos[i].n); }).join('</b>, <b>') + '</b>. Toca num para ver o que podes aprender.';
    if (foco !== null) abrirPainel(foco);
  }
  var tmr;
  campo.addEventListener('input', function () {
    clearTimeout(tmr);
    tmr = setTimeout(function () {
      termo = campo.value.trim();
      palavras = norm(termo).split(/\s+/).filter(function (p) { return p.length >= 3; });
      if (palavras.length && !busca) {
        dica.textContent = 'A procurar…';
        get('busca').then(function (b) { busca = b.map(function (x) { return [x[0], x[1], norm(x[0])]; }); calor(); });
      } else calor();
    }, 220);
  });
  document.getElementById('form-gosto').addEventListener('submit', function (e) {
    e.preventDefault();
    var best = nos.map(function (d, i) { return i; }).sort(function (a, b) { return (nos[b].score || 0) - (nos[a].score || 0); })[0];
    if (palavras.length && nos[best].score > 0) focar(best);
  });
  voltar.addEventListener('click', desfocar);

  // ---------- panel: what you can learn, step by step ----------
  var DEGRAUS = [
    ['iefp', 'Começar já, grátis', 'Turmas do IEFP com data marcada. Para desempregados e, muitas vezes, para quem trabalha.'],
    ['ufcd', 'Formação curta', 'UFCD de 25 a 50 horas. Podes fazer só uma, numa entidade formadora perto de ti.'],
    ['n2', 'Curso com 9.º ano', 'Qualificação de nível 2. Dá uma profissão e o 9.º ano a quem ainda não o tem.'],
    ['n4', 'Curso com 12.º ano', 'Qualificação de nível 4: cursos profissionais, de aprendizagem e EFA.'],
    ['n5', 'Técnico especialista', 'Nível 5, depois do 12.º ano. Cerca de um ano e meio, com estágio.'],
    ['ctesp', 'CTeSP', 'Curso técnico superior profissional, 2 anos num politécnico.'],
    ['lic', 'Licenciatura', '3 a 4 anos numa universidade ou politécnico. Também há acesso para maiores de 23.'],
    ['mest', 'Mestrado', 'Depois da licenciatura, 1 a 2 anos.']
  ];
  // 25 Nov 2026 (teste do aluno do 9.º ano): quem ainda está na escola vê primeiro o 10.º ano e o superior
  var ESCOLA = false; try { ESCOLA = localStorage.getItem('dg-escola') === '1'; } catch (e) {}
  var ORDEM_ESCOLA = ['n4', 'lic', 'ctesp', 'n5', 'mest', 'n2', 'ufcd', 'iefp'];
  var N4_ESCOLA = 'No 10.º ano: estes são os cursos profissionais (3 anos, dão o 12.º ano e uma profissão). Toca num curso e vê as escolas que o têm. Se preferes seguir para a universidade, vê <a href="/vias-depois-do-9-ano/">as vias do secundário</a> e <a href="/que-exames-preciso/#secundario">que exames vais precisar</a>.';
  var pedido = 0;
  function abrirPainel(i) {
    var d = nos[i], meu = ++pedido;
    get(d.id).then(function (x) {
      if (meu !== pedido) return;
      var lista = {
        iefp: x.iefp.filter(fa(4)).map(function (o) { return [o[1], BASE + '/oferta/' + o[0] + '/', o[2] + ' · começa a ' + o[3]]; }),
        ufcd: x.ufcd.filter(fa(3)).map(function (u) { var uc = u[0].indexOf('UC') === 0; return [u[1], BASE + (uc ? '/uc/' : '/ufcd/') + u[0] + '/', (u[2] ? Math.round(u[2]) + ' h · ' : '') + (uc ? 'Unidade de competência ' : 'UFCD ') + u[0]]; }),
        n2: qs(x, '2'), n4: qs(x, '4'), n5: qs(x, '5'),
        ctesp: sup(x, 'ctesp'), lic: sup(x, 'lic'), mest: sup(x, 'mest')
      };
      var nomeArea = areaFil ? d.areas.filter(function (a) { return a[0] === areaFil; })[0][1] : '';
      var h = '<h2>' + esc(d.n) + '</h2><p class="lead">' + esc(d.d) +
        (nomeArea ? ' A mostrar só a área <b>' + esc(nomeArea) + '</b>. <button type="button" class="link" id="tira-area">Ver todas</button>' : '') + '</p>';
      h += '<p class="sou-esc"><label><input type="checkbox" id="sou-escola"' + (ESCOLA ? ' checked' : '') + '> Ainda estou na escola (até ao 12.º ano)</label></p>';
      var GR = !ESCOLA ? DEGRAUS : ORDEM_ESCOLA.map(function (c) { var g = DEGRAUS.filter(function (x) { return x[0] === c; })[0]; return c === 'n4' ? [g[0], 'No 10.º ano: curso profissional', N4_ESCOLA] : g; });
      h += '<ol class="escada" aria-label="Degraus de formação">';
      var maxc = 1; DEGRAUS.forEach(function (g) { maxc = Math.max(maxc, lista[g[0]].length); });
      GR.forEach(function (g, k) {
        var n = lista[g[0]].length;
        var m = palavras.length ? lista[g[0]].filter(function (it) { return bate(it[0]); }).length : 0;
        h += '<li style="--k:' + k + '"><a href="#d-' + g[0] + '"' + (n ? '' : ' aria-disabled="true"') + '><b>' + n + (m ? ' <i>' + m + '</i>' : '') + '</b><span>' + g[1] + '</span></a></li>';
      });
      h += '</ol>';
      GR.forEach(function (g, k) {
        var it = lista[g[0]];
        if (!it.length) return;
        if (palavras.length) it = it.filter(function (a) { return bate(a[0]); }).concat(it.filter(function (a) { return !bate(a[0]); }));
        var m = palavras.length ? it.filter(function (a) { return bate(a[0]); }).length : 0;
        h += '<section class="degrau" id="d-' + g[0] + '"><h3><span class="n">' + (k + 1) + '</span>' + g[1] + ' <small>' + it.length + (m ? ', ' + m + ' com «' + esc(termo) + '»' : '') + '</small></h3><p>' + g[2] + '</p><ul data-k="' + g[0] + '">' +
          it.map(function (a, j) { return item(a, j >= 8); }).join('') + '</ul>' +
          (it.length > 8 ? '<button type="button" class="mais" data-k="' + g[0] + '">Ver mais ' + Math.min(40, it.length - 8) + '</button>' : '') + '</section>';
      });
      if (g0(lista)) h += '<p class="vazio">Ainda não temos cursos nesta área.</p>';
      painel.innerHTML = h;
      var ta = document.getElementById('tira-area'); if (ta) ta.onclick = function () { filtrarArea(areaFil); };
      var se = document.getElementById('sou-escola'); if (se) se.onchange = function () { ESCOLA = se.checked; try { localStorage.setItem('dg-escola', ESCOLA ? '1' : '0'); } catch (e) {} abrirPainel(i); };
      painel.querySelectorAll('.mais').forEach(function (b) {
        b.onclick = function () {
          var esc8 = painel.querySelectorAll('ul[data-k="' + b.dataset.k + '"] li[hidden]');
          for (var j = 0; j < Math.min(40, esc8.length); j++) esc8[j].hidden = false;
          var resto = esc8.length - 40;
          if (resto > 0) b.textContent = 'Ver mais ' + Math.min(40, resto); else b.remove();
        };
      });
    });
  }
  function g0(l) { return DEGRAUS.every(function (g) { return !l[g[0]].length; }); }
  function fa(ix) { return function (r) { return !areaFil || r[ix] === areaFil; }; }
  function qs(x, nv) { return x.q.filter(function (q) { return q[2] === nv && (!areaFil || q[3] === areaFil); }).map(function (q) { return [q[1], BASE + '/qualificacao/' + q[0] + '/', 'Qualificação ' + q[0]]; }); }
  function sup(x, t) {
    return x.sup.filter(function (s) { return s[1] === t; }).map(function (s) {
      return [s[0], s[2].length === 1 ? BASE + '/curso/' + s[2][0][0] + '/' : null, s[2].length === 1 ? s[2][0][1] + (s[2][0][2] ? ' · ' + s[2][0][2] : '') : 'Em ' + s[2].length + ' instituições', s[2]];
    });
  }
  function marca(t) {
    if (!palavras.length) return esc(t);
    var n = norm(t), out = esc(t);
    var p = palavras[0], i = n.indexOf(p);
    if (i < 0) return out;
    return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + p.length)) + '</mark>' + esc(t.slice(i + p.length));
  }
  function item(a, esconde) {
    var h = '<li' + (esconde ? ' hidden' : '') + '>';
    if (a[1]) h += '<a href="' + a[1] + '">' + marca(a[0]) + '</a> <small>' + esc(a[2]) + '</small>';
    else h += '<details><summary>' + marca(a[0]) + ' <small>' + esc(a[2]) + '</small></summary><ul>' + a[3].map(function (c) {
      return '<li><a href="' + BASE + '/curso/' + c[0] + '/">' + esc(c[1]) + '</a>' + (c[2] ? ' <small>' + esc(c[2]) + '</small>' : '') + '</li>';
    }).join('') + '</ul></details>';
    return h + '</li>';
  }

  // ---------- chips (same choices, as a list: phones and keyboards) ----------
  function fazerChips() {
    chips.innerHTML = nos.map(function (d, i) { return '<button type="button" data-i="' + i + '">' + esc(d.n) + '</button>'; }).join('');
    chips.querySelectorAll('button').forEach(function (b) { b.onclick = function () { focar(+b.dataset.i); document.getElementById('mapa-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
  }
  function marcarChips() { chips.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === foco); }); }

  // ---------- start ----------
  get('mapa').then(function (m) {
    var estreito = svg.parentNode.clientWidth < 640;
    W = estreito ? 420 : 900; H = estreito ? 620 : 560;
    nos = m.nos; ligs = m.ligacoes.filter(function (l) { return l[2] >= 8; });
    var maxt = Math.max.apply(null, nos.map(total));
    nos.forEach(function (d) { d.r0 = (estreito ? 17 : 24) + (estreito ? 15 : 24) * Math.sqrt(total(d) / maxt); });
    arrumar(); desenhar(); fazerChips(); calor();
    var h = location.hash.slice(1);
    nos.forEach(function (d, i) { if (d.id === h) focar(i); });
  });
})();
