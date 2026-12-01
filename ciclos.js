(function(){try{var m=location.search.match(/[?&]sou=([afo])/);if(m)localStorage.setItem("degrau-pub",m[1])}catch(e){}})();/*sou*/
(function(){var K="degrau-pub",C="degrau-ciclo";function g(k){try{return localStorage.getItem(k)}catch(e){return null}}function s(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}
var m=document.querySelector("main[data-cc]");if(m){var bs=m.querySelectorAll(".cc-pub button");function set(p){if(p)m.setAttribute("data-pubsel",p);else m.removeAttribute("data-pubsel");bs.forEach(function(b){b.setAttribute("aria-pressed",b.dataset.pub===p?"true":"false")})}
bs.forEach(function(b){b.addEventListener("click",function(){var p=m.getAttribute("data-pubsel")===b.dataset.pub?"":b.dataset.pub;s(K,p);set(p)})});set(g(K)||"");
var mm=location.pathname.match(/^\/ciclos\/([^\/]+)\//);if(mm)s(C,mm[1])}
var c=g(C);if(c){var a=document.querySelector('.cc-inig [data-ciclo="'+c+'"]');if(a)a.classList.add("meu")}})();
