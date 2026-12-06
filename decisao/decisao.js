/* Barra «A tua decisão» (6/12/2026). Um só processo de decisão em 4 etapas: conhecer-te, conhecer os caminhos,
   comparar dois ou três, experimentar e informar-te. A pessoa diz onde está; a barra sugere. Tudo fica neste aparelho
   (localStorage «degrau-decisao»). Regra do Paulo: não afastar quem já vem ao que quer. Quem nunca usou só vê uma aba fina. */
(function () {
  'use strict';
  if (window.top !== window.self || document.getElementById('dc')) return;
  var K = 'degrau-decisao';
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function grava(v) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var S = ls(K) || {};
  /* Várias decisões ao mesmo tempo (Paulo, 6/12): S.d = [{n nome, r respostas, v vistas, c etapa}], S.i = a que está à frente. */
  function nomes(a) { var l = a === '9' ? ['O que fazer depois do 9.º'] : a === 'o' ? ['Voltar a estudar', 'Mudar de profissão'] : ['Que curso seguir depois do 12.º'];
    return l.concat(['Trabalho de verão ou voluntariado', 'Estudar lá fora', 'Mudar de curso ou de área']); }
  if (!S.d) { S.d = []; if (S.a) S.d.push({ n: nomes(S.a)[0], r: S.r || {}, v: S.v || {}, c: S.c }); delete S.r; delete S.v; delete S.c; S.i = 0; }
  var D = S.d[S.i] || { r: {}, v: {} };
  var EU = ls('degrau-eu') || {}, PERF = ls('degrau-perfil'), SEG = ls('degrau-seguir') || [];
  var path = location.pathname;

  /* As 4 etapas. q: o que a pessoa pode dizer. f(ano): ferramentas que mostramos. */
  var E = [
    { n: 'Conhecer-te', q: ['Ainda não me conheço bem', 'Conheço-me em parte', 'Já me conheço, quero avançar'],
      f: function (a) { var l = [['Como te sentes com esta escolha', '/comeca/como-te-sentes/'], ['Do que gostas (teste)', '/interesses/teste/'], ['O que valorizas', '/comeca/o-que-valorizas/'], ['Em que és bom', '/comeca/em-que-es-bom/']];
        if (a !== '9') l.push(['O teu estilo', '/comeca/o-teu-estilo/'], ['A tua história', '/comeca/a-tua-historia/']);
        l.push(['O que te pode travar', '/comeca/barreiras-e-apoios/'], ['O teu retrato', '/comeca/eu/']); return l; } },
    { n: 'Conhecer os caminhos', q: ['Já sei por onde quero ir', 'Tenho uma ideia, mas estou aberto', 'Não faço ideia, mostra-me'],
      f: function (a) { if (a === '9') return [['As vias depois do 9.º ano', '/vias-depois-do-9-ano/'], ['Cursos profissionais', '/cursos-profissionais/'], ['Escolas profissionais perto de ti', '/escolas-profissionais/'], ['Profissões', '/profissoes/']];
        if (a === 'o') return [['Profissões', '/profissoes/'], ['Do objetivo ao curso', '/interesses/objetivo/'], ['O que fazer em cada fase', '/ciclos/']];
        return [['O que podes fazer depois do 12.º', '/guia/escolher-estudos/'], ['Cursos do ensino superior', '/superior/'], ['Que cursos dá a minha média', '/que-cursos-da-a-minha-media/'], ['Profissões', '/profissoes/'], ['Do objetivo ao curso', '/interesses/objetivo/'], ['Estudar lá fora', '/estudar-no-estrangeiro/']]; } },
    { n: 'Comparar dois ou três', q: ['Ainda não tenho nenhum', 'Hesito entre estes', 'Já escolhi'],
      f: function (a) { if (a === '9') return [['Comparar as vias lado a lado', '/vias-depois-do-9-ano/'], ['Comparar profissões', '/interesses/comparar/'], ['Histórias de quem foi por cada caminho', '/percursos/']];
        return [['Que exames preciso', '/que-exames-preciso/'], ['Notas de entrada', '/notas-de-entrada/'], ['Simular a candidatura', '/candidaturas/'], ['Comparar profissões', '/interesses/comparar/']]; } },
    { n: 'Experimentar e informar-te', q: ['Quero experimentar antes', 'Só quero ter a certeza dos dados', 'Decidi'],
      f: function (a) { var l = [['Experimenta antes de decidir', '/comeca/experimenta/']];
        if (a === '9') l.push(['Prazos do secundário', '/prazos/secundario/'], ['Matrículas e apoios', '/guia/matriculas-ase/'], ['Falar com o psicólogo da escola', '/guia/orientacao/']);
        else l.push(['Prazos do ensino superior', '/prazos/superior/'], ['Exames nacionais', '/exames-nacionais/'], ['Bolsas', '/bolsas/'], ['Alojamento', '/guia/alojamento-superior/']);
        return l; } }
  ];
  /* Em que etapa está esta página */
  var P = [['/comeca/experimenta/', 3], ['/interesses/objetivo/', 1], ['/interesses/comparar/', 2], ['/comeca/', 0], ['/interesses/', 0], ['/guia/orientacao/', 0], ['/duvidas/', 0],
    ['/candidaturas/', 2], ['/que-exames-preciso/', 2], ['/notas-de-entrada/', 2], ['/media-do-secundario/', 2], ['/exames-nacionais/', 3], ['/caderneta/', 2],
    ['/prazos', 3], ['/bolsas/', 3], ['/calendario-escolar/', 3], ['/guia/matriculas-ase/', 3], ['/guia/alojamento-superior/', 3], ['/avisos/', 3],
    ['/profissoes/', 1], ['/vias-depois-do-9-ano/', 1], ['/cursos-profissionais/', 1], ['/escolas-profissionais/', 1], ['/superior/', 1], ['/curso/', 1], ['/instituicao/', 1],
    ['/que-cursos-da-a-minha-media/', 1], ['/ciclos/', 1], ['/percursos/', 1], ['/relatos/', 1], ['/estudar-no-estrangeiro/', 1], ['/estudar-e-trabalhar-na-europa/', 1],
    ['/guia/escolher-estudos/', 1], ['/guia/profissional-superior/', 1], ['/escola/', 1], ['/escolas/', 1], ['/onde-estudar/', 1], ['/area/', 1], ['/qualificacao/', 1]];
  var aqui = -1; for (var i = 0; i < P.length; i++) if (path.indexOf(P[i][0]) === 0) { aqui = P[i][1]; break; }
  if (aqui >= 0) { D.v[aqui] = 1; if (S.on) D.c = aqui; }

  /* O que o site já sabe */
  var NOMES = ['fazer com as mãos', 'investigar', 'criar', 'ajudar pessoas', 'liderar e convencer', 'organizar'];
  var formas = Object.keys(EU).filter(function (k) { return EU[k] && EU[k].d; });
  var conhece = formas.length + (PERF ? 1 : 0);
  function sabe() {
    var c = [];
    if (S.a) c.push(['Ano', { '9': '9.º', '10': '10.º', '11': '11.º', '12': '12.º', 'o': 'já acabei a escola' }[S.a]]);
    if (PERF && PERF.v) { var o = PERF.v.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return b[0] - a[0]; }); c.push(['Gostas de', NOMES[o[0][1]] + ', ' + NOMES[o[1][1]]]); }
    if (EU.valores && EU.valores.l) c.push(['Valorizas', EU.valores.l.slice(0, 2).join(', ')]);
    if (EU.capacidades && EU.capacidades.l) c.push(['És bom em', EU.capacidades.l.slice(0, 2).join(', ')]);
    if (EU.historia && EU.historia.t) c.push(['O teu tema', EU.historia.t]);
    var g = SEG.filter(function (x) { return x && x.u; });
    if (g.length) c.push(['Guardaste', g.length + (g.length === 1 ? ' coisa' : ' coisas')]);
    return c;
  }
  function estado(i) { if (i === D.c) return 'c'; if (D.r[i] === 2 || (i === 0 && conhece >= 3)) return 'f'; return ''; }
  function resumo(i) {
    if (i === D.c) return 'Estás aqui';
    if (D.r[i] != null) return '«' + E[i].q[D.r[i]] + '»';
    if (i === 0 && conhece) return conhece + (conhece === 1 ? ' ferramenta feita' : ' ferramentas feitas');
    return D.v[i] ? 'Já espreitaste' : 'Por fazer';
  }
  /* «Sentimos que podes…»: 1 a 3 sugestões, só a partir do que a pessoa já fez ou disse */
  function sente() {
    var c = D.c, a = S.a, s = [];
    if (c === 0) {
      var ordem = [['interesses', 'Do que gostas', '/interesses/teste/', '7 min'], ['valores', 'O que valorizas', '/comeca/o-que-valorizas/', '5 min'], ['capacidades', 'Em que és bom', '/comeca/em-que-es-bom/', '8 min'], ['prontidao', 'Como te sentes com esta escolha', '/comeca/como-te-sentes/', '5 min']];
      ordem.forEach(function (o) { var feito = o[0] === 'interesses' ? PERF : EU[o[0]]; if (!feito && s.length < 2) s.push([o[1] + ' (' + o[3] + ')', o[2]]); });
      if (conhece >= 2) s.push(['Vê o teu retrato e as profissões que encaixam', '/comeca/eu/']);
      if (D.r[0] === 1) s.unshift(['Se quiseres ir mais fundo: a tua história', '/comeca/a-tua-historia/']);
    } else if (c === 1) {
      if (conhece >= 2) s.push(['Pelo teu retrato, vê as profissões que encaixam contigo', '/comeca/eu/']);
      if (D.r[1] === 2) s.push(['Começa pelo que te dá gosto, e vê aonde leva', PERF ? '/profissoes/' : '/interesses/teste/']);
      if (D.r[1] === 1) s.push(['Explora um caminho ao lado do teu', a === '9' ? '/cursos-profissionais/' : '/profissoes/futuro/']);
      if (a && a !== '9' && a !== 'o') s.push(['Vê os cursos que a tua média já dá', '/que-cursos-da-a-minha-media/']);
      if (a === '9') s.push(['Compara as vias do secundário', '/vias-depois-do-9-ano/']);
    } else if (c === 2) {
      var g = SEG.filter(function (x) { return x && x.u; }).slice(0, 3);
      if (g.length < 2) s.push(['Guarda 2 ou 3 opções com o botão «Seguir» nas páginas que te interessam', '']);
      g.forEach(function (x) { s.push([x.t || x.u, x.u]); });
      if (a !== '9') s.push(['Põe-nos lado a lado no simulador', '/candidaturas/']);
    } else {
      s.push(['Vê ao vivo antes de decidir: dias abertos, missões, conversas', '/comeca/experimenta/']);
      s.push([a === '9' ? 'Os prazos da matrícula' : 'Os prazos das candidaturas', a === '9' ? '/prazos/secundario/' : '/prazos/superior/']);
    }
    return s.slice(0, 3);
  }

  var box = document.createElement('div'); box.id = 'dc'; box.setAttribute('role', 'complementary'); box.setAttribute('aria-label', 'A tua decisão');
  document.body.appendChild(box);
  var grande = window.matchMedia('(min-width:1100px)');

  function painel() {
    var h = '<div class="dc-top"><div><p class="dc-l">A tua decisão</p>';
    if (!S.a) {
      h += '<h2 class="dc-h">Acompanhamos-te na escolha, passo a passo</h2></div><button class="dc-x" data-fecha aria-label="Fechar">×</button></div>' +
        '<p style="margin:0">Uma boa escolha tem quatro passos: conhecer-te, conhecer os caminhos, comparar dois ou três, e experimentar antes de decidir. Não precisas de fazer tudo de uma vez. Isto fica aqui ao lado, e a página continua tua.</p>' +
        '<div><p class="dc-l">Em que ano estás?</p><div class="dc-anos">' + [['9', '9.º'], ['10', '10.º'], ['11', '11.º'], ['12', '12.º'], ['o', 'Já acabei']].map(function (x) { return '<button data-ano="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
        '<p class="dc-pv">Não precisas de conta. Fica só neste aparelho.</p>';
      return h;
    }
    var c = D.c, e = E[c];
    if (S.novo) return h.replace('<p class="dc-l">A tua decisão</p>', '<p class="dc-l">Nova decisão</p>') + '<h2 class="dc-h">O que queres decidir?</h2></div><button class="dc-x" data-fecha aria-label="Esconder">×</button></div>' +
      '<div class="dc-q">' + nomes(S.a).filter(function (x) { return !S.d.some(function (d) { return d.n === x; }); }).map(function (x) { return '<button data-nome="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<form class="dc-nf" style="display:flex;gap:6px"><input name="n" maxlength="60" placeholder="Outra, escreve aqui" aria-label="Outra decisão" style="flex:1;font:16px inherit;padding:8px;border:1px solid var(--fg,#141414);border-radius:0;min-width:0"><button style="padding:8px 12px;border:2px solid var(--fg,#141414);background:var(--fg,#141414);color:var(--surface,#fff)">Criar</button></form>' +
      '<p class="dc-pv"><button data-cancela>Cancelar</button></p>';
    h = h.replace('<p class="dc-l">A tua decisão</p>', '<p class="dc-l">A tua decisão: <b>' + esc(D.n) + '</b></p>');
    h += '<h2 class="dc-h">' + (D.r[3] === 2 ? 'Decidiste. Agora, lá chegar' : 'Etapa ' + (c + 1) + ' de 4: ' + e.n) + '</h2><div class="dc-prog">' + E.map(function (x, i) { return '<i class="' + estado(i) + '"></i>'; }).join('') + '</div></div><button class="dc-x" data-fecha aria-label="Esconder">×</button></div>';
    if (D.r[3] === 2) h += '<div class="dc-ok">Boa! O que falta é tratar dos papéis: <a href="' + (S.a === '9' ? '/prazos/secundario/' : '/prazos/superior/') + '">ver os prazos</a> e <a href="/avisos/">receber avisos por email</a>.</div>';
    h += '<ol class="dc-t">' + E.map(function (x, i) { return '<li class="' + estado(i) + '"><button data-e="' + i + '"><span class="dc-d">' + (estado(i) === 'f' ? '✓' : i + 1) + '</span><b>' + x.n + '</b><small>' + esc(resumo(i)) + '</small></button></li>'; }).join('') + '</ol>';
    h += '<div><p class="dc-l">Onde estás nesta etapa?</p><div class="dc-q">' + e.q.map(function (x, j) { return '<button data-r="' + j + '" aria-pressed="' + (D.r[c] === j) + '">' + x + '</button>'; }).join('') + '</div></div>';
    var s = sente();
    if (s.length) h += '<div class="dc-s"><p class="dc-l" style="color:var(--dc-red)">Sentimos que podes…</p><ul>' + s.map(function (x) { return '<li>' + (x[1] ? '<a href="' + esc(x[1]) + '">' + esc(x[0]) + '</a>' : esc(x[0])) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="dc-f"><p class="dc-l">Para esta etapa</p><ul>' + e.f(S.a).filter(function (x) { return x[1] !== path; }).map(function (x) { return '<li><a href="' + x[1] + '">' + x[0] + '</a></li>'; }).join('') + '</ul></div>';
    var sb = sabe();
    if (sb.length) h += '<div><p class="dc-l">O que já sei de ti</p><div class="dc-chips">' + sb.map(function (x) { return '<span class="dc-chip"><em>' + x[0] + ':</em> ' + esc(x[1]) + '</span>'; }).join('') + '</div>' + (conhece ? '<p class="dc-pv" style="margin-top:6px"><a href="/comeca/eu/">Ver o teu retrato</a></p>' : '') + '</div>';
    var out = S.d.map(function (d, i) { return [d, i]; }).filter(function (x) { return x[1] !== S.i; });
    h += '<details class="dc-o"' + (out.length ? '' : ' open') + '><summary class="dc-l" style="cursor:pointer;min-height:36px">Outras decisões tuas (' + out.length + ')</summary>' +
      out.map(function (x) { return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line,#e9e2d3);font-size:14px"><span>' + esc(x[0].n) + ' <small style="color:var(--muted,#5e5a55)">· etapa ' + ((x[0].c || 0) + 1) + ' de 4</small></span><button data-sw="' + x[1] + '" style="border:1px solid var(--fg,#141414);background:none;padding:6px 10px;color:inherit">Retomar</button></div>'; }).join('') +
      '<button data-nova style="margin-top:6px;border:1px dashed var(--fg,#141414);background:none;padding:8px 10px;width:100%;text-align:left;color:inherit;min-height:40px">+ Começar outra decisão</button></details>';
    h += '<p class="dc-pv">Fica só neste aparelho. <button data-ano="">Mudar o ano</button> · <button data-del>Apagar esta decisão</button> · <button data-apaga>Apagar tudo</button></p>';
    return h;
  }
  function frase() { if (!S.a) return '<b>Acompanhamos-te na escolha?</b>'; var c = D.c; return '<b>' + esc(D.n) + '</b> · etapa ' + (c + 1) + ' de 4: ' + E[c].n; }
  function desenha() {
    var aberta = !!S.ab, html = '';
    document.body.classList.remove('dc-aberta', 'dc-faixa');
    if (grande.matches) {
      if (aberta) { html = '<div class="dc-p">' + painel() + '</div>'; document.body.classList.add('dc-aberta'); }
      else html = '<button class="dc-tab" data-abre>' + (S.a ? '<b>●</b> A tua decisão' : 'Acompanhamos-te na escolha?') + '</button>';
    } else {
      if (aberta) html = '<div class="dc-p">' + painel() + '</div>';
      if (!S.fx && !aberta) { html += '<div class="dc-strip"><button class="dc-sa" data-abre>' + frase() + ' ▲</button><button class="dc-x" data-tira aria-label="Tirar esta faixa">×</button></div>'; document.body.classList.add('dc-faixa'); }
    }
    box.innerHTML = html;
  }
  function nova(n) { S.d.push({ n: n, r: {}, v: {}, c: aqui >= 0 ? aqui : (conhece >= 3 ? 1 : 0) }); S.i = S.d.length - 1; D = S.d[S.i]; S.novo = 0; }
  box.addEventListener('submit', function (ev) { ev.preventDefault(); var v = (ev.target.n.value || '').trim(); if (v) { nova(v.slice(0, 60)); grava(S); desenha(); } });
  box.addEventListener('click', function (ev) {
    var t = ev.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-abre')) { S.ab = 1; S.fx = 0; }
    else if (t.hasAttribute('data-fecha')) S.ab = 0;
    else if (t.hasAttribute('data-tira')) S.fx = 1;
    else if (t.hasAttribute('data-ano')) { S.a = t.getAttribute('data-ano') || ''; if (S.a) { S.on = 1; if (!S.d.length) nova(nomes(S.a)[0]); } }
    else if (t.hasAttribute('data-nova')) S.novo = 1;
    else if (t.hasAttribute('data-cancela')) S.novo = 0;
    else if (t.hasAttribute('data-nome')) nova(t.getAttribute('data-nome'));
    else if (t.hasAttribute('data-sw')) { S.i = +t.getAttribute('data-sw'); D = S.d[S.i]; }
    else if (t.hasAttribute('data-del')) { S.d.splice(S.i, 1); S.i = 0; if (!S.d.length) nova(nomes(S.a)[0]); D = S.d[0]; }
    else if (t.hasAttribute('data-e')) D.c = +t.getAttribute('data-e');
    else if (t.hasAttribute('data-r')) { var j = +t.getAttribute('data-r'); D.r[D.c] = j; if (j === 2 && D.c < 3) D.c++; }
    else if (t.hasAttribute('data-apaga')) { S = { d: [], i: 0, ab: 1 }; D = { r: {}, v: {} }; }
    else return;
    grava(S); desenha();
    if (t.hasAttribute('data-abre')) { var p = box.querySelector('.dc-p button,.dc-p a'); if (p) p.focus(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.ab) { S.ab = 0; grava(S); desenha(); } });
  if (grande.addEventListener) grande.addEventListener('change', desenha);
  /* Quem está a usar as ferramentas de orientação vê a barra aberta no computador; quem vem de fora vê só a aba. */
  if (S.ab == null && grande.matches && (aqui === 0 && path.indexOf('/comeca/') === 0)) S.ab = 1;
  grava(S); desenha();
})();
