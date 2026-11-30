// Escolher profissão pelo objetivo (30/11/2026). Lê /interesses/dados/objetivo.json e profissoes.json. Nada é enviado.
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var DADOS = null;
  function carregar(cb) {
    if (DADOS) return cb(DADOS);
    Promise.all([fetch('/interesses/dados/objetivo.json').then(function (r) { return r.json(); }), fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); })])
      .then(function (x) { DADOS = { o: x[0], p: x[1].p }; var m = {}; DADOS.p.forEach(function (p) { (p.isco || []).forEach(function (c) { (m[c] = m[c] || []).push(p); }); }); DADOS.porIsco = m; cb(DADOS); });
  }
  // /profissoes/futuro/: falta e excesso por país (ELA 2025)
  var sel = document.getElementById('ob-p'), alvo = document.getElementById('ob-pl');
  if (sel && alvo) {
    var mostra = function () {
      carregar(function (D) {
        var g = sel.value, f = [], x = [];
        Object.keys(D.o.fut.ela).forEach(function (c) { var v = D.o.fut.ela[c]; if (v[0].indexOf(g) >= 0) f.push(c); if (v[1].indexOf(g) >= 0) x.push(c); });
        var li = function (c) {
          var ps = D.porIsco[c] || [], v = D.o.fut.ela[c];
          var nome = ps.length ? ps[0].n : v[2];
          var lig = ps.length ? '<small class="ob-pr">No Degrau: ' + ps.slice(0, 3).map(function (p) { return '<a href="' + esc(p.u) + '">' + esc(p.n) + '</a>'; }).join(', ') + '</small>' : '<small>' + esc(v[2]) + '</small>';
          return '<li><div><b>' + esc(nome) + '</b>' + lig + '</div></li>';
        };
        var ord = function (a, b) { return (D.porIsco[b] ? 1 : 0) - (D.porIsco[a] ? 1 : 0); };
        var nome = sel.options[sel.selectedIndex].text;
        var lista = function (a) {
          a = a.sort(ord); if (!a.length) return '<ul class="ob-l"><li>Sem profissões nesta lista.</li></ul>';
          var s = '<ul class="ob-l">' + a.slice(0, 12).map(li).join('') + '</ul>';
          if (a.length > 12) s += '<details><summary>Ver mais ' + (a.length - 12) + '</summary><ul class="ob-l">' + a.slice(12).map(li).join('') + '</ul></details>';
          return s;
        };
        alvo.innerHTML = '<div><h3>Falta gente em ' + esc(nome) + ' (' + f.length + ')</h3>' + lista(f) + '</div>' +
          '<div><h3>Sobra gente em ' + esc(nome) + ' (' + x.length + ')</h3>' + lista(x) + '</div>';
      });
    };
    sel.addEventListener('change', mostra); mostra();
  }
  window.DegrauObjetivo = { carregar: carregar, esc: esc };
})();

// ---------- Objetivos: um valor por profissão e país (comum às listas e à ferramenta) ----------
(function () {
  'use strict';
  var O = window.DegrauObjetivo, esc = O.esc;
  var fmt = function (x, d) { return x == null ? '—' : Number(x).toLocaleString('pt-PT', { maximumFractionDigits: d || 0 }); };
  function curto(s) { s = String(s || ''); return s.length > 55 ? s.slice(0, 52).replace(/[ ,]+\S*$/, '') + '…' : s; }
  function cod(p) { return (p.isco || [])[0] || null; }
  function g1(D, p, geo) { var c = cod(p); return c && D.o.g1[c[0]] ? D.o.g1[c[0]][geo] || null : null; }
  function g2(D, p) { var c = cod(p); return c ? D.o.g2[c.slice(0, 2)] || null : null; }
  function i4(D, p) { var c = cod(p); return c ? D.o.i4[c] || null : null; }
  function emp(D, p, geo) { var g = g2(D, p); var e = g && g.emp && g.emp[geo]; return e && e[0] >= (geo === 'PT' ? 10 : 20) ? 100 * (e[1] - e[0]) / e[0] : null; }
  function ocde(D, p) { var c = cod(p); return c ? D.o.fut.ocde[c.slice(0, 2)] : null; }
  function wef(D, p) { var c = cod(p), r = 0; if (!c) return 0; var L = D.o.fut.wef; ['cresce_pct', 'cresce_abs'].forEach(function (k) { L[k].forEach(function (x) { if (x[2].indexOf(c) >= 0) r = 1; }); }); ['cai_pct', 'cai_abs'].forEach(function (k) { L[k].forEach(function (x) { if (x[2].indexOf(c) >= 0) r = -1; }); }); return r; }
  function ela(D, p) { var c = cod(p); return c ? D.o.fut.ela[c] || null : null; }
  var A = 'Valor do grupo de profissão (1 dígito), não da profissão exata.';
  // cada objetivo: v(D,p,geo) -> número (maior = melhor para o objetivo) ou null; t -> texto; f -> fonte
  var OBJ = [
    { id: 'dinheiro', n: 'Ganhar bem', d: 'Profissões em que se ganha mais.',
      v: function (D, p, geo) { if (geo === 'PT') { var g = g2(D, p); return g && g.gm; } var x = g1(D, p, geo); return x && x.gp; },
      t: function (D, p, geo) { if (geo === 'PT') { var g = g2(D, p); return g && g.gm ? fmt(g.gm) + ' € por mês (ganho médio do grupo «' + curto(g.n) + '»)' : null; } var x = g1(D, p, geo); return x && x.ga ? fmt(x.ga) + ' € por ano (média do grupo; ' + fmt(x.gp) + ' em paridade de poder de compra)' : null; },
      f: function (geo) { return geo === 'PT' ? 'qp' : 'ses'; } },
    { id: 'tempo', n: 'Ter tempo livre', d: 'Menos horas por semana e mais férias.',
      v: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); if (!x || x.h == null) return null; return -x.h * 10 - (o && o.wc ? o.wc.h40 / 50 : 0) + (x.fer || 0) / 10; },
      t: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); if (!x || x.h == null) return null; return fmt(x.h, 1) + ' h por semana a tempo completo' + (x.fer ? ', ' + fmt(x.fer) + ' dias de férias' : '') + ' (grupo)' + (o && o.wc ? '. Nos EUA, ' + fmt(o.wc.h40) + ' % desta profissão faz mais de 40 h' : ''); },
      f: function () { return 'lfs'; } },
    { id: 'prestigio', n: 'Ser reconhecido', d: 'Profissões com mais prestígio social, segundo estudos.',
      v: function (D, p) { var o = i4(D, p); return o && o.pr; },
      t: function (D, p) { var o = i4(D, p); return o && o.pr ? 'Prestígio ' + fmt(o.pr) + ' numa escala de 0 a 100' : null; }, f: function () { return 'siops'; } },
    { id: 'futuro', n: 'Ter futuro', d: 'Cresceu nos últimos anos, as empresas preveem que cresça e as máquinas dificilmente a substituem.',
      v: function (D, p, geo) { var e = emp(D, p, geo), r = ocde(D, p), w = wef(D, p); if (e == null && r == null) return null; return (e || 0) * 0.6 + (r != null ? (0.5 - r) * 100 : 0) + w * 15; },
      t: function (D, p, geo) { var e = emp(D, p, geo), r = ocde(D, p), w = wef(D, p), s = [];
        if (e != null) s.push('emprego ' + (e >= 0 ? '+' : '') + fmt(e) + ' % desde 2021'); if (r != null) s.push('risco de automatização ' + fmt(r * 100) + ' %');
        if (w > 0) s.push('cresce nas previsões das empresas'); if (w < 0) s.push('cai nas previsões das empresas'); return s.join(' · ') || null; },
      f: function () { return 'lfs'; } },
    { id: 'estavel', n: 'Ter estabilidade', d: 'Menos contratos a prazo e menos desemprego.',
      v: function (D, p, geo) { var x = g1(D, p, geo); return x && x.temp != null ? -(x.temp + 2 * (x.des || 0)) : null; },
      t: function (D, p, geo) { var x = g1(D, p, geo); return x && x.temp != null ? fmt(x.temp) + ' % com contrato a prazo, ' + fmt(x.des, 1) + ' % no desemprego (grupo)' : null; }, f: function () { return 'lfs'; } },
    { id: 'falta', n: 'Arranjar emprego depressa', d: 'Profissões em que faltam trabalhadores.',
      v: function (D, p, geo) { var e = ela(D, p); if (!e) return null; return (e[0].indexOf(geo) >= 0 ? 50 : 0) - (e[1].indexOf(geo) >= 0 ? 50 : 0) + e[0].length - e[1].length; },
      t: function (D, p, geo) { var e = ela(D, p); if (!e) return null; var s = e[0].indexOf(geo) >= 0 ? 'Falta gente aqui' : e[1].indexOf(geo) >= 0 ? 'Há gente a mais aqui' : 'Nem falta nem sobra aqui'; return s + ' · falta em ' + e[0].length + ' países europeus'; },
      f: function () { return 'ela'; } },
    { id: 'horario', n: 'Horário certo', d: 'Pouco trabalho ao fim de semana e horário regular.',
      v: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); if (!x || x.fds == null) return null; return -x.fds + (o && o.wc ? o.wc.reg / 10 : 0); },
      t: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); return x && x.fds != null ? fmt(x.fds) + ' % trabalha ao fim de semana (grupo)' + (o && o.wc ? '. Nos EUA, ' + fmt(o.wc.reg) + ' % tem horário regular' : '') : null; }, f: function () { return 'lfs'; } },
    { id: 'casa', n: 'Trabalhar de casa', d: 'Profissões em que mais gente trabalha em casa.',
      v: function (D, p, geo) { var x = g1(D, p, geo); return x && x.casa; },
      t: function (D, p, geo) { var x = g1(D, p, geo); return x && x.casa != null ? fmt(x.casa, 1) + ' % trabalha sobretudo em casa (grupo, 2019)' : null; }, f: function () { return 'mod'; } },
    { id: 'calma', n: 'Pouco stress', d: 'Menos pressão de tempo, conflitos e riscos.',
      v: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); if (!o || !o.wc) return null; return -(o.wc.tp + o.wc.confl + o.wc.risco) * 10 - (x && x.press != null ? x.press / 5 : 0); },
      t: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); if (!o || !o.wc) return null; return 'Pressão de tempo ' + fmt(o.wc.tp, 1) + '/5, conflitos ' + fmt(o.wc.confl, 1) + '/5 (EUA)' + (x && x.press != null ? ' · ' + fmt(x.press) + ' % sente pressão de tempo (grupo)' : ''); }, f: function () { return 'onet'; } },
    { id: 'autonomia', n: 'Ter autonomia', d: 'Decidir como e quando fazes o trabalho, ou ser o teu próprio patrão.',
      v: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); if (!o || !o.wv) return null; return o.wv.ind * 10 + (o.wc ? o.wc.lib * 5 : 0) + (x && x.cp ? x.cp / 5 : 0); },
      t: function (D, p, geo) { var x = g1(D, p, geo), o = i4(D, p); if (!o || !o.wv) return null; return 'Independência ' + fmt(o.wv.ind, 1) + '/7, liberdade para decidir ' + fmt(o.wc && o.wc.lib, 1) + '/5' + (x && x.cp != null ? ' · ' + fmt(x.cp) + ' % por conta própria (grupo)' : ''); }, f: function () { return 'onet'; } },
    { id: 'ajudar', n: 'Ajudar os outros', d: 'Trabalho com pessoas, ao serviço dos outros.',
      v: function (D, p) { var o = i4(D, p); return o && o.wv && o.wv.rel; },
      t: function (D, p) { var o = i4(D, p); return o && o.wv ? 'Relações e serviço aos outros ' + fmt(o.wv.rel, 1) + '/7' : null; }, f: function () { return 'onet'; } },
    { id: 'criar', n: 'Criar e variar', d: 'Inventar coisas novas, pouca repetição.',
      v: function (D, p) { var o = i4(D, p); return o && o.ws && o.wc ? o.ws.inov * 10 - o.wc.rep * 3 : null; },
      t: function (D, p) { var o = i4(D, p); return o && o.ws && o.wc ? 'Inovação ' + fmt(o.ws.inov, 1) + ' (de −1,5 a 3) · repetição ' + fmt(o.wc.rep, 1) + '/5' : null; }, f: function () { return 'onet'; } },
    { id: 'subir', n: 'Subir na carreira', d: 'Possibilidade de progredir, ter responsabilidade e reconhecimento.',
      v: function (D, p) { var o = i4(D, p); return o && o.wv && o.wv.rec; },
      t: function (D, p) { var o = i4(D, p); return o && o.wv ? 'Progressão e reconhecimento ' + fmt(o.wv.rec, 1) + '/7' : null; }, f: function () { return 'onet'; } },
    { id: 'rapido', n: 'Entrar depressa', d: 'Menos anos de preparação até começar a trabalhar.',
      v: function (D, p) { var o = i4(D, p); return o && o.jz ? -o.jz : null; },
      t: function (D, p) { var o = i4(D, p); if (!o || !o.jz) return null; var z = Math.round(o.jz); return ['', 'Pouca preparação', 'Alguma preparação (ensino secundário ou formação curta)', 'Preparação média (formação profissional ou CTeSP)', 'Muita preparação (licenciatura)', 'Preparação longa (mestrado ou mais)'][z] + ' · nível ' + fmt(o.jz, 1) + '/5'; }, f: function () { return 'onet'; } },
    { id: 'emigrar', n: 'Poder emigrar', d: 'Diploma reconhecido em toda a UE ou falta de gente em muitos países.',
      v: function (D, p) { var c = cod(p), e = ela(D, p); if (!c) return null; return (D.o.fut.auto.indexOf(c) >= 0 ? 30 : 0) + (e ? e[0].length - e[1].length / 2 : 0); },
      t: function (D, p) { var c = cod(p), e = ela(D, p); if (!c) return null; var s = []; if (D.o.fut.auto.indexOf(c) >= 0) s.push('diploma com reconhecimento automático em toda a UE'); if (e) s.push('falta gente em ' + e[0].length + ' países, sobra em ' + e[1].length); return s.join(' · ') || 'Sem dados de falta de gente na Europa'; }, f: function () { return 'ela'; } }
  ];
  O.OBJ = OBJ; O.fmt = fmt; O.cod = cod; O.g1 = g1; O.g2 = g2; O.i4 = i4;
  // percentil 0-100 de cada profissão em cada objetivo, para um país
  O.pontuar = function (D, geo) {
    var res = {};
    OBJ.forEach(function (ob) {
      var vals = D.p.map(function (p) { var v = ob.v(D, p, geo); return v == null || isNaN(v) ? null : v; });
      var ord = vals.filter(function (v) { return v != null; }).sort(function (a, b) { return a - b; });
      res[ob.id] = vals.map(function (v) { if (v == null) return null; var lo = 0, hi = ord.length; while (lo < hi) { var m = (lo + hi) >> 1; if (ord[m] < v) lo = m + 1; else hi = m; } var lo2 = lo; while (lo2 < ord.length && ord[lo2] === v) lo2++; return Math.round(100 * ((lo + lo2) / 2) / Math.max(1, ord.length - 1)); });
    });
    return res;
  };
  O.fonteTxt = function (D, k) { var f = D.o.fontes[k]; return f ? '<a href="' + esc(f[2]) + '" rel="noopener" target="_blank">' + esc(f[0]) + '</a>' + (f[1] && String(f[0]).indexOf(f[1]) < 0 ? ' (' + f[1] + ')' : '') : ''; };
  O.PAISES = { PT: 'Portugal', AT: 'Áustria', BE: 'Bélgica', BG: 'Bulgária', CH: 'Suíça', CY: 'Chipre', CZ: 'Chéquia', DE: 'Alemanha', DK: 'Dinamarca', EE: 'Estónia', EL: 'Grécia', ES: 'Espanha', FI: 'Finlândia', FR: 'França', HR: 'Croácia', HU: 'Hungria', IE: 'Irlanda', IS: 'Islândia', IT: 'Itália', LT: 'Lituânia', LU: 'Luxemburgo', LV: 'Letónia', MT: 'Malta', NL: 'Países Baixos', NO: 'Noruega', PL: 'Polónia', RO: 'Roménia', SE: 'Suécia', SI: 'Eslovénia', SK: 'Eslováquia' };
  O.selPais = function (id, val) { return '<select id="' + id + '">' + Object.keys(O.PAISES).sort(function (a, b) { return a === 'PT' ? -1 : b === 'PT' ? 1 : O.PAISES[a].localeCompare(O.PAISES[b], 'pt'); }).map(function (k) { return '<option value="' + k + '"' + (k === val ? ' selected' : '') + '>' + esc(O.PAISES[k]) + '</option>'; }).join('') + '</select>'; };

  // ---------- /profissoes/ranking/ ----------
  var app = document.getElementById('ob-rank'); if (!app) return;
  var q = new URLSearchParams(location.search), est = { o: q.get('o') || 'dinheiro', g: q.get('pais') || 'PT', f: '', t: '' };
  O.carregar(function (D) {
    var fams = {}; D.p.forEach(function (p) { fams[p.fs] = p.f; });
    app.innerHTML = '<div class="ob-ctl"><label>Ordenar por <select id="ob-o">' + OBJ.map(function (o) { return '<option value="' + o.id + '"' + (o.id === est.o ? ' selected' : '') + '>' + esc(o.n) + '</option>'; }).join('') + '</select></label>' +
      '<label>País ' + O.selPais('ob-g', est.g) + '</label><label>Área <select id="ob-f"><option value="">Todas</option>' + Object.keys(fams).sort().map(function (k) { return '<option value="' + k + '">' + esc(fams[k]) + '</option>'; }).join('') + '</select></label>' +
      '<label>Procurar <input id="ob-t" type="search" placeholder="ex.: enfermeiro"></label></div><p class="hint" id="ob-d"></p><ol class="ob-r" id="ob-lista"></ol><p class="hint" id="ob-src"></p>';
    var cache = {};
    function desenha() {
      var ob = OBJ.filter(function (o) { return o.id === est.o; })[0];
      var sc = cache[est.g] = cache[est.g] || O.pontuar(D, est.g);
      var t = est.t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      var linhas = D.p.map(function (p, i) { return { p: p, s: sc[ob.id][i] }; }).filter(function (x) {
        return (!est.f || x.p.fs === est.f) && (!t || x.p.n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(t) >= 0);
      });
      linhas.sort(function (a, b) { return (b.s == null ? -1 : b.s) - (a.s == null ? -1 : a.s); });
      document.getElementById('ob-d').textContent = ob.d + ' A barra mostra a posição entre as ' + D.p.length + ' profissões do Degrau (100 = a melhor para este objetivo).';
      document.getElementById('ob-lista').innerHTML = linhas.slice(0, 120).map(function (x) {
        var tx = ob.t(D, x.p, est.g);
        return '<li><span class="ob-bar"><i style="width:' + (x.s == null ? 0 : x.s) + '%"></i></span><div><a href="' + esc(x.p.u) + '"><b>' + esc(x.p.n) + '</b></a><small>' + esc(tx || 'Sem dados oficiais para esta profissão.') + '</small></div></li>';
      }).join('') + (linhas.length > 120 ? '<li class="hint">Mostramos as primeiras 120. Usa a área ou a procura para ver as outras.</li>' : '');
      document.getElementById('ob-src').innerHTML = 'Fonte: ' + O.fonteTxt(D, ob.f(est.g)) + '. ' + (['tempo', 'estavel', 'horario', 'casa'].indexOf(ob.id) >= 0 ? A + ' ' : '') + '<a href="/interesses/objetivo/">Compara o que estas profissões pedem com o que tu tens</a>.';
      history.replaceState(null, '', '?o=' + est.o + (est.g !== 'PT' ? '&pais=' + est.g : ''));
    }
    ['o', 'g', 'f'].forEach(function (k) { document.getElementById('ob-' + k).addEventListener('change', function (e) { est[k] = e.target.value; desenha(); }); });
    document.getElementById('ob-t').addEventListener('input', function (e) { est.t = e.target.value; desenha(); });
    desenha();
  });
})();
