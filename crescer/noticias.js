(function(){var s=document.getElementById('noticias');if(!s||!window.fetch)return;
var M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],L=[],T='',G='',N=24;
function e(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function d(x){return x&&x.length>=10?(+x.slice(8,10))+' '+M[+x.slice(5,7)-1]+' '+x.slice(0,4):''}
function ok(x){if(T==='o'&&x.tipo!=='o')return false;if(T&&T!=='o'&&(x.tipo==='o'||x.setor!==T))return false;return !G||x.tema===G}
function v(){var F=L.filter(ok),h='';F.slice(0,N).forEach(function(x){var dd=x.data?d(x.data):(x.visto?'vista a '+d(x.visto):'');
h+='<li><a href="'+e(x.url)+'" rel="noopener" target="_blank">'+e(x.titulo)+'</a><small>'+e(x.fonte)+(dd?' · '+dd:'')+'</small></li>'});
s.querySelector('.nt-l').innerHTML=h||'<li>Sem notícias com estes filtros por agora.</li>';s.querySelector('.nt-mais').hidden=F.length<=N}
function liga(sel,k,f){s.querySelectorAll(sel+' button').forEach(function(b){b.onclick=function(){f(b.dataset[k]);N=24;s.querySelectorAll(sel+' button').forEach(function(c){c.setAttribute('aria-pressed',c===b)});v();if(window.degrauEv)degrauEv('noticias-filtro')}})}
fetch('/novidades/noticias.php').then(function(r){return r.json()}).then(function(j){L=j.noticias||[];if(!L.length)return;
if(j.quando)s.querySelector('.nt-q').textContent='; última a '+d(j.quando.slice(0,10));s.hidden=false;v();
liga('.nt-tp','t',function(x){T=x});liga('.nt-tm','m',function(x){G=x});s.querySelector('.nt-mais').onclick=function(){N+=24;v()}}).catch(function(){})})();
