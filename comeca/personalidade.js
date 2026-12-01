// Degrau, formas de orientação n.º 7: «O teu estilo» (personalidade, versão leve do Big Five; frases próprias com a estrutura do IPIP).
// O HTML traz as 30 frases (data-f = fator, data-s = sentido) e os fatores (#pe-dados). Aqui guardamos as respostas, calculamos cada
// fator de 0 a 100, mostramos os dois polos sempre pela positiva, os ambientes onde a pessoa se dá bem e as profissões onde o estilo
// é valorizado (O*NET Work Styles por ISCO, /interesses/dados/estilos.json; junta metade dos interesses se já os fez).
// O fator «calma sob pressão» não entra nas profissões. Tudo fica só neste aparelho (localStorage degrau-estilo). Nada é enviado.
(function () {
  var box = document.getElementById('pe');
  if (!box) return;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eu(k, o) { try { var E = JSON.parse(localStorage.getItem('degrau-eu') || '{}') || {}, x = E[k] || {}; for (var i in o) x[i] = o[i]; x.d = new Date().toISOString().slice(0, 10); E[k] = x; localStorage.setItem('degrau-eu', JSON.stringify(E)); } catch (e) {} } /* para o painel «Eu» (/comeca/eu/) */
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function lista(a) { a = a.filter(Boolean); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
  var F = JSON.parse($('pe-dados').textContent).f, K = F.map(function (f) { return f[0]; }), res = $('pe-res'), LI = [].slice.call(box.querySelectorAll('.pe-q li'));
  var est = ls('degrau-estilo') || {}; est.r = est.r || {};

  // b = polo baixo, m = no meio, a = polo alto: [título, força, onde te dás bem, pode custar-te, dica]
  var TX = {
    abe: { b: ['Concreto e prático', 'Gostas do que é testado e útil, e resolves problemas reais sem te perderes em teorias.', 'Tarefas claras e resultados à vista: oficinas, serviços, técnica, operações.', 'Mudanças grandes podem custar-te ao início.', 'Quando algo mudar, pergunta para que serve: percebendo a utilidade, adaptas-te depressa.'],
      m: ['Entre o novo e o conhecido', 'Aceitas ideias novas quando fazem sentido, sem largar o que funciona.', 'Tanto em trabalhos com rotina como em projetos que mudam.', 'Às vezes é difícil saber de que lado te sentes melhor.', 'Repara no que te entusiasma mais: as novidades ou as coisas bem feitas. Isso diz-te para onde ir.'],
      a: ['Curioso e aberto ao novo', 'Tens ideias, fazes perguntas e ligas coisas que parecem não ter ligação.', 'Criação, investigação, projetos que mudam, áreas onde se aprende sempre.', 'Tarefas muito repetitivas podem aborrecer-te.', 'Escolhe caminhos com espaço para aprender coisas novas ao longo da vida.'] },
    org: { b: ['Flexível e de improviso', 'Adaptas-te depressa, reages bem ao imprevisto e não te prendes a planos.', 'Trabalhos com movimento e surpresas: eventos, atendimento, artes, emergências, comércio.', 'Prazos e papelada podem fugir-te.', 'Põe lembretes no telemóvel para os prazos de candidaturas e matrículas. O resto fazes bem no momento.'],
      m: ['Organizas quando é preciso', 'Planeias o importante e deixas espaço para o resto.', 'Quase todos os ambientes: com regras claras ou com mais liberdade.', 'Em alturas cheias, o plano pode escorregar.', 'Nas semanas de exames ou candidaturas, faz uma lista curta por dia.'],
      a: ['Organizado e com plano', 'És de confiança: cumpres prazos, cuidas dos pormenores e acabas o que começas.', 'Onde o rigor conta: saúde, contas, engenharia, logística, laboratório, direito.', 'Quando o plano muda de repente, pode custar-te.', 'Junta ao teu plano um «plano B»: assim o imprevisto também fica previsto.'] },
    soc: { b: ['Recarregas em calma', 'Concentras-te bem, ouves com atenção e pensas antes de falar.', 'Trabalho com tempo para pensar, em equipas pequenas ou com autonomia: investigação, programação, artes, técnica, escrita.', 'Falar em público ou sítios muito barulhentos podem cansar-te.', 'Isto não te impede de trabalhar com pessoas: escolhe formas de o fazer que te deixem ter pausas.'],
      m: ['Entre a companhia e o sossego', 'Dás-te bem em grupo e também sozinho, conforme o momento.', 'Trabalhos que misturam tempo com pessoas e tempo só teu.', 'Dias só de reuniões ou só de silêncio podem cansar-te.', 'Repara no que te deixa com mais energia ao fim do dia.'],
      a: ['Recarregas com pessoas', 'Comunicas com facilidade, crias ligação e dás energia ao grupo.', 'Trabalho com muita gente: ensino, vendas, turismo, comunicação, liderança de equipas.', 'Trabalho muito solitário pode deixar-te sem energia.', 'Em entrevistas e dias abertos, usa isto: fazer perguntas abre muitas portas.'] },
    coo: { b: ['Direto e competitivo', 'Dizes o que pensas, defendes as tuas ideias e não tens medo de negociar.', 'Negócio, vendas, direito, desporto, gestão: onde é preciso decidir e defender posições.', 'Em equipa, a franqueza às vezes é mal entendida.', 'Antes de criticar, pergunta «posso dar-te uma opinião?». Muda tudo.'],
      m: ['Cooperas sem te anulares', 'Ajudas e trabalhas bem em equipa, mas sabes defender o teu lado.', 'Equipas onde se colabora e também se discute.', 'Às vezes é difícil escolher entre ceder e insistir.', 'Pergunta-te: isto é importante para mim? Se for, defende; se não, deixa ir.'],
      a: ['Cooperante e atento aos outros', 'Ouves, ajudas, crias confiança e acalmas conflitos.', 'Saúde, ensino, apoio social, atendimento, trabalho em equipa.', 'Pode custar-te dizer que não ou pôr-te em primeiro lugar.', 'Ajudar os outros também passa por cuidar de ti: treina dizer «agora não consigo».'] },
    cal: { b: ['Sentes as coisas com intensidade', 'És sensível, percebes o que os outros sentem e importas-te com fazer bem.', 'Sítios com bom ambiente, colegas que apoiam e um ritmo previsível ajudam-te a dar o melhor.', 'Alturas de muita pressão (exames, prazos) podem pesar mais.', 'Prepara-te com tempo e guarda momentos para descansar. Se o peso for grande, fala com alguém: pedir ajuda é uma força.'],
      m: ['Equilíbrio debaixo de pressão', 'Sentes a pressão, mas na maior parte das vezes dás a volta.', 'Quase todos os ambientes, com alturas mais calmas e outras mais intensas.', 'Quando muita coisa aperta ao mesmo tempo, podes ficar cansado.', 'Descobre o que te acalma (exercício, música, conversar) e usa-o nas semanas difíceis.'],
      a: ['Calmo debaixo de pressão', 'Manténs a cabeça fria quando as coisas apertam e recuperas depressa.', 'Trabalhos com pressão ou imprevistos: emergência, aviação, segurança, cozinha, gestão.', 'Nem todos à tua volta vivem a pressão como tu.', 'Usa a tua calma para ajudar o grupo nos momentos difíceis.'] }
  };
  var P = '/profissoes/';
  // ambientes por combinação de polos: [condição, nome, ligação]
  var AMB = [[['soc', 'a', 'coo', 'a'], 'Equipas e cuidar de pessoas', P + 'ensinar-educar-e-acompanhar-pessoas/'],
    [['soc', 'a', 'coo', 'b'], 'Vender, negociar e liderar', P + 'gerir-organizar-e-lidar-com-dinheiro/'],
    [['soc', 'a', 'abe', 'a'], 'Comunicar e criar com outros', P + 'comunicar-criar-e-informar/'],
    [['soc', 'a', 'org', 'b'], 'Receber pessoas e eventos', P + 'receber-pessoas-turismo-e-hotelaria/'],
    [['soc', 'b', 'abe', 'a'], 'Investigar e criar com tempo', P + 'investigar-estudar-e-preservar-o-conhecimento/'],
    [['soc', 'b', 'org', 'a'], 'Precisão e rigor técnico', P + 'tecnologia-digital/'],
    [['abe', 'b', 'org', 'a'], 'Processos claros e bem feitos', P + 'engenharia-e-industria/'],
    [['abe', 'b', 'soc', 'b'], 'Fazer com as mãos', P + 'construir-e-planear-o-territorio/'],
    [['abe', 'a', 'org', 'b'], 'Projetos criativos e livres', P + 'comunicar-criar-e-informar/'],
    [['coo', 'a', 'org', 'a'], 'Cuidar com rigor', P + 'cuidar-da-saude/'],
    [['coo', 'b', 'org', 'a'], 'Regras, contas e decisões', P + 'leis-politica-e-seguranca/'],
    [['coo', 'a', 'abe', 'b'], 'Servir e cuidar no dia a dia', P + 'cuidar-da-imagem-e-servicos-pessoais/'],
    [['abe', 'a', 'coo', 'a'], 'Natureza, causas e comunidade', P + 'natureza-agricultura-e-alimentacao/']];

  /* respostas */
  function repor() {
    LI.forEach(function (li, i) { var v = est.r[i]; li.querySelectorAll('input').forEach(function (x) { x.checked = +x.value === v; }); li.classList.toggle('ok', !!v); });
  }
  function nResp() { return Object.keys(est.r).length; }
  function prog() { var n = nResp(); $('pe-pg').firstChild.nodeValue = n + ' de ' + LI.length + ' respondidas' + (n >= 20 && n < LI.length ? ' (já tens resultado; mais respostas, mais certeza)' : ''); $('pe-pg').querySelector('b').style.width = (100 * n / LI.length) + '%'; }
  box.addEventListener('change', function (e) {
    var li = e.target.closest('.pe-q li'); if (!li) return;
    var i = LI.indexOf(li); est.r[i] = +e.target.value; est.d = Date.now(); ls('degrau-estilo', est); li.classList.add('ok');
    prog(); resultado();
    var nx = LI[i + 1]; if (nx && !est.r[i + 1] && window.matchMedia('(max-width:800px)').matches) nx.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* contas: cada fator de 0 a 100 */
  function scores() {
    var s = {}, n = {};
    LI.forEach(function (li, i) { var v = est.r[i]; if (!v) return; var f = li.getAttribute('data-f'), d = +li.getAttribute('data-s'); var x = d > 0 ? v : 6 - v; s[f] = (s[f] || 0) + x; n[f] = (n[f] || 0) + 1; });
    var o = {}; K.forEach(function (k) { o[k] = n[k] ? Math.round((s[k] / n[k] - 1) / 4 * 100) : 50; }); return o;
  }
  function banda(v) { return v < 40 ? 'b' : v > 60 ? 'a' : 'm'; }
  function nomeF(k) { return F[K.indexOf(k)]; }

  /* profissões */
  var PROF = null, EST = null;
  function perfil() {
    var R = ls('degrau-resultados') || {}, v = [0, 0, 0, 0, 0, 0], w = 0;
    Object.keys(R).forEach(function (k) { if (R[k] && R[k].v && R[k].v.length === 6) { for (var j = 0; j < 6; j++) v[j] += R[k].v[j]; w++; } });
    if (!w) { var p = ls('degrau-perfil'); if (p && p.v && p.v.length === 6) { v = p.v.slice(); w = 1; } }
    return w ? v : null;
  }
  function corr(a, b) {
    var ma = 0, mb = 0, i, sa = 0, sb = 0, s = 0; for (i = 0; i < 6; i++) { ma += a[i] / 6; mb += b[i] / 6; }
    for (i = 0; i < 6; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) * (a[i] - ma); sb += (b[i] - mb) * (b[i] - mb); }
    return sa && sb ? s / Math.sqrt(sa * sb) : 0;
  }
  var USA = ['abe', 'org', 'soc', 'coo'];
  var PEDE = { abe: 'ideias novas e curiosidade', org: 'organização e rigor', soc: 'muito contacto com pessoas', coo: 'cooperação e atenção aos outros' };
  var POUCO = { abe: 'mais prática do que teoria', org: 'flexibilidade', soc: 'trabalho com autonomia e concentração', coo: 'firmeza e decisão' };
  function profissoes(sc) {
    if (!PROF || !EST) return '<p>A carregar profissões…</p>';
    var ix = EST.k, pf = perfil(), p = {};
    USA.forEach(function (k) { p[k] = (sc[k] - 50) / 50; });
    var L = PROF.map(function (o) {
      var vs = (o.isco || []).map(function (c) { return EST.i[c]; }).filter(Boolean); if (!vs.length) return null;
      var z = USA.map(function (k) { var j = ix.indexOf(k); return vs.reduce(function (a, v) { return a + v[j]; }, 0) / vs.length; });
      var mz = z.reduce(function (a, b) { return a + b; }, 0) / z.length;
      var s = 0, q = [];
      USA.forEach(function (k, j) { var zz = z[j] - mz / 2; s += p[k] * zz; if (p[k] > .2 && zz > .4) q.push(PEDE[k]); else if (p[k] < -.2 && zz < -.4) q.push(POUCO[k]); });
      s = Math.tanh(s / 3); var s0 = s;
      if (pf && o.r && o.r.length === 6) s = (s + corr(pf, o.r)) / 2;
      return { p: o, s: s, o: Math.max(0, Math.round(50 + s0 * 50)), q: q };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
    var m = {}; L.forEach(function (o) { m[o.p.u] = o.o; }); eu('estilo', { s: m });
    var vis = {}, out = [];
    L.forEach(function (o) { if (out.length < 9 && (vis[o.p.ss] || 0) < 2) { vis[o.p.ss] = (vis[o.p.ss] || 0) + 1; out.push(o); } });
    return '<div class="pe-pf">' + out.map(function (o) {
      return '<a href="' + esc(o.p.u) + '"><b>' + esc(o.p.n) + '</b><span>' + esc(o.p.d) + ' · ' + Math.max(0, Math.round(50 + o.s * 50)) + '% de encaixe' +
        (o.q.length ? '. Porque aparece: ' + esc(o.q.slice(0, 2).join('; ')) : '') + '</span></a>';
    }).join('') + '</div><p class="pe-d" style="margin-top:8px">' + (pf ? 'Juntámos o teu estilo ao teu perfil de interesses, a meias.'
      : 'Só com o teu estilo, que conta pouco para escolher. Faz o <a href="/interesses/teste/">teste vocacional</a> e juntamos os teus interesses.') +
      ' São pistas para explorar, não respostas: em quase todas as profissões há lugar para estilos diferentes.</p>';
  }

  function ambientes(sc) {
    var b = {}; K.forEach(function (k) { b[k] = banda(sc[k]); });
    var A = AMB.filter(function (a) { var c = a[0]; return b[c[0]] === c[1] && b[c[2]] === c[3]; }).slice(0, 4);
    if (!A.length) return '<p>O teu estilo está equilibrado: adaptas-te a ambientes muito diferentes. Usa os teus interesses e valores para escolher.</p>';
    return '<div class="pe-am">' + A.map(function (a) { return '<a href="' + a[2] + '">' + esc(a[1]) + '</a>'; }).join('') + '</div>';
  }

  function folha(sc) {
    var L = ['O meu estilo (Degrau, degrau.eu' + location.pathname + ')', ''];
    K.forEach(function (k) { var f = nomeF(k), t = TX[k][banda(sc[k])]; L.push(f[1] + ': ' + t[0] + ' (' + sc[k] + ' em 100, entre «' + f[2] + '» e «' + f[3] + '»)'); L.push('  No que sou bom: ' + t[1]); });
    L.push(''); L.push('Respondi a ' + nResp() + ' de ' + LI.length + ' frases. Não é um diagnóstico: é como me vejo hoje.');
    return L.join('\n');
  }

  function resultado() {
    if (nResp() < 20) return;
    var sc = scores();
    eu('estilo', { l: K.map(function (k) { return TX[k][banda(sc[k])][0]; }) });
    var h = '<h3>As cinco partes do teu estilo</h3>' + K.map(function (k) {
      var f = nomeF(k), v = sc[k], bd = banda(v);
      return '<div class="pe-bar"><b>' + esc(f[1]) + ': ' + esc(TX[k][bd][0]) + '</b><div class="pe-tr" role="img" aria-label="' + esc(f[1] + ', ' + v + ' em 100') + '"><i style="left:' + v + '%"></i></div>' +
        '<div class="pe-po"><span' + (bd === 'b' ? ' class="on"' : '') + '>' + esc(f[2]) + '</span><span' + (bd === 'a' ? ' class="on"' : '') + '>' + esc(f[3]) + '</span></div></div>';
    }).join('') + '<p class="pe-d">Os dois lados de cada linha têm qualidades. Estar no meio também é um resultado: quer dizer que te adaptas.</p>';
    h += '<h3>Como gostas de trabalhar</h3><div class="pe-cs">' + K.map(function (k) {
      var t = TX[k][banda(sc[k])];
      return '<div><b>' + esc(t[0]) + '</b><p><b>No que és bom:</b> ' + esc(t[1]) + '</p><p><b>Onde te dás bem:</b> ' + esc(t[2]) +
        '</p><p><b>Pode custar-te:</b> ' + esc(t[3]) + '</p><p><b>Dica:</b> ' + esc(t[4]) + '</p></div>';
    }).join('') + '</div>';
    h += '<h3>Ambientes onde te deves sentir bem</h3>' + ambientes(sc);
    h += '<h3>Profissões onde o teu estilo é valorizado</h3><div id="pe-pf">' + profissoes(sc) + '</div>';
    h += '<h3>Para pensares (ou levares a uma conversa)</h3><ul class="pe-qs">' +
      '<li>Quem te conhece bem reconhece-te neste retrato? Pergunta a uma pessoa de confiança como te vê.</li>' +
      '<li>Lembra-te de um trabalho de grupo que correu bem. Que papel tiveste? E um que correu mal?</li>' +
      '<li>Num dia normal de trabalho, preferias estar com muita gente, com poucas ou sozinho? Com tudo planeado ou com surpresas?</li>' +
      '<li>Nos cursos que te interessam, como é o dia a dia? Combina com o teu estilo, ou dá para o adaptar?</li></ul>';
    h += '<p><button type="button" class="pe-bt" id="pe-cp">Copiar o meu estilo</button><button type="button" class="pe-bt" id="pe-pr">Imprimir ou guardar em PDF</button></p>' +
      '<p class="pe-d">Junta esta folha às dos teus interesses, valores e capacidades e leva-as ao psicólogo da escola (SPO) ou a um Centro Qualifica.</p>' +
      '<details class="pe-como"><summary>Como chegámos a este resultado</summary><p>Cada parte tem 6 frases, metade ao contrário (por exemplo, «deixo as coisas para a última hora» conta ao contrário na organização). ' +
      'Fazemos a média das tuas respostas e passamos para uma escala de 0 a 100: abaixo de 40 estás mais perto do lado esquerdo, acima de 60 do direito, entre os dois no meio. ' +
      'Para as profissões, comparamos o teu estilo com os estilos de trabalho que o O*NET indica como importantes em cada uma (curiosidade, organização, contacto com pessoas, cooperação). ' +
      'A forma como vives a pressão não entra nas profissões: não queremos afastar ninguém de nada por isso. Se já fizeste testes de interesses, contam metade.</p></details>';
    res.innerHTML = h;
    $('pe-cp').onclick = function () {
      var b = this, s = folha(scores());
      (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { b.textContent = 'Copiado'; }, function () { window.prompt('Copia o texto:', s); });
    };
    $('pe-pr').onclick = function () { $('pe-pt').textContent = folha(scores()); window.print(); };
  }

  function carrega() { var el = $('pe-pf'); if (el && PROF && EST) el.innerHTML = profissoes(scores()); }
  fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); }).then(function (d) { PROF = d.p || []; carrega(); }).catch(function () { PROF = []; });
  fetch('/interesses/dados/estilos.json').then(function (r) { return r.json(); }).then(function (d) { EST = d; carrega(); }).catch(function () { EST = { k: [], i: {} }; });

  $('pe-ap').onclick = function () { ls('degrau-estilo', null); est = { r: {} }; repor(); prog(); location.reload(); };

  repor(); prog(); resultado();
})();
