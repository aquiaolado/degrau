(function(){
var L=null,f=document.getElementById('pc-f');if(!f)return;
var l=document.getElementById('pc-l'),r=document.getElementById('pc-res'),m=document.getElementById('pc-mais');
function nf(x,d){return (Math.round(x*Math.pow(10,d||0))/Math.pow(10,d||0)).toString().replace('.',',')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pf(){var x=f.querySelector('input[name=pf]:checked');return x?x.value:'m23'}
function v(x,k){return k=='o1'?Math.max(x.o1,x.lo):x[k]}
function draw(){
 var k=pf(),a=document.getElementById('pc-a').value,d=document.getElementById('pc-d').value,o=document.getElementById('pc-o').value;
 var s=L.filter(function(x){return v(x,k)>0&&(!a||x.a==a)&&(!d||x.d==d)});
 s.sort(o=='f'?function(p,q){return (q.f==null?-1:q.f)-(p.f==null?-1:p.f)||v(q,k)-v(p,k)}:function(p,q){return v(q,k)-v(p,k)||p.c.localeCompare(q.c)});
 var dez=s.filter(function(x){return v(x,k)>=10}).length,t=(window.PC_TXT||{})[k]||'';
 if(k=='o1')t='escolheram o curso em 1.º lugar (1.ª opção no concurso nacional ou concurso da própria escola)';
 r.innerHTML=s.length?'Em <b>'+s.length+'</b> cursos'+(a?' de '+esc(a):'')+(d?' no distrito de '+esc(d):'')+' há pessoas que '+esc(t)+'. Em <b>'+dez+'</b> são pelo menos 1 em cada 10.':'Não há cursos com estes filtros. Experimenta outra área ou todos os distritos.';
 l.innerHTML=s.slice(0,80).map(function(x){var c=[];if(x.f!=null)c.push(nf(x.f)+'% continuam um ano depois');if(x.de!=null)c.push(nf(x.de,1)+'% de desemprego');
  return '<a class="row" href="/curso/'+esc(x.i)+'/"><span class="code">'+nf(v(x,k))+'%</span><span>'+esc(x.c)+'<br><small class="hint">'+[x.e,x.d].filter(Boolean).map(esc).join(' · ')+'</small></span><span class="chips">'+c.map(function(y){return '<span class="chip lv">'+esc(y)+'</span>'}).join('')+'</span></a>'}).join('');
 m.textContent=s.length>80?'Mostramos os primeiros 80 de '+s.length+'. Escolhe uma área ou um distrito para veres os outros.':'';
 try{localStorage.setItem('degrau-perfil',k)}catch(e){}
 if(window.degrauEv)window.degrauEv('percursos-'+k);
}
fetch('/percursos/dados.json').then(function(x){return x.json()}).then(function(j){L=j;
 try{var k=localStorage.getItem('degrau-perfil');var i=k&&f.querySelector('input[value="'+k+'"]');if(i)i.checked=true}catch(e){}
 f.addEventListener('change',draw);draw()});
})();
