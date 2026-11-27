(function(){var s=document.getElementById('noticias');if(!s||!window.fetch)return;
var M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],L=[],T='';
function e(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function d(x){return x&&x.length==10?(+x.slice(8))+' '+M[+x.slice(5,7)-1]+' '+x.slice(0,4):''}
function v(){var h='',n=0;L.forEach(function(x){if(n>=24||(T&&x.tipo!==T))return;n++;var dd=x.data?d(x.data):(x.visto?'vista a '+d(x.visto):'');
h+='<li><a href="'+e(x.url)+'" rel="noopener" target="_blank">'+e(x.titulo)+'</a><small>'+e(x.fonte)+(dd?' · '+dd:'')+'</small></li>'});
s.querySelector('.nt-l').innerHTML=h}
fetch('/novidades/noticias.php').then(function(r){return r.json()}).then(function(j){L=j.noticias||[];if(!L.length)return;
if(j.quando)s.querySelector('.nt-q').textContent='; última a '+d(j.quando.slice(0,10));s.hidden=false;v();
s.querySelectorAll('.nt-f button').forEach(function(b){b.onclick=function(){T=b.dataset.t;s.querySelectorAll('.nt-f button').forEach(function(c){c.setAttribute('aria-pressed',c===b)});v();if(window.degrauEv)degrauEv('noticias-filtro')}})}).catch(function(){})})();
