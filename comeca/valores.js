// Degrau, formas de orientação n.º 2: «O que é mais importante para ti?» (valores de trabalho e de vida).
// Cartões próprios sobre os 6 valores de trabalho do O*NET (Realização, Independência, Reconhecimento,
// Relações, Apoio, Condições) + valores de vida. Resultado cruzado com as 301 profissões:
// valores O*NET por profissão (CC BY 4.0, via ISCO), salário QP 2024 e procura Cedefop 2035 (de /interesses/dados/).
// As respostas ficam só neste aparelho (localStorage degrau-valores). Nada é enviado.
(function () {
  var form = document.getElementById('va'), out = document.getElementById('va-r');
  if (!form || !out) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eu(k, o) { try { var E = JSON.parse(localStorage.getItem('degrau-eu') || '{}') || {}, x = E[k] || {}; for (var i in o) x[i] = o[i]; x.d = new Date().toISOString().slice(0, 10); E[k] = x; localStorage.setItem('degrau-eu', JSON.stringify(E)); } catch (e) {} } /* para o painel «Eu» (/comeca/eu/) */
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  var FAM = { rea: 'Fazer e crescer', ind: 'Liberdade', rec: 'Reconhecimento', rel: 'Pessoas', apo: 'Apoio', cond: 'Condições', vida: 'A tua vida' };
  // [id, título, frase, família, indicadores, «porque aparece», acolher, pergunta a fazer, ligação]
  var V = [
    ['seg', 'Segurança', 'Ter um trabalho estável, sem medo de ficar sem emprego no mês seguinte.', 'cond', ['wv.cond', 'proc'], 'costuma haver procura e estabilidade',
      'Querer estabilidade não é falta de ambição: é o que te deixa fazer planos, como ter casa, família ou voltar a estudar. Há profissões com muita procura em todo o país.',
      'Que contrato costuma ter quem começa? Ao fim de um ano, quantos ficam?', ['/profissoes/futuro/', 'Profissões do futuro e em declínio']],
    ['din', 'Ganhar bem', 'Ganhar o suficiente para viver bem e não andar sempre a fazer contas.', 'cond', ['sal'], 'ganha mais do que a maioria (média do grupo)',
      'Pensar no dinheiro é sensato. O salário médio diz muito, mas não tudo: conta também quantos anos estudas, quanto custa e onde há trabalho.',
      'Quanto se ganha ao começar, e ao fim de 10 anos?', ['/profissoes/ranking/', 'Profissões que ganham mais']],
    ['aju', 'Ajudar os outros', 'Sentir que o meu trabalho faz diferença na vida de alguém.', 'rel', ['wv.rel'], 'trabalho próximo das pessoas',
      'Querer ajudar é uma das razões mais fortes para gostar do trabalho a longo prazo. E há muitas formas de ajudar: na saúde, na escola, numa oficina, num balcão.',
      'Quem é que este trabalho ajuda, e como se vê essa diferença?', ['/profissoes/ensinar-educar-e-acompanhar-pessoas/', 'Profissões de ensinar e acompanhar pessoas']],
    ['equ', 'Bons colegas', 'Trabalhar com pessoas de quem gosto, numa equipa que se entreajuda.', 'rel', ['wv.rel'], 'trabalho próximo das pessoas',
      'Um bom ambiente pesa muito no dia a dia, às vezes mais do que o próprio trabalho. Repara nisso quando visitares uma escola ou um estágio.',
      'Trabalha-se mais sozinho ou em equipa? Como se dão as pessoas?', ['/estagios-e-emprego/', 'Estágios: experimenta antes de decidir']],
    ['cer', 'Fazer o que acho certo', 'Não ter de fazer coisas que vão contra aquilo em que acredito.', 'rel', ['wv.rel'], 'trabalho próximo das pessoas',
      'Saber o que não estás disposto a fazer também te orienta. Quem trabalha de acordo com o que acredita aguenta melhor os dias maus.',
      'Há coisas neste trabalho que te custaram fazer?', ['/interesses/um-dia/', 'Um dia na profissão']],
    ['lib', 'Liberdade', 'Decidir como e quando faço o meu trabalho, sem alguém sempre a mandar.', 'ind', ['wv.ind', 'wc.lib'], 'tens margem para decidir',
      'Gostar de liberdade é um sinal para procurares trabalhos com autonomia, ou até criar o teu próprio. No início quase todos têm menos liberdade, e ela vai crescendo.',
      'Quanto deste trabalho decides tu, e quanto é decidido por outros?', ['/profissoes/ranking/', 'Profissões com mais autonomia']],
    ['cri', 'Ter ideias próprias', 'Poder experimentar maneiras novas de fazer as coisas.', 'ind', ['wv.ind', 'ws.curio'], 'há espaço para ideias novas',
      'Se te importa criar, procura trabalhos onde as coisas não estão todas decididas. Existem em todas as áreas, não só nas artes.',
      'Já mudaram alguma coisa no trabalho por ideia de alguém novo?', ['/profissoes/comunicar-criar-e-informar/', 'Profissões de comunicar e criar']],
    ['res', 'Ver resultados', 'Acabar o dia e ver o que fiz, usando aquilo em que sou bom.', 'rea', ['wv.rea'], 'vês o resultado do que fazes',
      'Sentir que fizeste algo bem dá muita força. Procura trabalhos onde uses aquilo em que tens jeito, e onde o resultado se vê.',
      'Ao fim do dia, o que fica feito? Como sabes que correu bem?', ['/interesses/as-minhas-forcas/', 'As minhas forças']],
    ['apr', 'Aprender sempre', 'Continuar a aprender e a crescer, sem ficar parado no mesmo sítio.', 'rea', ['wv.rea', 'ws.curio'], 'aprendes sempre coisas novas',
      'Gostar de aprender abre muitas portas, porque o trabalho muda depressa. E aprender não acaba na escola: há cursos curtos e formação ao longo da vida.',
      'Que formação se faz depois de começar a trabalhar?', ['/cursos-livres/', 'Cursos livres e formação ao longo da vida']],
    ['rec', 'Ser reconhecido', 'Que o meu trabalho seja respeitado e que haja hipótese de subir.', 'rec', ['wv.rec'], 'trabalho reconhecido, com hipótese de subir',
      'Querer reconhecimento é humano. Repara que há prestígio de muitas formas: o respeito de quem serves, um cargo, um nome no que fazes.',
      'Como se progride nesta profissão? Quanto tempo demora?', ['/profissoes/ranking/', 'Profissões com mais prestígio']],
    ['lid', 'Ter responsabilidade', 'Tomar decisões importantes e, um dia, orientar outras pessoas.', 'rec', ['wv.rec', 'ws.lid'], 'decisões e responsabilidade',
      'Gostar de responsabilidade costuma levar a cargos de chefia ou a ter o teu negócio. Começa-se quase sempre por baixo, e isso também ensina.',
      'Quem começa aqui, ao fim de quanto tempo pode chefiar uma equipa?', ['/profissoes/gerir-organizar-e-lidar-com-dinheiro/', 'Profissões de gerir e organizar']],
    ['apo', 'Chefes que apoiam', 'Ter quem me ensine, me trate com justiça e me dê o que preciso para trabalhar bem.', 'apo', ['wv.apo'], 'costuma haver acompanhamento',
      'Precisar de apoio não é fraqueza: quase toda a gente trabalha melhor quando é bem acompanhada, sobretudo no início.',
      'Quem acompanha quem começa? Há alguém a quem perguntar?', ['/guia/orientacao/', 'Pedir ajuda a quem orienta']],
    ['tem', 'Tempo para a vida', 'Ter horários que deixem tempo para a família, os amigos e o que gosto de fazer.', 'vida', ['-wc.h40', 'wc.reg'], 'horários mais regulares',
      'Querer tempo para a tua vida é tão válido como querer subir na carreira. Os horários mudam muito de profissão para profissão: vale a pena saber antes.',
      'Que horários se fazem? Há turnos, noites ou fins de semana?', ['/profissoes/ranking/', 'Profissões com menos horas']],
    ['cal', 'Trabalhar com calma', 'Não andar sempre a correr contra o relógio nem sob pressão.', 'vida', ['-wc.tp'], 'menos pressão de tempo',
      'Há quem goste de adrenalina e quem trabalhe melhor com calma. As duas coisas estão certas, e conhecer-te poupa-te anos de cansaço.',
      'Há prazos apertados todos os dias, ou só de vez em quando?', ['/comeca/como-te-sentes/', 'Como te sentes com esta decisão?']],
    ['sau', 'Trabalhar sem riscos', 'Um trabalho que não ponha em risco a minha saúde nem o meu corpo.', 'cond', ['-wc.risco'], 'poucos riscos para a saúde',
      'Cuidar da saúde é pensar no futuro. Em profissões com mais riscos há regras e proteção, mas é bom saberes ao que vais.',
      'Que cuidados de segurança há? O corpo ressente-se com os anos?', ['/profissoes/', 'Profissões, uma a uma']],
    ['fut', 'Profissão com futuro', 'Saber que esta profissão vai continuar a ser precisa daqui a 10 ou 20 anos.', 'cond', ['proc'], 'vai continuar a ser precisa',
      'Ninguém sabe o futuro ao certo, mas há previsões sérias para a Europa até 2035. Muitas profissões precisam de gente nova porque quem lá está se vai reformar.',
      'Há falta de gente nesta área? Quem está a contratar?', ['/profissoes/futuro/', 'Profissões do futuro e em declínio']],
    ['var', 'Dias diferentes', 'Fazer coisas variadas, sem dias todos iguais.', 'vida', ['-wc.rep'], 'dias variados',
      'Gostar de variedade diz-te para fugir de rotinas muito repetidas. Mas atenção: até nos trabalhos variados há partes que se repetem.',
      'Como é uma semana normal? O que muda de dia para dia?', ['/interesses/um-dia/', 'Um dia na profissão']],
    ['per', 'Ficar perto de casa', 'Poder estudar e trabalhar perto da minha terra e de quem gosto.', 'vida', [], '',
      'Querer ficar perto dos teus é uma razão forte e respeitável. Muitas profissões existem em todo o país (saúde, ensino, comércio, oficinas, serviços), e há cursos em quase todos os concelhos.',
      'Há trabalho nesta área na minha região?', ['/escolas/', 'Escolas e cursos perto de ti']]
  ];
  var BY = {}; V.forEach(function (v) { BY[v[0]] = v; });
  var ESC = [[3, 'Muito importante'], [2, 'Importante'], [1, 'Pouco importante']];
  var TENS = [['din', 'tem', 'Ganhar bem e ter tempo para a vida nem sempre andam juntos. Não é impossível: olha para as profissões onde as duas coisas aparecem, ou decide qual pesa mais nesta fase.'],
    ['seg', 'lib', 'Segurança e liberdade puxam muitas vezes para lados diferentes. Há quem comece por um trabalho estável e ganhe liberdade com os anos.'],
    ['cal', 'rec', 'Subir e ser reconhecido costuma trazer mais pressão. Vale a pena perceber quanta pressão aguentas bem.'],
    ['per', 'fut', 'Ficar perto de casa e ter uma profissão com futuro: vê que profissões têm procura na tua região antes de decidir.']];

  var est = ls('degrau-valores') || {}; est.r = est.r || {}; est.t = est.t || [];

  function desenha() {
    form.innerHTML = '<div class="va-l">' + V.map(function (v) {
      return '<fieldset class="va-c"><legend><b>' + esc(v[1]) + '</b> ' + esc(v[2]) + '</legend><div class="va-e">' +
        ESC.map(function (e) { return '<label><input type="radio" name="va-' + v[0] + '" value="' + e[0] + '"' + (est.r[v[0]] === e[0] ? ' checked' : '') + '><span>' + e[1] + '</span></label>'; }).join('') +
        '</div></fieldset>';
    }).join('') + '</div><div id="va-esc"></div><p class="va-acoes"><button type="button" class="btn" id="va-ver">Ver o que mais te importa</button><span class="va-falta" id="va-falta"></span></p>';
    conta();
  }
  function conta() {
    var f = V.filter(function (v) { return !est.r[v[0]]; }).length, b = document.getElementById('va-ver');
    document.getElementById('va-falta').textContent = f ? 'Faltam ' + f + (f === 1 ? ' cartão.' : ' cartões.') : '';
    b.disabled = !!f;
    escolha();
  }
  function pool() {
    var m = V.filter(function (v) { return est.r[v[0]] === 3; });
    if (!m.length) m = V.filter(function (v) { return est.r[v[0]] === 2; });
    return m.map(function (v) { return v[0]; });
  }
  function escolha() {
    var box = document.getElementById('va-esc'), p = pool();
    est.t = est.t.filter(function (id) { return p.indexOf(id) >= 0; });
    if (p.length <= 3 || V.some(function (v) { return !est.r[v[0]]; })) { box.innerHTML = ''; return; }
    box.innerHTML = '<fieldset class="va-top"><legend>Das que marcaste como mais importantes, escolhe as 3 que vêm primeiro <span>(' + est.t.length + ' de 3)</span></legend><div class="va-e va-e3">' +
      p.map(function (id) { return '<label><input type="checkbox" name="va-t" value="' + id + '"' + (est.t.indexOf(id) >= 0 ? ' checked' : '') + '><span>' + esc(BY[id][1]) + '</span></label>'; }).join('') + '</div></fieldset>';
    document.getElementById('va-ver').disabled = est.t.length !== 3;
  }
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'va-t') {
      var i = est.t.indexOf(t.value);
      if (t.checked && i < 0) { if (est.t.length >= 3) { t.checked = false; return; } est.t.push(t.value); }
      if (!t.checked && i >= 0) est.t.splice(i, 1);
    } else if (t.name && t.name.indexOf('va-') === 0) est.r[t.name.slice(3)] = +t.value;
    ls('degrau-valores', est); conta();
  });
  form.addEventListener('click', function (e) { if (e.target.id === 'va-ver') resultado(true); });

  // ---- dados das profissões ----
  var D = null;
  function carregar(cb) {
    if (D) return cb(D);
    Promise.all(['/interesses/dados/profissoes.json', '/interesses/dados/objetivo.json'].map(function (u) { return fetch(u).then(function (r) { return r.json(); }); }))
      .then(function (a) { D = prepara(a[0].p, a[1]); cb(D); })
      .catch(function () { cb(null); });
  }
  function valor(p, o, k) {
    var c = (p.isco || [])[0]; if (!c) return null;
    var s = k.charAt(0) === '-' ? -1 : 1, kk = s < 0 ? k.slice(1) : k, i = o.i4[c], g = o.g2[c.slice(0, 2)];
    if (kk === 'sal') return g && g.rb ? g.rb : null;
    if (kk === 'proc') { var x = g && g.ced && g.ced.PT; return x && x[0] ? (x[1] - x[0] + x[2]) / x[0] : null; }
    var b = kk.split('.'); if (!i || !i[b[0]] || i[b[0]][b[1]] == null) return null;
    return s * i[b[0]][b[1]];
  }
  function prepara(P, o) {
    var K = {}; V.forEach(function (v) { v[4].forEach(function (k) { K[k] = 1; }); });
    var L = P.map(function (p) { return { p: p, x: {} }; });
    Object.keys(K).forEach(function (k) {
      var arr = []; L.forEach(function (l) { var x = valor(l.p, o, k); if (x != null) { l.x[k] = x; arr.push(x); } });
      arr.sort(function (a, b) { return a - b; });
      L.forEach(function (l) { if (l.x[k] != null) { var lo = 0, hi = arr.length; while (lo < hi) { var m = (lo + hi) >> 1; if (arr[m] < l.x[k]) lo = m + 1; else hi = m; } var j = lo; while (j < arr.length - 1 && arr[j + 1] === l.x[k]) j++; l.x[k] = (lo + j) / 2 / (arr.length - 1); } });
    });
    return L;
  }
  function sv(l, v) { var s = 0, n = 0; v[4].forEach(function (k) { if (l.x[k] != null) { s += l.x[k]; n++; } }); return n ? s / n : null; }
  function peso(id) { return est.t.indexOf(id) >= 0 ? 5 : ({ 3: 3, 2: 1, 1: 0 })[est.r[id]] || 0; }

  // interesses já feitos (mesma conta de /interesses/objetivo.js)
  function perfil() {
    var R = ls('degrau-resultados') || {}, v = [0, 0, 0, 0, 0, 0], w = 0, MEIO = { trabalhar: 1, cursores: 1, forcas: 1, 'gosto-e-jeito': 1 };
    if (!Object.keys(R).length) { var p0 = ls('degrau-perfil'); if (p0 && p0.v) R.teste = p0; }
    Object.keys(R).forEach(function (k) { if (R[k] && R[k].v && R[k].v.length === 6) { var x = MEIO[k] ? 0.5 : 1; for (var j = 0; j < 6; j++) v[j] += R[k].v[j] * x; w += x; } });
    return w ? v.map(function (x) { return x / w; }) : null;
  }
  function corr(a, b) { var ma = 0, mb = 0, i, n = 0, da = 0, db = 0; for (i = 0; i < 6; i++) { ma += a[i] / 6; mb += b[i] / 6; } for (i = 0; i < 6; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) * (a[i] - ma); db += (b[i] - mb) * (b[i] - mb); } return da && db ? n / Math.sqrt(da * db) : 0; }
  function afin6(v, r) {
    var o = [0, 1, 2, 3, 4, 5].sort(function (a, b) { return r[b] - r[a]; }), mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    var g = mx === mn ? 0.5 : (3 * (v[o[0]] - mn) + 2 * (v[o[1]] - mn) + (v[o[2]] - mn)) / (6 * (mx - mn));
    return Math.round(Math.max(0, Math.min(100, 0.5 * (50 + 50 * corr(v, r)) + 50 * g)));
  }

  function profissoes(junta) {
    var PI = junta ? perfil() : null, tw = 0;
    V.forEach(function (v) { if (v[4].length) tw += peso(v[0]); });
    if (!tw) return [];
    return D.map(function (l) {
      var s = 0, w = 0, bons = [], maus = [], vistos = {};
      V.forEach(function (v) {
        var pw = peso(v[0]); if (!pw || !v[4].length) return;
        var x = sv(l, v); if (x == null) return;
        s += pw * x; w += pw;
        var chave = v[4].join();
        if (x >= 0.7 && pw >= 3 && !vistos[chave]) { vistos[chave] = 1; bons.push([pw, v]); }
        if (x < 0.3 && est.t.indexOf(v[0]) >= 0) maus.push(v);
      });
      if (w < 0.6 * tw) return null;
      var sc = Math.round(100 * s / w), o0 = sc;
      if (PI && l.p.r) sc = Math.round(0.5 * sc + 0.5 * afin6(PI, l.p.r));
      bons.sort(function (a, b) { return b[0] - a[0]; });
      return { l: l, sc: sc, o: o0, bons: bons.slice(0, 2).map(function (b) { return b[1]; }), maus: maus.slice(0, 1) };
    }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; });
  }

  function resultado(rolar) {
    if (V.some(function (v) { return !est.r[v[0]]; })) return;
    var p = pool(), top = p.length <= 3 ? p : est.t.slice();
    if (top.length > 3 || (p.length > 3 && top.length !== 3)) return;
    est.d = new Date().toISOString().slice(0, 10); ls('degrau-valores', est);
    var nomes = top.map(function (id) { return BY[id][1].toLowerCase(); });
    var tit = nomes.length ? (nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0]) : '';
    eu('valores', { l: top.map(function (id) { return BY[id][1]; }) });
    var fam = {}; Object.keys(FAM).forEach(function (f) { fam[f] = [0, 0]; });
    V.forEach(function (v) { fam[v[3]][0] += peso(v[0]); fam[v[3]][1] += 5; });
    var bars = Object.keys(FAM).map(function (f) { return [f, fam[f][0] / fam[f][1]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var tens = TENS.filter(function (t) { return est.r[t[0]] === 3 && est.r[t[1]] === 3; });
    var h = '<h2>O que mais te importa: ' + esc(tit || 'ainda nada se destaca') + '</h2>' +
      '<p class="va-lead">' + (top.length ? 'Obrigado por pensares nisto com calma. Saber o que queres <b>receber</b> de um trabalho ajuda tanto como saber do que gostas: duas pessoas com os mesmos gostos podem ser felizes em sítios muito diferentes. ' : 'Marcaste quase tudo como pouco importante, e isso também diz alguma coisa: talvez ainda não tenhas pensado muito nisto, ou estejas cansado de decidir. Volta a experimentar outro dia. ') +
      'Não há valores certos nem errados, e eles mudam com a idade e com a vida.</p>';
    if (top.length) h += '<div class="va-tops">' + top.map(function (id, i) {
      var v = BY[id];
      return '<div class="va-t"><span class="va-n">' + (i + 1) + '</span><h3>' + esc(v[1]) + '</h3><p>' + esc(v[6]) + '</p>' +
        '<p class="va-q"><b>Pergunta a fazer</b> numa visita, num estágio ou a quem já trabalha: «' + esc(v[7]) + '»</p>' +
        '<a href="' + v[8][0] + '">' + esc(v[8][1]) + ' ›</a></div>';
    }).join('') + '</div>';
    if (tens.length) h += '<div class="va-tens"><b>Repara:</b> ' + tens.map(function (t) { return esc(t[2]); }).join(' ') + '</div>';
    h += '<details class="va-ret"><summary>O teu retrato completo</summary><div class="va-bars">' + bars.map(function (b) {
      var vs = V.filter(function (v) { return v[3] === b[0] && est.r[v[0]] === 3; }).map(function (v) { return v[1]; });
      return '<div><span><b>' + FAM[b[0]] + '</b></span><i style="--w:' + Math.round(100 * b[1]) + '%"></i><small>' + (vs.length ? esc(vs.join(', ')) : 'pouco importante para ti agora') + '</small></div>';
    }).join('') + '</div></details>';
    h += '<section class="va-pr" id="va-pr"><h3>Profissões que combinam com o que valorizas</h3><div id="va-pl"><p>A carregar…</p></div></section>';
    var PI = perfil();
    var seg = [['/comeca/#ca', 'Começa aqui', 'Três perguntas e mostramos-te o teu caminho.'],
      PI ? ['/interesses/resultados/', 'Os teus interesses', 'Junta este retrato ao que já fizeste.'] : ['/interesses/teste/', 'Teste vocacional gratuito', 'Agora vê do que gostas: 5 minutos, sem registo.'],
      ['/profissoes/ranking/', 'Profissões por objetivo', 'As que ganham mais, com menos horas, mais estáveis…'],
      ['/interesses/#quem-orienta', 'Fala com quem orienta', 'Leva este retrato ao psicólogo da escola ou a um Centro Qualifica.'],
      ['/comeca/experimenta/', 'Experimenta antes de decidir', 'Vê de perto as profissões que te saíram: missões, dias abertos, escolas de verão.'],
      ['/comeca/em-que-es-bom/', 'Em que és bom?', 'Junta as tuas capacidades e as tuas notas ao que valorizas.'],
      ['/comeca/barreiras-e-apoios/', 'O que te pode travar?', 'Dinheiro, distância, família, notas: os apoios que existem para ti.'],
      ['/comeca/a-tua-historia/', 'A tua história', 'Quem admiravas e as histórias de que gostas também dizem o que valorizas.'],
      ['/comeca/o-teu-estilo/', 'O teu estilo', 'Como gostas de trabalhar: com pessoas ou com sossego, com plano ou de improviso.']];
    h += '<h3 class="va-h3">E agora?</h3><div class="va-ls">' + seg.map(function (s, i) { return '<a href="' + s[0] + '"' + (i === 1 ? ' class="va-1"' : '') + '><b>' + esc(s[1]) + '</b><span>' + esc(s[2]) + '</span></a>'; }).join('') + '</div>' +
      '<details class="va-como"><summary>Como chegámos a este resultado</summary><p>Cada cartão vale 5 pontos se está entre as tuas 3 primeiras, 3 se é muito importante, 1 se é importante e 0 se é pouco importante. ' +
      'Para cada profissão vemos onde fica, entre as 301 do Degrau, em cada valor: valores e condições de trabalho do <a href="https://www.onetonline.org/">O*NET</a> (Estados Unidos, CC BY 4.0, ligados pela profissão ISCO), ' +
      'salário base médio do grupo de profissões em Portugal (GEP, Quadros de Pessoal 2024) e procura até 2035 em Portugal (Cedefop). O encaixe é a média pesada. ' +
      'Se já fizeste ferramentas de interesses, juntamos metade de cada. São tendências gerais: cada empresa, escola e cidade é diferente, por isso confirma sempre com quem lá trabalha.</p></details>' +
      '<p class="va-nota">As tuas respostas ficam só neste aparelho. <button type="button" class="va-apaga" id="va-mud">Mudar respostas</button> · <button type="button" class="va-apaga" id="va-apaga">Apagar as minhas respostas</button></p>';
    out.innerHTML = h; out.hidden = false;
    if (rolar) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    carregar(function () { lista(!!PI); });
  }
  function lista(junta) {
    var box = document.getElementById('va-pl'); if (!box) return;
    if (!D) { box.innerHTML = '<p>Não conseguimos carregar as profissões agora. <a href="/profissoes/">Vê-as aqui</a>.</p>'; return; }
    var L = profissoes(junta), PI = perfil();
    if (L.length) { var m = {}; profissoes(false).forEach(function (x) { m[x.l.p.u] = x.o; }); eu('valores', { s: m }); }
    if (!L.length) { box.innerHTML = '<p>Marca pelo menos um valor como importante para vermos profissões. Ou <a href="/profissoes/">explora todas as profissões</a>.</p>'; return; }
    box.innerHTML = (PI ? '<label class="va-jun"><input type="checkbox" id="va-jun"' + (junta ? ' checked' : '') + '> Juntar com os teus interesses (das ferramentas que já fizeste)</label>' : '') +
      '<div class="va-pls">' + L.slice(0, 12).map(function (x, i) {
        var p = x.l.p;
        return '<a href="' + esc(p.u) + '"' + (i === 0 ? ' class="va-1"' : '') + '><b>' + esc(p.n) + '</b><span class="va-sc">' + x.sc + '% de encaixe</span>' +
          x.bons.map(function (v) { return '<span class="va-ok">✓ ' + esc(v[5]) + '</span>'; }).join('') +
          x.maus.map(function (v) { return '<span class="va-no">Menos: ' + esc(v[1].toLowerCase()) + '</span>'; }).join('') + '</a>';
      }).join('') + '</div><p class="va-nota">É um ponto de partida, não uma sentença. Abre as que te chamam a atenção e vê onde se estudam. <a href="/profissoes/">Todas as profissões ›</a></p>';
  }
  out.addEventListener('change', function (e) { if (e.target.id === 'va-jun') lista(e.target.checked); });
  out.addEventListener('click', function (e) {
    if (e.target.id === 'va-apaga') { ls('degrau-valores', null); est = { r: {}, t: [] }; out.hidden = true; out.innerHTML = ''; desenha(); form.scrollIntoView({ block: 'start' }); }
    if (e.target.id === 'va-mud') form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  desenha();
  if (est.d) resultado(false);
})();
