// Escolher profissão pelo objetivo (30/11/2026). Lê /interesses/dados/objetivo.json e profissoes.json. Nada é enviado.
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var DADOS = null;
  function carregar(cb) {
    if (DADOS) return cb(DADOS);
    Promise.all([fetch('/interesses/dados/objetivo.json').then(function (r) { return r.json(); }), fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); })])
      .then(function (x) { DADOS = { o: x[0], p: x[1].p }; var m = {}; DADOS.p.forEach(function (p) { (p.isco || []).forEach(function (c) { (m[c] = m[c] || []).push(p); }); }); DADOS.porIsco = m; cb(DADOS); });
  }
  // /profissoes/futuro/: falta e excesso por país (ELA 2025)
  var sel = document.getElementById('ob-p'), alvo = document.getElementById('ob-pl');
  if (sel && alvo) {
    var mostra = function () {
      carregar(function (D) {
        var g = sel.value, f = [], x = [];
        Object.keys(D.o.fut.ela).forEach(function (c) { var v = D.o.fut.ela[c]; if (v[0].indexOf(g) >= 0) f.push(c); if (v[1].indexOf(g) >= 0) x.push(c); });
        var li = function (c) {
          var ps = D.porIsco[c] || [], v = D.o.fut.ela[c];
          var nome = ps.length ? ps[0].n : v[2];
          var lig = ps.length ? '<small class="ob-pr">No Degrau: ' + ps.slice(0, 3).map(function (p) { return '<a href="' + esc(p.u) + '">' + esc(p.n) + '</a>'; }).join(', ') + '</small>' : '<small>' + esc(v[2]) + '</small>';
          return '<li><div><b>' + esc(nome) + '</b>' + lig + '</div></li>';
        };
        var ord = function (a, b) { return (D.porIsco[b] ? 1 : 0) - (D.porIsco[a] ? 1 : 0); };
        var nome = sel.options[sel.selectedIndex].text;
        var lista = function (a) {
          a = a.sort(ord); if (!a.length) return '<ul class="ob-l"><li>Sem profissões nesta lista.</li></ul>';
          var s = '<ul class="ob-l">' + a.slice(0, 12).map(li).join('') + '</ul>';
          if (a.length > 12) s += '<details><summary>Ver mais ' + (a.length - 12) + '</summary><ul class="ob-l">' + a.slice(12).map(li).join('') + '</ul></details>';
          return s;
        };
        alvo.innerHTML = '<div><h3>Falta gente em ' + esc(nome) + ' (' + f.length + ')</h3>' + lista(f) + '</div>' +
          '<div><h3>Sobra gente em ' + esc(nome) + ' (' + x.length + ')</h3>' + lista(x) + '</div>';
      });
    };
    sel.addEventListener('change', mostra); mostra();
  }
  window.DegrauObjetivo = { carregar: carregar, esc: esc };
})();
