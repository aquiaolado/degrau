/* «Começa aqui»: 3 perguntas → o teu caminho (sem registo; guarda as respostas só neste aparelho) */
(function(){
var box=document.getElementById('ca');if(!box)return;
var out=document.getElementById('ca-r');
var F={
b:{t:'Estás a chegar ao fim do básico. Há três caminhos no secundário, e todos podem levar ao superior.',
 o:[['/vias-depois-do-9-ano/','Científico-humanístico','Mais teoria, com exames nacionais para entrar no superior.'],
    ['/cursos-profissionais/','Curso profissional','Aprendes uma profissão, com estágio, e ficas com o 12.º ano.'],
    ['/vias-depois-do-9-ano/','Ensino artístico','Música, dança, artes visuais ou audiovisuais, com o 12.º ano.']],
 h:['/guia/orientacao/','O psicólogo da tua escola (SPO)','A orientação é gratuita: pede uma conversa ao diretor de turma.']},
s:{t:'Depois do 12.º há mais caminhos do que parece, e nenhum fecha portas para sempre.',
 o:[['/superior/','Licenciatura','3 a 4 anos numa universidade ou politécnico.'],
    ['/superior/ctesp/','CTeSP','2 anos num politécnico, sem exames nacionais, com estágio.'],
    ['/iefp/','Formação ou trabalho já','Cursos grátis do IEFP e estágios, para ganhar experiência.']],
 h:['/guia/orientacao/','O psicólogo da tua escola (SPO)','Ajuda a escolher curso e a preparar a candidatura, sem custos.']},
u:{t:'Estar no superior com dúvidas é mais comum do que pensas. Há saídas para cada caso.',
 o:[['/ja-estou-no-superior/','Continuar e acabar bem','Apoios, bolsas, estágios e o que fazer a seguir.'],
    ['/guia/mudar-de-curso/','Mudar de curso','Mudança de par instituição/curso e o que aproveitas.'],
    ['/guia/mudar-de-carreira/','Pensar no que vem depois','Mestrado, trabalho ou outra área.']],
 h:['/guia/orientacao/','O gabinete de carreira da tua instituição','A maior parte das universidades e politécnicos tem um, grátis para alunos.']},
a:{t:'Nunca é tarde. Em Portugal há caminhos feitos a pensar em quem trabalha e tem família.',
 o:[['/guia/rvcc/','Reconhecer o que já sabes (RVCC)','A tua experiência conta para tirar o 9.º ou o 12.º ano.'],
    ['/ciclos/adultos/','Cursos para adultos','Cursos EFA e formação modular, muitas vezes em horário pós-laboral.'],
    ['/guia/acessos-especiais/','Entrar no superior (Maiores de 23)','Um caminho para a faculdade sem os exames do secundário.']],
 h:['/centros-qualifica/','O Centro Qualifica mais perto','Faz o diagnóstico contigo e diz-te o melhor caminho, sem custos.']},
t:{t:'Estar sem trabalho ou querer mudar é um bom momento para te qualificares, e há apoios para isso.',
 o:[['/iefp/','Formação grátis do IEFP','Muitos cursos dão bolsa, subsídio de refeição e transporte.'],
    ['/estagios-e-emprego/','Estágios e emprego','Estágios profissionais e apoios à contratação.'],
    ['/guia/mudar-de-carreira/','Mudar de profissão','Como aproveitar o que já sabes numa área nova.']],
 h:['/servicos-de-emprego/','O centro de emprego do IEFP','Inscreve-te e pede um técnico de orientação; também há os Centros Qualifica.']},
p:{t:'Ajudar alguém a escolher é meio caminho. Juntos encontram as opções certas.',
 o:[['/para-pais/','O guia para pais','O que acontece em cada ano e quando há decisões a tomar.'],
    ['/guia/filho-9-ano/','O meu filho está no 9.º ano','As vias do secundário explicadas sem jargão.'],
    ['/interesses/','Descobrir do que gosta','Testes e jogos curtos para fazerem juntos.']],
 h:['/guia/orientacao/','O psicólogo da escola (SPO)','Pode marcar uma conversa com o aluno e com a família.']}
};
var X={
entrar:{s:['/candidaturas/','Simulador de candidatura','Mete as notas e vê onde podes entrar.'],b:['/que-exames-preciso/','Que exames vais precisar','Os exames que cada curso superior pede.'],a:['/guia/acessos-especiais/','Entrar sem o acesso geral','Maiores de 23, titulares de curso e outros concursos.'],u:['/guia/mudar-de-curso/','Mudar de curso','Os concursos e prazos para mudar.'],t:['/guia/acessos-especiais/','Entrar no superior em adulto','Maiores de 23 e outros concursos especiais.'],p:['/que-exames-preciso/','Que exames vai precisar','Os exames que cada curso superior pede.']},
dinheiro:{b:['/bolsas/','Bolsas e apoios','Ação social escolar e bolsas, com simulador.'],s:['/bolsas/','Bolsa de estudo','Vê se tens direito à bolsa da DGES.'],u:['/bolsas/','Bolsa de estudo','Simula a bolsa da DGES e outros apoios.'],p:['/bolsas/','Bolsas e apoios','Ação social escolar e bolsas do superior.'],a:['/guia/direitos-formacao/','Tempo e apoios para estudar','40 horas de formação por ano e o estatuto de trabalhador-estudante.'],t:['/guia/desempregado/','Formação com bolsa','Cursos que pagam bolsa a quem está desempregado.']},
certificado:{b:['/cursos-profissionais/','O 12.º com uma profissão','Cursos profissionais perto de ti.'],s:['/cursos-profissionais/','O 12.º com uma profissão','Cursos profissionais perto de ti.'],a:['/guia/escolaridade/','Tirar o 9.º ou o 12.º ano','Todas as formas de o fazer em adulto.'],t:['/guia/escolaridade/','Tirar o 9.º ou o 12.º ano','Todas as formas de o fazer em adulto.'],p:['/guia/escolaridade/','Acabar o 9.º ou o 12.º','As formas de o fazer, também em adulto.'],u:['/guia/rvcc/','Um certificado profissional','O RVCC profissional reconhece o que sabes fazer.']},
tempo:{a:['/iefp/','Cursos pós-laboral e à distância','Formação grátis ao fim do dia ou online.'],t:['/cursos-livres/','Cursos online e curtos','Aprende ao teu ritmo, muitos com certificado.'],u:['/guia/direitos-formacao/','Estudar e trabalhar','O estatuto de trabalhador-estudante.'],p:['/guia/direitos-formacao/','Estudar e trabalhar','O estatuto de trabalhador-estudante.'],s:['/cursos-livres/','Cursos curtos','Aprende ao teu ritmo, muitos com certificado.'],b:['/interesses/','Descobrir sem pressa','Ferramentas curtas, para fazer quando quiseres.']}
};
var P={
nada:['/interesses/teste/','Faz o teste vocacional gratuito','5 minutos, sem registo. No fim dizemos-te que cursos e profissões combinam contigo.'],
gosto:['/interesses/','Liga o que gostas a cursos e profissões','Escolhe o que te dá gosto e vê o que podes estudar, do curso curto à licenciatura.'],
sei:['#q','Procura esse curso perto de ti','Escreve o nome do curso ou da profissão na pesquisa lá em cima.']
};
function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function card(a,cls){return '<a class="'+(cls||'')+'" href="'+a[0]+'"><b>'+esc(a[1])+'</b><span>'+esc(a[2])+'</span></a>'}
function val(n){var e=box.querySelector('input[name='+n+']:checked');return e?e.value:''}
function mostra(salva){
 var f=val('ca1'),q=val('ca2'),k=val('ca3');
 if(!f){out.hidden=true;return}
 var d=F[f],ops=d.o.slice(),ex=X[q]&&X[q][f];
 if(ex){ops=ops.filter(function(o){return o[0]!==ex[0]});ops.unshift(ex);ops=ops.slice(0,3)}
 var p=P[k]||P.nada;
 if(k==='sei'&&f==='s')p=['/candidaturas/','Vê onde podes entrar','Mete as tuas notas no simulador de candidatura.'];
 if(k==='sei'&&(f==='a'||f==='t'))p=['/iefp/','Vê os cursos perto de ti','Filtra por concelho e por horário.'];
 out.innerHTML='<h3>O teu caminho</h3><p class="ca-t">'+esc(d.t)+(k==='nada'||q==='escolher'?' E é normal ainda não saber: quase toda a gente começa assim.':'')+'</p>'+
 '<div class="ca-g"><div class="ca-c"><h4>1. Primeiro passo</h4>'+card(p,'ca-1')+'</div>'+
 '<div class="ca-c ca-o"><h4>2. As tuas opções</h4><div class="ca-l">'+ops.map(function(o){return card(o)}).join('')+'</div></div>'+
 '<div class="ca-c"><h4>3. Quem te ajuda perto</h4>'+card(d.h,'ca-h')+'</div></div>'+
 (k==='nada'||q==='escolher'?'<p class="ca-n"><b>Sentes que algo te trava?</b> <a href="/comeca/como-te-sentes/">Vê como te sentes com esta decisão</a>: 4 minutos, e dizemos-te o que ajuda primeiro.</p>':'')+
 (k!=='sei'?'<p class="ca-n"><b>E o que queres da vida?</b> <a href="/comeca/o-que-valorizas/">Vê o que é mais importante para ti num trabalho</a>: segurança, ganhar bem, ajudar, tempo para os teus…</p>':'')+
 '<p class="ca-n">Não ficas preso a nada: podes mudar as respostas quando quiseres.</p>';
 out.hidden=false;
 if(salva){try{localStorage.setItem('degrau-comeca',JSON.stringify([f,q,k]))}catch(e){}}
}
box.addEventListener('change',function(){mostra(true)});
out.addEventListener('click',function(e){var a=e.target.closest('a[href="#q"]');if(a){e.preventDefault();var q=document.getElementById('q');if(q){q.scrollIntoView({block:'center'});q.focus()}}});
try{var g=JSON.parse(localStorage.getItem('degrau-comeca')||'null');if(g){['ca1','ca2','ca3'].forEach(function(n,i){var e=box.querySelector('input[name='+n+'][value="'+g[i]+'"]');if(e)e.checked=true});mostra(false)}}catch(e){}
})();
