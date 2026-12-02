/* Painel «Eu» (/comeca/eu/), 1/12/2026: junta num só retrato o que está guardado NESTE aparelho pelas 7 formas de orientação
   (/comeca/...) e pelas ferramentas de interesses. Nada é enviado. Cada forma grava um resumo em localStorage «degrau-eu»
   ({forma: {d, l, s:{url: encaixe 0–100 só dessa forma}, ...}}); os interesses calculam-se aqui a partir de degrau-resultados. */
(function () {
  'use strict';
  var box = document.getElementById('eu'); if (!box) return;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lista(a) { a = (a || []).filter(Boolean); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
  function min(s) { return String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1); }
  function frase1(a) { return lista((a || []).map(function (s, i) { return i ? min(s) : s; })); }
  function data(d) { if (!d) return ''; var p = d.split('-'); return p.length === 3 ? +p[2] + '/' + +p[1] + '/' + p[0] : d; }

  var TIPOS = [['R', 'Mãos à obra'], ['I', 'Curioso'], ['A', 'Criativo'], ['S', 'Perto das pessoas'], ['E', 'Empreendedor'], ['C', 'Organizado']];
  /* formas pela ordem recomendada: [id, chave no aparelho, endereço, título, minutos, o que acrescenta, peso nas profissões, palavra no «porque aparece»] */
  var F = [
    ['prontidao', 'degrau-prontidao', '/comeca/como-te-sentes/', 'Como te sentes com esta decisão?', 5, 'Mostra o que te está a travar e quem te pode ajudar agora.', 0, ''],
    ['interesses', 'degrau-resultados', '/interesses/teste/', 'Do que gostas (teste vocacional)', 5, 'A base de tudo: os tipos de atividade que te dão gosto.', 1, 'gostas'],
    ['valores', 'degrau-valores', '/comeca/o-que-valorizas/', 'O que é mais importante para ti?', 5, 'O que queres receber de um trabalho: segurança, liberdade, ajudar…', 1, 'valorizas'],
    ['experimenta', 'degrau-experimenta', '/comeca/experimenta/', 'Experimenta antes de decidir', 10, 'Missões, conversas e visitas para veres de perto.', 0, ''],
    ['capacidades', 'degrau-capacidades', '/comeca/em-que-es-bom/', 'Em que és bom?', 8, 'As tuas capacidades, as tuas notas e o que já sabes fazer.', 1, 'és bom'],
    ['barreiras', 'degrau-barreiras', '/comeca/barreiras-e-apoios/', 'O que te pode travar?', 4, 'Dinheiro, distância, família: os apoios que existem para ti.', 0, ''],
    ['historia', 'degrau-historia', '/comeca/a-tua-historia/', 'A tua história', 10, 'Quem admiras e as histórias de que gostas: o teu tema de vida.', 0.5, 'a tua história'],
    ['estilo', 'degrau-estilo', '/comeca/o-teu-estilo/', 'O teu estilo', 5, 'Como gostas de trabalhar e onde te vais sentir bem.', 0.5, 'o teu estilo']];

  var EU = ls('degrau-eu') || {}, PROF = null;
  /* só conta o que ainda existe (se a pessoa apagou numa forma, desaparece daqui também) */
  function perfil() {
    var R = ls('degrau-resultados') || {}, v = [0, 0, 0, 0, 0, 0], w = 0, MEIO = { trabalhar: 1, cursores: 1, forcas: 1, 'gosto-e-jeito': 1 }, d = '';
    if (!Object.keys(R).length) { var p0 = ls('degrau-perfil'); if (p0 && p0.v) R.teste = p0; }
    Object.keys(R).forEach(function (k) { if (R[k] && R[k].v && R[k].v.length === 6) { var x = MEIO[k] ? 0.5 : 1; for (var j = 0; j < 6; j++) v[j] += R[k].v[j] * x; w += x; if (R[k].d && R[k].d > d) d = R[k].d; } });
    return w ? { v: v.map(function (x) { return x / w; }), n: Object.keys(R).length, d: d } : null;
  }
  function feito(f) {
    if (f[0] === 'interesses') return !!perfil();
    var raw = ls(f[1]); if (!raw) return false;
    if (f[0] === 'experimenta') return (raw.p && raw.p.length) || (raw.m && Object.keys(raw.m).length) || (raw.d && raw.d.length);
    if (f[0] === 'barreiras') return raw.b && Object.keys(raw.b).length >= 3;
    if (f[0] === 'estilo') return !!(raw.r && Object.keys(raw.r).length >= 20);
    if (f[0] === 'historia') return !!((raw.c && Object.keys(raw.c).length) || (raw.x && Object.keys(raw.x).some(function (k) { return String(raw.x[k] || '').trim(); })));
    if (f[0] === 'valores') return !!(raw.d || EU.valores);
    if (f[0] === 'capacidades') return !!(EU.capacidades || (raw.c && Object.keys(raw.c).length >= 16));
    return true;
  }
  function corr(a, b) { var ma = 0, mb = 0, i, n = 0, da = 0, db = 0; for (i = 0; i < 6; i++) { ma += a[i] / 6; mb += b[i] / 6; } for (i = 0; i < 6; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) * (a[i] - ma); db += (b[i] - mb) * (b[i] - mb); } return da && db ? n / Math.sqrt(da * db) : 0; }
  function afin6(v, r) { /* a mesma afinidade das ferramentas de interesses: metade forma, metade gosto pelos 3 tipos principais da profissão */
    var o = [0, 1, 2, 3, 4, 5].sort(function (a, b) { return r[b] - r[a]; }), mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    var g = mx === mn ? 0.5 : (3 * (v[o[0]] - mn) + 2 * (v[o[1]] - mn) + (v[o[2]] - mn)) / (6 * (mx - mn));
    return Math.round(Math.max(0, Math.min(100, 0.5 * (50 + 50 * corr(v, r)) + 50 * g)));
  }

  /* ---------- o retrato ---------- */
  function retrato(ok) {
    var P = perfil(), cs = [], frase = [];
    if (ok.prontidao) {
      var pr = ls('degrau-prontidao') || {}, e = EU.prontidao || {}, n = pr.n || e.n, dif = (e.l || []).map(min);
      cs.push(['Como te sentes', n === 1 ? 'Estás pronto para avançar e decidir com calma.' : n === 3 ? 'Esta decisão está a pesar-te. Falar com uma pessoa vai ajudar muito.' : 'Há algumas pedras no caminho, e é normal.',
        dif.length ? 'O que mais pesa: ' + lista(dif) + '.' : '', '/comeca/como-te-sentes/']);
    }
    if (P) {
      var o = [0, 1, 2, 3, 4, 5].sort(function (a, b) { return P.v[b] - P.v[a]; }).slice(0, 3);
      var nomes = o.map(function (i) { return TIPOS[i][1]; });
      cs.push(['Do que gostas', 'O teu código é ' + o.map(function (i) { return TIPOS[i][0]; }).join('') + ': ' + lista(nomes.map(min)) + '.',
        P.n > 1 ? 'Junta ' + P.n + ' ferramentas de interesses.' : 'Com mais uma ferramenta de interesses o retrato fica mais firme.', '/interesses/resultados/']);
      frase.push('gostas de atividades de quem é ' + min(nomes[0]) + (nomes[1] ? ' e ' + min(nomes[1]) : ''));
    }
    if (ok.valores && EU.valores && (EU.valores.l || []).length) {
      cs.push(['O que valorizas', frase1(EU.valores.l) + '.', 'Pergunta por isto em cada visita ou conversa.', '/comeca/o-que-valorizas/']);
      frase.push('dás valor a ' + lista(EU.valores.l.map(min)));
    }
    if (ok.capacidades && EU.capacidades) {
      var c = EU.capacidades, l = c.l || [];
      cs.push(['Em que és bom', l.length ? frase1(l) + '.' : 'Ainda não te vês como forte em nada, e isso é muito comum: tudo se treina.',
        (c.o || []).length ? 'O teu ouro (és bom e gostas): ' + lista(c.o.map(min)) + '.' : '', '/comeca/em-que-es-bom/']);
      if (l.length) frase.push('és bom a ' + lista(l.slice(0, 3).map(min)));
    }
    if (ok.estilo && EU.estilo && (EU.estilo.l || []).length) cs.push(['O teu estilo', EU.estilo.l.slice(0, 3).join('. ') + '.', EU.estilo.l.slice(3).join('. ') + (EU.estilo.l.length > 3 ? '.' : ''), '/comeca/o-teu-estilo/']);
    if (ok.historia && EU.historia) cs.push(['A tua história', (EU.historia.l || []).length ? 'Temas que se repetem: ' + lista(EU.historia.l.map(min)) + '.' : 'O teu caderno já começou.', EU.historia.t ? '«' + EU.historia.t + '»' : '', '/comeca/a-tua-historia/']);
    if (ok.barreiras) {
      var b = (EU.barreiras && EU.barreiras.l) || [];
      cs.push(['O que te pode travar', b.length ? b.slice(0, 3).map(function (x) { return x[0]; }).join('; ') + '.' : 'Nada pesa muito agora. Ótimo!', b.length ? 'Para cada uma há apoios reais. Vê-os outra vez quando precisares.' : '', '/comeca/barreiras-e-apoios/']);
    }
    if (ok.experimenta) {
      var x = EU.experimenta || {}, raw = ls('degrau-experimenta') || {}, nm = Object.keys(raw.m || {}).filter(function (k) { return k !== 'reg'; }).length;
      cs.push(['O que já experimentaste', nm ? nm + (nm === 1 ? ' missão feita' : ' missões feitas') + ((raw.d || []).length ? ' e ' + raw.d.length + ' no diário.' : '.') : 'Ainda nenhuma missão feita: a primeira é a mais fácil.',
        (x.p || []).length ? 'De olho em: ' + lista(x.p) + '.' : '', '/comeca/experimenta/']);
    }
    F.forEach(function (f) { if (ok[f[0]] && f[6] && f[0] !== 'interesses' && !EU[f[0]]) cs.push([f[3], 'Abre outra vez esta forma para a juntarmos ao teu retrato.', 'As tuas respostas continuam lá.', f[2]]); });
    var h = '';
    if (frase.length) h += '<p class="eu-frase">' + esc('Pelo que nos contaste, ' + lista(frase) + '.') + ' Isto é uma fotografia de hoje: muda contigo, e ainda bem.</p>';
    h += '<div class="eu-cs">' + cs.map(function (c) { return '<a href="' + c[3] + '" class="eu-c"><small>' + esc(c[0]) + '</small><b>' + esc(c[1]) + '</b>' + (c[2] ? '<span>' + esc(c[2]) + '</span>' : '') + '</a>'; }).join('') + '</div>';
    return { h: h, cs: cs, frase: frase };
  }

  /* ---------- profissões combinadas ---------- */
  function combina(ok) {
    if (!PROF) return null;
    var P = perfil(), pecas = F.filter(function (f) { return f[6] && ok[f[0]] && (f[0] === 'interesses' ? P : EU[f[0]] && EU[f[0]].s); });
    if (!pecas.length) return { L: [], pecas: [] };
    var S = {};
    pecas.forEach(function (f) {
      if (f[0] === 'interesses') { var m = {}; PROF.forEach(function (p) { if (p.r && p.r.length === 6) m[p.u] = afin6(P.v, p.r); }); S.interesses = m; }
      else S[f[0]] = EU[f[0]].s;
    });
    var corte = {}; /* «porque aparece»: a peça está entre as 20 % mais altas dessa peça */
    pecas.forEach(function (f) { var v = Object.keys(S[f[0]]).map(function (u) { return S[f[0]][u]; }).sort(function (a, b) { return b - a; }); corte[f[0]] = v[Math.floor(v.length * 0.2)] || 100; });
    var L = PROF.map(function (p) {
      var s = 0, w = 0, q = [];
      pecas.forEach(function (f) { var x = S[f[0]][p.u]; if (x == null) return; s += f[6] * x; w += f[6]; if (x >= corte[f[0]]) q.push(f[7]); });
      if (!w) return null;
      var tw = pecas.reduce(function (a, f) { return a + f[6]; }, 0);
      if (w < 0.6 * tw) return null; /* sem dados suficientes nesta profissão */
      return { p: p, sc: Math.round(s / w), q: q };
    }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc || b.q.length - a.q.length; });
    var vis = {}, out = [];
    L.forEach(function (o) { if (out.length < 12 && (vis[o.p.ss] || 0) < 2) { vis[o.p.ss] = (vis[o.p.ss] || 0) + 1; out.push(o); } });
    return { L: out, pecas: pecas };
  }
  function desenhaProfs(ok) {
    var el = $('eu-pf'); if (!el) return;
    var r = combina(ok);
    if (!r) { el.innerHTML = '<p>A carregar profissões…</p>'; return; }
    if (!r.L.length) { el.innerHTML = '<p>Faz o <a href="/interesses/teste/">teste vocacional</a> ou <a href="/comeca/o-que-valorizas/">o que valorizas</a> e aparecem aqui as profissões que combinam contigo.</p>'; return; }
    el.innerHTML = '<p class="eu-d">' + (r.pecas.length > 1 ? 'Juntámos ' + lista(r.pecas.map(function (f) { return (f[7] === 'gostas' ? 'aquilo de que gostas' : f[7] === 'valorizas' ? 'o que valorizas' : f[7] === 'és bom' ? 'o que sabes fazer' : f[7] === 'o teu estilo' ? 'o que diz o teu estilo' : 'o que conta a tua história'); })) +
      '. Interesses, valores e capacidades contam por inteiro; estilo e história contam metade.' : 'Por agora só com uma parte de ti. Cada forma que fizeres afina esta lista.') + '</p>' +
      '<div class="eu-pfs">' + r.L.map(function (o, i) {
        return '<a href="' + esc(o.p.u) + '"' + (i === 0 ? ' class="eu-1"' : '') + '><b>' + esc(o.p.n) + '</b><span>' + esc(o.p.d) + '</span><span class="eu-sc">' + o.sc + '% de encaixe</span>' +
          (o.q.length ? '<span class="eu-q">' + o.q.map(function (w) { return '✓ ' + esc(w); }).join(' ') + '</span>' : '') + '</a>';
      }).join('') + '</div><p class="eu-d">✓ quer dizer que a profissão está entre as que mais combinam contigo nessa parte. É um ponto de partida, não uma sentença: abre as que te chamam a atenção e vê onde se estudam.</p>';
    TOP = r.L.slice(0, 3);
    passos(ok);
  }
  var TOP = [];

  /* ---------- próximos passos ---------- */
  function passos(ok) {
    var el = $('eu-ps'); if (!el) return;
    var P = [], pr = ls('degrau-prontidao') || {}, bar = ls('degrau-barreiras') || {}, ex = ls('degrau-experimenta') || {};
    var pesado = pr.n === 3 || (bar.b && bar.b.bem > 0);
    if (pesado) P.push(['/interesses/#quem-orienta', 'Fala com uma pessoa', 'O psicólogo da escola (SPO), um Centro Qualifica ou alguém de confiança. Se andas em baixo, SNS 24: 808 24 24 24, opção 4.', 1]);
    var falta = F.filter(function (f) { return !ok[f[0]]; });
    if (falta.length) P.push([falta[0][2], 'Faz a seguir: ' + falta[0][3], falta[0][5] + ' Cerca de ' + falta[0][4] + ' minutos.']);
    if (TOP.length) P.push([TOP[0].p.u, 'Vê onde se estuda para ' + min(TOP[0].p.n), 'Cursos, escolas e saídas da profissão que mais combina contigo agora.']);
    var nm = Object.keys(ex.m || {}).filter(function (k) { return k !== 'reg'; }).length;
    if (ok.experimenta && nm < 3) P.push(['/comeca/experimenta/', 'Faz mais uma missão', 'Falar 15 minutos com quem trabalha numa profissão vale mais do que muitos testes.']);
    else if (!ok.experimenta && falta[0] && falta[0][0] !== 'experimenta') P.push(['/comeca/experimenta/', 'Experimenta antes de decidir', 'Escolhe até 3 profissões e põe-nas à prova: missões, visitas, conversas.']);
    if (ok.barreiras && bar.b && Object.keys(bar.b).some(function (k) { return bar.b[k] > 0; })) P.push(['/comeca/barreiras-e-apoios/', 'Trata de um apoio esta semana', 'Escolhe um dos apoios da tua lista e dá o primeiro passo.']);
    P.push(['#eu-folha', 'Leva este retrato a quem orienta', 'Imprime ou copia a folha em baixo e mostra-a ao psicólogo da escola, a um Centro Qualifica ou à família.']);
    if (!pesado) P.push(['/prazos/', 'Não percas os prazos', 'Candidaturas, exames e inscrições do teu ciclo.']);
    el.innerHTML = P.slice(0, 5).map(function (p, i) { return '<a href="' + p[0] + '"' + (p[3] || i === 0 ? ' class="eu-1"' : '') + '><b>' + esc(p[1]) + '</b><span>' + esc(p[2]) + '</span></a>'; }).join('');
  }

  /* ---------- o que falta ---------- */
  function formas(ok) {
    return '<div class="eu-fs">' + F.map(function (f) {
      var d = ok[f[0]] ? (f[0] === 'interesses' ? (perfil() || {}).d : (EU[f[0]] || {}).d || (ls(f[1]) || {}).d) : '';
      return '<a href="' + f[2] + '" class="' + (ok[f[0]] ? 'eu-ok' : 'eu-no') + '"><i>' + (ok[f[0]] ? '✓' : '○') + '</i><b>' + esc(f[3]) + '</b><span>' +
        (ok[f[0]] ? 'Feito' + (typeof d === 'string' && d ? ' a ' + data(d) : '') + '. Abrir ou refazer.' : esc(f[5]) + ' ' + f[4] + ' min.') + '</span></a>';
    }).join('') + '</div>';
  }

  /* ---------- folha para levar ---------- */
  function folha(R, ok) {
    var L = ['O MEU RETRATO (Degrau, degrau.eu/comeca/eu/), ' + data(new Date().toISOString().slice(0, 10)), ''];
    if (R.frase.length) L.push('Pelo que contei, ' + lista(R.frase) + '.', '');
    R.cs.forEach(function (c) { L.push(c[0].toUpperCase() + ': ' + c[1] + (c[2] ? ' ' + c[2] : '')); });
    if (TOP.length) { L.push('', 'PROFISSÕES QUE COMBINAM COMIGO:'); document.querySelectorAll('#eu-pf .eu-pfs a').forEach(function (a) { L.push('- ' + a.querySelector('b').textContent + ' (' + a.querySelector('.eu-sc').textContent + ')'); }); }
    var falta = F.filter(function (f) { return !ok[f[0]]; });
    if (falta.length) L.push('', 'AINDA POR FAZER: ' + falta.map(function (f) { return f[3]; }).join('; ') + '.');
    L.push('', 'Perguntas para conversar: O que te surpreende neste retrato? Que profissão gostavas de ver de perto primeiro? O que te pode ajudar a dar o próximo passo?');
    return L.join('\n');
  }

  function desenha() {
    var ok = {}, n = 0; F.forEach(function (f) { ok[f[0]] = !!feito(f); if (ok[f[0]]) n++; });
    var h = '';
    if (!n) {
      h = '<div class="eu-vazio"><h2>Ainda não sabemos nada de ti, e está tudo bem</h2><p>Este painel enche-se à medida que fazes as formas de te conhecer. Cada uma demora entre 4 e 10 minutos e tudo fica só neste aparelho. Podes começar por qualquer uma; se não sabes por onde, começa por aqui:</p>' +
        '<div class="eu-ls"><a href="/comeca/como-te-sentes/" class="eu-1"><b>Como te sentes com esta decisão?</b><span>Antes de tudo, ver como estás. 5 minutos.</span></a><a href="/interesses/teste/"><b>Teste vocacional gratuito</b><span>Do que gostas. 5 minutos.</span></a><a href="/comeca/#ca"><b>Começa aqui</b><span>Três perguntas e o teu caminho.</span></a></div></div>';
      h += '<h2>As oito formas de te conhecer</h2>' + formas(ok);
      box.innerHTML = h; return;
    }
    var R = retrato(ok);
    h += '<div class="eu-pg"><b>' + (n === 8 ? 'Fizeste as oito formas. Que trabalho bonito!' : 'Já fizeste ' + n + ' de 8 formas de te conhecer.') + '</b><i><b style="width:' + Math.round(n / 8 * 100) + '%"></b></i></div>';
    h += '<h2>O teu retrato</h2>' + R.h;
    h += '<h2>Profissões que combinam contigo</h2><div id="eu-pf"><p>A carregar profissões…</p></div>';
    h += '<h2>Os teus próximos passos</h2><div class="eu-ls" id="eu-ps"></div>';
    h += '<h2>' + (n === 8 ? 'As oito formas' : 'O que falta fazer') + '</h2><p class="eu-d">' + (n === 8 ? 'Podes refazer qualquer uma: o retrato atualiza-se sozinho.' : 'Cada forma acrescenta uma peça ao retrato e afina as profissões. Faz a que te apetecer.') + '</p>' + formas(ok);
    h += '<h2 id="eu-folha">Leva o teu retrato</h2><p class="eu-d">Para mostrar ao psicólogo da escola (SPO), a um Centro Qualifica, a um professor ou à família. É texto simples: copia para onde quiseres ou imprime.</p>' +
      '<pre class="eu-pt" id="eu-pt"></pre><p><button type="button" class="eu-b" id="eu-cp">Copiar</button> <button type="button" class="eu-b" id="eu-pr">Imprimir</button> <span id="eu-msg" class="eu-d"></span></p>';
    h += '<p class="eu-nota">Tudo isto está só neste aparelho: o Degrau não guarda nem envia nada. <button type="button" class="eu-ap" id="eu-ap">Apagar tudo o que fiz</button></p>';
    box.innerHTML = h;
    passos(ok);
    function pt() { $('eu-pt').textContent = folha(R, ok); }
    pt();
    if (PROF) { desenhaProfs(ok); pt(); }
    else fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); }).then(function (d) { PROF = d.p || []; desenhaProfs(ok); pt(); })
      .catch(function () { $('eu-pf').innerHTML = '<p>Não conseguimos carregar as profissões agora. <a href="/profissoes/">Vê-as aqui</a>.</p>'; });
    $('eu-cp').onclick = function () { var t = $('eu-pt').textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { $('eu-msg').textContent = 'Copiado.'; }, function () { $('eu-msg').textContent = 'Seleciona o texto e copia à mão.'; }); };
    $('eu-pr').onclick = function () { window.print(); };
    $('eu-ap').onclick = function () {
      if (this.getAttribute('data-c')) {
        ['degrau-eu', 'degrau-resultados', 'degrau-perfil', 'degrau-vistas'].concat(F.map(function (f) { return f[1]; })).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
        EU = {}; TOP = []; desenha(); window.scrollTo(0, box.offsetTop - 20); return;
      }
      this.setAttribute('data-c', '1'); this.textContent = 'Tens a certeza? Carrega outra vez para apagar tudo';
    };
  }
  desenha();
})();
