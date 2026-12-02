// «X % parecida contigo» nas páginas de profissão (30/11/2026). Lê só o que está guardado neste aparelho
// (degrau-resultados / degrau-perfil, gravados pelas ferramentas de /interesses/). Nada é enviado.
(function () {
  'use strict';
  var h1 = document.querySelector('main h1') || document.querySelector('h1'); if (!h1) return;
  var R = {}, MEIO = { trabalhar: 1, cursores: 1, forcas: 1, 'gosto-e-jeito': 1 };
  try { R = JSON.parse(localStorage.getItem('degrau-resultados') || '{}') || {}; } catch (e) {}
  if (!Object.keys(R).length) { try { var p0 = JSON.parse(localStorage.getItem('degrau-perfil') || 'null'); if (p0 && p0.v) R[p0.o || 'teste'] = p0; } catch (e) {} }
  var ks = Object.keys(R).filter(function (k) { return R[k] && R[k].v && R[k].v.length === 6; });
  var alvo = h1.nextElementSibling && h1.nextElementSibling.tagName === 'P' ? h1.nextElementSibling : h1;
  var box = document.createElement('p'); box.className = 'fi-eu';
  box.style.cssText = 'display:inline-flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:6px 0 10px;padding:6px 12px;border-radius:99px;background:#fdf3cf;color:#141414;font-size:.92rem';
  if (!ks.length) {
    box.innerHTML = '🧭 <a href="/interesses/teste/" style="color:inherit">Faz o teste de interesses</a> e vê quanto esta profissão é parecida contigo.';
    alvo.insertAdjacentElement('afterend', box); return;
  }
  var v = [0, 0, 0, 0, 0, 0], w = 0;
  ks.forEach(function (k) { var x = MEIO[k] ? 0.5 : 1; for (var j = 0; j < 6; j++) v[j] += R[k].v[j] * x; w += x; });
  v = v.map(function (x) { return x / w; });
  function corr(a, b) {
    var ma = 0, mb = 0, i; for (i = 0; i < 6; i++) { ma += a[i] / 6; mb += b[i] / 6; }
    var n = 0, da = 0, db = 0; for (i = 0; i < 6; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) * (a[i] - ma); db += (b[i] - mb) * (b[i] - mb); }
    return da && db ? n / Math.sqrt(da * db) : 0;
  }
  function afin6(v, r) { // igual a afin() em /interesses/ferramentas.js: metade forma (correlação), metade gosto pelos 3 tipos principais da profissão
    var o = [0, 1, 2, 3, 4, 5].sort(function (a, b) { return r[b] - r[a]; }), mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    var g = mx === mn ? 0.5 : (3 * (v[o[0]] - mn) + 2 * (v[o[1]] - mn) + (v[o[2]] - mn)) / (6 * (mx - mn));
    return Math.round(Math.max(0, Math.min(100, 0.5 * (50 + 50 * corr(v, r)) + 50 * g)));
  }
  var url = location.pathname.replace(/index\.html$/, '');
  fetch('/interesses/dados/profissoes.json').then(function (r) { return r.json(); }).then(function (d) {
    var p = d.p.filter(function (x) { return x.u === url; })[0]; if (!p) return;
    var a = afin6(v, p.r);
    var b = a >= 85 ? 'muito parecida contigo' : a >= 70 ? 'parecida contigo' : a >= 55 ? 'algumas coisas em comum' : 'pouco a ver contigo';
    box.innerHTML = '<b style="font-size:1.05rem">' + a + ' %</b> <span>' + b + '</span> <small>· pelas ' + ks.length + ' ferramenta' + (ks.length > 1 ? 's' : '') + ' que fizeste</small> <a href="/interesses/resultados/" style="color:inherit">O meu painel</a>';
    alvo.insertAdjacentElement('afterend', box);
  }).catch(function () {});
})();
