/* «Como te sentes com esta decisão?» — teste de prontidão para decidir (1/12/2026).
   Estrutura: 10 dificuldades em 3 grupos (modelo de Gati, CDDQ) + 4 recursos de adaptabilidade (modelo de Savickas, CAAS).
   As frases são próprias do Degrau. As respostas ficam só neste aparelho (localStorage degrau-prontidao). */
(function(){
var box=document.getElementById('pr');if(!box)return;
var out=document.getElementById('pr-r');
var K='degrau-prontidao';
function eu(k,o){try{var E=JSON.parse(localStorage.getItem('degrau-eu')||'{}')||{},x=E[k]||{};for(var i in o)x[i]=o[i];x.d=new Date().toISOString().slice(0,10);E[k]=x;localStorage.setItem('degrau-eu',JSON.stringify(E))}catch(e){}} /* para o painel «Eu» */
/* dificuldades: [id, grupo, nome, frase1, frase2] */
var D=[
['mot','a','Vontade de pensar nisto agora','Agora não me apetece nada pensar no que vou fazer a seguir.','Acho que isto se resolve sozinho com o tempo, não preciso de decidir já.'],
['ind','a','Decidir, em geral','Custa-me tomar decisões, mesmo pequenas, como o que vestir ou o que pedir num café.','Depois de decidir, fico muitas vezes a pensar se devia ter escolhido o contrário.'],
['cre','a','Ideias que pesam','Tenho medo de escolher mal e estragar a minha vida.','Acho que há um único curso ou profissão certo para mim e que tenho de o acertar à primeira.'],
['pro','b','Como se faz uma escolha','Não sei bem que passos dar para chegar a uma decisão.','Não sei que coisas devo pesar quando escolho um curso ou um trabalho.'],
['si','b','Conhecer-te','Não sei bem do que gosto nem em que tenho jeito.','Não sei o que é mais importante para mim num trabalho.'],
['opc','b','Conhecer os caminhos','Conheço poucos cursos e poucas profissões.','Não sei como é o dia a dia nas áreas que me atraem.'],
['obt','b','Onde e a quem perguntar','Não sei onde procurar informação em que possa confiar.','Não sei a quem pedir ajuda para escolher.'],
['fia','c','Informação que baralha','Já ouvi coisas que se contradizem e não sei em quem acreditar.','A informação que encontro parece-me confusa ou desatualizada.'],
['int','c','Puxado para vários lados por dentro','Gosto de várias áreas e não consigo deixar nenhuma para trás.','O que eu gostava de fazer não bate certo com o que acho possível (notas, dinheiro, distância).'],
['ext','c','Opiniões de quem te rodeia','A minha família ou pessoas próximas querem para mim uma coisa diferente da que eu quero.','As pessoas importantes para mim dão-me conselhos que se contradizem.']
];
var BEM='Pensar nesta decisão deixa-me muito ansioso/a, triste ou sem dormir.';
/* recursos: [id, nome, frases...] */
var R=[
['pre','Pensar no futuro','Penso em como poderá ser a minha vida daqui a uns anos.','Percebo que o que escolho agora conta para mais tarde.','Vou-me preparando para o que aí vem.'],
['con','Sentir que a escolha é tua','Sinto que sou eu quem decide o meu caminho.','Assumo as minhas escolhas, mesmo quando são difíceis.','Faço o que é preciso, sem esperar que decidam por mim.'],
['cur','Curiosidade','Gosto de conhecer profissões e caminhos novos.','Antes de escolher, procuro saber mais.','Faço perguntas a pessoas que trabalham em áreas diferentes da minha.'],
['cnf','Confiança','Acredito que consigo aprender o que for preciso.','Quando surge um problema, encontro maneira de o resolver.','Costumo acabar o que começo.']
];
var E1=['Nada a ver comigo','Um pouco','Bastante','É mesmo assim'];
var E2=['Ainda não','Um pouco','Bem','Muito bem'];
var G={a:'Prontidão',b:'Informação',c:'Coisas que baralham'};
/* fase da pessoa (do «Começa aqui») → quem a ajuda */
var H={
b:['/guia/orientacao/','O psicólogo da tua escola (SPO)','Pede uma conversa ao diretor de turma. É gratuito e é mesmo para isto.'],
s:['/guia/orientacao/','O psicólogo da tua escola (SPO)','Ajuda a escolher curso e a lidar com a pressão, sem custos.'],
u:['/guia/orientacao/','O gabinete de carreira ou de apoio psicológico da tua instituição','Quase todas as universidades e politécnicos têm um, grátis para alunos.'],
a:['/centros-qualifica/','O Centro Qualifica mais perto','Uma técnica de orientação ouve-te e ajuda-te a escolher, sem custos.'],
t:['/centros-qualifica/','O Centro Qualifica ou o teu centro de emprego','Orientação gratuita para quem quer mudar de vida ou voltar a trabalhar.'],
p:['/para-pais/','O psicólogo da escola do teu filho ou filha (SPO)','Uma conversa a três ajuda muito quando há opiniões diferentes em casa.']
};
/* o que fazer para cada dificuldade: [frase acolhedora, [ligações]] */
var A={
mot:['Não tens de decidir tudo hoje. Mas há datas que não esperam por ninguém: vê só quando é a próxima que te toca e guarda 15 minutos esta semana para uma coisa só.',
 [['/prazos/','Os prazos do ano','Vê o que vem aí no teu caso.'],['/duvidas/','Dúvidas de vida','Respostas curtas, para ler sem pressa.']]],
ind:['Decidir é uma coisa que se treina. Começa por escolhas pequenas entre duas coisas e repara no que te faz pender para um lado. Não precisas de ter a certeza toda para dar um passo.',
 [['/interesses/isto-ou-aquilo/','Isto ou aquilo','Escolhas rápidas entre duas atividades, sem respostas erradas.'],['/guia/orientacao/','Pedir ajuda a quem orienta','Decidir com alguém ao lado é mais leve.']]],
cre:['Respira: não existe um único curso certo à tua espera. A maior parte das pessoas muda de rumo pelo menos uma vez, e em Portugal há caminhos para isso: mudar de curso, fazer um CTeSP, voltar a estudar mais tarde, certificar o que aprendeste a trabalhar. Escolher é dar um passo, não assinar para a vida.',
 [['/percursos/','Percursos possíveis','Vê como se passa de um caminho para outro.'],['/guia/mudar-de-curso/','Mudar de curso','Como se faz e o que aproveitas.'],['/duvidas/nao-sei-o-que-fazer-da-vida/','Não sei o que fazer da vida','Um texto calmo, para ler primeiro.']]],
pro:['Uma boa escolha tem quatro passos: conhecer-te, conhecer os caminhos, comparar dois ou três, e experimentar antes de decidir. Não precisas de fazer tudo de uma vez.',
 [['/guia/escolher-estudos/','Vou escolher o que estudar','O caminho passo a passo.'],['/duvidas/nao-sei-que-curso-escolher/','Não sei que curso escolher','Por onde começar, sem stress.']]],
si:['Saber do que gostas e no que tens jeito é o primeiro passo, e descobre-se. Começa pelo teste: em 5 minutos tens um retrato teu para ler com calma.',
 [['/interesses/teste/','Teste vocacional gratuito','5 minutos, sem registo.'],['/interesses/as-minhas-forcas/','As minhas forças','O que já fazes bem, muitas vezes sem dares por isso.'],['/comeca/o-que-valorizas/','O que é mais importante para ti','Segurança, dinheiro, ajudar, liberdade: o que queres da vida.'],['/comeca/em-que-es-bom/','Em que és bom?','As tuas capacidades, as tuas notas e o que já sabes fazer.'],['/comeca/barreiras-e-apoios/','O que te pode travar?','Dinheiro, distância, família, notas: os apoios que existem para ti.'],['/comeca/a-tua-historia/','A tua história','Quem admiravas, o que lês e vês, o teu lema: o teu tema de vida.'],['/comeca/o-teu-estilo/','O teu estilo','Como gostas de trabalhar: sozinho ou com gente, com plano ou de improviso.']]],
opc:['Ninguém escolhe bem o que não conhece. Espreita algumas profissões e cursos, mesmo os que nunca te passaram pela cabeça, e repara nos que te fazem querer saber mais.',
 [['/profissoes/','Profissões, uma a uma','O que se faz, onde se estuda e quanto se ganha.'],['/interesses/um-dia/','Um dia na profissão','Como é o dia a dia de quem trabalha nisso.'],['/cursos-profissionais/','Cursos profissionais','Aprendes uma profissão e ficas com o 12.º ano.']]],
obt:['Há sítios de confiança. No Degrau, os dados vêm de fontes oficiais e dizemos sempre de onde. E há pessoas cujo trabalho é ajudar-te a escolher, sem custos.',
 [['/interesses/#quem-orienta','Quem orienta perto de ti','Escolas, Centros Qualifica e serviços das universidades, por concelho.'],['/sobre/','De onde vêm os dados','Fontes oficiais, com data.']]],
fia:['Quando as informações se contradizem, vai à fonte: as notas de entrada, as vagas e os exames pedidos estão publicados oficialmente. Desconfia de «diz-se que» e confirma com quem orienta.',
 [['/notas-de-entrada/','Notas de entrada oficiais','A nota do último colocado em cada curso.'],['/que-exames-preciso/','Que exames preciso','Os exames que cada curso pede, sem boatos.']]],
int:['Gostar de várias coisas é uma riqueza, não um problema. Compara duas opções lado a lado e pergunta-te: qual me deixaria mais caminhos abertos? E lembra-te de que muitos limites (notas, dinheiro, distância) têm saídas: bolsas, CTeSP, cursos perto de casa.',
 [['/interesses/comparar/','Comparar duas profissões','Lado a lado, com calma.'],['/bolsas/','Bolsas e apoios','Simula a bolsa antes de decidires que não dá.']]],
ext:['É normal a família ter opiniões: quer o teu bem, mas a vida é tua. Ajuda muito mostrar-lhes a informação e conversar com alguém de fora, como o psicólogo da escola, os três juntos.',
 [['/para-pais/','Página para pais','Mostra-lhes isto: explica os caminhos com calma.'],['/guia/orientacao/','Uma conversa com quem orienta','Pode ser contigo e com a tua família.']]]
};
var X={
pre:['Escreve em três linhas como gostavas que fosse um dia teu daqui a cinco anos. Não precisa de ser realista: é para descobrires o que te importa.',['/prazos/','Vê os prazos que te tocam']],
con:['Esta semana, escolhe uma decisão pequena e toma-a tu, sem pedir opinião. Depois repara: correu assim tão mal?',['/caderneta/','Aponta na tua caderneta']],
cur:['Esta semana, fala com uma pessoa que faça um trabalho que não conheces. Pergunta-lhe o que faz num dia normal e do que mais gosta.',['/comeca/experimenta/','Missões para ver uma profissão de perto']],
cnf:['Lembra-te de uma coisa difícil que já conseguiste fazer. O que fizeste para lá chegar? Isso continua a ser teu.',['/interesses/as-minhas-forcas/','Descobre as tuas forças']]
};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function card(a,cls){return '<a class="'+(cls||'')+'" href="'+a[0]+'"><b>'+esc(a[1])+'</b><span>'+esc(a[2])+'</span></a>'}
function esc1(n,e){var h='<div class="pr-e" role="radiogroup">';for(var i=0;i<e.length;i++)h+='<label><input type="radio" name="'+n+'" value="'+i+'"><span>'+e[i]+'</span></label>';return h+'</div>'}
function fase(){try{var g=JSON.parse(localStorage.getItem('degrau-comeca')||'null');if(g&&H[g[0]])return g[0]}catch(e){}return ''}
/* monta as perguntas, frases misturadas mas sempre na mesma ordem */
var Q1=[];D.forEach(function(d){Q1.push([d[0]+'1',d[3]]);Q1.push([d[0]+'2',d[4]])});
var ord=[0,5,10,15,2,7,12,17,4,9,14,19,1,6,11,16,3,8,13,18];
var h='<fieldset class="pr-f"><legend>Em que fase estás?</legend>'+[['b','5.º–9.º ano'],['s','Secundário'],['u','Ensino superior'],['a','Adulto, quero voltar a estudar'],['t','Sem trabalho ou a mudar de profissão'],['p','Sou pai ou mãe']].map(function(o){return '<label><input type="radio" name="fase" value="'+o[0]+'"><span>'+o[1]+'</span></label>'}).join('')+'</fieldset>';
h+='<h2 class="pr-h">1. O que se passa contigo</h2><p class="pr-d">Lê cada frase e diz quanto se parece contigo. Não há respostas certas.</p><ol class="pr-l">';
ord.forEach(function(i){h+='<li><p>'+esc(Q1[i][1])+'</p>'+esc1(Q1[i][0],E1)+'</li>'});
h+='<li class="pr-bem"><p>'+esc(BEM)+'</p>'+esc1('bem',E1)+'</li></ol>';
h+='<details class="pr-ext"><summary><b>2. Os teus recursos</b> <span>(opcional, mais 12 frases, 2 minutos)</span></summary><p class="pr-d">Quatro coisas que ajudam qualquer pessoa a escolher e a mudar. Diz quanto já fazes cada uma.</p><ol class="pr-l">';
var ord2=[];for(var j=0;j<3;j++)R.forEach(function(r){ord2.push([r[0]+(j+1),r[2+j]])});
ord2.forEach(function(q){h+='<li><p>'+esc(q[1])+'</p>'+esc1(q[0],E2)+'</li>'});
h+='</ol></details><p class="pr-acoes"><button type="button" class="btn" id="pr-ver">Ver o que te pode ajudar</button> <span class="pr-falta" id="pr-falta" aria-live="polite"></span></p>';
box.innerHTML=h;
function v(n){var e=box.querySelector('input[name="'+n+'"]:checked');return e?+e.value:null}
function marca(n,x){var e=box.querySelector('input[name="'+n+'"][value="'+x+'"]');if(e)e.checked=true}
var f0=fase();if(f0)marca('fase',f0);
function calcula(){
 var fe=box.querySelector('input[name=fase]:checked');var r={d:{},c:{},f:fe?fe.value:null,bem:v('bem')},falta=0;
 D.forEach(function(d){var a=v(d[0]+'1'),b=v(d[0]+'2');if(a===null||b===null){falta+=(a===null)+(b===null);return}r.d[d[0]]=(a+b)/2});
 if(r.bem===null)falta++;
 var cn=0;R.forEach(function(x){var s=0,n=0;for(var j=1;j<=3;j++){var y=v(x[0]+j);if(y!==null){s+=y;n++}}if(n===3){r.c[x[0]]=s/3;cn++}});
 if(!cn)r.c=null;
 r.falta=falta;return r;
}
function nivel(r){
 var alto=0,soma=0;D.forEach(function(d){var x=r.d[d[0]];soma+=x;if(x>=2)alto++});
 var m=soma/D.length;
 if(r.bem>=2||alto>=4||r.d.cre>=2.5||r.d.ext>=2.5)return 3;
 if(alto>=1||m>=1.2)return 2;
 return 1;
}
var NV={
1:['Estás pronto/a para avançar','Parece que tens o caminho bastante arrumado na cabeça. O que precisas agora é de informação boa e de experimentar. Podes fazê-lo sozinho/a, ao teu ritmo.'],
2:['Há umas pedras no caminho, e têm solução','Isto acontece a quase toda a gente. Em baixo estão as coisas que mais te estão a travar e, para cada uma, o que pode ajudar já. Se quiseres, uma conversa com quem orienta torna tudo mais leve.'],
3:['Vale a pena não fazeres isto sozinho/a','Pelo que respondeste, esta decisão está a pesar-te. Isso não quer dizer que haja algo de errado contigo: quer dizer que uma conversa com uma pessoa vai ajudar mais do que qualquer lista. Começa por aí. O resto pode esperar uns dias.']
};
function mostra(r,salva){
 var f=r.f||fase();
 var hp=H[f]||['/guia/orientacao/','Quem orienta perto de ti','Escolas, Centros Qualifica e serviços das universidades, sem custos.'];
 var n=nivel(r),t=NV[n];
 var lst=D.map(function(d){return [d,r.d[d[0]]]}).sort(function(a,b){return b[1]-a[1]});
 var top=lst.filter(function(x){return x[1]>=1}).slice(0,3);
 var o='<h2>'+esc(t[0])+'</h2><p class="pr-lead">'+esc(t[1])+'</p>';
 if(r.bem>=2)o+='<div class="pr-cuida"><b>Primeiro, tu.</b> Se andas muito ansioso/a ou em baixo, fala com alguém em quem confies e com um profissional. O SNS 24 tem aconselhamento psicológico gratuito: liga <a href="tel:808242424">808 24 24 24</a> e escolhe a opção 4. Em perigo imediato, liga 112.</div>';
 o+='<div class="pr-g">';
 if(n===3)o+='<div class="pr-c"><h3>1. Fala com uma pessoa</h3>'+card(hp,'pr-1')+'</div>';
 o+='<div class="pr-c pr-o"><h3>'+(n===3?'2. Quando estiveres pronto/a':(top.length?'O que te está a travar e o que ajuda':'O teu próximo passo'))+'</h3>';
 if(!top.length)o+='<div class="pr-item"><p>Nenhuma dificuldade se destacou. Bom sinal! Segue para o teste de interesses ou para o teu caminho no «Começa aqui».</p><div class="pr-ls">'+card(['/interesses/teste/','Teste vocacional gratuito','5 minutos, sem registo.'])+card(['/comeca/#ca','O teu caminho','Volta ao «Começa aqui».'])+'</div></div>';
 top.forEach(function(x){var a=A[x[0][0]];o+='<div class="pr-item"><h4>'+esc(x[0][2])+'</h4><p>'+esc(a[0])+'</p><div class="pr-ls">'+a[1].map(function(l){return card(l)}).join('')+'</div></div>'});
 o+='</div>';
 if(n!==3)o+='<div class="pr-c"><h3>Quem te ajuda perto</h3>'+card(hp,'pr-h')+'</div>';
 o+='</div>';
 /* barras das 10 dificuldades, por grupo */
 o+='<details class="pr-mapa"><summary>Ver as 10 coisas que olhámos</summary><div class="pr-bars">';
 ['a','b','c'].forEach(function(g){o+='<div><h4>'+G[g]+'</h4>';D.filter(function(d){return d[1]===g}).forEach(function(d){var x=r.d[d[0]];o+='<p><span>'+esc(d[2])+'</span><i style="--w:'+Math.round(x/3*100)+'%"></i><small>'+(x>=2?'trava bastante':x>=1?'trava um pouco':'tudo bem')+'</small></p>'});o+='</div>'});
 o+='</div></details>';
 if(r.c){var cs=R.map(function(x){return [x,r.c[x[0]]]}).filter(function(x){return x[1]!==undefined});
  if(cs.length){var fr=cs.slice().sort(function(a,b){return a[1]-b[1]})[0];
  o+='<div class="pr-rec"><h3>Os teus recursos</h3><div class="pr-bars">'+cs.map(function(x){return '<p><span>'+esc(x[0][1])+'</span><i style="--w:'+Math.round(x[1]/3*100)+'%"></i><small>'+E2[Math.round(x[1])]+'</small></p>'}).join('')+'</div>'+
  '<div class="pr-ex"><b>Exercício para esta semana ('+esc(fr[0][1].toLowerCase())+')</b><p>'+esc(X[fr[0][0]][0])+'</p><a href="'+X[fr[0][0]][1][0]+'">'+esc(X[fr[0][0]][1][1])+' →</a></div></div>'}}
 o+='<p class="pr-n">Isto não é um diagnóstico nem uma nota: é uma fotografia de hoje, e muda. Podes voltar a fazer quando quiseres. <a href="/comeca/#ca">Voltar ao teu caminho no «Começa aqui» →</a></p>';
 o+='<p class="pr-n">As tuas respostas ficam só neste aparelho. <button type="button" class="pr-apaga" id="pr-apaga">Apagar as minhas respostas</button></p>';
 o+='<details class="pr-como"><summary>Como chegámos a este resultado</summary><p>As 20 frases da primeira parte seguem um modelo muito estudado das dificuldades em decidir a carreira (Gati, Krausz e Osipow, 1996), confirmado em dezenas de países, incluindo Portugal: falta de prontidão, falta de informação e informação que baralha, em 10 dificuldades. As 12 frases da segunda parte seguem o modelo de adaptabilidade de carreira de Savickas e Porfeli (2012), estudado também em Portugal. As frases são nossas. O encaminhamento por níveis (fazer sozinho, com uma ajuda breve, ou com acompanhamento) vem da forma como os serviços de carreira da Florida State University organizam o apoio. É uma ferramenta de orientação, não um teste clínico.</p></details>';
 out.innerHTML=o;out.hidden=false;
 eu('prontidao',{n:n,l:top.map(function(x){return x[0][2]})});if(salva){try{var s={};box.querySelectorAll('input:checked').forEach(function(e){s[e.name]=e.value});localStorage.setItem(K,JSON.stringify({d:new Date().toISOString().slice(0,10),r:s,n:n}))}catch(e){}}
}
document.getElementById('pr-ver').addEventListener('click',function(){
 var r=calcula(),fl=document.getElementById('pr-falta');
 if(r.falta){fl.textContent='Faltam '+r.falta+' '+(r.falta===1?'frase':'frases')+' da primeira parte.';box.querySelectorAll('.pr-l li').forEach(function(li){if(!li.querySelector('input:checked')&&!li.closest('details'))li.classList.add('pr-x')});var x=box.querySelector('.pr-x');if(x)x.scrollIntoView({block:'center'});return}
 fl.textContent='';mostra(r,true);out.scrollIntoView({block:'start'});
});
box.addEventListener('change',function(e){var li=e.target.closest('li');if(li)li.classList.remove('pr-x')});
out.addEventListener('click',function(e){if(e.target.id==='pr-apaga'){try{localStorage.removeItem(K)}catch(x){}box.querySelectorAll('input:checked').forEach(function(i){if(i.name!=='fase')i.checked=false});out.hidden=true;out.innerHTML='';box.scrollIntoView({block:'start'})}});
try{var g=JSON.parse(localStorage.getItem(K)||'null');if(g&&g.r){Object.keys(g.r).forEach(function(k){marca(k,g.r[k])});var r=calcula();if(!r.falta)mostra(r,false)}}catch(e){}
})();
