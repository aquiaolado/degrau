// Ferramentas para descobrir interesses (29/11/2026): teste, jogo «Isto ou aquilo», comparador de profissões,
// bloco vivo do mapa e «Fala com quem orienta». Tudo no navegador: nada é enviado; o último resultado fica só
// neste aparelho (localStorage "degrau-perfil") e pode ser apagado.
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var lsGet = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var conta = function (ev) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'interesses-' + ev, event: true }); } catch (e) {} };
  var cache = {};
  function get(n) { if (!cache[n]) cache[n] = fetch('/interesses/dados/' + n + '.json').then(function (r) { return r.json(); }); return cache[n]; }

  // ---------- os seis tipos (modelo de Holland, RIASEC) ----------
  var T = [
    { k: 'R', n: 'Mãos à obra', c: '#c8553d', e: '🔧', d: 'Gostas de fazer coisas concretas: usar ferramentas e máquinas, construir, reparar, trabalhar ao ar livre ou com animais.', int: ['construir', 'maquinas', 'fabricar', 'natureza', 'desporto'] },
    { k: 'I', n: 'Curioso', c: '#2a7f9e', e: '🔬', d: 'Gostas de perceber como as coisas funcionam: investigar, analisar, resolver problemas difíceis, fazer experiências.', int: ['saber', 'saude', 'tecnologia'] },
    { k: 'A', n: 'Criativo', c: '#8e5bb5', e: '🎨', d: 'Gostas de criar e de te exprimir: desenhar, escrever, música, imagem, imaginar coisas que ainda não existem.', int: ['criar', 'beleza'] },
    { k: 'S', n: 'Perto das pessoas', c: '#3f9b5f', e: '🤝', d: 'Gostas de ajudar, ensinar, cuidar e trabalhar com pessoas. Dás-te bem a ouvir e a explicar.', int: ['cuidar', 'saude', 'desporto', 'turismo'] },
    { k: 'E', n: 'Empreendedor', c: '#e09f1f', e: '🚀', d: 'Gostas de convencer, liderar, vender e pôr projetos de pé. Não tens medo de tomar decisões.', int: ['negocios', 'turismo', 'proteger'] },
    { k: 'C', n: 'Organizado', c: '#4a5d8a', e: '🗂️', d: 'Gostas de ordem e rigor: tratar dados, números e documentos, seguir regras e planos, que tudo bata certo.', int: ['negocios', 'tecnologia', 'proteger'] }
  ];
  var INT = { cuidar: 'Cuidar de pessoas', saude: 'Saúde', beleza: 'Beleza e imagem', turismo: 'Cozinha, turismo e lazer', desporto: 'Desporto e movimento', criar: 'Criar e comunicar', tecnologia: 'Computadores e tecnologia', maquinas: 'Máquinas e motores', construir: 'Construir e reparar', fabricar: 'Fabricar e produzir', natureza: 'Natureza, animais e campo', negocios: 'Negócios, lojas e contas', proteger: 'Leis, segurança e proteção', saber: 'Conhecer e investigar' };

  // Frases do teste: escritas pelo Degrau (29/11/2026) a partir do modelo de Holland. 7 por tipo, intercaladas.
  var FR = {
    R: ['Reparar uma bicicleta ou um aparelho avariado', 'Construir um móvel ou uma casota com as tuas mãos', 'Conduzir ou trabalhar com máquinas grandes', 'Cuidar de uma horta ou tratar de animais', 'Instalar a eletricidade ou a canalização de uma casa', 'Trabalhar ao ar livre, faça frio ou calor', 'Cozinhar ou fabricar uma coisa seguindo uma técnica'],
    I: ['Perceber porque é que uma doença acontece', 'Fazer experiências num laboratório', 'Resolver problemas difíceis de matemática ou de lógica', 'Investigar sismos, o clima ou as estrelas', 'Analisar dados até encontrar uma explicação', 'Ler sobre ciência ou ver documentários', 'Descobrir como funciona por dentro um programa ou uma máquina'],
    A: ['Desenhar, pintar ou fotografar', 'Escrever histórias, poemas ou letras de canções', 'Tocar, cantar, dançar ou representar', 'Criar o aspeto de uma marca, de um site ou de uma roupa', 'Decorar uma sala ou imaginar um espaço novo', 'Fazer vídeos ou editar imagem e som', 'Inventar soluções originais, mesmo que pareçam estranhas'],
    S: ['Explicar uma matéria a alguém com dificuldades', 'Cuidar de uma pessoa doente ou idosa', 'Ouvir um amigo e ajudá-lo com um problema', 'Organizar atividades para crianças', 'Fazer voluntariado numa associação', 'Ajudar alguém a recuperar de uma lesão', 'Receber e orientar pessoas que chegam a um sítio novo'],
    E: ['Convencer outras pessoas a seguir uma ideia tua', 'Vender um produto ou negociar um preço', 'Liderar uma equipa ou um grupo de trabalho', 'Abrir e gerir o teu próprio negócio', 'Falar em público ou apresentar um projeto', 'Organizar um evento e decidir quem faz o quê', 'Defender uma posição num debate ou numa reunião'],
    C: ['Manter uma lista, um arquivo ou uma tabela bem arrumados', 'Fazer contas e controlar um orçamento', 'Rever documentos e encontrar erros', 'Seguir procedimentos com passos certos', 'Organizar horários, stocks ou inventários', 'Tratar de papelada e formulários com cuidado', 'Usar o computador para tratar dados e tabelas']
  };
  // Banco alargado (30/11/2026): mais 14 frases por tipo. Cada vez sai uma combinação diferente.
  var FR2 = {
    R: ['Montar uma estante seguindo as instruções', 'Pintar as paredes de uma casa', 'Trabalhar numa oficina de automóveis', 'Plantar árvores e cuidar de um jardim', 'Pilotar um drone ou um barco', 'Soldar peças de metal', 'Combater incêndios no terreno', 'Fazer a manutenção de painéis solares', 'Treinar um cão ou cuidar de cavalos', 'Montar o palco e as luzes de um concerto', 'Pescar ou trabalhar num barco', 'Arranjar um telemóvel ou um computador por dentro', 'Fazer trabalhos de carpintaria', 'Fazer desporto ao ar livre como trabalho'],
    I: ['Estudar o corpo humano e como funciona', 'Descobrir como se formaram as rochas e as montanhas', 'Programar um robô para resolver um problema', 'Investigar uma doença das plantas', 'Ler um artigo científico e tirar conclusões', 'Testar se um medicamento funciona', 'Observar animais e anotar o que fazem', 'Calcular a trajetória de um satélite', 'Perceber porque é que os preços sobem', 'Estudar o cérebro e a memória', 'Fazer perguntas até chegar ao fundo de um assunto', 'Analisar a água de um rio para ver se está poluída', 'Resolver um quebra-cabeças difícil', 'Investigar a história de um lugar antigo'],
    A: ['Criar a banda desenhada de uma história', 'Compor uma música no computador', 'Fazer cerâmica ou esculturas', 'Escrever o guião de um filme', 'Maquilhar atores para uma peça', 'Inventar personagens para um jogo', 'Desenhar joias ou acessórios', 'Fazer o cenário de uma peça de teatro', 'Escrever crónicas para um jornal', 'Tirar fotografias de moda', 'Criar a decoração de uma festa', 'Animar desenhos no computador', 'Cozinhar pratos com uma apresentação original', 'Transformar uma peça de roupa velha numa nova'],
    S: ['Acompanhar uma criança com dificuldades', 'Treinar uma equipa de jovens', 'Ajudar uma família a resolver um problema', 'Ensinar um adulto a ler', 'Prestar os primeiros socorros a alguém', 'Ajudar dois colegas zangados a entenderem-se', 'Apoiar pessoas que chegaram de outro país', 'Fazer companhia a quem está sozinho', 'Ajudar alguém a encontrar emprego', 'Explicar a um doente o seu tratamento', 'Animar atividades num lar de idosos', 'Ensinar uma pessoa a usar o telemóvel', 'Orientar jovens que não sabem o que fazer', 'Trabalhar num jardim de infância'],
    E: ['Convencer uma empresa a apoiar um projeto', 'Gerir uma loja ou um restaurante', 'Ser delegado de turma ou representante', 'Lançar uma marca nas redes sociais', 'Negociar com fornecedores', 'Angariar dinheiro para uma causa', 'Dirigir uma reunião', 'Criar uma empresa com amigos', 'Candidatar-te a um cargo e fazer campanha', 'Vender bilhetes para um espetáculo', 'Tomar decisões quando há pouco tempo', 'Representar um clube ou uma associação', 'Organizar uma feira ou um mercado', 'Gerir o dinheiro e os lucros de um projeto'],
    C: ['Registar as entradas e saídas de um armazém', 'Verificar se as contas de uma empresa batem certo', 'Arrumar fotografias e ficheiros em pastas', 'Preencher declarações de impostos', 'Fazer um plano de estudo semanal e cumpri-lo', 'Controlar prazos e datas de entrega', 'Conferir encomendas antes de saírem', 'Organizar a biblioteca da escola', 'Escrever as atas das reuniões', 'Gerir a agenda de outra pessoa', 'Classificar documentos por assunto', 'Calcular salários e descontos', 'Manter uma base de dados atualizada', 'Fazer listas de verificação para não falhar nada']
  };
  'RIASEC'.split('').forEach(function (k) { FR[k] = FR[k].concat(FR2[k]); });
  function baralha(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // n frases por tipo, tiradas à sorte do banco, intercaladas para não aparecerem seguidas do mesmo tipo
  // As ferramentas que usam o banco comum (teste, teste completo, teste que se adapta) preferem frases que ainda
  // não te mostraram neste aparelho (degrau-vistas). Quando já viste todas as de um tipo, recomeça.
  function vistas() { try { return JSON.parse(lsGet('degrau-vistas') || '{}') || {}; } catch (e) { return {}; } }
  function marcaVistas(L) { var V = vistas(); L.forEach(function (f) { V[f] = 1; }); lsSet('degrau-vistas', JSON.stringify(V)); }
  function frescas(lista, n) {
    var V = vistas(), b = baralha(lista.slice()), novas = b.filter(function (f) { return !V[f]; }), velhas = b.filter(function (f) { return V[f]; });
    return novas.concat(velhas).slice(0, n);
  }
  function sorteia(n, banco) {
    var comum = !banco; banco = banco || FR; var s = {}, out = [];
    'RIASEC'.split('').forEach(function (k) { s[k] = comum ? frescas(banco[k], n) : baralha(banco[k].slice()).slice(0, n); if (comum) marcaVistas(s[k]); });
    for (var j = 0; j < n; j++) baralha('RIASEC'.split('')).forEach(function (k) { out.push({ t: k, f: s[k][j] }); });
    return out;
  }
  var PERG = [];
  var RESP = [['Nada', 0], ['Pouco', 1], ['Gosto', 2], ['Adoro', 3]];

  // Jogo: os 15 pares possíveis entre os seis tipos, cada tipo aparece 5 vezes.
  var PARES = [
    ['R', '🪚', 'Construir uma mesa de madeira', 'A', '🎨', 'Pintar um mural numa parede'],
    ['I', '🌌', 'Estudar as estrelas e os planetas', 'S', '🫶', 'Ouvir e aconselhar uma pessoa'],
    ['E', '🤝', 'Negociar um contrato', 'C', '📊', 'Montar a folha de cálculo dos stocks'],
    ['R', '🌱', 'Tratar de uma horta', 'S', '🧒', 'Ajudar crianças nos trabalhos de casa'],
    ['A', '✍️', 'Escrever um livro', 'E', '🏪', 'Abrir uma loja tua'],
    ['I', '🦠', 'Descobrir a causa de uma doença', 'C', '🗂️', 'Organizar o arquivo de um hospital'],
    ['R', '🚜', 'Conduzir um trator ou uma grua', 'E', '💼', 'Convencer um cliente a comprar'],
    ['A', '📸', 'Fotografar um concerto', 'S', '🩺', 'Cuidar de um doente'],
    ['I', '🧩', 'Resolver um enigma difícil', 'E', '🎤', 'Apresentar uma ideia a uma plateia'],
    ['R', '☀️', 'Instalar painéis solares num telhado', 'C', '🧾', 'Pôr as contas de uma loja em dia'],
    ['S', '👩‍🏫', 'Ensinar uma turma', 'E', '📣', 'Liderar uma campanha'],
    ['A', '👗', 'Desenhar uma coleção de roupa', 'C', '🔎', 'Verificar faturas e encontrar erros'],
    ['R', '🔧', 'Arranjar o motor de uma mota', 'I', '🧪', 'Fazer uma experiência de química'],
    ['S', '🧓', 'Acompanhar idosos num lar', 'C', '📅', 'Fazer os horários de uma escola'],
    ['I', '💻', 'Perceber como funciona um programa', 'A', '🎸', 'Compor uma música']
  ];

  // ---------- perfil e afinidade ----------
  function ordem(v) { return [0, 1, 2, 3, 4, 5].sort(function (a, b) { return v[b] - v[a]; }); }
  function corr(a, b) {
    var ma = 0, mb = 0, i; for (i = 0; i < 6; i++) { ma += a[i] / 6; mb += b[i] / 6; }
    var n = 0, da = 0, db = 0; for (i = 0; i < 6; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) * (a[i] - ma); db += (b[i] - mb) * (b[i] - mb); }
    return da && db ? n / Math.sqrt(da * db) : 0;
  }
  // Afinidade (1/12/2026): metade é a FORMA (correlação entre o teu hexágono e o da profissão), metade é quanto
  // gostas dos TRÊS TIPOS PRINCIPAIS da profissão (o 1.º pesa 3, o 2.º 2, o 3.º 1; o teu tipo mais alto = 1, o mais baixo = 0).
  function gostoTipos(v, r) {
    var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v), q = ordem(r);
    if (mx === mn) return 0.5;
    return (3 * (v[q[0]] - mn) + 2 * (v[q[1]] - mn) + (v[q[2]] - mn)) / (6 * (mx - mn));
  }
  function afin(v, p) { return Math.round(Math.max(0, Math.min(100, 0.5 * (50 + 50 * corr(v, p.r)) + 50 * gostoTipos(v, p.r)))); }
  // porque é que esta profissão aparece: os tipos principais dela que também estão entre os teus três primeiros
  function porque(v, p) {
    var o = ordem(v).slice(0, 3), q = ordem(p.r).slice(0, 2), com = q.filter(function (t) { return o.indexOf(t) >= 0; });
    var nm = function (t) { return T[t].e + ' ' + T[t].n; };
    return '<span class="fi-porque">' + (com.length === 2 ? 'Pede ' + nm(q[0]) + ' e ' + nm(q[1]) + ', dois dos teus tipos mais fortes' :
      com.length ? 'Pede ' + nm(com[0]) + ', um dos teus tipos mais fortes' + (com[0] !== q[0] ? ', mas sobretudo ' + nm(q[0]) : '') : 'Pede sobretudo ' + nm(q[0]) + ': pouco a ver com os teus tipos') + '</span>';
  }
  function codigo(v) { var o = ordem(v); return T[o[0]].k + T[o[1]].k; }
  function cod2(v) { return v.map(function (x) { return Math.max(0, Math.min(9, Math.round(x))); }).join(''); }
  function lerCod(s) { return /^\d{6}$/.test(s || '') ? s.split('').map(Number) : null; }

  // ---------- gráfico (hexágono) ----------
  function hexagono(v, max, tam) {
    tam = tam || 260; var c = tam / 2, R = tam * 0.34, pts = [], eixos = '', rot = '';
    for (var i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 3, x = Math.cos(a), y = Math.sin(a), f = Math.max(0.06, v[i] / max);
      pts.push((c + x * R * f).toFixed(1) + ',' + (c + y * R * f).toFixed(1));
      eixos += '<line x1="' + c + '" y1="' + c + '" x2="' + (c + x * R).toFixed(1) + '" y2="' + (c + y * R).toFixed(1) + '"/>';
      rot += '<text x="' + (c + x * (R + 22)).toFixed(1) + '" y="' + (c + y * (R + 22) + 5).toFixed(1) + '" text-anchor="middle" fill="' + T[i].c + '">' + T[i].e + ' ' + T[i].k + '</text>';
    }
    var anel = function (f) { var s = []; for (var i = 0; i < 6; i++) { var a = -Math.PI / 2 + i * Math.PI / 3; s.push((c + Math.cos(a) * R * f).toFixed(1) + ',' + (c + Math.sin(a) * R * f).toFixed(1)); } return '<polygon class="anel" points="' + s.join(' ') + '"/>'; };
    return '<svg class="fi-hex" viewBox="0 0 ' + tam + ' ' + tam + '" role="img" aria-label="O teu perfil: ' + T.map(function (t, i) { return t.n + ' ' + Math.round(v[i] / max * 100) + '%'; }).join(', ') + '">' +
      anel(1) + anel(0.66) + anel(0.33) + '<g class="eixos">' + eixos + '</g><polygon class="forma" points="' + pts.join(' ') + '"/>' + rot + '</svg>';
  }

  // ---------- cartões de profissão ----------
  function cartao(p, pct, extra) {
    var o = ordem(p.r);
    return '<a class="fi-prof" href="' + esc(p.u) + '">' + (p.img ? '<img loading="lazy" src="' + esc(p.img) + '" alt="">' : '<span class="fi-sem"></span>') +
      '<span class="fi-pt">' + (pct != null ? '<i class="fi-pct" style="--p:' + pct + '" title="' + banda(pct) + '">' + pct + '%</i>' : '') + '<b>' + esc(p.n) + '</b><small>' + esc(p.d) + '</small>' +
      '<em>' + [o[0], o[1]].map(function (k) { return '<u style="--c:' + T[k].c + '">' + T[k].e + ' ' + esc(T[k].n) + '</u>'; }).join('') + '</em>' + (extra || '') + '</span></a>';
  }

  // ---------- resultado (teste e jogo) ----------
  // ---------- quadro para ler o resultado (fixo) ----------
  function banda(p) { return p >= 85 ? 'Muito parecida contigo' : p >= 70 ? 'Parecida contigo' : p >= 55 ? 'Algumas coisas em comum' : 'Pouco a ver contigo'; }
  function forca(v, max) {
    var s = v.map(function (x) { return x / max; }).sort(function (a, b) { return b - a; });
    if (s[0] < 0.35) return ['baixo', 'Quase tudo baixo', 'Disseste que não a quase tudo. Pode ser cansaço, ou ainda não encontraste o que te puxa. Experimenta outra ferramenta noutro dia.'];
    if (s[0] - s[5] < 0.2) return ['equil', 'Equilibrado', 'Os teus gostos estão espalhados. É normal, sobretudo antes dos 18 anos: vale a pena explorar várias áreas antes de fechar portas.'];
    if (s[1] - s[2] >= 0.12 && s[0] - s[5] >= 0.3) return ['def', 'Bem definido', 'Dois tipos ficam claramente à frente dos outros. As profissões do topo da lista são um bom sítio para começar.'];
    return ['meio', 'A meio', 'Há tipos à frente, mas sem grande distância. Olha para as profissões do topo e também para as seguintes.'];
  }
  function quadro(v, max) {
    var f = forca(v, max);
    return '<details class="fi-quadro"><summary>Como ler este resultado</summary><div class="fi-quadro-g">' +
      '<div><h4>As barras dos seis tipos</h4><p>100 % quer dizer que respondeste o máximo em tudo o que era desse tipo. Conta mais a <b>ordem</b> dos tipos do que o número.</p>' +
      '<p class="fi-forca fi-forca-' + f[0] + '"><b>O teu perfil: ' + f[1] + '.</b> ' + f[2] + '</p></div>' +
      '<div><h4>A percentagem das profissões</h4><ul class="fi-bandas"><li><i style="--p:92"></i><b>85 a 100 %</b> muito parecida contigo</li><li><i style="--p:77"></i><b>70 a 84 %</b> parecida</li><li><i style="--p:62"></i><b>55 a 69 %</b> algumas coisas em comum</li><li><i style="--p:40"></i><b>abaixo de 55 %</b> pouco a ver</li></ul>' +
      '<p>Compara a <b>forma</b> dos teus gostos com a dos gostos que a profissão pede. Não mede o jeito, as notas nem se há emprego.</p></div>' +
      '<div><h4>Quanto podes confiar</h4><p>Uma ferramenta sozinha é só uma pista. Faz duas ou três diferentes: se derem parecido, a pista é forte. Vê tudo junto em <a href="/interesses/resultados/">O meu painel</a>.</p></div>' +
      '</div></details>';
  }
  // todos os resultados ficam só neste aparelho: { ferramenta: { v: [0..9 x6], d: data } }
  function guarda(origem, v, max) {
    var base = origem.replace('-partilhado', ''), R = {};
    try { R = JSON.parse(lsGet('degrau-resultados') || '{}') || {}; } catch (e) {}
    var n = v.map(function (x) { return Math.max(0, Math.min(9, Math.round(x / max * 9))); });
    R[base] = { v: n, d: new Date().toISOString().slice(0, 10) };
    lsSet('degrau-resultados', JSON.stringify(R));
    lsSet('degrau-perfil', JSON.stringify({ v: n, o: base, d: R[base].d }));
    return Object.keys(R).length;
  }
  function resultado(app, v, max, origem, extra) {
    var feitas = origem.indexOf('partilhado') < 0 ? guarda(origem, v, max) : 0;
    conta('resultado-' + origem);
    var o = ordem(v), a = T[o[0]], b = T[o[1]], cod = cod2(v.map(function (x) { return x / max * 9; }));
    try { history.replaceState(null, '', '#r=' + cod); } catch (e) {}
    var h = '<div class="fi-res"><div class="fi-res-top"><div class="fi-res-hex">' + hexagono(v, max) + '</div><div class="fi-res-txt">' +
      '<p class="fi-k">O teu perfil</p><h2><span style="color:' + a.c + '">' + a.e + ' ' + esc(a.n) + '</span> <small>com</small> <span style="color:' + b.c + '">' + b.e + ' ' + esc(b.n) + '</span></h2>' +
      '<p>' + esc(a.d) + '</p><p>' + esc(b.d) + '</p>' +
      '<ul class="fi-barras">' + o.map(function (k) { var pc = Math.round(v[k] / max * 100); return '<li><span>' + T[k].e + ' ' + esc(T[k].n) + '</span><i style="--p:' + pc + '%;--c:' + T[k].c + '"></i><b>' + pc + '%</b></li>'; }).join('') + '</ul>' +
      '<p class="fi-acoes"><button type="button" class="btn" id="fi-partilha">Partilhar o resultado</button> <button type="button" class="ligacao" id="fi-denovo">Fazer de novo</button></p></div></div>' +
      quadro(v, max) + (extra || '') + como(origem) +
      (feitas ? '<a class="fi-painel-lig" href="/interesses/resultados/"><b>O meu painel</b><span>' + (feitas > 1 ? 'Já fizeste ' + feitas + ' ferramentas. Vê onde concordam e onde não.' : 'Fizeste 1 de 11 ferramentas. Faz mais duas para veres se dão o mesmo.') + '</span></a>' : '') +
      '<div id="fi-profs"></div><div class="fi-mais-int"><h3>Explora também no mapa</h3><p>' +
      uniq(a.int.concat(b.int)).map(function (i) { return '<a class="chip" href="/interesses/#' + i + '">' + esc(INT[i]) + '</a>'; }).join(' ') + '</p></div>' +
      (origem.indexOf('partilhado') >= 0 ? '<p class="fi-nota">Este é um resultado partilhado. <a href="' + location.pathname + '">Faz tu também</a>.</p>' : '<p class="fi-nota">Guardámos este resultado só neste aparelho (não vai para lado nenhum), para o mapa, o painel e as páginas de profissão te mostrarem o que é mais parecido contigo. <button type="button" class="ligacao" id="fi-apaga">Apagar tudo</button>. Os gostos mudam: volta a fazer daqui a uns meses.</p>') + '</div>';
    app.innerHTML = h;
    app.scrollIntoView({ behavior: 'smooth', block: 'start' });
    listaProfs(document.getElementById('fi-profs'), v);
    segPessoal(app.querySelector('.fi-res-top'), v);
    document.getElementById('fi-denovo').onclick = function () { var so = document.querySelector('section.seg:not(.fi-seg)'); if (so) so.hidden = false; try { history.replaceState(null, '', location.pathname); } catch (e) {} iniciar(); };
    var ap = document.getElementById('fi-apaga'); if (ap) ap.onclick = function () { lsSet('degrau-perfil', null); lsSet('degrau-resultados', null); this.parentNode.textContent = 'Apagado. Este aparelho já não guarda o teu resultado.'; };
    document.getElementById('fi-partilha').onclick = function () {
      var url = location.origin + location.pathname + '#r=' + cod, t = 'O meu perfil no Degrau: ' + a.n + ' com ' + b.n;
      if (navigator.share) navigator.share({ title: t, url: url }).catch(function () {});
      else { try { navigator.clipboard.writeText(url); this.textContent = 'Ligação copiada'; } catch (e) { prompt('Copia esta ligação:', url); } }
      conta('partilha');
    };
  }
  // «Como chegámos a este resultado»: o método de cada ferramenta, em linguagem simples (textos em metodos.js)
  var COMO_PROF = '<b>As profissões.</b> Cada uma das 301 profissões tem um perfil nos mesmos seis tipos (dados O*NET 30.2, dos Estados Unidos, ligados às profissões portuguesas pelo código ISCO). A percentagem junta duas coisas em partes iguais: se a <b>forma</b> do teu hexágono se parece com a da profissão, e quanto gostas dos <b>três tipos principais</b> que ela pede (o primeiro conta mais). Por baixo de cada cartão dizemos porque aparece.';
  var COMO_REP = '<b>Porque é que algumas perguntas se repetem?</b> Todas as ferramentas medem os mesmos seis tipos, de maneiras diferentes, para veres se dão o mesmo. O teste, o teste completo e o teste que se adapta tiram frases do mesmo banco de 126 atividades; agora cada um prefere as que ainda não te mostrou neste aparelho.';
  function como(origem) {
    var b = origem.replace('-partilhado', ''), f = ((window.DegrauM || {}).lista || []).filter(function (x) { return x.k === b; })[0];
    if (!f || !f.como) return '';
    return '<details class="fi-quadro fi-como"><summary>Como chegámos a este resultado</summary><div class="fi-como-t"><p><b>Esta ferramenta.</b> ' + f.como + '</p><p>' + COMO_PROF + '</p><p>' + COMO_REP + '</p></div></details>';
  }
  // «E agora?» logo a seguir ao resumo, com ligações feitas para o teu resultado.
  // A secção fixa da página (para quem não tem JavaScript) fica escondida enquanto esta estiver à vista.
  function segPessoal(depois, v, op) {
    var orig = document.querySelector('section.seg:not(.fi-seg)'); if (!orig || !depois) return;
    var velho = document.querySelector('section.fi-seg'); if (velho) velho.parentNode.removeChild(velho);
    op = op || {};
    var s = orig.cloneNode(true), o = ordem(v), a = T[o[0]], b = T[o[1]], cod = o.slice(0, 3).map(function (t) { return T[t].k; }).join('');
    s.classList.add('fi-seg'); s.removeAttribute('aria-labelledby'); s.setAttribute('aria-label', 'E agora?');
    var h2 = s.querySelector('h2'); if (h2) h2.removeAttribute('id');
    var R = {}; try { R = JSON.parse(lsGet('degrau-resultados') || '{}') || {}; } catch (e) {}
    var L = ((window.DegrauM || {}).lista || []), falta = L.filter(function (f) { return f.g === 'i' && !R[f.k]; })[0];
    var ia = a.int[0], ib = b.int.filter(function (x) { return x !== ia; })[0];
    var c1 = op.painel && (!falta || op.ki >= 3) && op.cmp ? ['/interesses/comparar/?a=' + encodeURIComponent(op.cmp[0]) + '&b=' + encodeURIComponent(op.cmp[1]), 'Compara as duas do topo', 'Lado a lado: o que se faz, o perfil que pedem e os caminhos até lá.'] :
      falta ? [falta.u, 'Confirma com outra ferramenta', 'Faz «' + falta.n + '» (' + falta.t + '). Se der parecido, a pista fica forte.'] :
      ['/interesses/resultados/', 'Vê tudo junto', 'O meu painel junta as ferramentas e mostra onde concordam.'];
    var cs = [c1,
      ['#' + (op.painel ? 'fp-profs' : 'fi-profs'), 'Vê as profissões do teu perfil', 'Ordenadas pelo teu código ' + cod + ', com o porquê de cada uma.'],
      ['/interesses/#' + ia, 'Vê o que podes estudar', 'Cursos de ' + INT[ia] + (ib ? ' e de ' + INT[ib] : '') + ', do curso grátis à licenciatura.'],
      ['#quem-orienta', 'Fala com quem orienta', 'Psicólogo da escola, Centro Qualifica ou IEFP perto de ti. É gratuito.']];
    s.querySelectorAll('ol > li > a').forEach(function (el, k) {
      if (!cs[k]) return; el.setAttribute('href', cs[k][0]);
      var bb = el.querySelector('b'), sp = el.querySelector('span'); if (bb) bb.textContent = cs[k][1]; if (sp) sp.textContent = cs[k][2];
    });
    orig.hidden = true;
    depois.insertAdjacentElement('afterend', s);
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function listaProfs(box, v) {
    box.innerHTML = '<p class="fi-load">A procurar profissões parecidas contigo…</p>';
    get('profissoes').then(function (d) {
      var P = d.p.map(function (p) { return { p: p, a: afin(v, p) }; }).sort(function (x, y) { return y.a - x.a; });
      var filtro = 'todas', mostra = 12;
      function desenha() {
        var L = P.filter(function (x) { return filtro === 'todas' || (filtro === 'sem' ? x.p.cp > 0 || x.p.g.some(function (g) { return /nível [2-5]|9\.º|12\.º/i.test(g[0]); }) : x.p.cs > 0); });
        var top = L.slice(0, mostra), fams = {};
        top.forEach(function (x) { fams[x.p.fs] = 1; });
        box.innerHTML = '<h3>As profissões mais parecidas contigo</h3><p class="hint">A percentagem compara o teu perfil com os gostos que cada profissão pede (dados de interesses do O*NET): conta a forma do teu hexágono e se gostas dos tipos principais da profissão. Não diz se és bom nela, nem se há emprego: é uma pista para explorar.</p>' +
          '<p class="fi-filtros" role="group" aria-label="Filtrar">' + [['todas', 'Todas'], ['sem', 'Com curso profissional ou CTeSP'], ['sup', 'Com licenciatura']].map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</p>' +
          '<div class="fi-grelha">' + top.map(function (x) { return cartao(x.p, x.a, porque(v, x.p)); }).join('') + '</div>' +
          '<p class="fi-acoes">' + (L.length > mostra ? '<button type="button" class="btn" id="fi-ver">Ver mais ' + Math.min(12, L.length - mostra) + '</button> ' : '') +
          '<button type="button" class="btn fi-surp" id="fi-surp">🎲 Surpreende-me</button> ' +
          (top.length > 1 ? '<a class="ligacao" href="/interesses/comparar/?a=' + encodeURIComponent(top[0].p.u) + '&b=' + encodeURIComponent(top[1].p.u) + '">Comparar as duas primeiras</a>' : '') + '</p><div id="fi-surp-box"></div>';
        box.querySelectorAll('.fi-filtros button').forEach(function (b) { b.onclick = function () { filtro = b.dataset.f; mostra = 12; desenha(); }; });
        var vm = document.getElementById('fi-ver'); if (vm) vm.onclick = function () { mostra += 12; desenha(); };
        document.getElementById('fi-surp').onclick = function () {
          var cand = L.slice(mostra, 60).filter(function (x) { return !fams[x.p.fs]; });
          if (!cand.length) cand = L.slice(mostra, 60);
          var x = cand[Math.floor(Math.random() * cand.length)];
          if (x) document.getElementById('fi-surp-box').innerHTML = '<p class="fi-k">Talvez não conhecesses esta</p><div class="fi-grelha fi-um">' + cartao(x.p, x.a) + '</div>';
          conta('surpreende');
        };
      }
      desenha();
    });
  }

  // ---------- teste ----------
  function teste(app) {
    var resp = [], i = 0; PERG = sorteia(7);
    function passo() {
      if (i >= PERG.length) {
        var v = [0, 0, 0, 0, 0, 0]; PERG.forEach(function (q, k) { v['RIASEC'.indexOf(q.t)] += resp[k]; });
        return resultado(app, v, 21, 'teste');
      }
      var q = PERG[i];
      app.innerHTML = '<div class="fi-q"><div class="fi-prog" aria-hidden="true"><i style="width:' + (i / PERG.length * 100) + '%"></i></div>' +
        '<p class="fi-k">' + (i + 1) + ' de ' + PERG.length + (i > 0 ? ' · <button type="button" class="ligacao" id="fi-volta">← voltar</button>' : '') + '</p>' +
        '<p class="fi-gost">Gostavas de…</p><h2 class="fi-frase">' + esc(q.f) + '?</h2>' +
        '<div class="fi-resp" role="group" aria-label="A tua resposta">' + RESP.map(function (r) { return '<button type="button" data-v="' + r[1] + '"' + (resp[i] === r[1] ? ' aria-pressed="true"' : '') + '>' + r[0] + '</button>'; }).join('') + '</div>' +
        '<p class="hint">Não penses se sabes fazer ou se dá dinheiro. Só se gostavas.</p></div>';
      app.querySelectorAll('.fi-resp button').forEach(function (b) { b.onclick = function () { resp[i] = +b.dataset.v; b.classList.add('on'); i++; setTimeout(passo, 160); }; });
      var vb = document.getElementById('fi-volta'); if (vb) vb.onclick = function () { i--; passo(); };
      var bt = app.querySelector('.fi-resp button'); if (bt && i > 0) bt.focus({ preventScroll: true });
    }
    app.innerHTML = '<div class="fi-ini"><p>Para cada frase, diz se <b>gostavas</b> de fazer aquilo. Não há respostas certas nem erradas.</p><button type="button" class="btn fi-grande" id="fi-go">Começar</button></div>';
    document.getElementById('fi-go').onclick = function () { conta('teste-inicio'); passo(); };
  }

  // ---------- jogo ----------
  function jogo(app) {
    var ord = PARES.slice().sort(function () { return Math.random() - 0.5; }), i = 0, v = [0, 0, 0, 0, 0, 0];
    function passo() {
      if (i >= ord.length) return resultado(app, v, 5, 'jogo');
      var p = ord[i], lados = Math.random() < 0.5 ? [[p[0], p[1], p[2]], [p[3], p[4], p[5]]] : [[p[3], p[4], p[5]], [p[0], p[1], p[2]]];
      app.innerHTML = '<div class="fi-q"><div class="fi-prog" aria-hidden="true"><i style="width:' + (i / ord.length * 100) + '%"></i></div><p class="fi-k">' + (i + 1) + ' de ' + ord.length + '</p>' +
        '<div class="fi-par">' + lados.map(function (l, k) { return (k ? '<span class="fi-ou">ou</span>' : '') + '<button type="button" class="fi-carta" data-t="' + l[0] + '"><span>' + l[1] + '</span>' + esc(l[2]) + '</button>'; }).join('') + '</div></div>';
      app.querySelectorAll('.fi-carta').forEach(function (b) {
        b.onclick = function () { v['RIASEC'.indexOf(b.dataset.t)]++; b.classList.add('on'); app.querySelector('.fi-par').classList.add('foi'); i++; setTimeout(passo, 260); };
      });
    }
    app.innerHTML = '<div class="fi-ini"><p>Vão aparecer duas atividades de cada vez. Toca na que <b>preferias</b> fazer.</p><button type="button" class="btn fi-grande" id="fi-go">Jogar</button></div>';
    document.getElementById('fi-go').onclick = function () { conta('jogo-inicio'); passo(); };
  }

  // ---------- comparador ----------
  function comparar(app) {
    get('profissoes').then(function (d) {
      var P = d.p, porU = {}; P.forEach(function (p) { porU[p.u] = p; });
      var q = new URLSearchParams(location.search), sel = [porU[q.get('a')] || null, porU[q.get('b')] || null];
      var dl = '<datalist id="fi-dl">' + P.map(function (p) { return '<option value="' + esc(p.n) + '">'; }).join('') + '</datalist>';
      app.innerHTML = '<div class="fi-cmp-esc">' + [0, 1].map(function (k) { return '<label>Profissão ' + (k + 1) + '<input list="fi-dl" data-k="' + k + '" placeholder="Escreve: enfermeiro, eletricista…" value="' + esc(sel[k] ? sel[k].n : '') + '"></label>'; }).join('') + dl + '</div><div id="fi-cmp"></div>';
      app.querySelectorAll('.fi-cmp-esc input').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var n = norm(inp.value), p = P.filter(function (x) { return norm(x.n) === n; })[0] || P.filter(function (x) { return norm(x.n).indexOf(n) >= 0; })[0];
          if (p) { sel[+inp.dataset.k] = p; inp.value = p.n; desenha(); conta('comparar'); }
        });
      });
      function col(p, outro) {
        if (!p) return '<div class="fi-col fi-vaz"><p>Escolhe uma profissão em cima.</p></div>';
        var o = ordem(p.r), viz = P.filter(function (x) { return x !== p && x !== outro; }).map(function (x) { return { p: x, c: corr(p.r, x.r) }; }).sort(function (a, b) { return b.c - a.c; }).slice(0, 3);
        return '<div class="fi-col">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '') + '<h2><a href="' + esc(p.u) + '">' + esc(p.n) + '</a></h2><p>' + esc(p.d) + '</p><p class="hint">' + esc(p.f) + ' › ' + esc(p.s) + '</p>' +
          '<h3>Que gostos pede</h3><ul class="fi-barras">' + o.map(function (k) { var pc = Math.round((p.r[k] - 1) / 6 * 100); return '<li><span>' + T[k].e + ' ' + esc(T[k].n) + '</span><i style="--p:' + pc + '%;--c:' + T[k].c + '"></i><b>' + pc + '%</b></li>'; }).join('') + '</ul>' +
          (p.e ? '<p class="hint">Perfil estimado a partir de profissões do mesmo tipo de trabalho.</p>' : '') +
          '<h3>Como lá chegar</h3><ul class="fi-deg">' + (p.g.length ? p.g.map(function (g) { return '<li><b>' + g[1] + '</b> ' + esc(g[0]) + '</li>'; }).join('') : '<li>Vê os caminhos na página da profissão.</li>') + '</ul>' +
          '<p><a class="btn" href="' + esc(p.u) + '">Ver tudo sobre ' + esc(p.n.toLowerCase()) + '</a></p>' +
          '<h3>Parecidas</h3><p>' + viz.map(function (x) { return '<a class="chip" href="?a=' + encodeURIComponent(p.u) + '&b=' + encodeURIComponent(x.p.u) + '">' + esc(x.p.n) + '</a>'; }).join(' ') + '</p></div>';
      }
      function desenha() {
        var box = document.getElementById('fi-cmp'), a = sel[0], b = sel[1], h = '';
        if (a && b) {
          var oa = ordem(a.r).slice(0, 2), ob = ordem(b.r).slice(0, 2), comum = oa.filter(function (k) { return ob.indexOf(k) >= 0; }), c = Math.round(50 + 50 * corr(a.r, b.r));
          h += '<p class="fi-cmp-res"><b>' + c + '% parecidas</b> nos gostos que pedem. ' + (comum.length ? 'As duas pedem sobretudo <b>' + comum.map(function (k) { return T[k].n; }).join('</b> e <b>') + '</b>.' : 'Pedem gostos diferentes: ' + esc(a.n) + ' é mais <b>' + T[oa[0]].n + '</b>, ' + esc(b.n) + ' é mais <b>' + T[ob[0]].n + '</b>.') + '</p>';
          var per = lerCod((JSON.parse(lsGet('degrau-perfil') || '{}').v || []).join(''));
          if (per) h += '<p class="hint">Com o teu perfil: ' + esc(a.n) + ' ' + afin(per, a) + '%, ' + esc(b.n) + ' ' + afin(per, b) + '%.</p>';
          try { history.replaceState(null, '', '?a=' + encodeURIComponent(a.u) + '&b=' + encodeURIComponent(b.u)); } catch (e) {}
        }
        box.innerHTML = h + '<div class="fi-cols">' + col(a, b) + col(b, a) + '</div>';
      }
      desenha();
    });
  }

  // ---------- mapa: bloco vivo ----------
  function vivo(box) {
    var per = null; try { per = lerCod((JSON.parse(lsGet('degrau-perfil') || '{}').v || []).join('')); } catch (e) {}
    function inicio() {
      if (!per) { box.innerHTML = ''; return; }
      get('profissoes').then(function (d) {
        var top = d.p.map(function (p) { return { p: p, a: afin(per, p) }; }).sort(function (x, y) { return y.a - x.a; }).slice(0, 4), o = ordem(per);
        box.innerHTML = '<div class="fi-vivo-c"><p class="fi-k">Com o teu perfil (' + T[o[0]].e + ' ' + esc(T[o[0]].n) + ' com ' + T[o[1]].e + ' ' + esc(T[o[1]].n) + ')</p><div class="fi-grelha fi-mini">' + top.map(function (x) { return cartao(x.p, x.a); }).join('') + '</div>' +
          '<p class="hint">No mapa, os interesses com mais a ver contigo: ' + uniq(T[o[0]].int.concat(T[o[1]].int)).slice(0, 4).map(function (i) { return '<a href="#' + i + '" data-int="' + i + '">' + esc(INT[i]) + '</a>'; }).join(', ') + '.</p></div>';
        ligaInt();
      });
    }
    function ligaInt() {
      box.querySelectorAll('[data-int]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var b = [].filter.call(document.querySelectorAll('#chips button'), function (x) { return norm(x.textContent) === norm(INT[a.dataset.int]); })[0]; if (b) b.click(); }; });
    }
    document.addEventListener('degrau:interesse', function (ev) {
      if (!ev.detail) return inicio();
      var id = ev.detail.id;
      get('profissoes').then(function (d) {
        var L = d.p.filter(function (p) { return p.i.indexOf(id) >= 0; }).map(function (p) { return { p: p, a: per ? afin(per, p) : null }; });
        L.sort(function (x, y) { return per ? y.a - x.a : (y.p.cs + y.p.cp) - (x.p.cs + x.p.cp); });
        var tipos = T.filter(function (t) { return t.int.indexOf(id) >= 0; }), mostra = 8;
        function des() {
          box.innerHTML = '<div class="fi-vivo-c"><h2>Profissões em «' + esc(ev.detail.n) + '» <small>' + L.length + '</small></h2>' +
            '<p class="hint">' + (per ? 'Ordenadas pelas mais parecidas contigo.' : 'Queres vê-las ordenadas pelas mais parecidas contigo? <a href="/interesses/isto-ou-aquilo/">Joga 1 minuto</a> ou <a href="/interesses/teste/">faz o teste</a>.') +
            (tipos.length ? ' Combina com quem é ' + tipos.map(function (t) { return t.e + ' <b>' + esc(t.n) + '</b>'; }).join(' ou ') + '.' : '') + '</p>' +
            '<div class="fi-grelha fi-mini">' + L.slice(0, mostra).map(function (x) { return cartao(x.p, x.a); }).join('') + '</div>' +
            (L.length > mostra ? '<p><button type="button" class="btn" id="fi-vmais">Ver mais ' + Math.min(8, L.length - mostra) + '</button></p>' : '') +
            '<p class="hint">Em baixo: tudo o que podes aprender neste interesse, degrau a degrau.</p></div>';
          var b = document.getElementById('fi-vmais'); if (b) b.onclick = function () { mostra += 8; des(); };
        }
        des();
      });
    });
    inicio();
  }

  // ---------- fala com quem orienta ----------
  function orienta(box) {
    get('orienta').then(function (O) {
      var C = O.concelhos, nomes = Object.keys(C).map(function (k) { return [k, C[k][0]]; });
      var cur = lsGet('degrau-concelho'); if (!C[cur]) cur = null;
      box.innerHTML = '<h2 id="fo-t">Fala com quem orienta</h2><p class="lead">Um teste dá-te pistas. Uma conversa com um profissional ajuda-te a decidir. É grátis.</p>' +
        '<label class="fo-l">O teu concelho <input id="fo-c" list="fo-dl" placeholder="Escreve o teu concelho" value="' + esc(cur ? C[cur][0] : '') + '" autocomplete="off"></label>' +
        '<datalist id="fo-dl">' + nomes.map(function (n) { return '<option value="' + esc(n[1]) + '">'; }).join('') + '</datalist><div id="fo-r"></div>';
      var inp = document.getElementById('fo-c');
      function escolhe() {
        var n = norm(inp.value).trim(); if (!n) return;
        var k = nomes.filter(function (x) { return norm(x[1]) === n; })[0] || nomes.filter(function (x) { return norm(x[1]).indexOf(n) === 0; })[0];
        if (k) { cur = k[0]; inp.value = k[1]; lsSet('degrau-concelho', cur); des(); conta('orienta'); }
      }
      inp.addEventListener('change', escolhe);
      function tel(t) { return t ? '<a href="tel:' + esc(t.replace(/\s/g, '')) + '">' + esc(t) + '</a>' : ''; }
      function mail(m) { return m ? '<a href="mailto:' + esc(m) + '">' + esc(m) + '</a>' : ''; }
      function des() {
        var r = document.getElementById('fo-r');
        if (!cur) {
          r.innerHTML = '<div class="fo-g">' + bloco('escola', '🏫', 'Na tua escola', 'Todos os agrupamentos públicos têm um Serviço de Psicologia e Orientação (SPO), com psicólogos. Pede na secretaria ou ao teu diretor de turma.', '') +
            bloco('cq', '🧭', 'Centros Qualifica', 'Para adultos e jovens que já não estão na escola: orientação, cursos e reconhecimento do que já sabes.', '<a href="/centros-qualifica/">Ver todos os Centros Qualifica</a>') +
            bloco('iefp', '💼', 'IEFP', 'Orientação para o emprego e a formação, sobretudo para quem procura trabalho.', '<a href="/servicos-de-emprego/">Ver os serviços de emprego</a>') +
            bloco('sup', '🎓', 'No ensino superior', 'As universidades e politécnicos têm gabinetes de apoio ao estudante e de carreiras.', '<a href="/ja-estou-no-superior/">Já estou no superior</a>') + '</div>';
          return;
        }
        var c = C[cur], dist = c[1];
        var cq = O.cq.filter(function (x) { return x[2] === cur; }), cqD = false;
        if (!cq.length) { cqD = true; cq = O.cq.filter(function (x) { return C[x[2]] && C[x[2]][1] === dist; }); }
        var se = O.se.filter(function (x) { return x[5].indexOf(cur) >= 0; }).sort(function (a, b) { return a[4] === b[4] ? 0 : a[4] === 'emprego' ? -1 : 1; }), seD = false;
        if (!se.length) { seD = true; se = O.se.filter(function (x) { return x[8].indexOf(dist) >= 0; }); }
        var ies = O.ies.filter(function (x) { return x[2] === dist; });
        var lcq = cq.slice(0, 6).map(function (x) { return '<li><a href="' + esc(x[1]) + '">' + esc(x[0]) + '</a>' + (cqD ? ' <small>' + esc(C[x[2]][0]) + '</small>' : '') + '<br>' + [tel(x[3]), mail(x[4])].filter(Boolean).join(' · ') + '</li>'; }).join('');
        var lse = se.slice(0, 4).map(function (x) { return '<li>' + (x[3] ? '<a href="' + esc(x[3]) + '" rel="noopener" target="_blank">' + esc(x[0]) + '</a>' : esc(x[0])) + '<br><small>' + esc([x[6], x[7]].filter(Boolean).join(', ')) + '</small><br>' + [tel(x[1]), mail(x[2])].filter(Boolean).join(' · ') + '</li>'; }).join('');
        r.innerHTML = '<div class="fo-g">' +
          bloco('escola', '🏫', 'Na tua escola', 'Se andas na escola, fala com o psicólogo do SPO (Serviço de Psicologia e Orientação) do teu agrupamento. Pede na secretaria ou ao diretor de turma. Os pais também podem pedir.',
            c[5] ? '<a href="/escolas/' + esc(cur) + '/">As ' + c[2] + ' escolas de ' + esc(c[0]) + '</a>' : '') +
          bloco('cq', '🧭', 'Centros Qualifica' + (cqD ? ' no distrito' : ' em ' + esc(c[0])), 'Para adultos e jovens que já não estão na escola: orientação, cursos e reconhecimento do que já sabes.', lcq ? '<ul>' + lcq + '</ul>' + (cq.length > 6 ? '<a href="/centros-qualifica/">Ver os ' + cq.length + '</a>' : '') : '<a href="/centros-qualifica/">Ver todos</a>') +
          bloco('iefp', '💼', 'Serviço de emprego' + (seD ? ' na região' : ''), 'Orientação para o emprego e a formação, sobretudo para quem procura trabalho ou o primeiro emprego.', lse ? '<ul>' + lse + '</ul>' : '<a href="/servicos-de-emprego/">Ver os serviços</a>') +
          bloco('sup', '🎓', 'Ensino superior' + (dist ? ' no distrito de ' + esc(dist) : ''), 'Se já estudas no superior, procura o gabinete de apoio ao estudante ou de carreiras da tua instituição.', ies.length ? '<ul class="fo-ies">' + ies.slice(0, 8).map(function (x) { return '<li><a href="' + esc(x[1]) + '">' + esc(x[0]) + '</a></li>'; }).join('') + '</ul>' + (ies.length > 8 ? '<small>e mais ' + (ies.length - 8) + '</small>' : '') : '<a href="/ja-estou-no-superior/">Já estou no superior</a>') +
          '</div><p class="hint">Contactos das listas oficiais (ANQEP, IEFP e serviços regionais, DGES). Se algum estiver errado, <a href="#" class="fo-rep">diz-nos</a>.</p>';
        var rp = r.querySelector('.fo-rep'); if (rp) rp.onclick = function (e) { e.preventDefault(); var b = document.querySelector('.prox-reportar'); if (b) b.click(); };
      }
      function bloco(cl, ic, t, d, x) { return '<div class="fo-b fo-' + cl + '"><h3><span>' + ic + '</span>' + t + '</h3><p>' + d + '</p>' + (x ? '<div class="fo-x">' + x + '</div>' : '') + '</div>'; }
      des();
    });
  }

  // ---------- arranque ----------
  var app = document.getElementById('fi-app'), modo = app && app.dataset.modo, M = window.DegrauM || {};
  // métodos novos (metodos.js) recebem estas peças
  var API = { T: T, INT: INT, FR: FR, esc: esc, get: get, conta: conta, lsGet: lsGet, lsSet: lsSet, baralha: baralha, sorteia: sorteia, ordem: ordem, corr: corr, afin: afin, porque: porque, segPessoal: segPessoal, frescas: frescas, marcaVistas: marcaVistas, COMO_PROF: COMO_PROF, COMO_REP: COMO_REP,
    hexagono: hexagono, cartao: cartao, banda: banda, forca: forca, quadro: quadro, resultado: function (a, v, m, o, x) { resultado(a, v, m, o, x); }, uniq: uniq };
  window.DegrauFI = API;
  function iniciar() { if (modo === 'teste') teste(app); else if (modo === 'jogo') jogo(app); else if (M[modo]) M[modo](app, API); }
  if (app) {
    if (modo === 'comparar') comparar(app);
    else if (modo === 'painel') { if (M.painel) M.painel(app, API); }
    else {
      var r = (location.hash.match(/^#r=(\d{6})$/) || [])[1];
      if (r) resultado(app, lerCod(r), 9, (modo === 'jogo' ? 'jogo' : modo) + '-partilhado'); else iniciar();
    }
  }
  var v = document.getElementById('vivo'); if (v) vivo(v);
  var f = document.getElementById('fo'); if (f) orienta(f);
})();
