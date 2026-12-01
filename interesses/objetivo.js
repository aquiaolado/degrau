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
  function ced(D, p, geo) { var g = g2(D, p); var v = g && g.ced && g.ced[geo]; return v && v[0] > 0 ? 100 * (v[1] - v[0]) / v[0] : null; }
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
    { id: 'futuro', n: 'Ter futuro', d: 'Previsão oficial de crescimento até 2035, o que já cresceu desde 2021, o que as empresas preveem e o risco de automatização.',
      v: function (D, p, geo) { var e = emp(D, p, geo), c = ced(D, p, geo), r = ocde(D, p), w = wef(D, p); if (e == null && r == null && c == null) return null; return (c != null ? c : 0) * 1.2 + (e || 0) * 0.3 + (r != null ? (0.5 - r) * 100 : 0) + w * 15; },
      t: function (D, p, geo) { var e = emp(D, p, geo), r = ocde(D, p), w = wef(D, p), s = [];
        var c = ced(D, p, geo); if (c != null) s.push('previsão até 2035: ' + (c >= 0 ? '+' : '') + fmt(c) + ' %');
        if (e != null) s.push('emprego ' + (e >= 0 ? '+' : '') + fmt(e) + ' % desde 2021'); if (r != null) s.push('risco de automatização ' + fmt(r * 100) + ' %');
        if (w > 0) s.push('cresce nas previsões das empresas'); if (w < 0) s.push('cai nas previsões das empresas'); return s.join(' · ') || null; },
      f: function () { return 'ced'; } },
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

// ---------- /interesses/objetivo/: «O que me falta?» ----------
(function () {
  'use strict';
  var O = window.DegrauObjetivo, esc = O.esc, app = document.getElementById('ob-tool'); if (!app) return;
  var ls = function (k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  var FORMA = [
    ['stress', 'Mantenho a calma quando tenho muito para fazer e pouco tempo.', 'Habitua-te aos poucos a situações exigentes: desporto de competição, voluntariado em emergência, apresentações com tempo contado. Aprende a planear a semana.'],
    ['pers', 'Quando uma coisa me corre mal, insisto até conseguir.', 'Escolhe um objetivo de três meses (aprender um instrumento, correr 5 km, um curso) e regista o progresso todas as semanas.'],
    ['det', 'Reparo nos pormenores e revejo o que faço antes de entregar.', 'Usa listas de verificação nos teus trabalhos. Atividades como programação, modelismo ou as contas de uma associação treinam o rigor.'],
    ['lid', 'Gosto de organizar o grupo e de tomar decisões pelos outros.', 'Assume responsabilidades: delegado de turma, associação de estudantes, escuteiros, treinar uma equipa de mais novos.'],
    ['coop', 'Trabalho bem em equipa, mesmo com quem não escolhi.', 'Projetos de grupo, desporto de equipa e voluntariado ensinam a combinar tarefas e a ceder.'],
    ['emp', 'Percebo depressa como os outros se sentem.', 'Voluntariado com idosos ou crianças, ouvir até ao fim antes de responder, ler histórias de vidas diferentes da tua.'],
    ['inic', 'Faço as coisas sem esperar que me mandem.', 'Lança um projeto teu: um clube, uma pequena venda, uma página. Começa pequeno e acaba.'],
    ['inov', 'Gosto de inventar maneiras novas de fazer as coisas.', 'Concursos de ideias, hackathons, oficinas de design ou de empreendedorismo na tua escola ou câmara.'],
    ['curio', 'Quero perceber como as coisas funcionam e aprender sempre mais.', 'Cursos livres e online (há muitos gratuitos), clubes de ciência, ler fora da tua área.'],
    ['autoco', 'Controlo-me quando estou irritado ou nervoso.', 'Desporto regular, técnicas de respiração e regras para ti próprio (por exemplo, com o telemóvel).'],
    ['adap', 'Adapto-me bem quando os planos mudam de repente.', 'Experimenta coisas novas: um intercâmbio Erasmus+, mudar de papel num grupo, viajar, um part-time diferente.'],
    ['autoc', 'Confio nas minhas capacidades, mesmo em coisas difíceis.', 'Falar em público aos poucos (apresentações, teatro) e escrever, todas as semanas, uma coisa que fizeste bem.']
  ];
  var NOME_F = { stress: 'Aguentar a pressão', pers: 'Persistência', det: 'Atenção ao pormenor', lid: 'Liderança', coop: 'Trabalho em equipa', emp: 'Empatia', inic: 'Iniciativa', inov: 'Inovação', curio: 'Curiosidade', autoco: 'Autocontrolo', adap: 'Adaptação', autoc: 'Autoconfiança' };
  var ESC = [['basico', 'Ainda não acabei o 9.º ano', 1], ['9', '9.º ano', 2], ['12', '12.º ano ou curso profissional', 3], ['ctesp', 'CTeSP ou curso de especialização', 3.5], ['lic', 'Licenciatura', 4], ['mest', 'Mestrado ou mais', 5]];
  var est = ls('degrau-objetivo') || { obj: [], g: 'PT', forma: {}, esc: '' };
  est.forma = est.forma || {};
  var TIPOS = ['Fazer', 'Investigar', 'Criar', 'Ajudar', 'Liderar', 'Organizar'];
  function riasec() {
    var R = ls('degrau-resultados') || {}, v = [0, 0, 0, 0, 0, 0], w = 0, MEIO = { trabalhar: 1, cursores: 1, forcas: 1, 'gosto-e-jeito': 1 };
    if (!Object.keys(R).length) { var p0 = ls('degrau-perfil'); if (p0 && p0.v) R.teste = p0; }
    Object.keys(R).forEach(function (k) { if (R[k] && R[k].v && R[k].v.length === 6) { var x = MEIO[k] ? 0.5 : 1; for (var j = 0; j < 6; j++) v[j] += R[k].v[j] * x; w += x; } });
    return w ? v.map(function (x) { return x / w; }) : null;
  }
  function corr(a, b) { var ma = 0, mb = 0, i, n = 0, da = 0, db = 0; for (i = 0; i < 6; i++) { ma += a[i] / 6; mb += b[i] / 6; } for (i = 0; i < 6; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) * (a[i] - ma); db += (b[i] - mb) * (b[i] - mb); } return da && db ? n / Math.sqrt(da * db) : 0; }
  function afin6(v, r) { // igual a afin() em /interesses/ferramentas.js: metade forma (correlação), metade gosto pelos 3 tipos principais da profissão
    var o = [0, 1, 2, 3, 4, 5].sort(function (a, b) { return r[b] - r[a]; }), mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    var g = mx === mn ? 0.5 : (3 * (v[o[0]] - mn) + 2 * (v[o[1]] - mn) + (v[o[2]] - mn)) / (6 * (mx - mn));
    return Math.round(Math.max(0, Math.min(100, 0.5 * (50 + 50 * corr(v, r)) + 50 * g)));
  }
  function top2(v) { return v.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 2).map(function (x) { return x[1]; }); }
  function guarda() { ls('degrau-objetivo', est); }

  O.carregar(function (D) {
    // limiares por estilo (mediana e 3.º quartil entre as profissões)
    var Q = {}; FORMA.forEach(function (f) { var v = []; Object.keys(D.o.i4).forEach(function (c) { var w = D.o.i4[c].ws; if (w && w[f[0]] != null) v.push(w[f[0]]); }); v.sort(function (a, b) { return a - b; }); Q[f[0]] = [v[Math.floor(v.length * 0.5)], v[Math.floor(v.length * 0.75)]]; });
    var sc = {};
    function pont() { return sc[est.g] = sc[est.g] || O.pontuar(D, est.g); }
    function passo1() {
      var chips = O.OBJ.map(function (o) { var k = est.obj.indexOf(o.id); return '<button type="button" class="ob-chip' + (k >= 0 ? ' on' : '') + '" data-o="' + o.id + '" aria-pressed="' + (k >= 0) + '">' + (k >= 0 ? '<i>' + (k + 1) + '</i>' : '') + '<b>' + esc(o.n) + '</b><small>' + esc(o.d) + '</small></button>'; }).join('');
      return '<section class="ob-sec"><h2>1. O que queres da tua profissão?</h2><p class="hint">Escolhe até três, pela ordem de importância. O primeiro conta mais.</p><div class="ob-chips">' + chips + '</div>' +
        '<p class="ob-pais"><label for="ob-tg">Onde queres trabalhar?</label> ' + O.selPais('ob-tg', est.g) + '</p></section>';
    }
    function lista() {
      if (!est.obj.length) return '<section class="ob-sec"><h2>2. As profissões que melhor cumprem esse objetivo</h2><p class="hint">Escolhe pelo menos um objetivo em cima.</p></section>';
      var S = pont(), PES = [[1], [0.6, 0.4], [0.5, 0.3, 0.2]][est.obj.length - 1];
      var r = D.p.map(function (p, i) { var t = 0, w = 0; est.obj.forEach(function (o, k) { var s = S[o][i]; if (s != null) { t += s * PES[k]; w += PES[k]; } }); return { p: p, s: w >= PES[0] ? t / w : null, i: i }; })
        .filter(function (x) { return x.s != null; }).sort(function (a, b) { return b.s - a.s; });
      var v = riasec();
      return '<section class="ob-sec"><h2>2. As profissões que melhor cumprem esse objetivo</h2><p class="hint">Toca numa para ver se é para ti e o que te falta.' + (v ? ' A % ao lado diz quanto se parece com os teus interesses.' : '') + '</p><ol class="ob-r ob-top">' +
        r.slice(0, 12).map(function (x) {
          var sim = v ? afin6(v, x.p.r) : null;
          return '<li><span class="ob-bar"><i style="width:' + Math.round(x.s) + '%"></i></span><div><button type="button" class="ob-ver" data-i="' + x.i + '"><b>' + esc(x.p.n) + '</b></button><small>' +
            est.obj.map(function (o) { var ob = O.OBJ.filter(function (z) { return z.id === o; })[0]; return esc(ob.t(D, x.p, est.g) || ''); }).filter(Boolean).join(' · ') + '</small></div>' + (sim != null ? '<span class="ob-sim" title="Parecida com os teus interesses">' + sim + ' %<small>parecida</small></span>' : '') + '</li>';
        }).join('') + '</ol><p class="hint">Ou escolhe qualquer profissão: <select id="ob-qq"><option value="">Escolher…</option>' +
        D.p.map(function (p, i) { return [p.n, i]; }).sort(function (a, b) { return a[0].localeCompare(b[0], 'pt'); }).map(function (x) { return '<option value="' + x[1] + '">' + esc(x[0]) + '</option>'; }).join('') + '</select></p></section>';
    }
    function forma() {
      return '<section class="ob-sec" id="ob-forma"><h2>Como és tu?</h2><p class="hint">12 frases, de 1 (nada a ver comigo) a 5 (sou mesmo assim). Fica guardado só neste aparelho.</p><ol class="ob-q">' +
        FORMA.map(function (f) { return '<li><span>' + esc(f[1]) + '</span><span class="ob-esc" role="radiogroup" aria-label="' + esc(f[1]) + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-f="' + f[0] + '" data-n="' + n + '" aria-pressed="' + (est.forma[f[0]] === n) + '"' + (est.forma[f[0]] === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '</span></li>'; }).join('') +
        '</ol><p><label>A tua escolaridade <select id="ob-esc"><option value="">Escolher…</option>' + ESC.map(function (e) { return '<option value="' + e[0] + '"' + (est.esc === e[0] ? ' selected' : '') + '>' + esc(e[1]) + '</option>'; }).join('') + '</select></label></p></section>';
    }
    function comparar(i) {
      var p = D.p[i], o = O.i4(D, p), v = riasec(), out = '<section class="ob-sec ob-cmp" id="ob-cmp"><h2>3. Tu e «' + esc(p.n) + '»</h2>';
      if (!o) return out + '<p>Ainda não há dados oficiais sobre o que esta profissão pede. <a href="' + esc(p.u) + '">Vê a página da profissão</a>.</p></section>';
      // gostos
      out += '<div class="ob-4b"><div class="ob-c"><h3>Gostos</h3>';
      if (v) { var s = afin6(v, p.r), tp = top2(p.r), tu = top2(v);
        out += '<p class="ob-big">' + s + ' %</p><p>Esta profissão pede sobretudo <b>' + TIPOS[tp[0]] + '</b> e <b>' + TIPOS[tp[1]] + '</b>. Tu gostas mais de <b>' + TIPOS[tu[0]] + '</b> e <b>' + TIPOS[tu[1]] + '</b>.</p>' +
          (s < 55 ? '<p class="hint">Não é o que mais gostas. Dá para lá chegar, mas conta com mais esforço. Vê se há uma parte do trabalho que te atrai.</p>' : '');
      } else out += '<p>Ainda não sabemos do que gostas. <a href="/interesses/teste/">Faz o teste de interesses</a> (5 minutos) e volta aqui.</p>';
      out += '</div>';
      // forma de ser
      var resp = Object.keys(est.forma).length, tem = [], falta = [];
      if (o.ws) FORMA.forEach(function (f) { var w = o.ws[f[0]]; if (w == null || w < Q[f[0]][0]) return; var mto = w >= Q[f[0]][1], u = est.forma[f[0]]; if (u == null) return; if (u >= (mto ? 4 : 3)) tem.push(f); else falta.push([f, mto]); });
      out += '<div class="ob-c"><h3>Forma de ser</h3>';
      if (!o.ws) out += '<p class="hint">Sem dados para esta profissão.</p>';
      else if (resp < 6) out += '<p>Responde às frases de «Como és tu?» em baixo para veres o que já tens e o que podes trabalhar.</p>';
      else out += (tem.length ? '<p><b>Já tens:</b> ' + tem.map(function (f) { return esc(NOME_F[f[0]]); }).join(', ') + '.</p>' : '') + (falta.length ? '<p><b>Podes trabalhar:</b> ' + falta.map(function (x) { return esc(NOME_F[x[0][0]]) + (x[1] ? ' (pede muito)' : ''); }).join(', ') + '.</p>' : '<p>Nada importante em falta.</p>');
      out += '</div>';
      // preparação
      var e = ESC.filter(function (x) { return x[0] === est.esc; })[0], jz = o.jz ? Math.round(o.jz) : null;
      var precisa = { 1: 2, 2: 3, 3: 3.5, 4: 4, 5: 5 }[jz] || null;
      out += '<div class="ob-c"><h3>Preparação</h3>';
      if (!jz) out += '<p class="hint">Sem dados.</p>';
      else { var txt = ['', 'pouca preparação', 'secundário ou formação curta', 'curso profissional, CTeSP ou equivalente', 'licenciatura', 'mestrado ou mais'][jz];
        out += '<p>Normalmente pede <b>' + txt + '</b>.</p>';
        if (e) out += e[2] >= precisa ? '<p>Já tens a escolaridade que costuma ser pedida.</p>' : '<p><b>Falta-te:</b> chegar ' + ['', 'a ter alguma preparação', 'ao secundário ou a uma formação curta', 'a um curso profissional, CTeSP ou equivalente', 'à licenciatura', 'ao mestrado'][jz] + '.</p>';
        else out += '<p class="hint">Diz-nos a tua escolaridade em baixo.</p>';
      }
      out += '</div></div>';
      // formação do Degrau
      out += '<h3>Formação do Degrau que leva a esta profissão</h3>' + ((p.g || []).length ? '<ul class="ob-gl">' + p.g.map(function (g) { return '<li><a href="' + esc(p.u) + '#cursos">' + esc(g[0]) + '</a> <small>' + g[1] + (g[1] === 1 ? ' curso' : ' cursos') + '</small></li>'; }).join('') + '</ul>' : '<p class="hint">Vê a página da profissão para os caminhos possíveis.</p>') +
        '<p><a class="ob-btn" href="' + esc(p.u) + '">Ver a profissão, os cursos e onde há</a></p>';
      if (falta.length) out += '<h3>Desenvolvimento pessoal</h3><ul class="ob-dev">' + falta.map(function (x) { return '<li><b>' + esc(NOME_F[x[0][0]]) + '.</b> ' + esc(x[0][2]) + '</li>'; }).join('') + '</ul><p class="hint">Ideias para treinar fora da escola: <a href="/cursos-livres/">cursos livres e gratuitos</a> · <a href="/estudar-e-trabalhar-na-europa/">Erasmus+ e voluntariado europeu</a>.</p>';
      out += '<p class="hint">Fontes: ' + O.fonteTxt(D, 'onet') + ' (forma de ser e preparação pedidas pela profissão, dados dos EUA' + (o.est ? '; estimados pelo grupo de profissão' : '') + '). As tuas respostas são uma autoavaliação: só tu as vês.</p></section>';
      return out;
    }
    var sel = est.sel != null ? est.sel : null;
    function desenha(scroll) {
      app.innerHTML = passo1() + lista() + (sel != null ? comparar(sel) : '') + forma();
      if (scroll && sel != null) document.getElementById('ob-cmp').scrollIntoView({ behavior: 'smooth' });
    }
    app.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.o) { var k = est.obj.indexOf(b.dataset.o); if (k >= 0) est.obj.splice(k, 1); else { if (est.obj.length >= 3) est.obj.shift(); est.obj.push(b.dataset.o); } guarda(); desenha(); }
      else if (b.dataset.i) { sel = +b.dataset.i; est.sel = sel; guarda(); desenha(true); }
      else if (b.dataset.f) { est.forma[b.dataset.f] = +b.dataset.n; guarda(); var y = window.scrollY; desenha(); window.scrollTo(0, y); }
    });
    app.addEventListener('change', function (ev) {
      if (ev.target.id === 'ob-tg') { est.g = ev.target.value; guarda(); desenha(); }
      else if (ev.target.id === 'ob-esc') { est.esc = ev.target.value; guarda(); var y = window.scrollY; desenha(); window.scrollTo(0, y); }
      else if (ev.target.id === 'ob-qq' && ev.target.value) { sel = +ev.target.value; est.sel = sel; guarda(); desenha(true); }
    });
    desenha();
    var apagar = document.getElementById('ob-apagar'); if (apagar) apagar.addEventListener('click', function () { try { localStorage.removeItem('degrau-objetivo'); } catch (e) {} est = { obj: [], g: 'PT', forma: {}, esc: '' }; sel = null; desenha(); });
  });
})();
