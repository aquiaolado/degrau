/* Degrau 24 Nov 2026 (lote 2): «Desde a tua última visita», prazo no topo, a tua escada e cartões de resultado para partilhar.
   Corre depois de crescer.js. Tudo o que é pessoal fica no navegador; as contagens vão para o GoatCounter sem identificadores. */
(function(){
"use strict";
function ler(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function gravar(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(x){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]})}
function ev(n){if(window.degrauEv)window.degrauEv(n)}
var MES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
var path=location.pathname,casa=(path==="/"||path==="/index.html"),agora=Date.now();

/* Sessão: a «última visita» é o fim da sessão anterior (mais de 30 minutos sem abrir páginas). */
var prev=window.degrauUltimaVisita||0,ses=ler("degrau-sessao",{ant:0});
if(prev&&agora-prev>18e5){ses.ant=prev;gravar("degrau-sessao",ses)}
var ant=ses.ant||0;

/* Perfil aproximado, só neste aparelho: a partir da caderneta e do que viste ou segues. */
function perfil(){var p={},c=ler("degrau-caderneta",{}),e=c.esc;
 if(e==="12"||e==="15")p.superior=2;else if(e){p.adultos=2;p.escola=1}
 var K={"Ensino superior":"superior","Simulador":"superior","Bolsas":"superior","Média do secundário":"superior","Turma do IEFP":"desemprego","Formação do IEFP":"desemprego","Centro Qualifica":"adultos","Centros Qualifica":"adultos","Percurso escolar":"escola","Depois do 9.º ano":"escola","Escolas profissionais":"escola"};
 ler("degrau-seguir",[]).concat(ler("degrau-vistos",[])).forEach(function(x){var q=K[x.k];if(q)p[q]=(p[q]||0)+1});
 var t=(document.querySelector("[data-tipo]")||{dataset:{}}).dataset.tipo;if(K[t])p[K[t]]=(p[K[t]]||0)+2;
 return p}

/* ---------- 14. Prazo no topo ----------
   25 Nov 2026: o prazo segue o público da página (3.º ciclo, secundário/superior, adultos, desemprego, entidades).
   Nas páginas sem público próprio usa o perfil deste aparelho. Se nada de datado servir, mostra o que está aberto todo o ano. */
function ateMes(m,x){var k=x;for(var i=0;i<11;i++){var n=k%12+1;if(m.indexOf(n)<0)break;k=n}return k}
function dias(d){return Math.ceil((new Date(d+"T23:59:59")-agora)/864e5)}
var SEM_TOPO=/^\/(privacidade|aviso-legal|avisos|404)/;
var PUBS=[
 [/^\/(ciclos\/(1-e-2-ciclo|3-ciclo)|vias-depois-do-9-ano|cursos-profissionais|escolas-profissionais|escolas?|percursos|guia\/(escolaridade|filho-9-ano|escolher-estudos|curso-obrigatorio|matriculas-ase))(\/|$)/,"escola"],
 [/^\/(ciclos\/(secundario|superior)|superior|curso|instituicao|candidaturas|bolsas|media-do-secundario|notas-de-entrada|que-cursos-da-a-minha-media|que-exames-preciso|ranking|estudar-no-estrangeiro|guia\/(acessos-especiais|mudar-de-curso))(\/|$)/,"superior"],
 [/^\/(ciclos\/(adultos|aprender-mais)|oferta-formativa\/adultos|centros?-qualifica|qualificacao|ufcd|uc|universidades-seniores|cursos-livres|guia\/(rvcc|mudar-de-carreira|profissional-superior|aprender-por-gosto|cheguei-a-portugal|direitos-formacao))(\/|$)/,"adultos"],
 [/^\/(iefp|formacao|entidades?|estagios-e-emprego|guia\/desempregado)(\/|$)/,"desemprego"],
 [/^\/(para-entidades|selo|caixa|guia\/(empresas|entidades-formadoras))(\/|$)/,"empresas"]];
var PUB=null;PUBS.some(function(x){if(x[0].test(path)){PUB=x[1];return true}});
/* Peso de cada prazo para cada público (por omissão, 1 para o público do prazo). Maiores de 23 é para adultos, não para quem está no 12.º ano. */
var PESO={"maiores-23":{adultos:1,superior:.4,desemprego:.6},"voltar-escola":{adultos:1,desemprego:.6},"iefp-turmas":{desemprego:1,adultos:.7},
 "concursos-especiais":{superior:1,adultos:.5},"orientacao":{escola:1,adultos:1,desemprego:.5},"rvcc":{adultos:1,desemprego:.8},"iefp-inscricao":{desemprego:1},
 "matricula-10":{escola:1},"empresas-plano":{empresas:1}};
function peso(p,q){var w=PESO[p.id];return w?(w[q]||0):(p.q===q?1:0)}
if(!SEM_TOPO.test(path))fetch("/prazos/agora.json").then(function(r){return r.json()}).then(function(D){
 var hoje=new Date(),m=hoje.getMonth()+1,seg=m%12+1,chave=hoje.getFullYear()*100+m,fech=ler("degrau-pz-fechado",{}),P=perfil();
 var temPerfil=Object.keys(P).length>0,melhor=null;
 function rel(p){if(PUB)return peso(p,PUB)*100;var r=0;Object.keys(P).forEach(function(q){r+=peso(p,q)*P[q]*10});return temPerfil?r:1}
 D.prazos.forEach(function(p){if(fech[p.id]===chave)return;var r=rel(p);if(r<=0)return;var st,fim=0,falta=0;
  if(p.s){st="sempre"}
  else{var aberto=p.m.indexOf(m)>=0;if(p.fecha&&dias(p.fecha)<0)aberto=false;
   if(aberto){st="aberto";fim=ateMes(p.m,m);falta=(fim-m+12)%12}
   else if(p.m.indexOf(seg)>=0){st="abre";falta=1}
   else if((p.p||[]).indexOf(m)>=0){st="preparar";for(var k=1;k<12;k++){if(p.m.indexOf((m+k-1)%12+1)>=0){fim=(m+k-1)%12+1;break}}falta=k}
   else return}
  var sc=r+({aberto:6,abre:4,preparar:2,sempre:1})[st]-falta*.3;
  if(!melhor||sc>melhor.sc)melhor={p:p,sc:sc,st:st,fim:fim,falta:falta}});
 if(!melhor)return;
 var p=melhor.p,txt;
 if(melhor.st==="aberto"){var d=p.fecha?dias(p.fecha):null;
  txt='<b>'+(d!=null?(d<=1?"Último dia":"Faltam "+d+" dias"):(melhor.falta===0?"Últimas semanas":"A decorrer"))+'</b> '+esc(p.t)+(d!=null?"":(melhor.falta===0?" · normalmente até ao fim de "+MES[melhor.fim-1]:" · normalmente até "+MES[melhor.fim-1]))}
 else if(melhor.st==="abre"){var d2=p.abre?dias(p.abre):null;txt='<b>'+(d2!=null&&d2>0?"Abre daqui a "+d2+" dias":"Abre em "+MES[seg-1])+'</b> '+esc(p.t)}
 else if(melhor.st==="preparar")txt='<b>Altura de preparar</b> '+esc(p.t)+' · abre normalmente em '+MES[melhor.fim-1];
 else txt='<b>Aberto todo o ano</b> '+esc(p.t);
 var bar=document.createElement("div");bar.className="pz-topo";bar.setAttribute("role","note");
 bar.innerHTML='<div class="wrap"><span>⏳ '+txt+'</span> <a href="'+esc(melhor.st==="sempre"&&p.u?p.u:"/prazos/#"+p.id)+'" data-ev="prazo-topo">'+(melhor.st==="sempre"?"Saber como":"Ver datas e fonte")+'</a><button type="button" aria-label="Esconder este aviso até ao próximo mês">×</button></div>';
 bar.querySelector("button").onclick=function(){fech[p.id]=chave;gravar("degrau-pz-fechado",fech);bar.remove();ev("prazo-topo-fechar")};
 var h=document.querySelector("body>header");if(h)h.after(bar)}).catch(function(){});

/* ---------- 4. Desde a tua última visita ---------- */
var alvoCasa=document.querySelector("[data-continua]"),alvoPag=document.querySelector("[data-nov-pagina]");
if(ant&&(alvoCasa||alvoPag))fetch("/novidades/dados.json").then(function(r){return r.json()}).then(function(D){
 var meus={};ler("degrau-seguir",[]).concat(ler("degrau-vistos",[])).forEach(function(x){meus[x.u]=1});
 var desde=new Date(ant),eds=D.edicoes.filter(function(e){return new Date(e.atualizado)>desde});
 if(!eds.length)return;
 var para=[],cont={},vistos={};
 eds.forEach(function(e){Object.keys(e.novos).forEach(function(g){var v=e.novos[g];cont[v.curto||v.titulo]=(cont[v.curto||v.titulo]||0)+v.n;
  v.itens.forEach(function(i){if(vistos[i[0]])return;vistos[i[0]]=1;if((i[3]||[]).some(function(r){return meus[r]})||meus[i[0]])para.push([i,v.titulo])})})});
 var tot=Object.keys(cont).reduce(function(s,k){return s+cont[k]},0);if(!tot)return;
 var h='<h2>Desde a tua última visita</h2><p>Desde '+desde.getDate()+" de "+MES[desde.getMonth()]+", entraram no Degrau "+Object.keys(cont).map(function(k){return"<b>"+cont[k]+"</b> "+esc(k)}).join(", ")+".</p>";
 if(para.length)h+='<h3>Ligado ao que segues ou viste</h3><ul class="cont-lista">'+para.slice(0,6).map(function(x){return'<li><a href="'+esc(x[0][0])+'" data-ev="novidades-para-ti"><small>'+esc(x[1])+'</small>'+esc(x[0][1])+'</a>'+(x[0][2]?'<span class="cont-nota"> '+esc(x[0][2])+'</span>':'')+'</li>'}).join("")+'</ul>';
 if(alvoCasa)h+='<p><a href="/novidades/" data-ev="novidades-ver">Ver todas as novidades</a></p>';
 var s=alvoPag||document.createElement("section");s.className="cont";s.innerHTML=h;s.hidden=false;
 if(!alvoPag)alvoCasa.after(s);ev("novidades-desde")}).catch(function(){});

/* ---------- 14. A tua escada (caderneta) ---------- */
var DEG=[["4.º ano","",'/guia/escolaridade/'],["6.º ano","",'/guia/escolaridade/'],["9.º ano","nível 2",'/guia/escolaridade/'],["12.º ano","nível 4",'/guia/escolaridade/'],["CTeSP","nível 5",'/superior/'],["Licenciatura","nível 6",'/candidaturas/'],["Mestrado","nível 7",'/superior/']];
var POS={"0":-1,"4":0,"6":1,"9":2,"12":3,"15":5},NQ={2:2,4:3,5:4};
function escada(alvo,D){var c=ler("degrau-caderneta",{u:[],q:[]}),pos=c.esc!=null&&c.esc!==""?POS[c.esc]:null;
 (c.q||[]).forEach(function(q){var n=D&&D.q[q]?NQ[D.q[q][1]]:null;if(n!=null&&(pos==null||n>pos))pos=n});
 if(pos==null){alvo.innerHTML="";alvo.hidden=true;return}
 var px=Math.min(pos+1,DEG.length-1),h='<h3>A tua escada</h3><ol class="esc-p" aria-label="A tua escada de estudos">';
 DEG.forEach(function(d,k){var cl=k<pos?"feito":k===pos?"aqui":k===px&&px>pos?"prox":"";
  h+='<li class="'+cl+'" style="--k:'+k+'">'+(k===px&&px>pos?'<a href="'+d[2]+'" data-ev="escada-prox">'+esc(d[0])+'</a>':esc(d[0]))+(d[1]?'<small>'+d[1]+'</small>':'')+(k===pos?'<small>estás aqui</small>':'')+'</li>'});
 h+='</ol>'+(px>pos?'<p>O teu próximo degrau: <a href="'+DEG[px][2]+'" data-ev="escada-prox">'+esc(DEG[px][0])+'</a></p>':'');
 alvo.innerHTML=h;alvo.hidden=false}
var cad=document.getElementById("cad");
if(cad||alvoCasa){var cx=ler("degrau-caderneta",null);
 if(cad||(cx&&(cx.esc||(cx.q||[]).length)))fetch("/caderneta/dados.json").then(function(r){return r.json()}).then(function(D){
  var a=document.createElement("div");a.className=cad?"panel":"cont";a.hidden=true;
  if(cad){var r=document.getElementById("cad-esc-r");(r||cad.firstChild).after(a);
   var redes=function(){escada(a,D)};document.getElementById("cad-esc").addEventListener("change",function(){setTimeout(redes,0)});
   new MutationObserver(redes).observe(document.getElementById("cad-feito"),{childList:true})}
  else{(document.querySelector("section.cont:not([hidden])")||alvoCasa).after(a)}
  escada(a,D)}).catch(function(){})}

/* ---------- 6. Cartões de resultado para partilhar ---------- */
function cartao(depois,id,dados){var b=document.getElementById(id);
 if(!dados){if(b)b.hidden=true;return}
 var q="t="+encodeURIComponent(dados.t)+"&s="+encodeURIComponent(dados.s)+"&k="+encodeURIComponent(dados.k)+"&u="+encodeURIComponent(dados.u);
 var url=location.origin+"/resultado.php?"+q,img=location.origin+"/partilha.php?t="+encodeURIComponent(dados.t)+"&s="+encodeURIComponent(dados.s)+"&k="+encodeURIComponent(dados.k);
 if(!b){b=document.createElement("div");b.id=id;b.className="res-partilha";depois.after(b)}
 b.hidden=false;b.innerHTML='<button type="button" class="btn">Partilhar o meu resultado</button> <a href="'+esc(img)+'" target="_blank" rel="noopener">Ver o cartão</a>';
 b.querySelector("button").onclick=function(){ev("partilha-resultado-"+dados.ev);
  if(navigator.share)navigator.share({title:dados.t,text:dados.t+" — "+dados.s,url:url}).catch(function(){});
  else window.open("https://wa.me/?text="+encodeURIComponent(dados.t+" "+url),"_blank","noopener")}}
function vigiar(el,fn){if(!el)return;var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(fn,300)}).observe(el,{childList:true,subtree:true,characterData:true});fn()}

// Simulador de candidatura: só o número de cursos ao alcance, nunca as notas.
var ci=document.getElementById("cand-res-info");
vigiar(ci,function(){var x=ci.textContent,m=x.match(/Em (\d+) a tua nota chega/),m2=x.match(/^(\d+) cursos aceitam/);
 cartao(ci,"res-cand",m&&+m[1]>0?{t:"Simulei a minha candidatura: "+m[1]+" cursos ao meu alcance",s:"Vê os cursos em que a tua nota chega à do último colocado.",k:"Simulador",u:"/candidaturas/",ev:"simulador"}
  :m2&&+m2[1]>0?{t:m2[1]+" cursos superiores aceitam os meus exames",s:"Simula a tua candidatura ao ensino superior.",k:"Simulador",u:"/candidaturas/",ev:"simulador"}:null)});

// Mapa de interesses: a palavra e os interesses mais próximos (a ligação abre o mesmo resultado).
var dica=document.getElementById("dica"),gosto=document.getElementById("gosto");
if(dica&&gosto){vigiar(dica,function(){var b=[].map.call(dica.querySelectorAll("b"),function(x){return x.textContent});
  var termo=gosto.value.trim().slice(0,40);
  cartao(dica,"res-int",b.length&&termo&&/está mais perto/.test(dica.textContent)?{t:"Gosto de «"+termo+"»: leva-me a "+b.join(", "),s:"Descobre o que podes aprender pelo que gostas.",k:"Interesses",u:"/interesses/#g="+encodeURIComponent(termo),ev:"interesses"}:null)});
 var hg=location.hash.match(/g=([^&]*)/);
 if(hg){var g=decodeURIComponent(hg[1]).slice(0,40),n=0,tm=setInterval(function(){
  if(document.querySelector("#mapa g")||++n>40){clearInterval(tm);gosto.value=g;gosto.dispatchEvent(new Event("input",{bubbles:true}));ev("resultado-aberto-interesses")}},150)}}

// Caderneta: módulos, horas e a qualificação mais adiantada.
var cf=document.getElementById("cad-feito");
if(cf)vigiar(cf,function(){var bb=cf.querySelector("p b"),c=ler("degrau-caderneta",{u:[]}),n=(c.u||[]).length;
 if(!bb||!n){cartao(cf,"res-cad",null);return}
 var hs=(cf.querySelector("p").textContent.match(/(\d+) horas/)||[])[1],pr=document.querySelector("#cad-prog .cad-p"),s="Junta o que já fizeste na tua caderneta do Degrau.";
 if(pr){var a=pr.querySelector("h3 a"),p=(pr.querySelector("[aria-label]")||{getAttribute:function(){return""}}).getAttribute("aria-label").match(/\d+/);if(a&&p)s="Já tenho "+p[0]+"% de "+a.textContent+". "+s}
 cartao(cf,"res-cad",{t:"Já fiz "+n+(n===1?" módulo":" módulos")+" de formação"+(hs?" ("+hs+" horas)":""),s:s,k:"Caderneta",u:"/caderneta/",ev:"caderneta"})});
})();
