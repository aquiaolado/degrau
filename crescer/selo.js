/* Degrau 24 Nov 2026 (lote 4): gerador do código do selo e da caixa de turmas em /para-entidades/. */
(function(){
"use strict";
function $(i){return document.getElementById(i)}
var u=$("pe-u"),s=$("pe-s"),c=$("pe-c"),en=$("pe-e"),x=$("pe-x"),fr=$("pe-f");if(!u)return;
function esc(t){return String(t).replace(/[&<>"]/g,function(k){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[k]})}
function selo(){var v=(document.querySelector("[name=pe-v]:checked")||{}).value||"",h=u.value.trim();
 if(!/^https:\/\/degrau\.eu\/[a-z0-9\/_-]*$/i.test(h))h="https://degrau.eu/";
 s.value='<a href="'+esc(h)+'" target="_blank" rel="noopener"><img src="https://degrau.eu/selo/estamos-no-degrau'+v+'.svg" alt="Estamos no Degrau" width="200" height="64"></a>'}
function caixa(e){if(e&&e.target===c&&c.value)en.value="";if(e&&e.target===en&&en.value)c.value="";
 var q=c.value?"?c="+encodeURIComponent(c.value):(en.value?"?e="+encodeURIComponent(en.value):"");
 x.value='<iframe src="https://degrau.eu/caixa/'+q+'" title="Turmas no Degrau" width="100%" height="420" style="border:0;max-width:480px" loading="lazy"></iframe>';
 fr.src="/caixa/"+q}
u.addEventListener("input",selo);document.querySelectorAll("[name=pe-v]").forEach(function(r){r.addEventListener("change",selo)});
c.addEventListener("change",caixa);en.addEventListener("change",caixa);selo();caixa();
document.querySelectorAll("[data-copiar]").forEach(function(b){b.addEventListener("click",function(){var t=$(b.dataset.copiar);t.select();
 var ok=function(){var o=b.textContent;b.textContent="Copiado ✓";setTimeout(function(){b.textContent=o},1800);if(window.degrauEv)window.degrauEv("copiar-"+b.dataset.copiar)};
 if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(ok,function(){document.execCommand("copy");ok()});else{document.execCommand("copy");ok()}})});
})();
