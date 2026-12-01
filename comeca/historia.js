// Degrau, formas de orientação n.º 6: «A tua história» (abordagem narrativa: construção de carreira e Life Design, Savickas e colegas).
// O HTML traz as perguntas, os cartões (data-t = tema, data-p = frase do retrato) e os temas (#hi-dados). Aqui guardamos as respostas,
// contamos os temas que se repetem entre perguntas, montamos o retrato e o tema de vida (que a pessoa pode mudar), sugerimos
// profissões (/interesses/dados/profissoes.json, junta metade dos interesses se já os fez) e preparamos o caderno para copiar ou imprimir.
// Não interpretamos as respostas. Tudo fica só neste aparelho (localStorage degrau-historia). Nada é enviado.
(function () {
  var box = document.getElementById('hi');
  if (!box) return;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eu(k, o) { try { var E = JSON.parse(localStorage.getItem('degrau-eu') || '{}') || {}, x = E[k] || {}; for (var i in o) x[i] = o[i]; x.d = new Date().toISOString().slice(0, 10); E[k] = x; localStorage.setItem('degrau-eu', JSON.stringify(E)); } catch (e) {} } /* para o painel «Eu» (/comeca/eu/) */
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var T = JSON.parse($('hi-dados').textContent).t, res = $('hi-res');
  var est;
  function novo() { est = ls('degrau-historia') || {}; est.c = est.c || {}; est.x = est.x || {}; }
  function guarda() { est.d = Date.now(); ls('degrau-historia', est); }
  novo();

  /* repor e guardar respostas */
  function repor() {
    box.querySelectorAll('[data-c]').forEach(function (g) {
      var v = est.c[g.getAttribute('data-c')] || [];
      g.querySelectorAll('input').forEach(function (i) { i.checked = v.indexOf(i.value) >= 0; });
    });
    box.querySelectorAll('[data-k]').forEach(function (i) { i.value = est.x[i.getAttribute('data-k')] || ''; });
  }
  box.addEventListener('change', function (e) {
    var g = e.target.closest('[data-c]'); if (!g) return;
    est.c[g.getAttribute('data-c')] = [].map.call(g.querySelectorAll('input:checked'), function (i) { return i.value; });
    guarda(); resultado();
  });
  var tmo;
  box.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    est.x[k] = e.target.value.slice(0, 1500); guarda();
    clearTimeout(tmo); tmo = setTimeout(resultado, 600);
  });
  $('hi-lm').addEventListener('click', function (e) {
    if (e.target.tagName !== 'BUTTON') return;
    var i = box.querySelector('[data-k=lema]'); i.value = e.target.textContent; est.x.lema = i.value; guarda(); resultado();
  });

  /* o que foi escolhido em cada pergunta */
  var SEC = { m: 'nos teus modelos', med: 'no que lês e vês', his: 'na tua história preferida', son: 'no que querias ser', mom: 'no teu momento' };
  function marcados(c) { var g = box.querySelector('[data-c="' + c + '"]'); return g ? [].slice.call(g.querySelectorAll('input:checked')) : []; }
  function sec(s) { return s === 'm' ? marcados('m0').concat(marcados('m1'), marcados('m2')) : marcados(s); }
  function x(k) { return (est.x[k] || '').trim(); }
  function lista(a) { a = a.filter(Boolean); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
  function rotulos(L) { var v = {}; return L.map(function (i) { return (i.getAttribute('data-p') || i.parentNode.textContent).trim(); }).filter(function (s) { if (v[s]) return false; v[s] = 1; return true; }); }

  function temas() {
    var c = {}, onde = {};
    Object.keys(SEC).forEach(function (s) {
      var vis = {};
      sec(s).forEach(function (i) { var t = i.getAttribute('data-t'); c[t] = (c[t] || 0) + 1; if (!vis[t]) { vis[t] = 1; (onde[t] = onde[t] || []).push(s); } });
    });
    return Object.keys(c).map(function (t) { return { t: t, n: c[t], s: onde[t] }; })
      .sort(function (a, b) { return b.s.length - a.s.length || b.n - a.n; });
  }
  function respondidas() {
    var n = 0;
    if (sec('m').length || x('m0n') || x('m1n') || x('m2n')) n++;
    if (sec('med').length || x('medt')) n++;
    if (sec('his').length || x('hist')) n++;
    if (x('lema')) n++;
    if (sec('son').length || x('sont')) n++;
    if (sec('mom').length || x('momt')) n++;
    return n;
  }

  /* retrato e tema de vida */
  function retrato() {
    var p = [], mods = rotulos(sec('m')).slice(0, 4), nomes = [x('m0n'), x('m1n'), x('m2n')].filter(Boolean);
    if (mods.length) p.push('<p><b>Quem queres ser.</b> ' + (nomes.length ? 'Admiravas ' + esc(lista(nomes)) + '. ' : '') +
      'Os modelos que escolhemos em criança dizem muito sobre a pessoa que estamos a construir: alguém que <b>' + esc(lista(mods)) + '</b>.</p>');
    var med = rotulos(sec('med')).slice(0, 4).map(function (s) { return s.toLowerCase(); });
    if (med.length) p.push('<p><b>Onde te sentes em casa.</b> Em sítios onde se fala de <b>' + esc(lista(med)) + '</b>. ' +
      'Procura cursos, escolas e trabalhos com este ambiente.</p>');
    var his = rotulos(sec('his')).slice(0, 3);
    if (his.length || x('hist')) p.push('<p><b>A história que queres viver.</b> ' + (x('hist') ? 'Gostas de «' + esc(x('hist')) + '». ' : '') +
      (his.length ? 'A personagem principal quer <b>' + esc(lista(his)) + '</b>. Talvez seja também o que tu queres fazer pelos outros e por ti.' : '') + '</p>');
    if (x('lema')) p.push('<p><b>O conselho que dás a ti próprio.</b> «' + esc(x('lema')) + '». Volta a esta frase quando tiveres de decidir.</p>');
    var son = rotulos(sec('son')).map(function (s) { return s.toLowerCase(); });
    if (x('sont') || son.length) p.push('<p><b>O que te atraía em criança.</b> ' + (x('sont') ? 'Querias ser ' + esc(x('sont')) + '. ' : '') +
      (son.length ? 'Nessa profissão: ' + esc(lista(son)) + '. ' : '') + 'O que ainda fica disso hoje?</p>');
    var mom = rotulos(sec('mom')).map(function (s) { return s.toLowerCase(); });
    if (mom.length) p.push('<p><b>Quando és mesmo tu.</b> No teu momento estavas ' + esc(lista(mom)) + '. Repara se isto aparece no teu dia a dia.</p>');
    return p.join('');
  }
  function temaVida() {
    var mods = rotulos(sec('m')).slice(0, 2), med = rotulos(sec('med')).slice(0, 2).map(function (s) { return s.toLowerCase(); }), his = rotulos(sec('his')).slice(0, 1);
    var s = 'Quero ser alguém que ' + (mods.length ? lista(mods) : '…');
    if (med.length) s += ', num sítio onde se fala de ' + lista(med);
    if (his.length) s += ', para ' + his[0];
    s += '.';
    if (x('lema')) s += ' O meu lema: «' + x('lema') + '».';
    return s;
  }

  /* profissões */
  var PROF = null;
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
  function profissoes(tm) {
    if (!PROF) return '<p>A carregar profissões…</p>';
    var v = [0, 0, 0, 0, 0, 0];
    tm.forEach(function (o) { var w = T[o.t] ? T[o.t][1] : null; if (w) for (var j = 0; j < 6; j++) v[j] += w[j] * (o.s.length + o.n / 3); });
    var pf = perfil(), top = tm.slice(0, 3);
    var L = PROF.filter(function (p) { return p.r && p.r.length === 6; }).map(function (p) {
      var s = corr(v, p.r), s0 = s; if (pf) s = (s + corr(pf, p.r)) / 2;
      var mx = p.r.indexOf(Math.max.apply(null, p.r));
      var porque = top.filter(function (o) { var w = T[o.t][1]; return w[mx] >= 1.5; }).map(function (o) { return T[o.t][0].toLowerCase(); });
      return { p: p, s: s, o: Math.max(0, Math.round(50 + s0 * 50)), q: porque };
    }).sort(function (a, b) { return b.s - a.s; });
    var m = {}; L.forEach(function (o) { m[o.p.u] = o.o; }); eu('historia', { s: m, l: tm.slice(0, 3).map(function (o) { return T[o.t] ? T[o.t][0] : o.t; }), t: x('tema') || temaVida() });
    var vis = {}, out = [];
    L.forEach(function (o) { if (out.length < 9 && (vis[o.p.ss] || 0) < 2) { vis[o.p.ss] = (vis[o.p.ss] || 0) + 1; out.push(o); } });
    return '<div class="hi-tm">' + out.map(function (o) {
      return '<a href="' + esc(o.p.u) + '"><b>' + esc(o.p.n) + '</b><span>' + esc(o.p.d) + ' · ' + Math.max(0, Math.round(50 + o.s * 50)) + '% de encaixe' +
        (o.q.length ? '. Porque aparece: ' + esc(lista(o.q)) : '') + '</span></a>';
    }).join('') + '</div><p class="hi-d" style="margin-top:8px">' + (pf ? 'Juntámos os temas da tua história ao teu perfil de interesses.'
      : 'Só com a tua história. Faz o <a href="/interesses/teste/">teste vocacional</a> e juntamos os teus interesses.') + ' São pistas para explorar, não respostas.</p>';
  }

  /* perguntas para continuar */
  function perguntas(tm) {
    var q = [];
    if (tm[0]) q.push('«' + T[tm[0].t][0] + '» aparece várias vezes. Em que cursos ou trabalhos farias isto todos os dias?');
    if (sec('m').length) q.push('Das qualidades dos teus modelos, qual já tens? Qual queres ainda ganhar?');
    if (sec('his').length) q.push('O problema da personagem da tua história preferida é parecido com algum que tu viveste?');
    if (x('lema')) q.push('Que conselho te daria o teu lema sobre a escolha que tens à frente?');
    if (x('sont')) q.push('O que querias ser em criança ainda te diz alguma coisa? Há uma profissão de hoje com a mesma essência?');
    q.push('Quem te conhece bem reconhece-te neste retrato? Pergunta a uma pessoa de confiança.');
    return '<ul class="hi-qs">' + q.slice(0, 5).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
  }

  function textoCaderno(tm) {
    var L = ['A minha história (Degrau, degrau.eu' + location.pathname + ')', ''];
    [0, 1, 2].forEach(function (i) { var n = x('m' + i + 'n'), r = rotulos(marcados('m' + i)); if (n || r.length || x('m' + i + 't')) L.push('Admirava: ' + (n || '—') + (x('m' + i + 't') ? ' (' + x('m' + i + 't') + ')' : '') + (r.length ? ': ' + lista(r) : '')); });
    if (x('medt') || sec('med').length) L.push('Leio, vejo e sigo: ' + [x('medt'), lista(rotulos(sec('med')))].filter(Boolean).join(' · '));
    if (x('hist') || x('hisx') || sec('his').length) L.push('História preferida: ' + [x('hist'), x('hisx'), lista(rotulos(sec('his')))].filter(Boolean).join(' · '));
    if (x('lema')) L.push('Lema: «' + x('lema') + '»');
    if (x('sont') || sec('son').length) L.push('Em criança queria ser: ' + [x('sont'), lista(rotulos(sec('son')))].filter(Boolean).join(' · '));
    if (x('momt') || sec('mom').length) L.push('Um momento em que fui eu: ' + [x('momt'), lista(rotulos(sec('mom')))].filter(Boolean).join(' · '));
    if (x('d10')) L.push('Daqui a 10 anos: ' + x('d10'));
    if (tm.length) { L.push(''); L.push('O que se repete: ' + tm.slice(0, 4).map(function (o) { return T[o.t][0] + ' (' + o.s.length + ')'; }).join('; ')); }
    L.push(''); L.push('O meu tema de vida: ' + (x('tema') || temaVida()));
    return L.join('\n');
  }

  function resultado() {
    if (respondidas() < 2) return;
    var tm = temas(), rep = tm.filter(function (o) { return o.s.length >= 2; }), mostra = (rep.length ? rep : tm).slice(0, 4);
    var h = '<h3>O que se repete na tua história</h3>';
    if (!tm.length) h += '<p>Marca alguns cartões nas perguntas (o que tinham de especial, de que falam, o que faz a personagem) e mostramos-te os temas que se repetem.</p>';
    else {
      h += '<p>' + (rep.length ? 'Estes temas aparecem em mais do que uma pergunta. Quando uma coisa volta várias vezes, vale a pena prestar-lhe atenção.'
        : 'Ainda nenhum tema aparece em duas perguntas. Responde a mais algumas e vê se começa a surgir um fio.') + '</p><div class="hi-tm">' +
        mostra.map(function (o) {
          return '<a href="' + esc(T[o.t][2]) + '"><b>' + esc(T[o.t][0]) + ' <span class="hi-dots" aria-hidden="true">' + '●'.repeat(Math.min(5, o.s.length)) + '</span></b><span>Aparece ' +
            esc(lista(o.s.map(function (s) { return SEC[s]; }))) + '. Vê profissões ligadas a isto.</span></a>';
        }).join('') + '</div>';
    }
    var r = retrato();
    if (r) h += '<h3>O teu retrato</h3><div class="hi-ret">' + r + '</div>';
    h += '<h3>O teu tema de vida</h3><div class="hi-tv"><p>Juntámos as tuas respostas numa frase. É um rascunho: muda as palavras até soar a ti. ' +
      'Fica guardada e vai contigo para o caderno.</p><textarea id="hi-tema" aria-label="O teu tema de vida"></textarea>' +
      '<button type="button" class="hi-bt" id="hi-rf">Voltar a gerar a frase</button></div>';
    if (tm.length) h += '<h3>Profissões que combinam com a tua história</h3><div id="hi-pf">' + profissoes(tm) + '</div>';
    h += '<h3>Perguntas para pensares (ou levares a uma conversa)</h3>' + perguntas(tm);
    h += '<p><button type="button" class="hi-bt" id="hi-cp">Copiar o caderno</button><button type="button" class="hi-bt" id="hi-pr">Imprimir ou guardar em PDF</button></p>' +
      '<p class="hi-d">Leva o caderno ao psicólogo da escola (SPO), a um Centro Qualifica ou a quem te conhece bem. É um ótimo ponto de partida para uma conversa.</p>';
    var foco = document.activeElement && document.activeElement.id === 'hi-tema';
    if (foco) return;
    res.innerHTML = h;
    var t = $('hi-tema'); t.value = x('tema') || temaVida();
    t.addEventListener('input', function () { est.x.tema = t.value.slice(0, 600); guarda(); });
    $('hi-rf').onclick = function () { est.x.tema = ''; guarda(); t.value = temaVida(); };
    $('hi-cp').onclick = function () {
      var b = this, s = textoCaderno(temas());
      (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { b.textContent = 'Copiado'; }, function () { window.prompt('Copia o texto:', s); });
    };
    $('hi-pr').onclick = function () { $('hi-pt').textContent = textoCaderno(temas()); window.print(); };
  }

  fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); }).then(function (d) {
    PROF = d.p || []; var el = $('hi-pf'); if (el) el.innerHTML = profissoes(temas());
  }).catch(function () { PROF = []; var el = $('hi-pf'); if (el) el.innerHTML = '<a href="/profissoes/">Ver todas as profissões</a>'; });

  $('hi-ap').onclick = function () { ls('degrau-historia', null); novo(); repor(); location.reload(); };

  repor(); resultado();
})();
