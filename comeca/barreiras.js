// Degrau, formas de orientação n.º 5: «O que te pode travar?» (teoria social cognitiva da carreira: apoios e barreiras; Gottfredson).
// O HTML traz as barreiras e os apoios; aqui tratamos da fase, das respostas, da ordem do resultado, de quem está do teu lado,
// do «perto de ti» (/interesses/dados/orienta.json), do «Surpreende-me» (/interesses/dados/profissoes.json) e da lista para copiar.
// Tudo fica só neste aparelho (localStorage degrau-barreiras; lê degrau-comeca, degrau-concelho e o perfil de interesses). Nada é enviado.
(function () {
  var box = document.getElementById('ba');
  if (!box) return;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eu(k, o) { try { var E = JSON.parse(localStorage.getItem('degrau-eu') || '{}') || {}, x = E[k] || {}; for (var i in o) x[i] = o[i]; x.d = new Date().toISOString().slice(0, 10); E[k] = x; localStorage.setItem('degrau-eu', JSON.stringify(E)); } catch (e) {} } /* para o painel «Eu» (/comeca/eu/) */
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function lsRaw(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  var est;
  function novo() { est = ls('degrau-barreiras') || {}; est.b = est.b || {}; est.l = est.l || []; }
  function guarda() { ls('degrau-barreiras', est); }
  novo();

  /* fase */
  function fase() { if (est.f != null) return est.f; var g = ls('degrau-comeca'); return (g && g[0]) || ''; }
  function aplicaFase() {
    var f = fase(), r = box.querySelector('input[name=baf][value="' + f + '"]'); if (r) r.checked = true;
    box.querySelectorAll('li[data-f]').forEach(function (el) { var a = el.getAttribute('data-f'); el.hidden = !!(f && a && a.indexOf(f) < 0); });
    resultado();
  }
  $('ba-fase').addEventListener('change', function (e) { if (e.target.name === 'baf') { est.f = e.target.value; guarda(); aplicaFase(); } });

  /* respostas e resultado */
  $('ba-q').addEventListener('change', function (e) {
    var fs = e.target.closest('fieldset'); if (!fs) return;
    est.b[fs.getAttribute('data-b')] = +e.target.value; guarda(); resultado();
  });
  function titulo(id) { var s = box.querySelector('#ap-' + id + ' summary'); return s ? s.textContent : id; }
  function resultado() {
    box.querySelectorAll('#ba-q fieldset').forEach(function (fs) {
      var id = fs.getAttribute('data-b'), v = est.b[id];
      fs.querySelectorAll('input').forEach(function (i) { i.checked = v != null && +i.value === v; });
      fs.classList.toggle('ba-m', v === 2);
    });
    var sel = Object.keys(est.b).filter(function (k) { return est.b[k] > 0; }), resp = Object.keys(est.b).length;
    sel.sort(function (a, b) { return est.b[b] - est.b[a]; });
    var ord = {}; sel.forEach(function (k, i) { ord[k] = i; });
    eu('barreiras', { l: sel.slice(0, 5).map(function (k) { var g = box.querySelector('fieldset[data-b="' + k + '"] legend'); return [g ? g.textContent.trim() : k, est.b[k], k]; }) });
    box.querySelectorAll('.ba-ap').forEach(function (d) {
      var id = d.getAttribute('data-b'), on = id in ord;
      d.hidden = sel.length > 0 && !on; d.open = on; d.style.order = on ? ord[id] : 99;
      d.classList.toggle('ba-muito', est.b[id] === 2);
      var sm = d.querySelector('summary small'); if (sm) sm.remove();
      if (on) d.querySelector('summary').insertAdjacentHTML('beforeend', ' <small>· pesa ' + (est.b[id] === 2 ? 'muito' : 'um pouco') + '</small>');
    });
    $('ba-sos').innerHTML = est.b.bem > 0 ? '<div class="ba-sos"><b>Antes de tudo, cuida de ti.</b> Se te sentes em baixo há algum tempo, liga para o SNS 24, ' +
      '<a href="tel:808242424">808 24 24 24</a>, e escolhe a opção 4: é aconselhamento psicológico gratuito, todos os dias. Se estiveres em perigo, liga 112.</div>' : '';
    if (!sel.length) {
      $('ba-rd').textContent = resp ? 'Disseste que nada disto te trava. Ótimo! Os apoios ficam aqui, por tema, se um dia precisares.' :
        'Ainda não respondeste: aqui estão todos os apoios, por tema. Abre os que te interessam.';
      $('ba-sum').innerHTML = ''; return;
    }
    var muito = sel.filter(function (k) { return est.b[k] === 2; });
    $('ba-rd').textContent = 'Do que pesa mais para o que pesa menos. Cada pedra no caminho tem pelo menos um apoio.';
    var h = '<div class="ba-sum"><p><b>' + (sel.length === 1 ? 'Há uma coisa que te pode travar' : 'Há ' + sel.length + ' coisas que te podem travar') +
      (muito.length ? ', e ' + (muito.length === 1 ? 'uma pesa' : muito.length + ' pesam') + ' muito' : '') + '.</b> ' +
      (sel.length >= 4 ? 'É muito para levar sozinho: mostra esta lista a alguém de confiança ou a quem orienta, e começa pela primeira.' :
        'Não és o único, e nada disto decide o teu futuro. Começa pelo primeiro apoio da lista.') + '</p>' +
      '<button type="button" id="ba-cp">Copiar a minha lista</button><button type="button" onclick="window.print()">Imprimir</button> <span id="ba-cpo" aria-live="polite"></span></div>';
    $('ba-sum').innerHTML = h;
    $('ba-cp').onclick = function () {
      var t = 'Os meus apoios (degrau.eu' + location.pathname + ')\n';
      sel.forEach(function (k) {
        t += '\n• ' + titulo(k) + (est.b[k] === 2 ? ' (pesa muito)' : '') + '\n';
        box.querySelectorAll('#ap-' + k + ' li').forEach(function (li) { if (li.hidden) return; var a = li.querySelector('a'); t += '  - ' + li.querySelector('b').textContent + ': ' + a.href + '\n'; });
      });
      var ok = function () { $('ba-cpo').textContent = 'Copiado.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { $('ba-cpo').textContent = 'Não deu para copiar: usa Imprimir.'; });
    };
  }

  /* quem está do teu lado */
  function lado() {
    box.querySelectorAll('#ba-l input').forEach(function (i) { i.checked = est.l.indexOf(i.value) >= 0; });
    var L = est.l, t;
    if (L.indexOf('nin') >= 0) t = '<b>Não tens de fazer isto sozinho.</b> Há pessoas cujo trabalho é ajudar-te, de graça: o psicólogo da escola (SPO), um <a href="/centros-qualifica/">Centro Qualifica</a> ' +
      'ou o centro de emprego. Vê <a href="/interesses/#quem-orienta">quem orienta perto de ti</a>. E se precisares de falar com alguém agora: SNS 24, 808 24 24 24, opção 4.';
    else if (!L.length) t = 'Uma pessoa de confiança faz muita diferença: quem te ouve, te dá informação ou te acompanha a uma visita.';
    else t = '<b>Tens ' + (L.length === 1 ? 'alguém' : L.length + ' tipos de pessoas') + ' do teu lado.</b> Mostra-lhes a tua lista de apoios e pede ajuda com o primeiro passo.' +
      (L.indexOf('spo') < 0 ? ' Junta também quem orienta: o <a href="/guia/orientacao/">SPO ou um Centro Qualifica</a> conhecem os apoios por dentro.' : '');
    $('ba-lt').innerHTML = t;
  }
  $('ba-l').addEventListener('change', function (e) {
    var v = e.target.value; est.l = est.l.filter(function (x) { return x !== v; });
    if (e.target.checked) { if (v === 'nin') est.l = []; else est.l = est.l.filter(function (x) { return x !== 'nin'; }); est.l.push(v); }
    guarda(); lado();
  });

  /* perto de ti */
  var O = null;
  function distIES(c) { if (/A[çc]ores/.test(c[1])) return function (x) { return /^Ilha d[eo] (?!Madeira)/.test(x) && x !== 'Ilha da Madeira'; }; if (/Madeira/.test(c[1])) return function (x) { return x === 'Ilha da Madeira'; }; return function (x) { return x === c[1]; }; }
  function perto(k) {
    var c = O.concelhos[k], h = []; if (!c) return;
    if (c[5]) h.push(['/escolas/' + k + '/', 'As ' + c[2] + ' escolas de ' + c[0], 'Na secretaria tratam da Ação Social Escolar e do transporte escolar.']);
    O.cq.filter(function (q) { return q[2] === k; }).slice(0, 3).forEach(function (q) { h.push([q[1], q[0], 'Centro Qualifica: orientação gratuita, RVCC e cursos para adultos.']); });
    O.se.filter(function (s) { return s[5] && s[5].indexOf(k) >= 0; }).slice(0, 2).forEach(function (s) { h.push([s[3], s[0], 'IEFP: formação com apoios, estágios e emprego.']); });
    var f = distIES(c), ies = O.ies.filter(function (i) { return f(i[2]); });
    ies.slice(0, 4).forEach(function (i) { h.push([i[1], i[0], 'Ensino superior em ' + i[2] + ': os serviços de ação social tratam das bolsas, das residências e do apoio aos estudantes.']); });
    if (ies.length > 4) h.push(['/superior/', 'E mais ' + (ies.length - 4) + ' no distrito', 'Todas as instituições do ensino superior.']);
    h.push(['/bolsas/', 'Simulador de bolsa', 'Vê se tens direito a bolsa no ensino superior e quanto recebes.']);
    $('ba-pto').innerHTML = h.map(function (a) { return '<a href="' + esc(a[0]) + '"' + (/^https?:/.test(a[0]) ? ' rel="noopener" target="_blank"' : '') + '><b>' + esc(a[1]) + '</b><span>' + esc(a[2]) + '</span></a>'; }).join('');
  }
  fetch('/interesses/dados/orienta.json').then(function (r) { return r.json(); }).then(function (d) {
    O = d; var ks = Object.keys(d.concelhos);
    $('ba-cl').innerHTML = ks.map(function (k) { return '<option value="' + esc(d.concelhos[k][0]) + '">'; }).join('');
    var cur = lsRaw('degrau-concelho');
    if (d.concelhos[cur]) { $('ba-ci').value = d.concelhos[cur][0]; perto(cur); }
    $('ba-ci').addEventListener('change', function () {
      var q = norm(this.value), k = ks.filter(function (k) { return norm(d.concelhos[k][0]) === q; })[0] || ks.filter(function (k) { return norm(d.concelhos[k][0]).indexOf(q) === 0; })[0];
      if (k) { this.value = d.concelhos[k][0]; lsRaw('degrau-concelho', k); perto(k); }
    });
  }).catch(function () {});

  /* Surpreende-me: segmentos onde trabalham sobretudo homens (para elas) ou sobretudo mulheres (para eles) */
  var SEG = {
    f: ['eletricidade-eletronica-e-energia', 'mecanica-e-reparacao-de-veiculos', 'metalomecanica-soldadura-e-maquinacao', 'oficios-da-construcao', 'engenharia-civil-e-obras',
      'programar-e-criar-software', 'redes-e-ciberseguranca', 'dados-e-inteligencia-artificial', 'mecanica-aeronautica-e-transportes', 'transportes-conduzir-navegar-e-assistir', 'forcas-armadas'],
    m: ['enfermagem', 'cabelo-estetica-e-bem-estar', 'cuidar-de-criancas-idosos-e-familias', 'intervencao-social-e-comunitaria', 'psicologia', 'nutricao-e-alimentacao-saudavel', 'reabilitacao-e-terapias', 'professores-e-educadores']
  };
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
  function surpreende() {
    var g = est.g || '', r = box.querySelector('input[name=bag][value="' + g + '"]'); if (r) r.checked = true;
    if (!g) { $('ba-gs').innerHTML = ''; return; }
    if (!PROF) { $('ba-gs').innerHTML = '<p>A carregar…</p>'; return; }
    var segs = g === 'x' ? SEG.f.concat(SEG.m) : SEG[g], pf = perfil();
    var L = PROF.filter(function (p) { return segs.indexOf(p.ss) >= 0; });
    L.forEach(function (p, i) { p._s = pf && p.r ? corr(pf, p.r) : -i; });
    if (pf) L.sort(function (a, b) { return b._s - a._s; });
    else { var por = {}; L = L.filter(function (p) { por[p.ss] = (por[p.ss] || 0) + 1; return por[p.ss] <= 1; }); }
    $('ba-gs').innerHTML = L.slice(0, 9).map(function (p) {
      return '<a href="' + esc(p.u) + '"><b>' + esc(p.n) + '</b><span>' + esc(p.d) + (pf ? ' · ' + Math.max(0, Math.round(50 + p._s * 50)) + '% parecida contigo' : '') + '</span></a>';
    }).join('') + '<p class="ba-d" style="grid-column:1/-1;margin:4px 0 0">' + (pf ? 'Ordenadas pelo teu perfil de interesses.' : 'Faz o <a href="/interesses/teste/">teste vocacional</a> e ordenamos estas profissões pelo teu perfil.') + '</p>';
  }
  $('ba-g').addEventListener('change', function (e) { if (e.target.name === 'bag') { est.g = e.target.value; guarda(); surpreende(); } });
  fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); }).then(function (d) { PROF = d.p || []; surpreende(); }).catch(function () {
    $('ba-gs').innerHTML = '<a href="/profissoes/"><b>Ver todas as profissões</b><span>Não conseguimos carregar a lista agora.</span></a>';
  });

  $('ba-ap').onclick = function () { ls('degrau-barreiras', null); novo(); aplicaFase(); lado(); surpreende(); this.parentNode.textContent = 'Apagado. Este aparelho já não guarda as tuas respostas.'; };

  aplicaFase(); lado(); surpreende();
})();
