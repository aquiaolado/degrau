// Degrau, formas de orientação n.º 3: «Experimenta antes de decidir» (OCDE Career Readiness: explorar, experimentar, pensar).
// O HTML traz as missões, as perguntas e os programas; aqui tratamos da fase, da profissão escolhida, das missões feitas,
// do «perto de ti» (/interesses/dados/orienta.json) e do diário. Tudo fica só neste aparelho
// (localStorage degrau-experimenta; lê degrau-comeca, degrau-concelho e o perfil de interesses). Nada é enviado.
(function () {
  var box = document.getElementById('ex');
  if (!box) return;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eu(k, o) { try { var E = JSON.parse(localStorage.getItem('degrau-eu') || '{}') || {}, x = E[k] || {}; for (var i in o) x[i] = o[i]; x.d = new Date().toISOString().slice(0, 10); E[k] = x; localStorage.setItem('degrau-eu', JSON.stringify(E)); } catch (e) {} } /* para o painel «Eu» (/comeca/eu/) */
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function lsRaw(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  function hoje() { return new Date().toISOString().slice(0, 10); }
  var est, PROF = [], PU = {};
  function novo() { est = ls('degrau-experimenta') || {}; est.p = est.p || []; est.m = est.m || {}; est.d = est.d || []; }
  function guarda() { ls('degrau-experimenta', est); var mm = Object.keys(est.m).map(function (id) { var b = box.querySelector('li[data-m="' + id + '"] b'); return b ? b.textContent.trim() : ''; }).filter(Boolean); var o = { m: mm, n: est.d.length }; if (Object.keys(PU).length) o.p = est.p.map(function (u) { return PU[u] ? PU[u].n : ''; }).filter(Boolean); eu('experimenta', o); }
  novo();

  /* fase: o que se mostra */
  function faseIni() { if (est.f != null) return est.f; var g = ls('degrau-comeca'); return (g && g[0]) || ''; }
  function aplicaFase() {
    var f = faseIni();
    var r = box.querySelector('input[name=exf][value="' + f + '"]'); if (r) r.checked = true;
    document.querySelectorAll('[data-f]').forEach(function (el) { var a = el.getAttribute('data-f'); el.hidden = !!(f && a && a.indexOf(f) < 0); });
    progresso();
  }
  $('ex-fase').addEventListener('change', function (e) { if (e.target.name === 'exf') { est.f = e.target.value; guarda(); aplicaFase(); } });

  /* missões feitas */
  function progresso() {
    var vis = 0, ok = 0;
    box.querySelectorAll('.ex-m li').forEach(function (li) {
      var id = li.getAttribute('data-m'), cb = li.querySelector('input'), feito = !!est.m[id];
      cb.checked = feito; li.classList.toggle('ex-ok', feito);
      if (!li.hidden) { vis++; if (feito) ok++; }
    });
    $('ex-prog').textContent = !ok ? 'Ainda não marcaste nenhuma missão. Começa pela primeira: dez minutos chegam.' :
      ok === vis ? 'Fizeste todas as missões. Já sabes muito mais do que quando começaste: vê no diário o que se repete.' :
      'Já fizeste ' + ok + ' de ' + vis + ' missões. ' + (ok >= 4 ? 'Estás a ir muito bem.' : 'Um passo de cada vez.');
  }
  box.addEventListener('change', function (e) {
    var li = e.target.closest && e.target.closest('.ex-m li');
    if (!li) return;
    var id = li.getAttribute('data-m');
    if (e.target.checked) est.m[id] = hoje(); else delete est.m[id];
    guarda(); progresso();
  });

  /* profissões */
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
  function escolhe(u) { if (!PU[u] || est.p.indexOf(u) >= 0) return; if (est.p.length >= 3) est.p.shift(); est.p.push(u); guarda(); desenhaP(); }
  function desenhaP() {
    var ch = est.p.filter(function (u) { return PU[u]; });
    $('ex-ps').innerHTML = ch.map(function (u) { return '<span class="ex-tag"><a href="' + esc(u) + '">' + esc(PU[u].n) + '</a><button type="button" data-tira="' + esc(u) + '" aria-label="Tirar ' + esc(PU[u].n) + '">×</button></span>'; }).join('');
    var v = perfil(), su = '';
    if (v) {
      var top = PROF.filter(function (p) { return p.r && p.r.length === 6 && ch.indexOf(p.u) < 0; })
        .map(function (p) { return [afin6(v, p.r), p]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 6);
      su = 'Dos teus interesses: ' + top.map(function (t) { return '<button type="button" data-poe="' + esc(t[1].u) + '">' + esc(t[1].n) + '</button>'; }).join('');
    } else if (!ch.length) su = 'Ideias: ' + ['Enfermeiro', 'Eletricista', 'Designer gráfico', 'Cozinheiro', 'Programador informático', 'Professor do ensino básico']
      .map(function (n) { var p = PROF.filter(function (x) { return norm(x.n).indexOf(norm(n)) === 0; })[0]; return p ? '<button type="button" data-poe="' + esc(p.u) + '">' + esc(p.n) + '</button>' : ''; }).join('');
    $('ex-su').innerHTML = su;
    // missão «ler» e perguntas à medida
    var p1 = ch.length ? PU[ch[ch.length - 1]] : null, a = box.querySelector('li[data-m=ler] a');
    if (a) { a.href = p1 ? p1.u : '/profissoes/'; a.textContent = p1 ? 'Abrir «' + p1.n + '» ›' : 'Ver as 301 profissões ›'; }
    $('ex-qt').textContent = ch.length ? 'Para quem trabalha como ' + ch.map(function (u) { return PU[u].n.toLowerCase(); }).join(', ') : 'Para quem faz o trabalho que te interessa';
    $('ex-qp').innerHTML = p1 ? '<p>Antes de ires, lê <a href="' + esc(p1.u) + '">a página de ' + esc(p1.n.toLowerCase()) + '</a>: ' + esc(p1.d) + ' Assim fazes perguntas melhores.</p>' : '';
  }
  function adiciona() {
    var q = norm($('ex-pi').value); if (!q) return;
    var p = PROF.filter(function (x) { return norm(x.n) === q; })[0] || PROF.filter(function (x) { return norm(x.n).indexOf(q) === 0; })[0] || PROF.filter(function (x) { return norm(x.n).indexOf(q) >= 0; })[0];
    if (p) { escolhe(p.u); $('ex-pi').value = ''; } else $('ex-su').innerHTML = 'Não encontrámos «' + esc($('ex-pi').value) + '». Experimenta outra palavra ou vê a <a href="/profissoes/">lista de profissões</a>.';
  }
  $('ex-pa').onclick = adiciona;
  $('ex-pi').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); adiciona(); } });
  box.addEventListener('click', function (e) {
    var t = e.target;
    if (t.getAttribute('data-poe')) escolhe(t.getAttribute('data-poe'));
    else if (t.getAttribute('data-tira')) { est.p = est.p.filter(function (u) { return u !== t.getAttribute('data-tira'); }); guarda(); desenhaP(); }
    else if (t.getAttribute('data-del')) { est.d.splice(+t.getAttribute('data-del'), 1); guarda(); diario(); }
    else if (t.id === 'ex-cp') {
      var txt = $('ex-qt').textContent + ':\n' + Array.prototype.map.call(box.querySelectorAll('#ex-q li'), function (li, i) { return (i + 1) + '. ' + li.textContent; }).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { t.textContent = 'Copiado'; setTimeout(function () { t.textContent = 'Copiar'; }, 2000); });
    } else if (t.id === 'ex-ap') {
      ls('degrau-experimenta', null); novo(); box.querySelectorAll('input[name=exf]').forEach(function (r) { r.checked = false; });
      aplicaFase(); desenhaP(); diario(); t.parentNode.firstChild.textContent = 'Apagado. ';
    }
  });
  fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); }).then(function (d) {
    PROF = d.p || []; PROF.forEach(function (p) { PU[p.u] = p; });
    $('ex-pl').innerHTML = PROF.map(function (p) { return '<option value="' + esc(p.n) + '">'; }).join('');
    desenhaP();
  }).catch(function () { $('ex-su').innerHTML = 'Não conseguimos carregar as profissões. Vê a <a href="/profissoes/">lista</a>.'; });

  /* perto de ti */
  var O = null;
  function distIES(c) { if (/A[çc]ores/.test(c[1])) return function (x) { return /^Ilha d[eo] (?!Madeira)/.test(x) && x !== 'Ilha da Madeira'; }; if (/Madeira/.test(c[1])) return function (x) { return x === 'Ilha da Madeira'; }; return function (x) { return x === c[1]; }; }
  function perto(k) {
    var c = O.concelhos[k], h = [];
    if (!c) return;
    if (c[5]) h.push(['/escolas/' + k + '/', 'As ' + c[2] + ' escolas de ' + c[0], 'Pergunta na secretaria quando há dia aberto e que cursos profissionais têm.']);
    h.push(['/cursos-profissionais/', 'Cursos profissionais', 'Muitas escolas profissionais deixam-te assistir a uma aula ou visitar as oficinas.']);
    var f = distIES(c), ies = O.ies.filter(function (i) { return f(i[2]); });
    ies.slice(0, 6).forEach(function (i) { h.push([i[1], i[0], 'Ensino superior em ' + i[2] + ': vê os cursos e procura no site o dia aberto e a escola de verão.']); });
    if (ies.length > 6) h.push(['/superior/', 'E mais ' + (ies.length - 6) + ' no distrito', 'Todas as instituições do ensino superior.']);
    O.cq.filter(function (q) { return q[2] === k; }).slice(0, 3).forEach(function (q) { h.push([q[1], q[0], 'Centro Qualifica: orientação gratuita para jovens a partir dos 15 anos e adultos.']); });
    O.se.filter(function (s) { return s[5] && s[5].indexOf(k) >= 0; }).slice(0, 2).forEach(function (s) { h.push([s[3], s[0], 'IEFP: estágios, formação e ofertas de emprego.']); });
    $('ex-pto').innerHTML = h.map(function (a) { return '<a href="' + esc(a[0]) + '"' + (/^https?:/.test(a[0]) ? ' rel="noopener" target="_blank"' : '') + '><b>' + esc(a[1]) + '</b><span>' + esc(a[2]) + '</span></a>'; }).join('');
  }
  fetch('/interesses/dados/orienta.json').then(function (r) { return r.json(); }).then(function (d) {
    O = d; var ks = Object.keys(d.concelhos);
    $('ex-cl').innerHTML = ks.map(function (k) { return '<option value="' + esc(d.concelhos[k][0]) + '">'; }).join('');
    var cur = lsRaw('degrau-concelho');
    if (d.concelhos[cur]) { $('ex-ci').value = d.concelhos[cur][0]; perto(cur); }
    $('ex-ci').addEventListener('change', function () {
      var q = norm(this.value), k = ks.filter(function (k) { return norm(d.concelhos[k][0]) === q; })[0] || ks.filter(function (k) { return norm(d.concelhos[k][0]).indexOf(q) === 0; })[0];
      if (k) { this.value = d.concelhos[k][0]; lsRaw('degrau-concelho', k); perto(k); }
    });
  }).catch(function () {});

  /* diário */
  var GOS = ['Nada', 'Pouco', 'Assim-assim', 'Gostei', 'Adorei'], CON = { s: 'quero saber mais', t: 'talvez', n: 'risquei' };
  function diario() {
    var L = est.d, h = '';
    if (L.length) {
      var sim = L.filter(function (e) { return e.c === 's' && e.o; }).map(function (e) { return e.o; }),
        nao = L.filter(function (e) { return e.c === 'n' && e.o; }).map(function (e) { return e.o; });
      h += '<div class="ex-res"><b>Já apontaste ' + L.length + (L.length === 1 ? ' experiência' : ' experiências') + '.</b> ';
      if (sim.length) h += 'Queres saber mais sobre <b>' + esc(sim.join(', ')) + '</b>: o próximo passo é ver que cursos levam lá, na página da profissão ou em <a href="/que-exames-preciso/">que exames preciso</a>. ';
      if (nao.length) h += 'Riscaste <b>' + esc(nao.join(', ')) + '</b>, e isso também é avançar. ';
      if (!sim.length && !nao.length) h += 'Continua: ao fim de três ou quatro experiências começas a ver o que se repete. ';
      h += 'Podes levar este diário a quem orienta.</div><ul class="ex-en">' + L.map(function (e, i) { return [e, i]; }).reverse().map(function (x) {
        var e = x[0];
        return '<li><small>' + esc(e.d) + ' · ' + esc(e.t) + (e.g != null ? ' · ' + GOS[e.g] : '') + (e.c ? ' · ' + CON[e.c] : '') + '</small><br><b>' + esc(e.o || 'Sem área') + '</b>' +
          (e.n ? '<p>' + esc(e.n) + '</p>' : '') + ' <button type="button" class="ex-apaga" data-del="' + x[1] + '">apagar</button></li>';
      }).join('') + '</ul>';
    }
    $('ex-dl').innerHTML = h;
  }
  $('ex-dg').onclick = function () {
    var f = $('ex-di'), g = f.querySelector('input[name=g]:checked'), c = f.querySelector('input[name=c]:checked');
    var e = { d: hoje(), t: f.t.value, o: f.o.value.trim(), g: g ? +g.value : null, c: c ? c.value : '', n: f.n.value.trim() };
    if (!e.o && !e.n) { f.o.focus(); return; }
    est.d.push(e); est.m.reg = est.m.reg || hoje(); guarda(); f.reset(); diario(); progresso();
  };

  aplicaFase(); diario();
})();
