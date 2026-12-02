// Degrau, formas de orientação n.º 4: «Em que és bom?» (capacidades, as tuas notas e o que já sabes fazer).
// 1) Autoavaliação de 16 capacidades em linguagem simples (frases próprias), cruzada com as 301 profissões pela
//    importância de cada capacidade no O*NET 30.2 (Abilities e Skills, CC BY 4.0, via ISCO; /interesses/dados/capacidades.json).
// 2) As tuas notas: 3.º ciclo (1–5) → que vias do secundário pedem as tuas disciplinas mais fortes;
//    secundário (0–20) → cursos superiores cujas provas de ingresso são as tuas disciplinas mais fortes (/dados/candidaturas.json, DGES).
// 3) O que já sabes fazer: experiência de vida e trabalho → RVCC escolar e profissional, qualificações do CNQ, Centro Qualifica perto.
// As respostas ficam só neste aparelho (localStorage degrau-capacidades). Nada é enviado.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cp')) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eu(k, o) { try { var E = JSON.parse(localStorage.getItem('degrau-eu') || '{}') || {}, x = E[k] || {}; for (var i in o) x[i] = o[i]; x.d = new Date().toISOString().slice(0, 10); E[k] = x; localStorage.setItem('degrau-eu', JSON.stringify(E)); } catch (e) {} } /* para o painel «Eu» (/comeca/eu/) */
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function lsRaw(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  function getJ(u) { return fetch(u).then(function (r) { return r.json(); }); }
  function lk(u, b, s, cls) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(u) + '"' + (/^https?:/.test(u) ? ' rel="noopener" target="_blank"' : '') + '><b>' + esc(b) + '</b>' + (s ? '<span>' + esc(s) + '</span>' : '') + '</a>'; }
  var est = ls('degrau-capacidades') || {}; est.c = est.c || {}; est.g = est.g || {}; est.n = est.n || {}; est.x = est.x || [];
  function guarda() { ls('degrau-capacidades', est); }

  /* ---------- 1. capacidades ---------- */
  // [id (= ordem de capacidades.json), título, frase, como treinar]
  var CAP = [
    ['fal', 'Falar e explicar', 'Explico bem as coisas e percebo à primeira o que me dizem.', 'Explica a alguém uma coisa que aprendeste esta semana, ou grava-te 2 minutos a falar de um tema de que gostas.'],
    ['esc', 'Ler e escrever', 'Percebo bem o que leio e escrevo textos claros, sem me perder.', 'Lê 10 minutos por dia o que te der prazer e escreve um resumo de 5 linhas de vez em quando.'],
    ['num', 'Contas e números', 'Faço contas de cabeça com facilidade e não tenho medo de problemas com números.', 'Faz as contas do dia a dia de cabeça: trocos, descontos, receitas a dobrar. Pequenos jogos de lógica também ajudam.'],
    ['rac', 'Resolver problemas com lógica', 'Quando algo corre mal, gosto de perceber porquê e encontro a solução passo a passo.', 'Escolhe um problema pequeno (um jogo, uma avaria, um horário difícil) e escreve os passos que deste para o resolver.'],
    ['ide', 'Ter ideias novas', 'Tenho muitas ideias e penso em maneiras diferentes de fazer as coisas.', 'Para um objeto qualquer, escreve 10 usos diferentes em 5 minutos. Repara que as melhores ideias costumam vir depois das primeiras.'],
    ['esp', 'Imaginar formas e espaços', 'Consigo ver na cabeça como uma coisa fica montada, ou orientar-me num mapa ou num sítio novo.', 'Monta coisas a partir de instruções, desenha a planta da tua casa ou orienta-te num sítio novo sem o telemóvel.'],
    ['ate', 'Reparar nos pormenores', 'Dou logo por um erro, uma diferença ou uma coisa fora do sítio.', 'Revê um texto ou uma conta tua no dia seguinte: vais encontrar coisas que não viste no momento.'],
    ['mao', 'Mãos habilidosas', 'Tenho jeito de mãos: trabalhos finos, precisos, com cuidado.', 'Cozinhar, desenhar, costurar, montar maquetas ou arranjar coisas pequenas: tudo isto treina as mãos.'],
    ['fis', 'Força e resistência física', 'Aguento bem trabalho físico e passar muitas horas de pé ou a mexer-me.', 'A resistência treina-se com tempo: caminhar, desporto, um trabalho de verão ao ar livre.'],
    ['cor', 'Coordenação e reflexos', 'Reajo depressa e coordeno bem o corpo: no desporto, a conduzir, com máquinas.', 'Desporto de equipa, dança, bicicleta ou instrumentos musicais treinam a coordenação.'],
    ['pes', 'Perceber as pessoas', 'Percebo como os outros se sentem e gosto de os ajudar a resolver o que precisam.', 'Numa conversa, experimenta ouvir até ao fim antes de responder e perguntar «e como te sentiste?».'],
    ['con', 'Convencer e negociar', 'Consigo convencer os outros e chegar a acordos quando há opiniões diferentes.', 'Da próxima vez que discordares de alguém, procura primeiro aquilo em que estão de acordo.'],
    ['ens', 'Ensinar e ajudar a aprender', 'Tenho paciência para ensinar e gosto de ver os outros a aprender comigo.', 'Explica a matéria a um colega, a um irmão mais novo ou a um avô que quer aprender a usar o telemóvel.'],
    ['org', 'Organizar e planear', 'Organizo bem o meu tempo, as tarefas e as pessoas à minha volta.', 'Planeia a tua semana num papel ao domingo e vê no fim o que cumpriste. Organizar uma festa ou uma viagem também treina.'],
    ['tec', 'Computadores e tecnologia', 'Desenrasco-me bem com computadores e gosto de perceber como funcionam os programas.', 'Experimenta um curso grátis de programação ou de folhas de cálculo. Vê também a página dos cursos curtos e grátis.'],
    ['rep', 'Montar, reparar e pôr a funcionar', 'Gosto de perceber como funcionam as máquinas e de as arranjar quando avariam.', 'Da próxima vez que algo avariar em casa, procura como se arranja antes de chamar alguém (com cuidado com a eletricidade).']
  ];
  var NIV = [[1, 'Ainda a aprender'], [2, 'Desenrasco-me'], [3, 'É um ponto forte']];
  var BY = {}; CAP.forEach(function (c, i) { BY[c[0]] = c; c.i = i; });
  var f1 = $('cp-f1');
  f1.innerHTML = '<div class="cp-l">' + CAP.map(function (c) {
    return '<fieldset class="cp-c"><legend><b>' + esc(c[1]) + '</b>' + esc(c[2]) + '</legend><div class="cp-e">' +
      NIV.map(function (n) { return '<label><input type="radio" name="cp-' + c[0] + '" value="' + n[0] + '"' + (est.c[c[0]] === n[0] ? ' checked' : '') + '><span>' + n[1] + '</span></label>'; }).join('') +
      '</div><label class="cp-g"><input type="checkbox" name="cg-' + c[0] + '"' + (est.g[c[0]] ? ' checked' : '') + '> e gosto de usar isto</label></fieldset>';
  }).join('') + '</div><p class="cp-acoes"><button type="button" class="btn" id="cp-ver1">Ver em que és bom</button> <span class="cp-falta" id="cp-falta1"></span></p>';
  function conta1() { var f = CAP.filter(function (c) { return !est.c[c[0]]; }).length; $('cp-ver1').disabled = f > 0; $('cp-falta1').textContent = f ? 'Faltam ' + f + '.' : ''; }
  f1.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name.indexOf('cp-') === 0) est.c[t.name.slice(3)] = +t.value;
    else if (t.name.indexOf('cg-') === 0) { if (t.checked) est.g[t.name.slice(3)] = 1; else delete est.g[t.name.slice(3)]; }
    guarda(); conta1();
  });
  $('cp-ver1').addEventListener('click', function () { res1(true); });
  conta1();

  var D = null; // profissões com procura por capacidade (percentil 0–1)
  function carrega(cb) {
    if (D) return cb(D);
    Promise.all([getJ('/interesses/dados/profissoes.json'), getJ('/interesses/dados/capacidades.json')]).then(function (a) {
      var P = a[0].p, C = a[1].i, L = [];
      P.forEach(function (p) {
        var vs = (p.isco || []).map(function (c) { return C[c]; }).filter(Boolean);
        if (!vs.length) return;
        var v = CAP.map(function (_, k) { return vs.reduce(function (s, x) { return s + x[k]; }, 0) / vs.length; });
        L.push({ p: p, v: v, d: [] });
      });
      CAP.forEach(function (_, k) {
        var arr = L.map(function (l) { return l.v[k]; }).sort(function (a, b) { return a - b; });
        L.forEach(function (l) { var j = 0; while (j < arr.length && arr[j] < l.v[k]) j++; l.d[k] = j / (arr.length - 1); });
      });
      D = L; cb(D);
    }).catch(function () { cb(null); });
  }
  // interesses já feitos (mesma conta de /comeca/valores.js e /interesses/objetivo.js)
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
  function u(id) { return Math.min(1, ({ 1: 0, 2: 0.5, 3: 1 })[est.c[id]] + (est.g[id] ? 0.15 : 0)); }
  function profs(junta) {
    var PI = junta ? perfil() : null;
    return D.map(function (l) {
      var s = 0, w = 0, bons = [];
      CAP.forEach(function (c, k) {
        var d = l.d[k]; if (d < 0.6) return;
        var wk = d - 0.5; s += wk * u(c[0]); w += wk;
        if (est.c[c[0]] === 3) bons.push([d, c[1].toLowerCase()]);
      });
      if (!w) return null;
      var sc = Math.round(100 * s / w), o0 = sc;
      if (PI && l.p.r) sc = Math.round(0.5 * sc + 0.5 * afin6(PI, l.p.r));
      bons.sort(function (a, b) { return b[0] - a[0]; });
      return { p: l.p, sc: sc, o: o0, bons: bons.slice(0, 2).map(function (b) { return b[1]; }) };
    }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; });
  }
  function lista(arr) { return arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1]; }
  function res1(rolar) {
    var out = $('cp-r1');
    if (CAP.some(function (c) { return !est.c[c[0]]; })) { out.hidden = true; return; }
    var fortes = CAP.filter(function (c) { return est.c[c[0]] === 3; }), meios = CAP.filter(function (c) { return est.c[c[0]] === 2; });
    var ouro = fortes.filter(function (c) { return est.g[c[0]]; });
    var treinar = CAP.filter(function (c) { return est.c[c[0]] === 1 && est.g[c[0]]; })[0] || CAP.filter(function (c) { return est.c[c[0]] === 1; })[0];
    eu('capacidades', { l: fortes.map(function (c) { return c[1]; }), o: ouro.map(function (c) { return c[1]; }) });
    var base = fortes.length ? fortes : meios, h = '<h2>Em que és bom</h2>';
    if (fortes.length) h += '<p class="cp-lead">Dizes que és bom a <b>' + esc(lista(fortes.map(function (c) { return c[1].toLowerCase(); }))) + '</b>. Isto é muito útil para escolher: as profissões e os cursos onde estas capacidades contam vão parecer-te mais fáceis e dar-te mais vontade de continuar.</p>';
    else h += '<p class="cp-lead">Ainda não te vês como forte em nada. Isso é muito comum, sobretudo quando ainda não tiveste oportunidade de experimentar. Vamos olhar para aquilo em que te desenrascas: <b>' + esc(lista(meios.map(function (c) { return c[1].toLowerCase(); })) || 'tudo se treina') + '</b>.</p>';
    if (ouro.length) h += '<div class="cp-ouro"><b>O teu ouro: ' + esc(lista(ouro.map(function (c) { return c[1].toLowerCase(); }))) + '.</b> És bom e gostas. É aqui que vale mais a pena procurar caminho: o que fazemos bem e com gosto é o que aguentamos durante anos.</div>';
    h += '<div class="cp-fs">' + base.slice(0, 6).map(function (c) { return '<div class="cp-f"><b>' + esc(c[1]) + (est.g[c[0]] ? ' <span title="gostas de usar">♥</span>' : '') + '</b><span>' + esc(c[2]) + '</span></div>'; }).join('') + '</div>';
    h += '<p class="cp-nota">A autoavaliação engana-se, para cima e para baixo. Muitas raparigas, por exemplo, dizem-se piores a matemática do que as notas mostram. Pede a um amigo, a um familiar ou a um professor que responda por ti e comparem. E junta as tuas notas na parte de baixo: são a prova mais sólida que tens.</p>';
    out.innerHTML = h + '<div id="cp-pr"><p>A procurar profissões…</p></div>' +
      (treinar ? '<div class="cp-tr"><b>Queres melhorar a ' + esc(treinar[1].toLowerCase()) + '?</b> ' + esc(treinar[3]) + ' As capacidades não são fixas: crescem com prática.</div>' : '') +
      '<h3 class="cp-h3">E agora?</h3><div class="cp-ls">' +
      lk('#cp-notas', 'Junta as tuas notas', 'Vê que cursos e vias pedem as disciplinas em que és melhor.', 'cp-1') +
      lk('/comeca/experimenta/', 'Experimenta antes de decidir', 'Põe à prova estas capacidades: missões, visitas, conversas.') +
      lk('/comeca/barreiras-e-apoios/', 'O que te pode travar?', 'Dinheiro, distância, família: os apoios que existem para ti.') +
      lk('/comeca/a-tua-historia/', 'A tua história', 'Quem admiravas, o que lês e vês, o teu lema: o teu tema de vida.') +
      lk('/comeca/o-teu-estilo/', 'O teu estilo', 'Como gostas de trabalhar: sozinho ou com gente, com plano ou de improviso.') +
      lk('/comeca/o-que-valorizas/', 'O que é mais importante para ti?', 'Junta o que valorizas ao que sabes fazer.') +
      lk('/interesses/', 'Teste vocacional gratuito', 'Do que gostas: o outro lado da escolha.') +
      lk('/comeca/#ca', 'Começa aqui', 'Três perguntas e o teu caminho, passo a passo.') + '</div>' +
      '<p class="cp-nota">Isto não é um teste de inteligência nem compara ninguém: mostra o que tu dizes de ti, para te ajudar a pensar. <button type="button" class="cp-apaga" data-apaga="1">Apagar estas respostas</button></p>';
    out.hidden = false;
    if (rolar) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    carrega(function () { desenhaProfs(); });
  }
  function desenhaProfs() {
    var box = $('cp-pr'); if (!box) return;
    if (!D) { box.innerHTML = '<p class="cp-nota">Não conseguimos carregar as profissões. Tenta outra vez mais tarde.</p>'; return; }
    var temP = !!perfil(), junta = temP && est.j !== 0, L = profs(junta).slice(0, 12);
    var m = {}; profs(false).forEach(function (x) { m[x.p.u] = x.o; }); eu('capacidades', { s: m });
    box.innerHTML = '<h3 class="cp-h3">Profissões que pedem o que tens</h3>' +
      (temP ? '<label class="cp-jun"><input type="checkbox" id="cp-jun"' + (junta ? ' checked' : '') + '> Juntar os teus interesses (já fizeste um teste de interesses)</label>' : '') +
      '<div class="cp-pls">' + L.map(function (x) {
        return '<a href="' + esc(x.p.u) + '"><b>' + esc(x.p.n) + '</b><span class="cp-sc">' + x.sc + ' % de encaixe</span><span>' +
          (x.bons.length ? 'Pede ' + esc(lista(x.bons)) + ', que dizes ser ponto forte teu.' : esc(x.p.d)) + '</span></a>';
      }).join('') + '</div><details class="cp-como"><summary>Como chegámos a estas profissões</summary><p>Para cada profissão, a base O*NET (Estados Unidos, licença CC BY 4.0) diz que importância tem cada capacidade, numa escala de 1 a 5. Ligámos as 301 profissões do Degrau ao O*NET pela classificação internacional ISCO. Para cada profissão, olhámos só para as capacidades que ela pede mais do que a maioria das outras e vimos quanto disseste ter de cada uma (gostar de a usar conta um pouco). ' +
      (junta ? 'Juntámos em partes iguais o encaixe com os teus interesses. ' : '') + 'É uma pista, não uma sentença: o dia a dia de uma profissão em Portugal pode ser diferente.</p></details>';
  }
  $('cp-r1').addEventListener('change', function (e) { if (e.target.id === 'cp-jun') { est.j = e.target.checked ? 1 : 0; guarda(); desenhaProfs(); } });

  /* ---------- 2. as tuas notas ---------- */
  var B3 = [['por', 'Português'], ['ing', 'Inglês'], ['l2', 'Francês, Espanhol ou Alemão'], ['his', 'História'], ['geo', 'Geografia'], ['mat', 'Matemática'],
    ['cn', 'Ciências Naturais'], ['fq', 'Físico-Química'], ['ev', 'Educação Visual'], ['tic', 'TIC'], ['ef', 'Educação Física']];
  // vias do secundário: [nome, disciplinas do 3.º ciclo que mais pesam, texto, ligação]
  var VIAS = [
    ['Ciências e Tecnologias', ['mat', 'cn', 'fq'], 'Leva a engenharias, saúde, ciências e informática. Pede Matemática A.', '/vias-depois-do-9-ano/'],
    ['Ciências Socioeconómicas', ['mat', 'geo', 'his'], 'Leva a economia, gestão, contabilidade e turismo. Também tem Matemática A.', '/vias-depois-do-9-ano/'],
    ['Línguas e Humanidades', ['por', 'his', 'geo', 'ing', 'l2'], 'Leva a direito, comunicação, línguas, psicologia, educação e serviço social.', '/vias-depois-do-9-ano/'],
    ['Artes Visuais', ['ev', 'mat', 'por'], 'Leva a arquitetura, design, belas-artes e multimédia. Tem Desenho e Geometria Descritiva.', '/vias-depois-do-9-ano/']
  ];
  // cursos profissionais sugeridos pela disciplina mais forte
  var PROF = { ev: ['design, multimédia, fotografia e artes', '/cursos-profissionais/'], tic: ['informática, programação e redes', '/cursos-profissionais/'],
    ef: ['desporto e animação', '/cursos-profissionais/'], cn: ['saúde, ambiente e agricultura', '/cursos-profissionais/'], fq: ['eletrónica, química e energias renováveis', '/cursos-profissionais/'],
    ing: ['turismo, receção e comércio internacional', '/cursos-profissionais/'], l2: ['turismo e línguas', '/cursos-profissionais/'], mat: ['gestão, contabilidade, eletricidade e informática', '/cursos-profissionais/'],
    por: ['comunicação, secretariado e apoio social', '/cursos-profissionais/'], his: ['património, turismo cultural e animação', '/cursos-profissionais/'], geo: ['ambiente, turismo e ordenamento do território', '/cursos-profissionais/'] };
  // secundário: [id, disciplina, provas de ingresso que corresponde (códigos da DGES)]
  var BS = [['18', 'Português', ['18']], ['mA', 'Matemática A', ['16', '19']], ['mB', 'Matemática B', ['16']], ['17', 'MACS', ['17']], ['07', 'Física e Química A', ['07']],
    ['02', 'Biologia e Geologia', ['02']], ['04', 'Economia A', ['04']], ['09', 'Geografia A', ['09']], ['11', 'História A', ['11']], ['06', 'Filosofia', ['06']],
    ['03', 'Desenho A', ['03']], ['10', 'Geometria Descritiva A', ['10']], ['12', 'História da Cultura e das Artes', ['12']], ['13', 'Inglês', ['13']],
    ['15', 'Literatura Portuguesa', ['15']], ['08', 'Francês', ['08']], ['05', 'Espanhol', ['05']], ['01', 'Alemão', ['01']], ['14', 'Latim', ['14']]];
  est.n.m = est.n.m || '';
  function f2() {
    var m = est.n.m, h = '<div class="cp-modo" role="radiogroup" aria-label="Em que ano estás"><label><input type="radio" name="cp-m" value="b"' + (m === 'b' ? ' checked' : '') + '><span>Estou no 3.º ciclo (7.º a 9.º, notas de 1 a 5)</span></label>' +
      '<label><input type="radio" name="cp-m" value="s"' + (m === 's' ? ' checked' : '') + '><span>Estou no secundário (10.º a 12.º, notas de 0 a 20)</span></label></div>';
    if (m) {
      var L = m === 'b' ? B3 : BS, mx = m === 'b' ? 5 : 20, mn = m === 'b' ? 1 : 0, N = est.n[m] || {};
      h += '<p class="cp-nota">Põe a última nota que tiveste (ou a que esperas) nas disciplinas que tens. Deixa em branco as que não tens.</p><div class="cp-ns">' + L.map(function (d) {
        return '<label><span>' + esc(d[1]) + '</span><input type="number" inputmode="decimal" min="' + mn + '" max="' + mx + '" step="' + (m === 'b' ? 1 : 0.1) + '" data-n="' + d[0] + '" value="' + (N[d[0]] != null ? esc(N[d[0]]) : '') + '"></label>';
      }).join('') + '</div><p class="cp-acoes"><button type="button" class="btn" id="cp-ver2">Ver o que as tuas notas abrem</button> <span class="cp-falta" id="cp-falta2"></span></p>';
    }
    $('cp-f2').innerHTML = h; conta2();
  }
  function notas() { var m = est.n.m, N = est.n[m] || {}, L = m === 'b' ? B3 : BS, o = []; L.forEach(function (d) { var v = parseFloat(String(N[d[0]]).replace(',', '.')); if (!isNaN(v)) o.push([d, v]); }); return o; }
  function conta2() { var b = $('cp-ver2'); if (!b) return; var n = notas().length; b.disabled = n < 3; $('cp-falta2').textContent = n < 3 ? 'Põe pelo menos 3 notas.' : ''; }
  $('cp-f2').addEventListener('change', function (e) { if (e.target.name === 'cp-m') { est.n.m = e.target.value; guarda(); f2(); $('cp-r2').hidden = true; } });
  $('cp-f2').addEventListener('input', function (e) {
    var k = e.target.dataset.n; if (!k) return; var m = est.n.m; est.n[m] = est.n[m] || {};
    if (e.target.value === '') delete est.n[m][k]; else est.n[m][k] = e.target.value; guarda(); conta2();
  });
  $('cp-f2').addEventListener('click', function (e) { if (e.target.id === 'cp-ver2') res2(true); });
  function fortesDe(o) {
    var med = o.reduce(function (s, x) { return s + x[1]; }, 0) / o.length;
    var ord = o.slice().sort(function (a, b) { return b[1] - a[1]; });
    var f = ord.filter(function (x, i) { return i < 3 && x[1] >= med; });
    return { med: med, f: f.length ? f : ord.slice(0, 1) };
  }
  var CJ = null;
  function res2(rolar) {
    var out = $('cp-r2'), o = notas(), m = est.n.m;
    if (o.length < 3) { out.hidden = true; return; }
    var F = fortesDe(o), N = {}; o.forEach(function (x) { N[x[0][0]] = x[1]; });
    var h = '<h2>O que as tuas notas abrem</h2><p class="cp-lead">As tuas disciplinas mais fortes: <b>' + esc(lista(F.f.map(function (x) { return x[0][1] + ' (' + String(x[1]).replace('.', ',') + ')'; }))) + '</b>. ' +
      'Comparamos as tuas notas umas com as outras, não com as dos outros: o que importa é onde és mais forte.</p>';
    if (m === 'b') {
      var vs = VIAS.map(function (v) { var xs = v[1].filter(function (k) { return N[k] != null; }).map(function (k) { return N[k]; }); return [v, xs.length ? xs.reduce(function (a, b) { return a + b; }, 0) / xs.length : null, xs.length]; })
        .filter(function (x) { return x[1] != null && x[2] >= 2; }).sort(function (a, b) { return b[1] - a[1]; });
      h += '<h3 class="cp-h3">Cursos científico-humanísticos, pelas tuas notas</h3><div class="cp-ls">' + vs.map(function (x, i) {
        return lk(x[0][3], x[0][0] + ' · média ' + x[1].toFixed(1).replace('.', ','), x[0][2], i ? '' : 'cp-1');
      }).join('') + '</div>';
      var top = F.f[0][0][0], pf = PROF[top];
      if (pf) h += '<h3 class="cp-h3">E nos cursos profissionais</h3><div class="cp-ls">' + lk(pf[1], 'Cursos de ' + pf[0], 'Combinam com ' + F.f[0][0][1] + ', a tua disciplina mais forte. Os cursos profissionais também dão acesso ao ensino superior.') +
        lk('/cursos-profissionais/', 'Todos os cursos profissionais', 'Procura por área e pela escola perto de ti.') + '</div>';
      h += '<p class="cp-nota">As notas do 3.º ciclo medem também o esforço, o professor e o ano que tiveste. Não decidas só por elas: junta aquilo de que gostas e as capacidades acima. Vê também <a href="/duvidas/depois-do-9-ano-pais/">o que fazer depois do 9.º ano</a>.</p>';
      h += '<h3 class="cp-h3">E agora?</h3><div class="cp-ls">' + lk('/vias-depois-do-9-ano/', 'As vias depois do 9.º ano', 'Todas, lado a lado, com o que dá cada uma.', 'cp-1') + lk('/interesses/', 'Teste vocacional gratuito', 'Junta às notas aquilo de que gostas.') + lk('/comeca/experimenta/', 'Experimenta antes de decidir', 'Visita escolas e cursos antes de escolher.') + lk('/comeca/#ca', 'Começa aqui', 'O teu caminho, passo a passo.') + '</div>';
      fecha2(out, h, rolar); return;
    }
    out.innerHTML = h + '<p>A procurar cursos…</p>'; out.hidden = false;
    var go = function () {
      if (!CJ) { out.innerHTML = h + '<p class="cp-nota">Não conseguimos carregar os cursos. Tenta mais tarde.</p>'; return; }
      var P = {}; o.forEach(function (x) { x[0][2].forEach(function (p) { if (P[p] == null || x[1] > P[p]) P[p] = x[1]; }); });
      var fortesP = {}; F.f.forEach(function (x) { x[0][2].forEach(function (p) { fortesP[p] = 1; }); });
      var nome = {}; CJ.provas.forEach(function (p) { nome[p[0]] = p[1]; });
      var G = {};
      CJ.cursos.forEach(function (c) {
        var best = null;
        (c[5] || []).forEach(function (alt) {
          if (!alt.length || !alt.every(function (p) { return P[p] != null; }) || !alt.some(function (p) { return fortesP[p]; })) return;
          var s = alt.reduce(function (a, p) { return a + P[p]; }, 0) / alt.length;
          if (!best || s > best[0]) best = [s, alt];
        });
        if (!best || best[0] < F.med) return;
        var k = norm(c[1]), g = G[k] || (G[k] = { n: c[1], id: c[0], s: best[0], alt: best[1], q: 0, ult: [], fam: c[13] });
        g.q++; if (c[6]) g.ult.push(c[6]); if (best[0] > g.s) { g.s = best[0]; g.alt = best[1]; g.id = c[0]; }
      });
      var L = Object.keys(G).map(function (k) { return G[k]; }).sort(function (a, b) { return b.s - a.s || b.q - a.q; });
      var porF = {}, porA = {}, V1 = L.filter(function (g) { var a = g.alt.slice().sort().join(); if ((porF[g.fam] || 0) >= 2 || (porA[a] || 0) >= 3) return false; porF[g.fam] = (porF[g.fam] || 0) + 1; porA[a] = (porA[a] || 0) + 1; return true; }); // variedade: até 2 por área e 3 por conjunto de provas
      var est10 = Math.round(10 * F.med), fams = {};
      L.forEach(function (g) { var f = CJ.familias[g.fam]; if (f) fams[f] = (fams[f] || 0) + 1; });
      var FL = Object.keys(fams).sort(function (a, b) { return fams[b] - fams[a]; }).slice(0, 8);
      var hh = h;
      if (!L.length) hh += '<p>Não encontrámos cursos cujas provas de ingresso sejam só disciplinas que puseste. Acrescenta mais notas (por exemplo, Português ou Matemática) ou usa o <a href="/candidaturas/">simulador de candidatura</a>.</p>';
      else {
        hh += '<p>Há <b>' + L.length + ' cursos superiores</b> (em várias instituições) em que as provas de ingresso são disciplinas onde estás acima da tua média. ' +
          'As áreas onde há mais: <b>' + esc(lista(FL.slice(0, 4).map(function (f) { return f.toLowerCase() + ' (' + fams[f] + ')'; }))) + '</b>.</p>';
        hh += '<div class="cp-pls">' + V1.slice(0, 15).map(function (g) {
          var u = g.ult.length ? Math.min.apply(null, g.ult) : null, perto = u && est10 >= u - 5;
          return '<a href="/curso/' + esc(g.id) + '/"><b>' + esc(g.n) + '</b><span class="cp-sc">Provas: ' + esc(lista(g.alt.map(function (p) { return nome[p] || p; }))) + '</span><span>' +
            (g.q > 1 ? g.q + ' sítios onde estudar. ' : '') + (u ? 'Último colocado: desde ' + u.toFixed(1).replace('.', ',') + (perto ? ' · ao teu alcance se o exame correr como as aulas' : '') + '.' : '') + '</span></a>';
        }).join('') + '</div>';
      }
      hh += '<p class="cp-nota">Estas contas usam as notas da escola como se fossem as do exame, e no exame a nota costuma descer. Para ver a tua nota de candidatura a sério, com a média e os exames, usa o simulador.</p>' +
        '<div class="cp-ls">' + lk('/candidaturas/', 'Simulador de candidatura', 'A tua média, os teus exames e os cursos onde entravas no ano passado.', 'cp-1') +
        lk('/que-exames-preciso/', 'Que exames preciso?', 'As provas de ingresso de cada curso.') + lk('/exames-nacionais/', 'Exames nacionais', 'Datas, inscrições e como se calcula a nota.') + '</div>';
      fecha2(out, hh, rolar);
    };
    if (CJ) go(); else getJ('/dados/candidaturas.json').then(function (j) { CJ = j; go(); }).catch(go);
  }
  function fecha2(out, h, rolar) { out.innerHTML = h; out.hidden = false; if (rolar) out.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  f2();

  /* ---------- 3. o que já sabes fazer ---------- */
  // [id, o que fizeste, qualificações do CNQ no Degrau [código, nome], família de profissões]
  var XP = [
    ['cui', 'Cuidar de idosos ou de pessoas doentes (em casa, num lar, num hospital)', [['762191', 'Agente em Geriatria'], ['729RA250', 'Técnico/a Auxiliar de Saúde'], ['762190', 'Assistente Familiar e de Apoio à Comunidade']], 'cuidar-da-saude'],
    ['cri', 'Cuidar de crianças (creche, ATL, escola, ama)', [['761RA165', 'Técnico/a de Ação Educativa'], ['761361', 'Cuidador/a de Crianças e Jovens']], 'ensinar-educar-e-acompanhar-pessoas'],
    ['coz', 'Cozinha, pastelaria ou padaria', [['811RA142', 'Cozinheiro/a'], ['541RA131', 'Pasteleiro/a - Padeiro/a'], ['811RA144', 'Técnico/a de Cozinha e Restauração']], 'receber-pessoas-turismo-e-hotelaria'],
    ['mes', 'Servir à mesa, bar ou café', [['811RA143', 'Empregado/a de Restaurante/Bar']], 'receber-pessoas-turismo-e-hotelaria'],
    ['hot', 'Hotelaria, alojamento local ou limpeza de quartos', [['811180', 'Empregado/a de Andares'], ['811RA002', 'Técnico/a de Alojamento Hoteleiro']], 'receber-pessoas-turismo-e-hotelaria'],
    ['ven', 'Vendas, loja, balcão ou caixa', [['341RA107', 'Técnico/a de Comércio'], ['341RA109', 'Técnico/a de Vendas e Marketing']], 'gerir-organizar-e-lidar-com-dinheiro'],
    ['esc', 'Escritório, receção, contas ou papelada', [['346034', 'Assistente Administrativo/a'], ['344RA112', 'Técnico/a de Contabilidade'], ['346RA153', 'Técnico/a de Secretariado Executivo']], 'gerir-organizar-e-lidar-com-dinheiro'],
    ['arm', 'Armazém, logística ou distribuição', [['341026', 'Operador/a de Logística'], ['341339', 'Operador/a de Distribuição']], 'engenharia-e-industria'],
    ['obr', 'Obras: pedreiro, pintor, canalizador, ladrilhos', [['582141', 'Pedreiro/a'], ['582143', 'Pintor/a de Construção Civil'], ['582148', 'Canalizador/a']], 'construir-e-planear-o-territorio'],
    ['ele', 'Eletricidade, climatização ou painéis solares', [['522060', 'Eletricista de Instalações'], ['522064', 'Técnico/a de Refrigeração e Climatização'], ['522RA125', 'Técnico/a de Sistemas Eólicos e Fotovoltaicos']], 'engenharia-e-industria'],
    ['mec', 'Mecânica de carros, motas ou máquinas', [['525RA130', 'Técnico/a de Mecatrónica Automóvel'], ['525085', 'Eletricista de Automóveis'], ['521RA122', 'Técnico/a de Manutenção Industrial/Mecatrónica']], 'engenharia-e-industria'],
    ['mad', 'Carpintaria, serralharia ou soldadura', [['543123', 'Carpinteiro/a / Carpinteiro/a de Limpos'], ['521RA162', 'Soldador/a'], ['543RA087', 'Técnico/a de Marcenaria e Carpintaria']], 'engenharia-e-industria'],
    ['fab', 'Fábrica: costura, calçado, cortiça, máquinas de produção', [['542101', 'Costureiro/a Industrial de Tecidos'], ['542316', 'Operador/a de Fabrico de Calçado'], ['521RA227', 'Operador/a de Máquinas-Ferramentas']], 'engenharia-e-industria'],
    ['agr', 'Agricultura, animais, jardins ou floresta', [['621RA244', 'Operador/a de Produção Agropecuária'], ['622161', 'Operador/a de Jardinagem'], ['623164', 'Operador/a Florestal']], 'natureza-agricultura-e-alimentacao'],
    ['bel', 'Cabeleireiro, estética ou unhas', [['815RA147', 'Cabeleireiro/a'], ['815RA148', 'Esteticista'], ['815192', 'Manicura - Pedicura']], 'cuidar-da-imagem-e-servicos-pessoais'],
    ['inf', 'Informática: arranjar computadores, redes, apoio a utilizadores', [['481RA115', 'Operador/a de Informática'], ['481RA118', 'Técnico/a de Sistemas de Computação e Redes']], 'tecnologia-digital'],
    ['con', 'Conduzir: camiões, carrinhas, máquinas de obras', [['840381', 'Técnico/a de Condução de Veículos de Transporte Rodoviário'], ['582151', 'Condutor/a / Manobrador/a de Equipamento de Movimentação de Terras']], 'engenharia-e-industria'],
    ['soc', 'Voluntariado, associações, animação de grupos', [['762RA166', 'Técnico/a de Animação e Mediação Comunitária'], ['762RA199', 'Técnico/a de Apoio à Intervenção Social']], 'ensinar-educar-e-acompanhar-pessoas']
  ];
  var ESCO = [['0', 'Menos do que o 4.º ano'], ['4', '4.º ano'], ['6', '6.º ano'], ['9', '9.º ano'], ['12', '12.º ano'], ['sup', 'Curso superior ou CTeSP']];
  var XB = {}; XP.forEach(function (x) { XB[x[0]] = x; });
  $('cp-f3').innerHTML = '<p class="cp-q"><b>Que escolaridade tens?</b></p><div class="cp-modo cp-esco">' + ESCO.map(function (e) { return '<label><input type="radio" name="cp-esc" value="' + e[0] + '"' + (est.e === e[0] ? ' checked' : '') + '><span>' + e[1] + '</span></label>'; }).join('') + '</div>' +
    '<p class="cp-q"><b>O que já fizeste, no trabalho ou na vida?</b> <span>Escolhe tudo o que fizeste durante algum tempo, pago ou não.</span></p><div class="cp-xs">' +
    XP.map(function (x) { return '<label><input type="checkbox" name="cp-x" value="' + x[0] + '"' + (est.x.indexOf(x[0]) >= 0 ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div>' +
    '<p class="cp-q"><b>Há quanto tempo trabalhas, somando tudo?</b></p><div class="cp-modo">' + [['0', 'Menos de 3 anos'], ['3', '3 anos ou mais']].map(function (e) { return '<label><input type="radio" name="cp-anos" value="' + e[0] + '"' + (est.a === e[0] ? ' checked' : '') + '><span>' + e[1] + '</span></label>'; }).join('') + '</div>' +
    '<p class="cp-acoes"><button type="button" class="btn" id="cp-ver3">Ver o que podes certificar</button> <span class="cp-falta" id="cp-falta3"></span></p>';
  function conta3() { var b = $('cp-ver3'), ok = est.e != null; b.disabled = !ok; $('cp-falta3').textContent = ok ? '' : 'Diz-nos a tua escolaridade.'; }
  $('cp-f3').addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'cp-esc') est.e = t.value; else if (t.name === 'cp-anos') est.a = t.value;
    else if (t.name === 'cp-x') { est.x = est.x.filter(function (v) { return v !== t.value; }); if (t.checked) est.x.push(t.value); }
    guarda(); conta3();
  });
  $('cp-ver3').addEventListener('click', function () { res3(true); });
  conta3();
  var O = null;
  function res3(rolar) {
    var out = $('cp-r3'); if (est.e == null) { out.hidden = true; return; }
    var e = est.e, xs = est.x.map(function (k) { return XB[k]; }).filter(Boolean), h = '<h2>O que já sabes fazer vale um diploma</h2>';
    h += '<p class="cp-lead">' + (xs.length ? 'O que aprendeste a fazer conta, mesmo sem papel que o prove. ' : 'Mesmo sem um trabalho certo, a vida ensina: tratar da casa, cuidar de alguém, fazer contas ao mês. ') +
      'Em Portugal há uma forma de transformar isso num diploma: o <a href="/guia/rvcc/">RVCC</a>, gratuito, num Centro Qualifica. Não voltas às aulas como na escola: mostras o que sabes e fazes formação só para o que faltar.</p>';
    var cards = [];
    if (e === 'sup') cards.push(['/ciclos/aprender-mais/', 'Já tens curso superior', 'O RVCC não é para ti, mas podes fazer formação curta, uma pós-graduação ou um curso noutra área. Vê também como mudar de profissão.']);
    else {
      if (e !== '12') cards.push(['/guia/rvcc/', 'RVCC escolar: ' + (e === '9' ? 'o 12.º ano' : 'o ' + (e === '0' || e === '4' || e === '6' ? 'ensino básico (até ao 9.º ano)' : '9.º ano')), (e === '9' ? 'Tens o 9.º: podes certificar o secundário' : 'Podes certificar o básico') + ' com o que aprendeste na vida e no trabalho. Dá um diploma igual ao da escola.']);
      if (xs.length) cards.push(['/guia/rvcc/', 'RVCC profissional: uma profissão', 'Certifica a profissão que já fazes, por uma qualificação do Catálogo Nacional. ' + (e === '12' ? 'Com o 12.º, no nível 4 recebes um Diploma de Qualificação.' : e === '9' ? 'Com o 9.º, no nível 2 recebes um Diploma de Qualificação.' : 'Sem o 9.º, recebes um Certificado de Qualificações, e podes juntar o RVCC escolar (dupla certificação).')]);
      cards.push(['/guia/escolaridade/', 'Ou um curso para adultos', 'Se preferires aprender de raiz, há cursos EFA e formação modular, muitas vezes em horário pós-laboral.']);
    }
    h += '<div class="cp-ls">' + cards.map(function (c, i) { return lk(c[0], c[1], c[2], i ? '' : 'cp-1'); }).join('') + '</div>';
    if (e !== 'sup' && est.a === '0') h += '<div class="cp-tr"><b>Atenção:</b> o RVCC é para quem tem 18 anos ou mais. Até aos 23 anos pede pelo menos 3 anos de experiência profissional comprovada (há exceções). O Centro Qualifica diz-te se é o teu caso.</div>';
    if (xs.length) {
      h += '<h3 class="cp-h3">Qualificações que combinam com o que fizeste</h3><div class="cp-xq">' + xs.map(function (x) {
        return '<div><p><b>' + esc(x[1]) + '</b></p><div class="cp-ls">' + x[2].map(function (q) { return lk('/qualificacao/' + q[0] + '/', q[1], 'Vê as UFCD que a compõem: muitas já sabes fazer.'); }).join('') +
          lk('/profissoes/' + x[3] + '/', 'Profissões desta área', 'Salários, procura e como lá chegar.') + '</div></div>';
      }).join('') + '</div><p class="cp-nota">Nem todas as qualificações têm RVCC profissional em todos os centros. O Centro Qualifica diz-te quais tem, e o que te falta pode fazer-se por UFCD (módulos curtos de formação).</p>';
    }
    h += '<h3 class="cp-h3">Centro Qualifica perto de ti</h3><p class="cp-pt"><label>O teu concelho <input id="cp-ci" list="cp-cl" autocomplete="off" placeholder="Escreve o concelho"></label><datalist id="cp-cl"></datalist></p><div class="cp-ls" id="cp-pto"><a href="/centros-qualifica/"><b>Todos os Centros Qualifica</b><span>Mais de 300 no país. O primeiro passo é marcar uma conversa: é gratuito.</span></a></div>';
    h += '<h3 class="cp-h3">E agora?</h3><div class="cp-ls">' + lk('/guia/rvcc/', 'O RVCC passo a passo', 'Do acolhimento ao júri, e o que levar.', 'cp-1') +
      lk('/duvidas/voltar-a-estudar-adulto/', 'Voltar a estudar em adulto', 'Todas as formas de continuar.') + lk('/duvidas/mudar-de-profissao/', 'Mudar de profissão', 'Por onde começar.') +
      lk('/comeca/como-te-sentes/', 'Como te sentes com esta decisão?', 'Se está difícil, vê o que ajuda.') + lk('/comeca/#ca', 'Começa aqui', 'Três perguntas e o teu caminho.') + '</div>';
    out.innerHTML = h; out.hidden = false;
    if (rolar) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var liga = function (d) {
      O = d; var ks = Object.keys(d.concelhos), ci = $('cp-ci'); if (!ci) return;
      $('cp-cl').innerHTML = ks.map(function (k) { return '<option value="' + esc(d.concelhos[k][0]) + '">'; }).join('');
      var perto = function (k) {
        var q = d.cq.filter(function (x) { return x[2] === k; });
        $('cp-pto').innerHTML = (q.length ? q.slice(0, 6).map(function (x) { return lk(x[1], x[0], 'Centro Qualifica em ' + d.concelhos[k][0] + (x[3] ? ' · ' + x[3] : '')); }).join('') :
          '<p class="cp-nota">Não há Centro Qualifica registado em ' + esc(d.concelhos[k][0]) + '. Vê os do distrito na lista geral.</p>') + lk('/centros-qualifica/', 'Todos os Centros Qualifica', 'A lista completa, por distrito.');
      };
      var cur = lsRaw('degrau-concelho'); if (d.concelhos[cur]) { ci.value = d.concelhos[cur][0]; perto(cur); }
      ci.addEventListener('change', function () {
        var q = norm(this.value), k = ks.filter(function (k) { return norm(d.concelhos[k][0]) === q; })[0] || ks.filter(function (k) { return norm(d.concelhos[k][0]).indexOf(q) === 0; })[0];
        if (k) { this.value = d.concelhos[k][0]; lsRaw('degrau-concelho', k); perto(k); }
      });
    };
    if (O) liga(O); else getJ('/interesses/dados/orienta.json').then(liga).catch(function () {});
  }

  /* apagar, e mostrar o que já estava feito */
  document.addEventListener('click', function (e) {
    if (!e.target.dataset || !e.target.dataset.apaga) return;
    ls('degrau-capacidades', null); location.reload();
  });
  if (CAP.every(function (c) { return est.c[c[0]]; })) res1(false);
  if (notas().length >= 3) res2(false);
  if (est.e != null) res3(false);
})();
