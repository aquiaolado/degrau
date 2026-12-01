// Outras formas de medir os mesmos seis tipos (30/11/2026, thread «Recriar os métodos de orientação de outros países»).
// Cada ferramenta recria o MÉTODO de uma referência estrangeira, com perguntas escritas de raiz pelo Degrau
// (as originais têm licença ou são comerciais). Corre antes de ferramentas.js, que chama DegrauM[modo](app, API).
// Inclui «O meu painel» (/interesses/resultados/), que compara os resultados guardados só neste aparelho.
(function () {
  'use strict';
  var M = window.DegrauM = window.DegrauM || {};
  var K = 'RIASEC'.split('');

  // ---------- catálogo das ferramentas (também usado pelo painel) ----------
  // g: i = interesses (devem dar parecido), t = como gostas de trabalhar, c = capacidades (complementam)
  var F = [
    { k: 'teste', u: '/interesses/teste/', n: 'O que te dá gosto fazer?', m: '42 frases «Gostavas de…?», 4 respostas', ref: 'Modelo de Holland, como o Self-Directed Search', g: 'i', t: '5 min' },
    { k: 'jogo', u: '/interesses/isto-ou-aquilo/', n: 'Isto ou aquilo', m: 'Escolha forçada entre 15 pares', ref: 'Escolha forçada usada em vários testes', g: 'i', t: '1 min' },
    { k: 'longo', u: '/interesses/teste-completo/', n: 'Teste completo', m: '60 atividades: gosto, não sei, não gosto', ref: 'O*NET Interest Profiler (Estados Unidos)', g: 'i', t: '8 min' },
    { k: 'curto', u: '/interesses/como-es/', n: 'Como és?', m: '24 frases sobre ti, escala de 1 a 5', ref: 'Career Key e IPIP (Estados Unidos)', g: 'i', t: '3 min' },
    { k: 'cartas', u: '/interesses/cartas-de-profissoes/', n: 'Cartas de profissões', m: '30 profissões com fotografia: gosto ou não', ref: 'CareerPortal (Irlanda) e jogos de cartas dos orientadores', g: 'i', t: '4 min' },
    { k: 'dia', u: '/interesses/um-dia/', n: 'Um dia de trabalho', m: 'Escolhes o que fazes em 8 momentos do dia', ref: 'Jogos de situações da ONISEP (França)', g: 'i', t: '2 min' },
    { k: 'adapta', u: '/interesses/teste-que-se-adapta/', n: 'Teste que se adapta', m: 'As perguntas seguintes dependem das tuas respostas', ref: 'Testes adaptativos como o CareerExplorer', g: 'i', t: '4 min' },
    { k: 'trabalhar', u: '/interesses/como-gostas-de-trabalhar/', n: 'Como gostas de trabalhar?', m: '24 afirmações: concordo ou discordo', ref: 'Avaliação do National Careers Service (Inglaterra)', g: 't', t: '3 min' },
    { k: 'cursores', u: '/interesses/onde-gostas-de-trabalhar/', n: 'Onde gostas de trabalhar?', m: '8 cursores entre dois extremos', ref: 'Quizzes do Job Bank (Canadá)', g: 't', t: '1 min' },
    { k: 'forcas', u: '/interesses/as-minhas-forcas/', n: 'As minhas forças', m: 'Escolhes o que fazes bem', ref: 'My World of Work (Escócia)', g: 'c', t: '2 min' },
    { k: 'gosto-e-jeito', u: '/interesses/gosto-e-jeito/', n: 'Gosto e jeito', m: 'Áreas de que gostas + o jeito que achas que tens', ref: 'Check-U da Agência Federal de Emprego (Alemanha)', g: 'c', t: '3 min' }
  ];
  // Como cada ferramenta chega ao resultado (aparece em «Como chegámos a este resultado» e no painel)
  var COMO = {
    teste: 'Cada frase é de um dos seis tipos: 7 de cada, tiradas à sorte de um banco de 126 atividades. Nada vale 0, Pouco 1, Gosto 2 e Adoro 3. Somamos os pontos de cada tipo: o máximo é 21. A percentagem é a tua soma a dividir por 21.',
    jogo: 'Cada par põe frente a frente duas atividades de tipos diferentes e a que escolhes dá 1 ponto ao tipo dela. Cada tipo aparece 5 vezes, por isso o máximo é 5. Como tens sempre de escolher, mostra o que preferes mesmo quando gostas das duas.',
    longo: '60 atividades, 10 de cada tipo, do mesmo banco do teste (primeiro saem as que ainda não viste). Não gosto vale 0, Não sei 1 e Gosto 2. Somamos por tipo: o máximo é 20.',
    curto: 'Aqui não são atividades: são 24 frases sobre a tua maneira de ser, 4 de cada tipo. A escala de 1 a 5 conta de 0 a 4 e somamos por tipo: o máximo é 16. Mede como te vês.',
    cartas: '30 profissões reais, 5 de cada tipo. Cada profissão tem um perfil nos seis tipos (O*NET). Quando dizes Gosto, somamos ao teu o perfil dela (os tipos em que fica acima da sua média sobem, os outros descem); Não sei soma um quarto; Não tira metade. No fim, o tipo mais baixo passa a ser o ponto de partida da escala.',
    dia: '8 momentos de um dia, cada um com 3 opções de tipos diferentes. Cada escolha dá 1 ponto ao tipo da opção. Cada tipo aparece 4 vezes, por isso o máximo é 4.',
    adapta: 'Primeiro 12 frases (2 de cada tipo). Depois mais 9: 2 de cada um dos três tipos que ficaram à frente e 1 de cada um dos outros. No fim, 3 duelos entre os teus três primeiros. O resultado é a média das tuas respostas em cada tipo (Nada 0 a Adoro 3), mais meio ponto por cada duelo ganho.',
    trabalhar: '24 afirmações sobre como queres que seja o teu trabalho, 4 de cada tipo. Discordo vale 0, Não sei 1 e Concordo 2: o máximo é 8. Mede o ambiente de que gostas, por isso no painel conta metade.',
    cursores: 'Cada cursor tem dois lados e cada lado está ligado a um ou dois tipos (por exemplo, «Ao ar livre» é Prático). Puxar para um lado dá até 2 pontos aos tipos desse lado; deixar no meio dá meio ponto aos dois. No painel conta metade.',
    forcas: 'Escolhes até 10 coisas que fazes bem. Cada uma pertence a um tipo e vale 1 ponto (todos os tipos começam com 0,3, para nenhum ficar a zero). Mede o jeito que achas que tens, não o gosto, por isso no painel conta metade.',
    'gosto-e-jeito': 'Parte 1: cada área de que gostas dá pontos aos tipos ligados a ela (Gosto muito 2, Mais ou menos 1). Parte 2: o jeito, de 1 a 5, em seis coisas, uma por tipo. O resultado é o gosto multiplicado por (0,4 + 0,6 × jeito): o jeito reforça o gosto, mas não o cria. No painel conta metade.'
  };
  F.forEach(function (f) { f.como = COMO[f.k]; });
  var FK = {}; F.forEach(function (f) { FK[f.k] = f; });
  M.lista = F;

  function bar(A, sel, n) { return '<div class="fi-prog" aria-hidden="true"><i style="width:' + (sel / n * 100) + '%"></i></div><p class="fi-k">' + (sel + 1) + ' de ' + n + '</p>'; }
  function inicio(app, A, texto, botao, ev, fn) {
    app.innerHTML = '<div class="fi-ini"><p>' + texto + '</p><button type="button" class="btn fi-grande" id="fi-go">' + (botao || 'Começar') + '</button></div>';
    document.getElementById('fi-go').onclick = function () { A.conta(ev + '-inicio'); fn(); };
  }
  // pergunta com várias respostas (frases)
  function perguntas(app, A, itens, resp, titulo, dica, fim) {
    var r = [], i = 0;
    function passo() {
      if (i >= itens.length) return fim(r);
      var q = itens[i];
      app.innerHTML = '<div class="fi-q">' + bar(A, i, itens.length).replace('</p>', (i > 0 ? ' · <button type="button" class="ligacao" id="fi-volta">← voltar</button>' : '') + '</p>') +
        (titulo ? '<p class="fi-gost">' + titulo + '</p>' : '') + '<h2 class="fi-frase">' + A.esc(q.f) + (titulo && /…$/.test(titulo) ? '?' : '') + '</h2>' +
        '<div class="fi-resp fi-resp' + resp.length + '" role="group" aria-label="A tua resposta">' + resp.map(function (x) { return '<button type="button" data-v="' + x[1] + '"' + (r[i] === x[1] ? ' aria-pressed="true"' : '') + '>' + x[0] + '</button>'; }).join('') + '</div>' +
        (dica ? '<p class="hint">' + dica + '</p>' : '') + '</div>';
      app.querySelectorAll('.fi-resp button').forEach(function (b) { b.onclick = function () { r[i] = +b.dataset.v; b.classList.add('on'); i++; setTimeout(passo, 150); }; });
      var vb = document.getElementById('fi-volta'); if (vb) vb.onclick = function () { i--; passo(); };
      var bt = app.querySelector('.fi-resp button'); if (bt && i > 0) bt.focus({ preventScroll: true });
    }
    passo();
  }
  function soma(itens, r) { var v = [0, 0, 0, 0, 0, 0]; itens.forEach(function (q, k) { v[K.indexOf(q.t)] += r[k] || 0; }); return v; }

  // ---------- 1. Teste completo (método do O*NET Interest Profiler: muitas atividades, 3 respostas) ----------
  M.longo = function (app, A) {
    inicio(app, A, 'Vão aparecer <b>60 atividades</b>, uma de cada vez. Diz se <b>gostavas</b> de as fazer num trabalho. Cada vez que voltas, saem atividades diferentes.', 'Começar', 'longo', function () {
      var itens = A.sorteia(10);
      perguntas(app, A, itens, [['Não gosto', 0], ['Não sei', 1], ['Gosto', 2]], 'Gostavas de…', 'Não penses no dinheiro nem se já sabes fazer.', function (r) { A.resultado(app, soma(itens, r), 20, 'longo'); });
    });
  };

  // ---------- 2. Como és? (método do Career Key / IPIP: frases sobre ti, escala de 1 a 5) ----------
  var EU = {
    R: ['Sou uma pessoa prática: gosto de ver resultados concretos', 'Tenho jeito para mexer em ferramentas', 'Prefiro fazer a ficar a ouvir', 'Sinto-me bem ao ar livre e a mexer-me', 'Gosto de perceber como se monta uma coisa', 'Sou mais de ação do que de conversa'],
    I: ['Sou curioso e faço muitas perguntas', 'Gosto de pensar bem antes de tirar conclusões', 'Fico agarrado a um problema até o resolver', 'Interesso-me por ciência e por descobertas', 'Gosto de ideias e de teorias', 'Preciso de perceber o porquê das coisas'],
    A: ['Tenho muita imaginação', 'Gosto de fazer as coisas à minha maneira', 'Exprimo-me bem pela arte, pela música ou pela escrita', 'Reparo na beleza das coisas', 'Aborreço-me com tarefas sempre iguais', 'Gosto de inventar e de experimentar'],
    S: ['Os meus amigos vêm falar comigo quando têm problemas', 'Tenho paciência para explicar', 'Gosto de ajudar sem esperar nada em troca', 'Percebo facilmente como os outros se sentem', 'Sinto-me bem no meio de pessoas', 'Gosto de trabalhar em grupo'],
    E: ['Gosto de liderar', 'Consigo convencer os outros', 'Tenho energia para começar projetos', 'Gosto de competir e de ganhar', 'Não tenho medo de arriscar', 'Gosto de ser eu a decidir'],
    C: ['Sou organizado e arrumado', 'Gosto de ter tudo planeado', 'Reparo em pormenores que os outros não veem', 'Cumpro os prazos', 'Gosto de regras claras', 'Sinto-me bem com números e listas']
  };
  M.curto = function (app, A) {
    inicio(app, A, '<b>24 frases sobre ti.</b> Diz quanto cada uma tem a ver contigo, de 1 (nada) a 5 (sou mesmo assim). Responde como és, não como gostavas de ser.', 'Começar', 'curto', function () {
      var itens = A.sorteia(4, EU);
      perguntas(app, A, itens, [['1', 0], ['2', 1], ['3', 2], ['4', 3], ['5', 4]], '', '1 = nada a ver comigo · 5 = sou mesmo assim', function (r) { A.resultado(app, soma(itens, r), 16, 'curto'); });
    });
  };

  // ---------- 3. Como gostas de trabalhar? (método do National Careers Service: concordo / discordo) ----------
  var TR = {
    R: ['Prefiro um trabalho em que me mexa a estar sentado o dia todo', 'Gostava de usar ferramentas ou máquinas no trabalho', 'Gostava de ver no fim do dia uma coisa feita pelas minhas mãos', 'Não me importava de trabalhar com frio, calor ou sujidade', 'Aprendo melhor a fazer do que a ler', 'Gostava de um trabalho com animais, plantas ou na natureza'],
    I: ['Gostava de um trabalho onde tenha de pensar muito', 'Prefiro tarefas que exigem estudo e análise', 'Gostava de estar sempre a aprender coisas novas no trabalho', 'Gostava de trabalhar com dados para descobrir respostas', 'Gostava de um trabalho de investigação', 'Prefiro resolver problemas a lidar com clientes'],
    A: ['Gostava de um trabalho onde possa ser criativo', 'Preciso de liberdade para fazer as coisas à minha maneira', 'Gostava que o meu trabalho fosse visto ou ouvido por outros', 'Prefiro um trabalho sem horários muito rígidos', 'Gostava de criar coisas novas em vez de repetir', 'Gostava de trabalhar com imagem, som ou palavras'],
    S: ['Gostava que o meu trabalho ajudasse outras pessoas', 'Prefiro trabalhar com pessoas a trabalhar com coisas', 'Gostava de ensinar ou de cuidar de alguém', 'Gostava de passar o dia a falar com pessoas', 'É importante para mim fazer diferença na vida de alguém', 'Gostava de trabalhar sempre em equipa'],
    E: ['Gostava de chegar a chefe', 'Gostava de um trabalho em que ganhe mais se vender mais', 'Gostava de tomar decisões importantes', 'Gostava de ter o meu próprio negócio', 'Sinto-me bem a falar com clientes e a negociar', 'Gostava de um trabalho com metas e desafios'],
    C: ['Gostava de um trabalho com tarefas bem definidas', 'Prefiro saber exatamente o que tenho de fazer', 'Gostava de trabalhar num escritório organizado', 'Gostava de um horário fixo e previsível', 'Gostava de tratar de dados, contas ou documentos', 'Gostava de garantir que as regras são cumpridas']
  };
  M.trabalhar = function (app, A) {
    inicio(app, A, '<b>24 afirmações</b> sobre como gostavas que fosse o teu trabalho. Diz se concordas ou não. Não há respostas certas.', 'Começar', 'trabalhar', function () {
      var itens = A.sorteia(4, TR);
      perguntas(app, A, itens, [['Discordo', 0], ['Não sei', 1], ['Concordo', 2]], '', '', function (r) { A.resultado(app, soma(itens, r), 8, 'trabalhar', '<p class="fi-nota">Esta ferramenta mede <b>como</b> gostas de trabalhar. No painel aparece à parte das que medem interesses.</p>'); });
    });
  };

  // ---------- 4. As minhas forças (método do My World of Work: escolher o que fazes bem) ----------
  var FO = {
    R: ['Arranjar coisas avariadas', 'Usar ferramentas', 'Orientar-me e ler mapas', 'Ter jeito de mãos', 'Aguentar esforço físico', 'Montar coisas seguindo um esquema', 'Conduzir ou manobrar'],
    I: ['Fazer contas de cabeça', 'Pensar com lógica', 'Perceber ciências', 'Pesquisar informação', 'Concentrar-me muito tempo', 'Resolver problemas novos', 'Aprender sozinho'],
    A: ['Desenhar', 'Escrever bem', 'Ter ideias originais', 'Tocar, cantar ou representar', 'Ter bom gosto', 'Imaginar soluções diferentes', 'Contar histórias'],
    S: ['Ouvir os outros', 'Explicar coisas difíceis', 'Acalmar alguém', 'Trabalhar em equipa', 'Pôr-me no lugar dos outros', 'Ter paciência', 'Fazer amigos facilmente'],
    E: ['Convencer pessoas', 'Falar em público', 'Tomar decisões', 'Liderar um grupo', 'Ter iniciativa', 'Negociar', 'Motivar os outros'],
    C: ['Ser organizado', 'Cumprir prazos', 'Detetar erros', 'Seguir instruções à risca', 'Lidar com números e tabelas', 'Planear com antecedência', 'Arrumar informação']
  };
  M.forcas = function (app, A) {
    var itens = A.baralha(A.sorteia(4, FO)), sel = {};
    function des() {
      var n = Object.keys(sel).length;
      app.innerHTML = '<div class="fi-q"><p class="fi-gost">O que fazes bem? Escolhe <b>entre 5 e 10</b>.</p><div class="fi-chips">' +
        itens.map(function (q, k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + !!sel[k] + '">' + A.esc(q.f) + '</button>'; }).join('') + '</div>' +
        '<p class="fi-acoes" style="justify-content:center"><button type="button" class="btn" id="fi-fim"' + (n < 5 ? ' disabled' : '') + '>' + (n < 5 ? 'Escolhe mais ' + (5 - n) : 'Ver o resultado (' + n + ')') + '</button></p>' +
        '<p class="hint">Pensa no que os outros te dizem que fazes bem, na escola, em casa ou com amigos.</p></div>';
      app.querySelectorAll('.fi-chips button').forEach(function (b) {
        b.onclick = function () { var k = b.dataset.k; if (sel[k]) delete sel[k]; else if (Object.keys(sel).length < 10) sel[k] = 1; des(); var x = app.querySelector('[data-k="' + k + '"]'); if (x) x.focus(); };
      });
      document.getElementById('fi-fim').onclick = function () {
        var v = [0.3, 0.3, 0.3, 0.3, 0.3, 0.3]; Object.keys(sel).forEach(function (k) { v[K.indexOf(itens[k].t)] += 1; });
        A.resultado(app, v, 4.3, 'forcas', '<p class="fi-nota">Esta ferramenta mede o <b>jeito que achas que tens</b>, não o que gostas. Se não bater com os teus interesses, não faz mal: o jeito treina-se. No painel aparece à parte.</p>');
      };
    }
    inicio(app, A, 'Uma lista de coisas que se fazem bem. Escolhe <b>as tuas forças</b>, sem modéstia e sem exagero.', 'Começar', 'forcas', des);
  };

  // ---------- 5. Cartas de profissões (card sort: gosto / não sei / não gosto) ----------
  M.cartas = function (app, A) {
    inicio(app, A, 'Vão aparecer <b>30 profissões</b>. Para cada uma, diz se te atrai. No telemóvel podes deslizar: para a direita gosto, para a esquerda não gosto.', 'Começar', 'cartas', function () {
      app.innerHTML = '<p class="fi-load">A baralhar as cartas…</p>';
      A.get('profissoes').then(function (d) {
        var pool = {}; K.forEach(function (k) { pool[k] = []; });
        d.p.forEach(function (p) { if (p.img && !p.e) pool[K[A.ordem(p.r)[0]]].push(p); });
        var cartas = []; K.forEach(function (k) { cartas = cartas.concat(A.baralha(pool[k]).slice(0, 5)); });
        cartas = A.baralha(cartas);
        var r = [], i = 0;
        function fim() {
          var v = [0, 0, 0, 0, 0, 0], gosto = [];
          cartas.forEach(function (p, k) {
            var w = r[k] === 2 ? 1 : r[k] === 1 ? 0.25 : -0.5, m = p.r.reduce(function (a, b) { return a + b; }) / 6;
            if (r[k] === 2) gosto.push(p);
            for (var j = 0; j < 6; j++) v[j] += w * (p.r[j] - m);
          });
          var mn = Math.min.apply(null, v); v = v.map(function (x) { return x - mn + 0.5; });
          var mx = Math.max.apply(null, v);
          A.resultado(app, v, mx, 'cartas', gosto.length ? '<div class="fi-mais-int"><h3>As cartas de que gostaste</h3><p>' + gosto.map(function (p) { return '<a class="chip" href="' + A.esc(p.u) + '">' + A.esc(p.n) + '</a>'; }).join(' ') + '</p></div>' : '');
        }
        function passo() {
          if (i >= cartas.length) return fim();
          var p = cartas[i];
          app.innerHTML = '<div class="fi-q">' + bar(A, i, cartas.length).replace('</p>', (i > 0 ? ' · <button type="button" class="ligacao" id="fi-volta">← voltar</button>' : '') + '</p>') +
            '<div class="fi-cartaprof" tabindex="-1"><img src="' + A.esc(p.img) + '" alt=""><b>' + A.esc(p.n) + '</b><small>' + A.esc(p.d) + '</small></div>' +
            '<div class="fi-resp fi-resp3" role="group" aria-label="Esta profissão atrai-te?"><button type="button" data-v="0">👎 Não</button><button type="button" data-v="1">🤷 Não sei</button><button type="button" data-v="2">👍 Gosto</button></div></div>';
          var resp = function (val) { r[i] = val; i++; passo(); };
          app.querySelectorAll('.fi-resp button').forEach(function (b) { b.onclick = function () { b.classList.add('on'); setTimeout(function () { resp(+b.dataset.v); }, 140); }; });
          var vb = document.getElementById('fi-volta'); if (vb) vb.onclick = function () { i--; passo(); };
          var c = app.querySelector('.fi-cartaprof'), x0 = null;
          c.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
          c.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 70) { c.classList.add(dx > 0 ? 'vai-d' : 'vai-e'); setTimeout(function () { resp(dx > 0 ? 2 : 0); }, 180); } });
          var pre = cartas[i + 1]; if (pre) { var im = new Image(); im.src = pre.img; }
        }
        passo();
      });
    });
  };

  // ---------- 6. Um dia de trabalho (situações, como os jogos da ONISEP) ----------
  var DIA = [
    ['8h00', 'Começa o dia. Por onde começas?', ['Pegas na carrinha e vais para uma obra', 'Lês os resultados da experiência de ontem', 'Abres o caderno de esboços', 'Recebes as primeiras pessoas que precisam de ajuda', 'Telefonas a um cliente importante', 'Vês a agenda e organizas as tarefas do dia']],
    ['10h00', 'Há um problema para resolver.', ['Uma máquina avariou: abres e arranjas', 'Os números não batem certo: investigas porquê', 'O cartaz ficou feio: refazes com outra ideia', 'Dois colegas zangaram-se: ajudas a resolver', 'Um cliente quer desistir: convence-lo a ficar', 'Falta um documento: encontra-lo no arquivo']],
    ['12h30', 'Pausa para almoço. O que fazes?', ['Dás uma volta de bicicleta', 'Vês um documentário', 'Ouves música e desenhas', 'Almoças com os colegas e conversas', 'Combinas um negócio ao almoço', 'Pões em dia os teus papéis e contas']],
    ['14h00', 'Há uma reunião. Qual é o teu papel?', ['Mostras na prática como se faz', 'Apresentas os dados e a análise', 'Propões uma ideia em que ninguém tinha pensado', 'Garantes que todos são ouvidos', 'Diriges a reunião e decides', 'Escreves a ata e o plano']],
    ['15h30', 'O projeto da tarde.', ['Construir um protótipo na oficina', 'Testar uma hipótese no laboratório', 'Gravar e montar um vídeo', 'Dar uma formação a um grupo', 'Preparar a apresentação a investidores', 'Montar a folha de cálculo do orçamento']],
    ['17h30', 'Saíste do trabalho.', ['Vais tratar dos animais ou da horta', 'Lês sobre um tema que te intriga', 'Vais ensaiar com a banda ou o grupo de teatro', 'Vais fazer voluntariado', 'Vais à reunião da associação de que és presidente', 'Arrumas a casa e planeias a semana']],
    ['19h00', 'Um amigo pede-te ajuda.', ['Mudar um pneu ou montar um móvel', 'Perceber porque é que o computador está lento', 'Fazer o convite da festa de anos', 'Desabafar sobre um problema', 'Vender umas coisas usadas', 'Preencher a declaração de IRS']],
    ['22h00', 'Antes de dormir.', ['Planeias a próxima caminhada', 'Fazes um quebra-cabeças', 'Escreves no teu diário ou num blogue', 'Mandas mensagem a quem precisa de apoio', 'Pensas na tua próxima ideia de negócio', 'Deixas tudo preparado para amanhã']]
  ];
  function trios() { // 8 momentos x 3 opções, cada tipo 4 vezes, nunca dois iguais no mesmo momento
    for (var t = 0; t < 200; t++) {
      var s = A0.baralha([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]), ok = true, out = [];
      for (var j = 0; j < 8; j++) { var tr = s.slice(j * 3, j * 3 + 3); if (tr[0] === tr[1] || tr[0] === tr[2] || tr[1] === tr[2]) { ok = false; break; } out.push(tr); }
      if (ok) return out;
    }
    return DIA.map(function (x, j) { return [j % 6, (j + 2) % 6, (j + 4) % 6]; });
  }
  var A0 = null;
  M.dia = function (app, A) {
    A0 = A;
    inicio(app, A, 'Imagina <b>um dia inteiro</b>, da manhã à noite. Em cada momento escolhes o que preferias fazer entre três opções.', 'Começar o dia', 'dia', function () {
      var tr = trios(), i = 0, v = [0, 0, 0, 0, 0, 0];
      function passo() {
        if (i >= DIA.length) return A.resultado(app, v, 4, 'dia');
        var d = DIA[i];
        app.innerHTML = '<div class="fi-q fi-dia">' + bar(A, i, DIA.length) + '<p class="fi-hora">' + d[0] + '</p><h2 class="fi-frase">' + A.esc(d[1]) + '</h2><div class="fi-opc">' +
          tr[i].map(function (t) { return '<button type="button" class="fi-carta" data-t="' + t + '">' + A.esc(d[2][t]) + '</button>'; }).join('') + '</div></div>';
        app.querySelectorAll('.fi-opc button').forEach(function (b) { b.onclick = function () { v[+b.dataset.t]++; b.classList.add('on'); app.querySelector('.fi-opc').classList.add('foi'); i++; setTimeout(passo, 240); }; });
      }
      passo();
    });
  };

  // ---------- 7. Teste que se adapta (as perguntas seguintes dependem das anteriores) ----------
  M.adapta = function (app, A) {
    inicio(app, A, 'Começa com 12 perguntas. Depois, o teste <b>escolhe as perguntas seguintes</b> a partir das tuas respostas, para separar melhor os tipos que ficaram à frente.', 'Começar', 'adapta', function () {
      var usadas = {}, sc = [[], [], [], [], [], []], pares = [0, 0, 0, 0, 0, 0], total = 0;
      function tira(t, n) { var b = A.frescas(A.FR[t].filter(function (f) { return !usadas[f]; }), n); b.forEach(function (f) { usadas[f] = 1; }); A.marcaVistas(b); return b.map(function (f) { return { t: t, f: f }; }); }
      function media(k) { return sc[k].length ? sc[k].reduce(function (a, b) { return a + b; }) / sc[k].length : 0; }
      function ronda(itens, seguinte) { perguntas(app, A, itens, [['Nada', 0], ['Pouco', 1], ['Gosto', 2], ['Adoro', 3]], 'Gostavas de…', '', function (r) { itens.forEach(function (q, k) { sc[K.indexOf(q.t)].push(r[k]); }); total += itens.length; seguinte(); }); }
      var r1 = []; K.forEach(function (t) { r1 = r1.concat(tira(t, 2)); });
      ronda(A.baralha(r1), function () {
        var o = [0, 1, 2, 3, 4, 5].sort(function (a, b) { return media(b) - media(a); }), r2 = [];
        o.slice(0, 3).forEach(function (k) { r2 = r2.concat(tira(K[k], 2)); });
        o.slice(3).forEach(function (k) { r2 = r2.concat(tira(K[k], 1)); });
        ronda(A.baralha(r2), function () {
          var o2 = [0, 1, 2, 3, 4, 5].sort(function (a, b) { return media(b) - media(a); }).slice(0, 3), pp = [[o2[0], o2[1]], [o2[0], o2[2]], [o2[1], o2[2]]], i = 0;
          function par() {
            if (i >= pp.length) {
              total += pp.length;
              var v = [0, 1, 2, 3, 4, 5].map(function (k) { return media(k) + pares[k] * 0.5; });
              return A.resultado(app, v, 4, 'adapta', '<p class="fi-nota">Respondeste a <b>' + total + ' perguntas</b>, escolhidas a partir das tuas respostas: no fim, o teste pôs frente a frente os teus três tipos mais fortes (' + o2.map(function (k) { return A.T[k].n; }).join(', ') + ').</p>');
            }
            var a = tira(K[pp[i][0]], 1)[0], b = tira(K[pp[i][1]], 1)[0], lados = Math.random() < 0.5 ? [a, b] : [b, a];
            app.innerHTML = '<div class="fi-q"><p class="fi-k">Desempate ' + (i + 1) + ' de 3</p><p class="fi-gost">Se tivesses de escolher uma, qual preferias?</p><div class="fi-par">' +
              lados.map(function (l, k) { return (k ? '<span class="fi-ou">ou</span>' : '') + '<button type="button" class="fi-carta" data-t="' + l.t + '">' + A.esc(l.f) + '</button>'; }).join('') + '</div></div>';
            app.querySelectorAll('.fi-carta').forEach(function (b) { b.onclick = function () { pares[K.indexOf(b.dataset.t)]++; b.classList.add('on'); app.querySelector('.fi-par').classList.add('foi'); i++; setTimeout(par, 240); }; });
          }
          par();
        });
      });
    });
  };

  // ---------- 8. Onde gostas de trabalhar? (cursores entre dois extremos, como o Job Bank) ----------
  var CU = [
    ['🏢 Dentro de um edifício', 'IC', '🌳 Ao ar livre', 'R'],
    ['⚙️ Com coisas e máquinas', 'R', '👥 Com pessoas', 'SE'],
    ['🎧 Sozinho e concentrado', 'IC', '🤝 Sempre em equipa', 'SE'],
    ['📋 Tarefas previsíveis', 'C', '🎲 Cada dia diferente', 'AE'],
    ['📏 Seguir regras claras', 'C', '✨ Inventar a minha maneira', 'A'],
    ['🧠 Pensar e analisar com calma', 'I', '⚡ Agir e decidir depressa', 'ER'],
    ['🫶 Ajudar e apoiar', 'S', '🧭 Liderar e decidir', 'E'],
    ['🔢 Números e dados', 'CI', '🖋️ Palavras e imagens', 'AS']
  ];
  M.cursores = function (app, A) {
    var val = CU.map(function () { return 0; });
    app.innerHTML = '<div class="fi-q fi-cursores"><p class="fi-gost">Para cada linha, puxa o cursor para o lado de que gostas mais. No meio, se tanto faz.</p>' +
      CU.map(function (c, k) { return '<div class="fi-cur"><span>' + c[0] + '</span><input type="range" min="-2" max="2" step="1" value="0" data-k="' + k + '" aria-label="' + A.esc(c[0].slice(2) + ' ou ' + c[2].slice(2)) + '"><span>' + c[2] + '</span></div>'; }).join('') +
      '<p class="fi-acoes" style="justify-content:center"><button type="button" class="btn fi-grande" id="fi-fim">Ver o resultado</button></p></div>';
    app.querySelectorAll('input[type=range]').forEach(function (inp) { inp.oninput = function () { val[+inp.dataset.k] = +inp.value; }; });
    document.getElementById('fi-fim').onclick = function () {
      A.conta('cursores-inicio');
      var v = [0, 0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0, 0];
      CU.forEach(function (c, k) {
        c[1].split('').forEach(function (t) { n[K.indexOf(t)]++; if (val[k] < 0) v[K.indexOf(t)] += -val[k]; });
        c[3].split('').forEach(function (t) { n[K.indexOf(t)]++; if (val[k] > 0) v[K.indexOf(t)] += val[k]; });
        if (!val[k]) (c[1] + c[3]).split('').forEach(function (t) { v[K.indexOf(t)] += 0.5; });
      });
      v = v.map(function (x, j) { return 0.2 + x / n[j]; });
      A.resultado(app, v, 2.2, 'cursores', '<p class="fi-nota">Esta ferramenta mede o <b>ambiente</b> de trabalho de que gostas, por isso no painel aparece à parte das que medem interesses.</p>');
    };
  };

  // ---------- 9. Gosto e jeito (interesses + capacidades juntos, como o Check-U) ----------
  var JE = ['Jeito de mãos e para perceber como as coisas funcionam', 'Raciocínio com números e lógica', 'Imaginação e sentido estético', 'Comunicar e pôr-te no lugar dos outros', 'Convencer e tomar decisões', 'Atenção ao pormenor e organização'];
  M['gosto-e-jeito'] = function (app, A) {
    var areas = Object.keys(A.INT), ti = {};
    areas.forEach(function (a) { ti[a] = []; A.T.forEach(function (t, k) { if (t.int.indexOf(a) >= 0) ti[a].push(k); }); });
    areas = areas.filter(function (a) { return ti[a].length; });
    inicio(app, A, 'Duas partes. Primeiro dizes <b>de que áreas gostas</b>. Depois, <b>que jeito achas que tens</b> para seis coisas. No fim juntamos as duas.', 'Começar', 'gosto-e-jeito', function () {
      var itA = A.baralha(areas.slice()).map(function (a) { return { f: A.INT[a], a: a }; });
      perguntas(app, A, itA, [['Não', 0], ['Mais ou menos', 1], ['Gosto muito', 2]], 'Interessa-te esta área?', 'Parte 1 de 2', function (ra) {
        var g = [0, 0, 0, 0, 0, 0], gn = [0, 0, 0, 0, 0, 0];
        itA.forEach(function (q, k) { ti[q.a].forEach(function (t) { g[t] += ra[k]; gn[t] += 2; }); });
        g = g.map(function (x, k) { return gn[k] ? x / gn[k] : 0; });
        var itJ = JE.map(function (f, k) { return { f: f, k: k }; });
        perguntas(app, A, itJ, [['1', 0], ['2', 1], ['3', 2], ['4', 3], ['5', 4]], 'Que jeito achas que tens para…', 'Parte 2 de 2 · 1 = pouco jeito · 5 = muito jeito', function (rj) {
          var j = rj.map(function (x) { return x / 4; }), v = g.map(function (x, k) { return x * (0.4 + 0.6 * j[k]) + 0.02; });
          var cl = function (a, b) { return A.T.filter(function (t, k) { return a(g[k]) && b(j[k]); }).map(function (t) { return t.e + ' ' + t.n; }); };
          var sim = cl(function (x) { return x >= 0.6; }, function (x) { return x >= 0.6; }), gosto = cl(function (x) { return x >= 0.6; }, function (x) { return x < 0.6; }), jeito = cl(function (x) { return x < 0.6; }, function (x) { return x >= 0.75; });
          var ex = '<div class="fi-gj"><div><h4>Gostas e tens jeito</h4><p>' + (sim.join(', ') || '—') + '</p><small>O sítio mais seguro para começar.</small></div>' +
            '<div><h4>Gostas, mas achas que ainda não tens jeito</h4><p>' + (gosto.join(', ') || '—') + '</p><small>O jeito aprende-se: um curso ou uma formação curta resolve.</small></div>' +
            '<div><h4>Tens jeito, mas não te puxa</h4><p>' + (jeito.join(', ') || '—') + '</p><small>Pode servir como ferramenta noutra área.</small></div></div>';
          A.resultado(app, v, Math.max.apply(null, v), 'gosto-e-jeito', ex);
        });
      });
    });
  };

  // ---------- personagens (apresentação ao estilo Truity / 16Personalities) ----------
  var PERS = {
    RI: ['O Inventor', 'Gosta de perceber as coisas e de as pôr a funcionar com as próprias mãos.'], RA: ['O Artesão', 'Junta a técnica e o gosto pelo belo: faz coisas únicas.'],
    RS: ['O Treinador', 'Prático e perto das pessoas: ensina a fazer, fazendo.'], RE: ['O Construtor de projetos', 'Põe as mãos na massa e põe a obra de pé.'],
    RC: ['O Técnico de precisão', 'Faz bem feito, à primeira, seguindo a técnica certa.'], IA: ['O Explorador de ideias', 'Curioso e criativo: faz perguntas que mais ninguém faz.'],
    IS: ['O Cuidador sábio', 'Usa o que sabe para ajudar quem precisa.'], IE: ['O Estratega', 'Analisa, decide e lidera com base em dados.'],
    IC: ['O Analista', 'Vai ao fundo dos números até encontrar a resposta.'], AS: ['O Contador de histórias', 'Cria para tocar e juntar as pessoas.'],
    AE: ['O Realizador', 'Tem ideias e convence os outros a fazê-las acontecer.'], AC: ['O Designer rigoroso', 'Criatividade com método: bonito e a funcionar.'],
    SE: ['O Capitão de equipa', 'Junta pessoas, motiva e puxa pelo grupo.'], SC: ['O Guardião', 'Cuida dos outros com organização e confiança.'],
    EC: ['O Gestor', 'Organiza, decide e faz as contas baterem certo.']
  };
  function personagem(o) { var a = K[o[0]], b = K[o[1]]; return PERS[a + b] || PERS[b + a]; }
  M.personagem = personagem;

  // ---------- O meu painel ----------
  function lerR(A) {
    var R = {}; try { R = JSON.parse(A.lsGet('degrau-resultados') || '{}') || {}; } catch (e) {}
    if (!Object.keys(R).length) { try { var p = JSON.parse(A.lsGet('degrau-perfil') || 'null'); if (p && p.v) R[p.o === 'jogo' ? 'jogo' : 'teste'] = { v: p.v, d: p.d }; } catch (e) {} }
    Object.keys(R).forEach(function (k) { if (!FK[k] || !R[k].v || R[k].v.length !== 6) delete R[k]; });
    return R;
  }
  function media(L) { var v = [0, 0, 0, 0, 0, 0], w = 0; L.forEach(function (x) { for (var j = 0; j < 6; j++) v[j] += x.v[j] * x.w; w += x.w; }); return v.map(function (x) { return w ? x / w : 0; }); }
  M.juntar = function (A) { // vetor junto: interesses contam 1, as outras 0,5
    var R = lerR(A), L = Object.keys(R).map(function (k) { return { v: R[k].v, w: FK[k].g === 'i' ? 1 : 0.5 }; });
    return L.length ? media(L) : null;
  };
  M.painel = function (app, A) {
    var R = lerR(A), ks = F.filter(function (f) { return R[f.k]; }).map(function (f) { return f.k; });
    var feitas = '<div class="fp-ferr">' + ['i', 't', 'c'].map(function (g) {
      return '<div class="fp-g fp-g' + g + '"><h3>' + { i: 'Medem os teus interesses', t: 'Medem como gostas de trabalhar', c: 'Medem o jeito que achas que tens' }[g] + '</h3><ul>' +
        F.filter(function (f) { return f.g === g; }).map(function (f) {
          var r = R[f.k], o = r ? A.ordem(r.v) : null;
          return '<li class="' + (r ? 'feita' : '') + '"><a href="' + f.u + '"><b>' + A.esc(f.n) + '</b><small>' + A.esc(f.m) + ' · ' + f.t + '</small><small class="fp-ref">Método: ' + A.esc(f.ref) + '</small></a>' +
            (r ? '<span class="fp-cod">' + o.slice(0, 2).map(function (k) { return '<u style="--c:' + A.T[k].c + '">' + A.T[k].e + ' ' + A.esc(A.T[k].n) + '</u>'; }).join('') + '<small>' + r.d.split('-').reverse().join('/') + '</small></span>' : '<span class="fp-falta">Por fazer</span>') + '</li>';
        }).join('') + '</ul></div>';
    }).join('') + '</div>';
    var topo = '<p class="fp-n"><b>' + ks.length + ' de ' + F.length + '</b> ferramentas feitas neste aparelho.</p>';
    if (ks.length < 2) {
      app.innerHTML = topo + '<div class="fi-ini"><p>' + (ks.length ? 'Já tens 1 resultado. Faz pelo menos <b>mais duas ferramentas diferentes</b> para o painel comparar o que dão.' : 'Ainda não fizeste nenhuma ferramenta neste aparelho. Escolhe uma em baixo: o painel junta os resultados e mostra onde concordam.') + '</p></div>' + feitas;
      return;
    }
    app.innerHTML = topo + '<p class="fi-load">A comparar os teus resultados…</p>';
    A.get('profissoes').then(function (d) {
      var P = d.p, N = P.length, corte = Math.max(10, Math.round(N * 0.1));
      var ki = ks.filter(function (k) { return FK[k].g === 'i'; }), ko = ks.filter(function (k) { return FK[k].g !== 'i'; });
      // concordância entre as ferramentas de interesses
      var cs = [], pior = null;
      for (var a = 0; a < ki.length; a++) for (var b = a + 1; b < ki.length; b++) { var c = A.corr(R[ki[a]].v, R[ki[b]].v); cs.push(c); if (!pior || c < pior[2]) pior = [ki[a], ki[b], c]; }
      var mc = cs.length ? cs.reduce(function (x, y) { return x + y; }) / cs.length : null;
      var conf = ki.length >= 3 && mc >= 0.6 ? ['alta', 'Alta', 'As ferramentas de interesses que fizeste dão resultados parecidos. Os teus gostos parecem estáveis.'] :
        ki.length >= 2 && mc >= 0.35 ? ['media', 'Média', ki.length < 3 ? 'Dão parecido, mas com só ' + ki.length + ' ferramentas de interesses é cedo. Faz mais uma.' : 'Concordam em parte. Olha para os tipos que se repetem e fala com quem orienta sobre o resto.'] :
        ki.length >= 2 ? ['baixa', 'Baixa', 'As ferramentas dão resultados diferentes. É normal quando ainda estás a descobrir. Vale a pena falar com um psicólogo ou orientador.'] :
        ['baixa', 'Ainda não dá para dizer', 'Precisas de pelo menos duas ferramentas que medem interesses.'];
      // tipos: quantas ferramentas põem cada tipo nos dois primeiros
      var nt = [0, 0, 0, 0, 0, 0]; ks.forEach(function (k) { A.ordem(R[k].v).slice(0, 2).forEach(function (t) { nt[t]++; }); });
      var vj = M.juntar(A), oj = A.ordem(vj), pe = personagem(oj), cod = oj.slice(0, 3).map(function (t) { return A.T[t].k; }).join('');
      // firmeza de cada tipo: em quantas ferramentas de INTERESSES fica nos dois primeiros / nos dois últimos
      var ti = [0, 0, 0, 0, 0, 0], tb = [0, 0, 0, 0, 0, 0];
      ki.forEach(function (k) { var o = A.ordem(R[k].v); o.slice(0, 2).forEach(function (t) { ti[t]++; }); o.slice(4).forEach(function (t) { tb[t]++; }); });
      var meio = Math.max(2, Math.ceil(ki.length / 2));
      var firmes = [0, 1, 2, 3, 4, 5].filter(function (t) { return ki.length >= 2 && ti[t] >= meio; }).sort(function (a, b) { return ti[b] - ti[a]; });
      var fora = [0, 1, 2, 3, 4, 5].filter(function (t) { return ki.length >= 2 && ti[t] === 0 && tb[t] >= meio; });
      var variam = [0, 1, 2, 3, 4, 5].filter(function (t) { return firmes.indexOf(t) < 0 && fora.indexOf(t) < 0; });
      var G = ['fazer coisas com as mãos e ver o resultado', 'perceber como as coisas funcionam e resolver problemas', 'criar e exprimir-te à tua maneira', 'ajudar, ensinar e estar com pessoas', 'convencer, liderar e pôr projetos de pé', 'organizar, ter rigor e que tudo bata certo'];
      var NG = ['o trabalho físico e com máquinas', 'o estudo e a análise demorada', 'a criação artística', 'cuidar e ensinar', 'vender, mandar e competir', 'a rotina, as regras e os papéis'];
      var nm = function (t) { return A.T[t].e + ' ' + A.esc(A.T[t].n); };
      var frase = '<b>O teu código é ' + cod + '</b> (os três tipos mais altos de tudo junto). ' +
        (firmes.length ? 'Nas ferramentas de interesses, ' + firmes.slice(0, 3).map(function (t, k) { return nm(t) + (k ? ', em ' + ti[t] : ' fica nos dois primeiros em ' + ti[t] + ' de ' + ki.length); }).join('; ') + '. ' +
          'Quer dizer que o que te puxa é ' + firmes.slice(0, 2).map(function (t) { return G[t]; }).join(', e também ') + '. ' :
          ki.length >= 2 ? 'Nenhum tipo fica à frente na maioria das ferramentas de interesses: os teus gostos ainda estão abertos, o que é normal. Explora as profissões do topo e vê de quais gostas. ' : '') +
        (fora.length ? fora.map(nm).join(' e ') + (fora.length > 1 ? ' nunca ficam' : ' nunca fica') + ' à frente e ' + (fora.length > 1 ? 'aparecem' : 'aparece') + ' muitas vezes no fundo: ' + fora.map(function (t) { return NG[t]; }).join(' e ') + ' dizem-te pouco.' : '');
      var faixa = ki.length >= 2 ? '<p class="fp-firmes">' + (firmes.length ? '<span><b>Firmes</b> ' + firmes.map(nm).join(', ') + '</span>' : '') + (variam.length ? '<span><b>Variam</b> ' + variam.map(nm).join(', ') + '</span>' : '') + (fora.length ? '<span><b>Ficam de fora</b> ' + fora.map(nm).join(', ') + '</span>' : '') + '</p>' : '';
      // profissões: posição em cada ferramenta (para o «no topo em») e afinidade ao perfil junto (para a ordem)
      var pos = {}; ks.forEach(function (k) { P.map(function (p, i) { return [i, A.afin(R[k].v, p)]; }).sort(function (x, y) { return y[1] - x[1]; }).forEach(function (x, r) { (pos[x[0]] = pos[x[0]] || {})[k] = r; }); });
      var lim = Math.max(2, Math.ceil(ks.length * 0.6));
      var cons = P.map(function (p, i) { var al = 0, ba = 0; ks.forEach(function (k) { if (pos[i][k] < corte) al++; if (pos[i][k] >= N - corte) ba++; }); return { p: p, al: al, ba: ba, a: A.afin(vj, p) }; });
      var ord = cons.slice().sort(function (x, y) { return y.a - x.a || y.al - x.al; });
      var baixas = cons.filter(function (x) { return x.ba >= lim; }).sort(function (x, y) { return y.ba - x.ba || x.a - y.a; });
      var div = cons.filter(function (x) { return x.al >= 1 && x.ba >= 1; }).sort(function (x, y) { return y.a - x.a; }).slice(0, 6);
      var tabela = '<div class="fp-tab-w"><table class="fp-tab"><thead><tr><th>Ferramenta</th>' + A.T.map(function (t) { return '<th title="' + A.esc(t.n) + '">' + t.e + '<br><small>' + t.k + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
        ks.map(function (k) { var o = A.ordem(R[k].v); return '<tr class="fp-l' + FK[k].g + '"><th><a href="' + FK[k].u + '">' + A.esc(FK[k].n) + '</a></th>' + R[k].v.map(function (x, t) { var r = o.indexOf(t); return '<td class="' + (r < 2 ? 'top' : r > 3 ? 'baixo' : '') + '" style="--a:' + (x / 9).toFixed(2) + ';--c:' + A.T[t].c + '">' + Math.round(x / 9 * 100) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '<tr class="fp-tot"><th>Nos 2 primeiros</th>' + nt.map(function (n) { return '<td>' + n + '×</td>'; }).join('') + '</tr></tbody></table></div>';
      var comoP = '<details class="fi-quadro fi-como"><summary>Como chegámos a este resultado</summary><div class="fi-como-t">' +
        '<p><b>Tudo junto.</b> Cada ferramenta dá uma nota de 0 a 9 a cada um dos seis tipos. Fazemos a média: as ferramentas que medem interesses contam 1, as que medem como gostas de trabalhar ou o jeito que tens contam metade. O teu código são as letras dos três tipos mais altos dessa média.</p>' +
        '<p><b>Firmes, variam, ficam de fora.</b> Um tipo é firme quando fica nos dois primeiros em pelo menos metade das ferramentas de interesses; fica de fora quando nunca aparece nos dois primeiros e cai muitas vezes nos dois últimos.</p>' +
        '<p><b>Confiança.</b> Comparamos as ferramentas de interesses duas a duas: se sobem e descem nos mesmos tipos, concordam. A confiança é a média dessas comparações.</p>' +
        '<p>' + A.COMO_PROF + ' «No topo em» conta em quantas ferramentas a profissão ficou entre as ' + corte + ' mais parecidas.</p><p>' + A.COMO_REP + '</p>' +
        '<p><b>Cada ferramenta que fizeste:</b></p><ul>' + ks.map(function (k) { return '<li><b>' + A.esc(FK[k].n) + '.</b> ' + (FK[k].como || '') + '</li>'; }).join('') + '</ul></div></details>';
      var mostra = 12;
      function profs() {
        return '<div class="fi-grelha">' + ord.slice(0, mostra).map(function (x) { return A.cartao(x.p, x.a, A.porque(vj, x.p) + (x.al >= 2 ? '<span class="fp-em">No topo em ' + x.al + ' de ' + ks.length + ' ferramentas</span>' : '')); }).join('') + '</div>' +
          (mostra < 48 ? '<p class="fi-acoes"><button type="button" class="btn" id="fp-mais">Ver mais 12</button></p>' : '');
      }
      var h = topo +
        '<div class="fp-top fi-res-top"><div class="fi-res-hex">' + A.hexagono(vj, 9) + '</div><div class="fi-res-txt"><p class="fi-k">Tudo junto · ' + ks.length + ' ferramentas</p>' +
        '<h2><span style="color:' + A.T[oj[0]].c + '">' + A.T[oj[0]].e + ' ' + A.esc(A.T[oj[0]].n) + '</span> <small>com</small> <span style="color:' + A.T[oj[1]].c + '">' + A.T[oj[1]].e + ' ' + A.esc(A.T[oj[1]].n) + '</span></h2>' +
        (pe ? '<p class="fp-pers"><b>' + A.esc(pe[0]) + '.</b> ' + A.esc(pe[1]) + '</p>' : '') +
        '<p class="fp-frase">' + frase + '</p>' + faixa +
        '<p class="fp-conf fp-conf-' + conf[0] + '"><b>Confiança: ' + conf[1] + '.</b> ' + conf[2] + (mc !== null ? ' <small>(concordância média entre ferramentas de interesses: ' + Math.round(50 + 50 * mc) + ' %)</small>' : '') + '</p>' +
        '<p class="fi-acoes"><button type="button" class="btn" id="fp-folha">🖨️ Levar a quem orienta</button> <button type="button" class="ligacao" id="fp-apaga">Apagar tudo</button></p></div></div>' +
        '<h3 class="fp-h" id="fp-profs">As profissões que mais batem com o teu perfil (' + cod + ')</h3><p class="hint">Ordenadas pelo teu perfil de todas as ferramentas juntas. Em cada cartão dizemos porque aparece.</p><div id="fp-lista">' + profs() + '</div>' +
        comoP +
        A.quadro(vj, 9) +
        '<h3 class="fp-h">Os teus resultados lado a lado</h3><p class="hint">Percentagem de cada tipo em cada ferramenta. A amarelo, os dois primeiros de cada uma. As que estão em itálico medem como gostas de trabalhar ou o jeito.</p>' + tabela +
        (div.length ? '<h3 class="fp-h">Onde as ferramentas não concordam</h3><p class="hint">Estas profissões ficaram no topo numa ferramenta e no fundo noutra. Boas para conversar com um orientador.</p><p>' + div.map(function (x) { return '<a class="chip" href="' + A.esc(x.p.u) + '">' + A.esc(x.p.n) + '</a>'; }).join(' ') + '</p>' : '') +
        (pior && pior[2] < 0.3 ? '<p class="fp-dif"><b>' + A.esc(FK[pior[0]].n) + '</b> e <b>' + A.esc(FK[pior[1]].n) + '</b> foram as que deram mais diferente (' + A.esc(A.T[A.ordem(R[pior[0]].v)[0]].n) + ' numa, ' + A.esc(A.T[A.ordem(R[pior[1]].v)[0]].n) + ' na outra). Medem de maneiras diferentes: pensa qual te pareceu mais certa.</p>' : '') +
        (ko.length && ki.length ? '<p class="fp-dif">' + ko.map(function (k) { var o = A.ordem(R[k].v), oi = A.ordem(media(ki.map(function (q) { return { v: R[q].v, w: 1 }; }))); var com = o.slice(0, 2).filter(function (t) { return oi.slice(0, 2).indexOf(t) >= 0; }); return '<b>' + A.esc(FK[k].n) + '</b>: ' + (com.length ? 'bate com os teus interesses em ' + com.map(function (t) { return A.T[t].n; }).join(' e ') + '.' : 'dá ' + A.T[o[0]].n + ', diferente dos teus interesses (' + A.T[oi[0]].n + '). ' + (FK[k].g === 'c' ? 'O jeito treina-se; o gosto costuma pesar mais.' : 'Há profissões do teu tipo em ambientes muito diferentes.')); }).join('<br>') + '</p>' : '') +
        (baixas.length ? '<h3 class="fp-h">Profissões que ficam sempre no fundo</h3><p>' + baixas.slice(0, 10).map(function (x) { return '<a class="chip" href="' + A.esc(x.p.u) + '">' + A.esc(x.p.n) + '</a>'; }).join(' ') + '</p>' : '') +
        '<aside class="fi-aviso"><b>Honestidade:</b> estas ferramentas foram escritas pelo Degrau e usam todas o mesmo modelo (os seis tipos de Holland). Se concordam, quer dizer que as tuas respostas são coerentes, não que o resultado esteja cientificamente validado. É indicativo. Para decidir, fala com quem orienta.</aside>' +
        '<h3 class="fp-h">Todas as ferramentas</h3>' + feitas;
      app.innerHTML = h;
      A.segPessoal(app.querySelector('.fp-top'), vj, { painel: true, ki: ki.length, cmp: [ord[0].p.u, ord[1].p.u] });
      var liga = function () { var b = document.getElementById('fp-mais'); if (b) b.onclick = function () { mostra += 12; document.getElementById('fp-lista').innerHTML = profs(); liga(); }; };
      liga();
      document.getElementById('fp-apaga').onclick = function () { A.lsSet('degrau-resultados', null); A.lsSet('degrau-perfil', null); M.painel(app, A); };
      document.getElementById('fp-folha').onclick = function () { A.conta('painel-folha'); folha(A, R, ks, vj, oj, pe, conf, ord.slice(0, 10), baixas, cod, frase); };
    });
  };

  // folha de uma página para imprimir ou guardar em PDF e levar ao SPO / Centro Qualifica
  function folha(A, R, ks, vj, oj, pe, conf, altas, baixas, cod, frase) {
    var hoje = new Date().toLocaleDateString('pt-PT');
    var lin = ks.map(function (k) { var o = A.ordem(R[k].v); return '<tr><td>' + A.esc(FK[k].n) + '<br><small>' + A.esc(FK[k].m) + '</small></td><td>' + o.slice(0, 3).map(function (t) { return A.T[t].n + ' ' + Math.round(R[k].v[t] / 9 * 100) + '%'; }).join(' · ') + '</td></tr>'; }).join('');
    var html = '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Os meus interesses · Degrau</title><style>body{font:13px/1.45 system-ui,sans-serif;color:#18263b;max-width:720px;margin:24px auto;padding:0 16px}h1{font-size:22px;margin:0}h2{font-size:15px;margin:18px 0 6px;border-bottom:2px solid #f2b705}table{width:100%;border-collapse:collapse}td{border-bottom:1px solid #ddd;padding:5px 4px;vertical-align:top}small{color:#555}.n{display:flex;justify-content:space-between;align-items:baseline}.c{background:#fdf6dc;padding:8px 10px;border-radius:8px}ul{margin:4px 0;padding-left:18px}.linhas div{border-bottom:1px solid #bbb;height:24px}@media print{body{margin:0}}</style></head><body>' +
      '<div class="n"><h1>Os meus interesses</h1><span>degrau.eu · ' + hoje + '</span></div><p>Nome: ______________________________ &nbsp; Ano / situação: ______________</p>' +
      '<h2>Resumo</h2><p class="c"><b>' + A.T[oj[0]].n + ' com ' + A.T[oj[1]].n + '</b>' + (pe ? ' («' + A.esc(pe[0]) + '»)' : '') + '. Tipos por ordem: ' + oj.map(function (t) { return A.T[t].n + ' ' + Math.round(vj[t] / 9 * 100) + '%'; }).join(', ') + '.<br>Confiança: <b>' + conf[1] + '</b>. ' + A.esc(conf[2]) + '</p><p>' + frase.replace(/<[^>]+>/g, '').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?\s?/gu, '') + '</p>' +
      '<h2>Ferramentas feitas (' + ks.length + ')</h2><table>' + lin + '</table>' +
      '<h2>Profissões que mais batem com o perfil (' + cod + ')</h2>' + (altas.length ? '<ul>' + altas.slice(0, 10).map(function (x) { return '<li>' + A.esc(x.p.n) + ' · ' + x.a + '%' + (x.al >= 2 ? ' · no topo em ' + x.al + ' de ' + ks.length + ' ferramentas' : '') + '</li>'; }).join('') + '</ul>' : '<p>Nenhuma ainda.</p>') +
      (baixas.length ? '<h2>Profissões sempre no fundo</h2><p>' + baixas.slice(0, 8).map(function (x) { return A.esc(x.p.n); }).join(', ') + '</p>' : '') +
      '<h2>Para conversar com quem orienta</h2><div class="linhas"><div></div><div></div><div></div><div></div></div>' +
      '<p><small>Resultado indicativo, feito com ferramentas do Degrau baseadas no modelo de interesses de Holland (seis tipos). Não é um teste psicológico nem está validado cientificamente. Percentagem das profissões: 85–100 muito parecida, 70–84 parecida, 55–69 algumas coisas em comum, abaixo de 55 pouco a ver. Perfis das profissões: O*NET 30.2 (USDOL/ETA, CC BY 4.0).</small></p>' +
      '<script>window.onload=function(){window.print()}<\/script></body></html>';
    var w = window.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }
})();
