/* Degrau: filtro por ciclo nas páginas de escolas por concelho */
(function(){var b=document.querySelectorAll(".es-f [data-f]"),r=document.querySelectorAll(".es-l .row");if(!b.length)return;
b.forEach(function(x){x.addEventListener("click",function(){var f=x.dataset.f;b.forEach(function(y){y.classList.toggle("es-on",y===x)});
r.forEach(function(a){a.hidden=f&&(" "+a.dataset.c+" ").indexOf(" "+f+" ")<0});if(window.degrauEv)degrauEv("escolas-filtro")})})})();
