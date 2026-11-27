/* Degrau 24 Nov 2026: seguir, continua onde ficaste, regresso semanal, "Isto está errado?" e contagens anónimas.
   Tudo o que é pessoal fica no navegador (localStorage). As contagens vão para o GoatCounter, sem cookies nem identificadores. */
(function(){
"use strict";
function ler(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function gravar(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(x){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]})}
function ev(nome){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:"ev/"+nome,title:nome,event:true})}catch(e){}}
window.degrauEv=ev;
var path=location.pathname, casa=(path==="/"||path==="/index.html");
var tit=(document.querySelector("h1")||{}).textContent||document.title.replace(/ \| Degrau$/,"");
tit=tit.replace(/\s+/g," ").trim().slice(0,110);
var tipo=(document.querySelector("[data-tipo]")||{dataset:{}}).dataset.tipo||"";
var item={u:path,t:tit,k:tipo};

/* Regresso semanal: conta, sem identificar ninguém, quantas visitas por semana vêm de quem já veio na semana anterior. */
function semana(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);var a=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()*100+Math.ceil(((t-a)/864e5+1)/7)}
var sem=ler("degrau-semanas",[]),agora=semana(new Date()),antes=semana(new Date(Date.now()-7*864e5));
window.addEventListener("load",function(){setTimeout(function(){
 if(sem.indexOf(agora)<0){ev("semana-ativa");if(sem.indexOf(antes)>=0)ev("regresso-semanal");else if(sem.length)ev("regresso-mais-tarde");else ev("primeira-visita");
  sem.push(agora);gravar("degrau-semanas",sem.slice(-12))}
},1500)});
var ultima=ler("degrau-ultima-visita",0);window.degrauUltimaVisita=ultima;
gravar("degrau-ultima-visita",Date.now());

/* Vistos recentemente */
if(!casa&&tipo){var vis=ler("degrau-vistos",[]).filter(function(x){return x.u!==path});vis.unshift(item);gravar("degrau-vistos",vis.slice(0,12))}

/* Seguir */
function seguidos(){return ler("degrau-seguir",[])}
function aSeguir(){return seguidos().some(function(x){return x.u===path})}
function pintar(b){var on=aSeguir();b.setAttribute("aria-pressed",on);b.textContent=on?"★ A seguir (está no teu início)":"☆ Seguir esta página"}
document.querySelectorAll(".prox-seguir").forEach(function(b){b.hidden=false;pintar(b);b.addEventListener("click",function(){
 var s=seguidos();if(aSeguir()){s=s.filter(function(x){return x.u!==path})}else{s.unshift(item);ev("seguir")}
 gravar("degrau-seguir",s.slice(0,60));document.querySelectorAll(".prox-seguir").forEach(pintar)})});

/* Enviar a alguém */
document.querySelectorAll(".prox-enviar").forEach(function(b){b.hidden=false;b.addEventListener("click",function(){
 var url=location.href.split("#")[0];ev("enviar");
 if(navigator.share)navigator.share({title:tit,text:tit+" — no Degrau",url:url}).catch(function(){});
 else window.open("https://wa.me/?text="+encodeURIComponent(tit+" "+url),"_blank","noopener")})});

/* Isto está errado? / Falta alguma coisa? */
document.querySelectorAll(".prox-reportar").forEach(function(b){b.hidden=false;b.addEventListener("click",function(){
 var box=b.parentNode.querySelector(".prox-form");if(box){box.hidden=!box.hidden;return}
 box=document.createElement("form");box.className="prox-form";box.innerHTML=
 '<fieldset><legend>O que encontraste?</legend>'+
 '<label><input type="radio" name="tipo" value="erro" checked> Um dado errado ou desatualizado</label>'+
 '<label><input type="radio" name="tipo" value="falta"> Falta um curso, entidade ou informação</label>'+
 '<label><input type="radio" name="tipo" value="ideia"> Uma ideia para o Degrau</label></fieldset>'+
 '<label>Conta-nos (se souberes, diz onde viste a informação certa)<textarea name="m" rows="4" maxlength="1500" required></textarea></label>'+
 '<label>O teu email (opcional, só para te respondermos)<input type="email" name="e" autocomplete="email"></label>'+
 '<input type="text" name="site" tabindex="-1" autocomplete="off" class="prox-armadilha" aria-hidden="true">'+
 '<button type="submit" class="btn">Enviar</button> <span class="prox-estado" role="status"></span>'+
 '<p class="prox-nota">Vemos cada aviso numa fonte oficial antes de mudar o site. <a href="/privacidade/#avisos-site">Privacidade</a></p>';
 b.after(box);box.querySelector("textarea").focus();
 box.addEventListener("submit",function(e){e.preventDefault();var fd=new FormData(box);fd.append("p",path);var st=box.querySelector(".prox-estado");st.textContent="A enviar…";
  fetch("/reportar.php",{method:"POST",body:fd}).then(function(r){return r.json().catch(function(){return{ok:r.ok}})}).then(function(j){
   if(j.ok){box.innerHTML='<p class="prox-ok">Obrigado! Recebemos o teu aviso e vamos confirmá-lo.</p>';ev("reportar-"+fd.get("tipo"))}
   else st.textContent=j.erro||"Não foi possível enviar. Escreve para qual@degrau.eu."}).catch(function(){st.textContent="Não foi possível enviar. Escreve para qual@degrau.eu."})})})});

/* Contar cliques em ligações marcadas (próximo degrau, ao lado, partilhas) */
document.addEventListener("click",function(e){var a=e.target.closest("[data-ev]");if(a)ev(a.dataset.ev);
 var f=e.target.closest(".ferr [data-f]");if(f)ev("partilha-"+f.dataset.f)});

/* 27 Nov 2026: quem chega de fora (ChatGPT, Google…) vê logo o passo seguinte; e contamos, sem identificar ninguém, onde as visitas acabam.
   O número de páginas desta visita fica só nesta aba (sessionStorage). */
var ss={};try{ss=window.sessionStorage}catch(e){}
var nPag=1;try{nPag=(+ss.getItem("degrau-n")||0)+1;ss.setItem("degrau-n",nPag)}catch(e){}
var seg=casa?"inicio":(path.split("/")[1]||"inicio");
var ref="";try{ref=document.referrer?new URL(document.referrer).hostname:""}catch(e){}
var deFora=nPag===1&&ref.indexOf("degrau.eu")<0;
function beacon(nome){try{var g=window.goatcounter;if(!g)return;
 if(g.url&&navigator.sendBeacon){var u=g.url({path:"ev/"+nome,title:nome,event:true});if(u){navigator.sendBeacon(u);return}}
 if(g.count)g.count({path:"ev/"+nome,title:nome,event:true})}catch(e){}}
var saiu=false;
document.addEventListener("click",function(e){var a=e.target.closest("a[href]");if(!a||saiu)return;
 var h=a.hostname||"";if(!h||h===location.hostname||a.getAttribute("href").charAt(0)==="#")return;
 if(/^(mailto|tel):/.test(a.protocol))return;saiu=true;ev("fora/"+seg+"/"+h.replace(/^www\./,""))},true);
document.addEventListener("click",function(e){var a=e.target.closest("a[href]");if(a&&a.hostname===location.hostname&&a.getAttribute("href").charAt(0)!=="#")saiu=true},true);
document.addEventListener("submit",function(){saiu=true},true);
document.addEventListener("visibilitychange",function(){if(document.visibilityState!=="hidden"||saiu)return;saiu=true;
 beacon("saida/"+seg);beacon("paginas-na-visita/"+(nPag>=5?"5+":nPag))});

var GRUPO={oferta:"t",iefp:"t",entidade:"t","centro-qualifica":"t","centros-qualifica":"t",formacao:"t",entidades:"t",
 uc:"c",ufcd:"c",qualificacao:"c",area:"c",catalogo:"c",
 curso:"s",instituicao:"s",superior:"s",candidaturas:"s","notas-de-entrada":"s","que-cursos-da-a-minha-media":"s","que-exames-preciso":"s"};
var fechado=ler("degrau-bv-fechado",0);
if(deFora&&!casa&&tipo&&!(fechado&&Date.now()-fechado<30*864e5)){
 var g=GRUPO[seg]||"",L=[],prox=document.querySelector(".prox"),av=document.querySelector(".av4");
 if(prox){prox.id=prox.id||"proximo";L.push(['#'+prox.id,"O teu próximo degrau"])}
 if(g==="t"){if(av)L.push(["#avisos-turmas","Avisa-me de turmas novas"]);L.push(["/formacao/","Formação no teu concelho"]);L.push(["/centros-qualifica/","Centros Qualifica"])}
 else if(g==="c"){L.push(["/formacao/","Onde há turmas perto de ti"]);L.push(["/interesses/","Não sabes o que queres? Começa aqui"])}
 else if(g==="s"){L.push(["/candidaturas/","Simula a tua candidatura"]);L.push(["/notas-de-entrada/","Notas de entrada"]);L.push(["/prazos/","Prazos"])}
 else{L.push(["/","Começa pela tua situação"]);L.push(["/prazos/","Prazos"])}
 if(av){var c=av.closest(".panel,section,div")||av;c.id=c.id||"avisos-turmas"}
 var bv=document.createElement("div");bv.className="notice bv";bv.setAttribute("role","note");
 bv.innerHTML='<button type="button" class="bv-x" aria-label="Fechar">×</button><b>Novo no Degrau?</b> Toda a formação e ensino do país num só sítio. Segue para: '+
  L.slice(0,4).map(function(x){return '<a href="'+x[0]+'" data-ev="bv/'+seg+'/'+x[0].replace(/[#\/]/g,"")+'">'+esc(x[1])+'</a>'}).join(" · ");
 var st=document.createElement("style");st.textContent=".bv{position:relative;margin:.5rem 0 .8rem;padding:.45rem 2.2rem .45rem .8rem;font-size:.86rem;line-height:1.45}.bv a{font-weight:600;white-space:nowrap}.bv-x{position:absolute;top:.15rem;right:.35rem;border:0;background:none;font-size:1.4rem;line-height:1;cursor:pointer;color:inherit}";
 document.head.appendChild(st);
 var crumbs=document.querySelector("main .crumbs"),h1=document.querySelector("main h1");
 if(crumbs)crumbs.after(bv);else if(h1)h1.before(bv);else{var m=document.querySelector("main .wrap")||document.querySelector("main");if(m)m.prepend(bv)}
 bv.querySelector(".bv-x").addEventListener("click",function(){gravar("degrau-bv-fechado",Date.now());bv.remove();ev("bv-fechar")});
 var bvNome="bv-mostrado/"+seg+(ref?"/"+ref.replace(/^www\./,"").split(".")[0]:"/direto");window.addEventListener("load",function(){setTimeout(function(){ev(bvNome)},1600)});
}

/* Início: continua onde ficaste */
function cartoes(lista,max){return lista.slice(0,max).map(function(x){return '<li><a href="'+esc(x.u)+'" data-ev="continuar">'+(x.k?'<small>'+esc(x.k)+'</small>':'')+esc(x.t)+'</a></li>'}).join("")}
var alvo=document.querySelector("[data-continua]");
if(alvo){var s=seguidos(),v=ler("degrau-vistos",[]).filter(function(x){return !s.some(function(y){return y.u===x.u})});
 if(s.length||v.length){var h='<h2>Continua onde ficaste</h2><div class="cont-grid">';
  if(s.length)h+='<div><h3>O que segues</h3><ul class="cont-lista">'+cartoes(s,6)+'</ul></div>';
  if(v.length)h+='<div><h3>Vistos há pouco</h3><ul class="cont-lista">'+cartoes(v,6)+'</ul></div>';
  h+='</div><p class="cont-nota">Fica só neste aparelho. <button type="button" class="ligacao cont-limpar">Limpar vistos</button></p>';
  alvo.innerHTML=h;alvo.hidden=false;
  alvo.querySelector(".cont-limpar").addEventListener("click",function(){gravar("degrau-vistos",[]);location.reload()})}}
})();
