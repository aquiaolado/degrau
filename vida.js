/* Degrau: imprimir/enviar, "Já fiz" e caderneta. Tudo fica no navegador (localStorage "degrau-caderneta"). */
(function(){
var K="degrau-caderneta";
function ler(){try{var c=JSON.parse(localStorage.getItem(K)||"{}");c.u=c.u||[];c.q=c.q||[];return c}catch(e){return{u:[],q:[]}}}
function gravar(c){try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(x){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]})}
// Barra imprimir / enviar
var f=document.querySelector(".ferr");
if(f){f.hidden=false;var url=location.href.split("#")[0],tit=document.title.replace(/ \| Degrau$/,"");
 var w=f.querySelector("[data-f=whatsapp]");w.href="https://wa.me/?text="+encodeURIComponent(tit+" "+url);
 f.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;
  if(b.dataset.f==="imprimir")window.print();
  if(b.dataset.f==="enviar"){if(navigator.share)navigator.share({title:tit,url:url}).catch(function(){});
   else location.href="mailto:?subject="+encodeURIComponent(tit)+"&body="+encodeURIComponent(url)}})}
// Botões "Já fiz"
function marca(b,c){var k=b.dataset.u?"u":"q",v=b.dataset.u||b.dataset.q,on=c[k].indexOf(v)>=0;
 b.setAttribute("aria-pressed",on);b.textContent=on?(k==="u"?"✓ Já fiz esta unidade (está na tua caderneta)":"✓ Já tens esta qualificação (está na tua caderneta)"):(k==="u"?"Já fiz esta unidade":"Já tenho esta qualificação")}
document.querySelectorAll(".jafiz").forEach(function(b){b.hidden=false;marca(b,ler());
 b.addEventListener("click",function(){var c=ler(),k=b.dataset.u?"u":"q",v=b.dataset.u||b.dataset.q,i=c[k].indexOf(v);
  if(i>=0)c[k].splice(i,1);else c[k].push(v);gravar(c);marca(b,c);
  var n=b.parentNode.querySelector(".jafiz-n");if(!n){n=document.createElement("a");n.className="jafiz-n";n.href="/caderneta/";n.textContent="Ver a minha caderneta";b.parentNode.appendChild(n)}})});
// Caderneta
var cad=document.getElementById("cad");if(!cad)return;
var h=location.hash.match(/c=([^&]*)/);if(h){try{var imp=JSON.parse(decodeURIComponent(escape(atob(h[1]))));var c0=ler();
 ["u","q"].forEach(function(k){(imp[k]||[]).forEach(function(v){if(c0[k].indexOf(v)<0)c0[k].push(v)})});if(imp.esc&&!c0.esc)c0.esc=imp.esc;gravar(c0);history.replaceState(null,"",location.pathname)}catch(e){}}
fetch("/caderneta/dados.json").then(function(r){return r.json()}).then(function(D){
 cad.hidden=false;var sel=document.getElementById("cad-esc"),inp=document.getElementById("cad-q"),sug=document.getElementById("cad-sug");
 var NX={"0":"O primeiro passo é o 4.º ou o 6.º ano. Num Centro Qualifica podes fazê-lo através do RVCC ou de um curso EFA, que juntam o certificado escolar a uma profissão.",
 "4":"O passo seguinte é o 6.º ou o 9.º ano. Num curso EFA ou pelo RVCC, num Centro Qualifica, o que já sabes da vida e do trabalho conta.",
 "6":"O passo seguinte é o 9.º ano. Um curso EFA de nível 2 dá-te o 9.º ano e uma profissão ao mesmo tempo. Se já trabalhas, o RVCC pode reconhecer o que sabes.",
 "9":"O passo seguinte é o 12.º ano. Um curso EFA ou de Aprendizagem de nível 4 dá-te o 12.º ano e uma profissão. Se tens experiência, o RVCC pode reconhecê-la num Centro Qualifica.",
 "12":"Já tens o 12.º ano. Podes seguir para um CTeSP ou uma licenciatura, ou especializar-te com módulos curtos (UFCD), muitos gratuitos.",
 "15":"Já tens um curso superior. Podes fazer uma pós-graduação, um mestrado, cadeiras soltas ou módulos curtos para te atualizares."};
 var LK={"0":'<a href="/guia/escolaridade/">Ver o guia</a> · <a href="/centros-qualifica/">Centros Qualifica perto de ti</a>',"4":'<a href="/guia/escolaridade/">Ver o guia</a> · <a href="/centros-qualifica/">Centros Qualifica</a>',"6":'<a href="/guia/escolaridade/">Ver o guia</a> · <a href="/iefp/">Turmas grátis do IEFP</a>',"9":'<a href="/guia/escolaridade/">Ver o guia</a> · <a href="/iefp/">Turmas grátis do IEFP</a>',"12":'<a href="/guia/escolher-estudos/">Escolher o que estudar</a> · <a href="/prazos/quadro/">O teu quadro de prazos</a>',"15":'<a href="/guia/aprender-por-gosto/">Aprender por gosto ou voltar a estudar</a> · <a href="/superior/">Ensino superior</a>'};
 function desenha(){var c=ler();sel.value=c.esc||"";
  document.getElementById("cad-esc-r").innerHTML=c.esc?'<p class="notice">'+NX[c.esc]+"</p><p>"+LK[c.esc]+"</p>":"";
  var fe=c.u.filter(function(u){return D.u[u]}).map(function(u){return'<li><a href="/'+D.u[u][2]+"/"+esc(u)+'/">'+esc(u)+" · "+esc(D.u[u][0])+"</a> ("+D.u[u][1]+' h) <button type="button" class="pzq-copia" data-rm="u:'+esc(u)+'">Tirar</button></li>'})
   .concat(c.q.filter(function(q){return D.q[q]}).map(function(q){return'<li><b>Qualificação:</b> <a href="/qualificacao/'+esc(q)+'/">'+esc(D.q[q][0])+"</a> (nível "+D.q[q][1]+') <button type="button" class="pzq-copia" data-rm="q:'+esc(q)+'">Tirar</button></li>'}));
  var hs=c.u.reduce(function(s,u){return s+(D.u[u]?D.u[u][1]:0)},0);
  document.getElementById("cad-feito").innerHTML=fe.length?"<p><b>"+c.u.length+"</b> "+(c.u.length===1?"módulo":"módulos")+", "+hs+" horas de formação.</p><ul class=\"cad-l\">"+fe.join("")+"</ul>":'<p class="hint">Ainda não registaste nada.</p>';
  var feito={};c.u.forEach(function(u){feito[u]=1});var r=[];
  Object.keys(D.q).forEach(function(q){if(c.q.indexOf(q)>=0)return;var ob=D.q[q][2].filter(function(x){return x[1]}),t=0,f=0,falta=[];
   ob.forEach(function(x){t+=x[2];if(feito[x[0]])f+=x[2];else falta.push(x)});if(f>0&&t>0&&f/t>=0.1)r.push([f/t,q,f,t,falta])});
  r.sort(function(a,b){return b[0]-a[0]});
  document.getElementById("cad-prog").innerHTML=r.length?r.slice(0,8).map(function(x){var p=Math.round(x[0]*100),q=D.q[x[1]];
   return'<div class="panel cad-p"><h3><a href="/qualificacao/'+esc(x[1])+'/">'+esc(q[0])+"</a> <small>nível "+q[1]+'</small></h3><div class="cad-bar" role="img" aria-label="'+p+'% feito"><span style="width:'+p+'%"></span></div><p>Já fizeste '+x[2]+" das "+x[3]+" horas obrigatórias ("+p+"%)."+(x[4].length?" Faltam "+x[4].length+" "+(x[4].length===1?"módulo obrigatório":"módulos obrigatórios")+", além dos opcionais.":"")+"</p>"
    +(x[4].length?"<details><summary>Ver o que falta</summary><ul>"+x[4].map(function(u){return'<li><a href="/'+((D.u[u[0]]||[0,0,"ufcd"])[2])+"/"+esc(u[0])+'/">'+esc(u[0])+" · "+esc((D.u[u[0]]||[""])[0])+"</a> ("+u[2]+" h)</li>"}).join("")+"</ul></details>":"")+"</div>"}).join(""):(c.u.length?'<p class="hint">Ainda não tens 10% das horas obrigatórias de nenhuma qualificação. Continua a juntar os módulos que fizeste.</p>':'<p class="hint">Quando juntares módulos, mostramos aqui as qualificações em que já tens parte do caminho feito.</p>')}
 sel.onchange=function(){var c=ler();c.esc=sel.value;gravar(c);desenha()};
 var L=Object.keys(D.u).map(function(u){return["u",u,D.u[u][0]]}).concat(Object.keys(D.q).map(function(q){return["q",q,D.q[q][0]]}));
 function norm(s){return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
 inp.oninput=function(){var t=norm(inp.value.trim());if(t.length<2){sug.innerHTML="";return}
  var m=L.filter(function(x){return norm(x[1]+" "+x[2]).indexOf(t)>=0}).slice(0,8);
  sug.innerHTML=m.map(function(x){return'<button type="button" class="row" data-add="'+x[0]+":"+esc(x[1])+'"><span class="code">'+(x[0]==="q"?"Qualificação":esc(x[1]))+"</span><span>"+esc(x[2])+"</span><span></span></button>"}).join("")};
 cad.addEventListener("click",function(ev){var b=ev.target.closest("[data-add],[data-rm]");if(!b)return;var c=ler(),v=(b.dataset.add||b.dataset.rm).split(":"),k=v[0],x=v.slice(1).join(":"),i=c[k].indexOf(x);
  if(b.dataset.add){if(i<0)c[k].push(x);inp.value="";sug.innerHTML=""}else if(i>=0)c[k].splice(i,1);gravar(c);desenha()});
 document.getElementById("cad-link").onclick=function(){var c=ler(),u=location.origin+"/caderneta/#c="+btoa(unescape(encodeURIComponent(JSON.stringify({u:c.u,q:c.q,esc:c.esc||""}))));
  try{navigator.clipboard.writeText(u);this.textContent="Ligação copiada"}catch(e){prompt("Copia esta ligação",u)}};
 document.getElementById("cad-limpa").onclick=function(){if(confirm("Apagar tudo o que registaste na caderneta?")){gravar({u:[],q:[]});desenha()}};
 desenha()});
})();
