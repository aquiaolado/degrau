(function(){
var M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],TM={mobilidade:'Mobilidade',bolsas:'Bolsas',candidaturas:'Candidaturas',mudanca:'Mudança de curso',emprego:'Emprego e estágios',apoios:'Apoios',sessoes:'Sessões'};
function e(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function d(x){return x&&x.length>=10?(+x.slice(8,10))+' '+M[+x.slice(5,7)-1]+' '+x.slice(0,4):''}
function li(x){var dd=x.data?d(x.data):(x.visto?'vista a '+d(x.visto):'');return '<li><a href="'+e(x.url)+'" rel="noopener" target="_blank">'+e(x.titulo)+'</a><small>'+e(x.fonte)+(x.tema&&TM[x.tema]?' · '+TM[x.tema]:'')+(dd?' · '+dd:'')+'</small></li>'}
window.degrauAvisos=function(el,dom,n){fetch('/novidades/noticias.php?d='+encodeURIComponent(dom)+'&n='+(n||6)).then(function(r){return r.json()}).then(function(j){var L=j.noticias||[];
el.innerHTML=L.length?'<ul class="nt-l">'+L.map(li).join('')+'</ul>':'<p class="hint">Ainda não recolhemos avisos desta instituição. Vê as notícias no site oficial.</p>'}).catch(function(){el.innerHTML=''})};
var R=document.getElementById('sd-r'),Q=document.getElementById('sd-q'),I=[];
if(R&&Q){fetch('/ja-estou-no-superior/instituicoes.json').then(function(r){return r.json()}).then(function(j){I=j.instituicoes||[];var T=j.tipos||[];
document.getElementById('sd-l').innerHTML=I.map(function(x){return '<option value="'+e(x.n)+'">'}).join('');
function mostra(){var v=Q.value.trim().toLowerCase();if(!v){R.innerHTML='';return}var x=I.filter(function(i){return i.n.toLowerCase()===v})[0];
if(!x){var c=I.filter(function(i){return i.n.toLowerCase().indexOf(v)>=0});if(c.length===1)x=c[0];else{R.innerHTML=c.length?'<p class="hint">'+c.length+' resultados: escolhe um da lista.</p>':'<p class="hint">Não encontrámos. Experimenta outra palavra do nome.</p>';return}}
var h='<h3>'+e(x.n)+'</h3><p><b>Site oficial:</b> <a href="'+e(x.site)+'" rel="noopener" target="_blank">'+e(x.site.replace(/^https?:\/\//,'').replace(/\/$/,''))+' ↗</a>'+(x.p?' · <a href="/instituicao/'+x.p+'/">cursos e notas no Degrau</a>':'')+'</p><ul class="sd-lig">';
var f=[];T.forEach(function(t){if(x.l[t[0]])h+='<li><a href="'+e(x.l[t[0]])+'" rel="noopener" target="_blank">'+e(t[1])+' ↗</a></li>';else f.push(t[1])});h+='</ul>';
if(f.length)h+='<p class="hint">'+(f.length===1?'Um tema ainda':f.length+' temas ainda')+' sem ligação confirmada: procura no site oficial.</p>';
h+='<h3>Últimos avisos</h3><div class="sd-av1">A carregar…</div>';R.innerHTML=h;degrauAvisos(R.querySelector('.sd-av1'),x.d,8);if(window.degrauEv)degrauEv('durante-instituicao')}
Q.addEventListener('change',mostra);Q.addEventListener('input',function(){if(I.some(function(i){return i.n===Q.value}))mostra()});
var h0=decodeURIComponent(location.hash.slice(1));if(h0.indexOf('i=')===0){var x=I.filter(function(i){return i.c===h0.slice(2)})[0];if(x){Q.value=x.n;mostra()}}}).catch(function(){})}
var A=document.getElementById('sd-av');if(!A)return;var L=[],T='',S='',N=30;
function v(){var F=L.filter(function(x){return x.tipo!=='o'&&(!T||x.tema===T)&&(!S||x.setor===S)});A.innerHTML=F.length?F.slice(0,N).map(li).join(''):'<li>Sem avisos deste tema por agora.</li>';document.getElementById('sd-mais').hidden=F.length<=N}
function tema(t){T=t;document.querySelectorAll('.sd-t button').forEach(function(c){c.setAttribute('aria-pressed',c.dataset.t===t)});N=30;v()}
fetch('/novidades/noticias.php').then(function(r){return r.json()}).then(function(j){L=j.noticias||[];if(j.quando)document.querySelector('#avisos .nt-q').textContent='; última volta a '+d(j.quando.slice(0,10));v()}).catch(function(){A.innerHTML='<li>Não foi possível carregar os avisos.</li>'});
document.querySelectorAll('.sd-t button').forEach(function(b){b.onclick=function(){tema(b.dataset.t);if(window.degrauEv)degrauEv('durante-tema')}});
document.querySelectorAll('.sd-s button').forEach(function(b){b.onclick=function(){S=b.dataset.s;document.querySelectorAll('.sd-s button').forEach(function(c){c.setAttribute('aria-pressed',c===b)});N=30;v()}});
document.querySelectorAll('[data-sdt]').forEach(function(a){a.addEventListener('click',function(){tema(a.dataset.sdt)})});
document.getElementById('sd-mais').onclick=function(){N+=30;v()};
})();
