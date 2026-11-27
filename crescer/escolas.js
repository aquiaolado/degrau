/* Degrau: filtro por ciclo nas páginas de escolas por concelho (?f=secundario abre já filtrado; o secundário inclui as escolas profissionais) */
(function(){var b=document.querySelectorAll(".es-f [data-f]"),r=document.querySelectorAll(".es-l .row");if(!b.length)return;
function usa(x){var f=x.dataset.f;b.forEach(function(y){y.classList.toggle("es-on",y===x)});
var g=f==="secundario"?["secundario","cursos-profissionais"]:[f];
r.forEach(function(a){var c=" "+a.dataset.c+" ";a.hidden=f&&!g.some(function(k){return c.indexOf(" "+k+" ")>=0})})}
b.forEach(function(x){x.addEventListener("click",function(){usa(x);if(window.degrauEv)degrauEv("escolas-filtro")})});
var q=(location.search.match(/[?&]f=([a-z0-9-]+)/)||[])[1];if(q)b.forEach(function(x){if(x.dataset.f===q)usa(x)})})();
