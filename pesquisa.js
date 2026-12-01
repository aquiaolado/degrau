(()=>{
// Turmas cujo início previsto já passou desde a última geração do site: esconder nas listas e mostrar o aviso na página da turma
try{const hoje=new Date().toISOString().slice(0,10);document.querySelectorAll('[data-ini]').forEach(el=>{const d=el.dataset.ini;if(!d||d>=hoje)return;if(el.classList.contains('aviso-ini'))el.hidden=false;else if(el.classList.contains('row'))el.remove()})}catch(e){}
// 21/11: pode haver mais de uma caixa de pesquisa (barra do topo e, no início, a grande)
document.querySelectorAll('.search').forEach(w=>{const inp=w.querySelector('input'),box=w.querySelector('.results');if(!inp||!box)return;let D=null,t;
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[ºª]/g,'').replace(/(\p{L}+)o\/a\b/gu,'$1o $1a').replace(/(\p{L}+)\/a\b/gu,'$1 $1a').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Palavras que as pessoas usam e os nomes oficiais não usam
const SIN={excel:['folha de calculo','folhas de calculo'],word:['processamento de texto','processador de texto'],powerpoint:['apresentacoes','apresentacao'],
computador:['informatica','computador'],computadores:['informatica','computador'],programacao:['programacao','programador'],
enfermeira:['enfermagem'],enfermeiro:['enfermagem'],cozinheira:['cozinha'],cozinheiro:['cozinha'],chef:['cozinha'],
padeiro:['panificacao','padaria'],padeira:['panificacao','padaria'],pasteleiro:['pastelaria'],pasteleira:['pastelaria'],
mecanico:['mecanica','mecanico'],mecanica:['mecanica'],canalizador:['canalizacao','redes de agua','instalacoes de agua'],pedreiro:['construcao civil','alvenaria'],
costureira:['costura','confecao'],costura:['costura','confecao'],esteticista:['estetica'],manicure:['manicura','unhas'],
empregado:['empregado','mesa','bar'],rececionista:['rececao','recepcao'],secretaria:['secretariado'],contabilidade:['contabilidade','contabilistica','contabilista'],
ingles:['ingles','inglesa'],frances:['frances','francesa'],espanhol:['espanhol','espanhola'],alemao:['alemao','alema'],
idosos:['geriatria','idosos','apoio domiciliario'],criancas:['infancia','acao educativa','criancas'],
pesados:['pesados','transporte rodoviario','mercadorias','passageiros'],camiao:['pesados','mercadorias'],motorista:['motorista','conducao'],
eletricista:['eletricista','instalacoes eletricas'],soldadura:['soldadura','soldador'],soldar:['soldadura','soldador'],
jardineiro:['jardinagem','espacos verdes'],jardinagem:['jardinagem','espacos verdes'],agricultura:['agricultura','agricola','agropecuaria'],
seguranca:['seguranca','vigilante'],vigilante:['vigilante','seguranca privada'],limpeza:['limpeza','higienizacao'],
cabeleireira:['cabeleireir'],barbeiro:['barbeiro','cabeleireir'],online:['distancia','online','e learning'],
psicologo:['psicologia'],psicologa:['psicologia'],advogado:['direito'],medico:['medicina'],professor:['educacao','ensino'],engenheiro:['engenharia']};
const STOP=new Set(['de','da','do','das','dos','e','em','no','na','nos','nas','a','o','as','os','para','com','um','uma','curso','cursos','formacao','perto','quero','tirar','fazer']);
// Atalhos para os guias: aparecem primeiro quando a pesquisa é sobre uma situação
const GUIAS=[[['o que me falta','escolher profissao pelo objetivo','tenho perfil para','serei capaz','que formacao preciso'],'O que me falta? Escolhe a profissão pelo objetivo','/interesses/objetivo/',1],
[['profissoes que ganham mais','profissoes mais bem pagas','salarios','ganhar dinheiro','menos horas','prestigio','profissoes estaveis','trabalhar de casa'],'Profissões por objetivo: ganhar mais, menos horas, prestígio','/profissoes/ranking/',1],
[['profissoes do futuro','profissoes em declinio','profissoes que vao acabar','empregos do futuro','automatizacao','falta de trabalhadores','emigrar'],'Profissões do futuro e em declínio','/profissoes/futuro/',1],
[['painel de interesses','resultados dos testes','comparar testes','o meu painel','meu perfil'],'O meu painel: compara os teus resultados','/interesses/resultados/',1],
[['teste completo','teste longo','interest profiler','onet','o*net'],'Teste completo de interesses (60 atividades)','/interesses/teste-completo/',1],
[['forcas','o que faco bem','capacidades','competencias','jeito'],'As minhas forças','/interesses/as-minhas-forcas/',1],
[['cartas de profissoes','card sort','deslizar profissoes'],'Cartas de profissões','/interesses/cartas-de-profissoes/',1],
[['teste de interesses','teste vocacional','teste de orientacao','orientacao vocacional','que curso escolher','que profissao','nao sei o que quero','o que gosto','perfil','holland','riasec'],'Teste: o que te dá gosto fazer?','/interesses/teste/',1],
[['isto ou aquilo','jogo','jogo de interesses','descobrir o que gosto'],'Jogo: isto ou aquilo','/interesses/isto-ou-aquilo/',1],
[['comparar profissoes','comparar profissao','comparador','diferenca entre profissoes'],'Comparar duas profissões','/interesses/comparar/',1],
[['sistema de qualificacoes','sistema de ensino','sistema educativo','niveis de qualificacao','nivel de qualificacao','qnq','qeq','quadro nacional de qualificacoes','quadro europeu de qualificacoes','dupla certificacao','nivel 4','nivel 5','que nivel tenho'],'Como funciona o ensino e as qualificações','/sistema-de-qualificacoes/',1],
[['servico de emprego','servicos de emprego','centro de emprego','centros de emprego','inscrever no iefp','inscricao no iefp','iefp perto','fundo de desemprego'],'Serviço de emprego do teu concelho','/servicos-de-emprego/',1],
[[' media ',' medias '],'Calcula a tua média do secundário','/media-do-secundario/'],
[[' media ',' medias '],'Que cursos dá a minha média','/que-cursos-da-a-minha-media/'],
[['mudar de curso','mudanca de curso','mudanca de par','mudar de faculdade','mudar de universidade','transferencia','reingresso','voltar ao curso','trocar de curso'],'Mudar de curso ou de instituição no superior','/guia/mudar-de-curso/',1],
[['mudar de carreira','mudar de profissao','mudar de area','reconversao','reconversao profissional','nova carreira','mudar de vida','segunda licenciatura','outra licenciatura','estudar e trabalhar'],'Quero mudar de carreira (tenho emprego)','/guia/mudar-de-carreira/',1],
[['pos graduacao','pos graduacoes','posgraduacao','especializacao','microcredencial','microcredenciais'],'Pós-graduações e microcredenciais das universidades e politécnicos','/cursos-livres/',1],
[['cadeiras isoladas','cadeira isolada','unidades curriculares isoladas','uc isoladas','creditacao'],'Cadeiras isoladas e creditação no superior','/guia/mudar-de-curso/#isoladas',1],
[['estagio de verao','estagio curricular','estagios de verao','estagio para estudantes','primeiro emprego','saidas profissionais','gabinete de carreiras'],'Estágios e primeiro emprego para quem está no superior','/estagios-e-emprego/#estudantes',1],
[['alojamento','residencia','residencias','complemento de alojamento'],'Residências e complemento de alojamento (bolsa do superior)','/bolsas/',1],
[['estagio','estagios','estagio profissional','estagios profissionais','estagio pago','estagios iefp','estagio iniciar','estagios iniciar','mais talento','estagio insercao','estagios de insercao'],'Estágios pagos do IEFP: quem pode e quanto se recebe','/guia/desempregado/#estagios',1],
[['centro de emprego','centros de emprego','servico de emprego','inscrever no iefp','inscrever-me no iefp','inscricao no iefp','inscrever no centro de emprego','siga iefp','marcar iefp','marcacao iefp'],'Como me inscrevo no IEFP e qual é o meu centro de emprego','/guia/desempregado/#inscricao',1],
[['ofertas de emprego','oferta de emprego','procurar emprego','procurar trabalho','procuro emprego','procuro trabalho','arranjar emprego','arranjar trabalho','vagas de emprego','gip','gabinete de insercao','garantia jovem','nem estudo nem trabalho'],'Procurar emprego: ofertas, GIP e Garantia Jovem','/guia/desempregado/#emprego',1],
[['vida ativa','cursos para desempregados','formacao para desempregados','curso para desempregados','formacao com bolsa','curso com bolsa','cursos pagos','formacao paga','cursos iefp desempregados'],'Turmas do IEFP abertas a desempregados','/iefp/?p=des',1],
[['jovem digital','jovem mais digital','competencias digitais'],'Jovem + Digital e outros cursos do IEFP para desempregados','/guia/desempregado/',1],
[['criar empresa','criar o proprio emprego','proprio emprego','abrir um negocio','abrir negocio','empreende xxi','empreendedorismo','montante unico','subsidio de uma vez'],'Criar o teu próprio emprego','/guia/desempregado/#negocio',1],
[['subsidio social','prazo de garantia','tenho direito ao subsidio','direito a subsidio'],'Tenho direito a subsídio de desemprego?','/guia/desempregado/#subsidio',1],
[['reconversao','reconversao profissional','desempregado mudar de area'],'Desempregado: mudar de área','/guia/desempregado/#superior',1],
[['ensino recorrente','recorrente','escola de adultos','escola para adultos','escola a noite','escola noturna','estudar a noite'],'Cursos para adultos perto de ti: EFA e ensino recorrente','/oferta-formativa/adultos/',1],
[['novas oportunidades','acabar o 9','acabar o 12','tirar o 9','tirar o 12','completar o 9','completar o 12','fazer o 9','fazer o 12','9 ano adulto','12 ano adulto','12 ano adultos','9 ano adultos','faltam disciplinas','falta uma disciplina','faltam cadeiras','diploma do 12','diploma do 9','4 ano','6 ano','4o ano','6o ano','quarta classe','4a classe','alfabetizacao','nao sei ler','ler e escrever','analfabeto'],'Quero o 9.º ou o 12.º ano (mesmo adulto)','/guia/escolaridade/',1],
[['trabalhador estudante','trabalhador-estudante','estatuto de trabalhador','horas de formacao','dispensa para exames'],'Os teus direitos na formação: 40 horas e trabalhador-estudante','/guia/direitos-formacao/',1],
[['bolsa de formacao','subsidio de formacao','subsidio de alimentacao','subsidio de transporte','apoios a formacao'],'Bolsa e apoios na formação do IEFP','/guia/desempregado/',1],
[['12 ano','12o ano','estou no 12','depois do 12','acabar o 12','entrar na universidade','entrar no superior','ir para a universidade','candidatura ao superior','candidatura ensino superior','candidatar me','candidatar-me','onde posso entrar','nota de candidatura','simulador','concurso nacional','cna'],'Estou no 12.º ano: simula a candidatura ao superior','/candidaturas/',1],
[['media do secundario','minha media','calcular a media','calcula a media','media final','media de candidatura','que cursos da a minha media','media para entrar'],'Calcula a tua média do secundário','/media-do-secundario/',1],
[['notas de entrada','nota de entrada','ultimo colocado','media de entrada','notas minimas','nota minima'],'Notas de entrada de todos os cursos','/notas-de-entrada/',1],
[['bolsa','bolsas','bolsa de estudo','bolsas de estudo','propina','propinas','beon','sas','alojamento estudantil','residencia universitaria','residencias'],'Bolsa de estudo e propinas no ensino superior','/bolsas/',1],
[['ctesp','tesp','curso tecnico superior','cursos tecnicos superiores','curso superior curto','sem exames'],'CTeSP perto de ti: todos os cursos por distrito','/superior/ctesp/',0],
[['erasmus','estrangeiro','estudar fora','estudar lá fora','estudar la fora','universidade no estrangeiro','espanha','inglaterra','reino unido','holanda','alemanha','franca'],'Estudar no estrangeiro (Erasmus+ ou o curso inteiro lá fora)','/estudar-no-estrangeiro/',0],
[['contingente','contingentes','concurso especial','concursos especiais','acesso especial','titulares de'],'Entrar sem o acesso geral (contingentes e concursos especiais)','/guia/acessos-especiais/',1],
[['meu filho','minha filha','o filho','a filha','educando','encarregado de educacao','encarregada de educacao','sou pai','sou mae','pais de'],'O meu filho está no 9.º ano: e agora?','/guia/filho-9-ano/',1],
[['psicologo escolar','psicologa escolar','spo','quem orienta','orientador','orientadora','tecnico qualifica','tecnica qualifica','gip','material para','sessao de orientacao','kit'],'Material para quem orienta (SPO, Qualifica, GIP, IEFP)','/profissionais/',1],
[['9 ano','9o ano','10 ano','10o ano','estou no 9','depois do 9','secundario','que via','vias do secundario','cientifico humanistico','cientifico humanisticos','ciencias e tecnologias','linguas e humanidades','socioeconomicas'],'Estou no 9.º ano: que via escolher no secundário','/vias-depois-do-9-ano/',1],
[['escolas secundarias','escola secundaria','escolas basicas','escola basica','agrupamento de escolas','infoescolas','escolas perto','escola perto'],'Escolas básicas e secundárias perto de ti','/escolas/',0],
[['cursos profissionais','curso profissional','escolas profissionais','escola profissional'],'Escolas e cursos profissionais por concelho','/escolas-profissionais/',1],
[['exames nacionais','provas de ingresso','que exames','exame nacional'],'Que exames preciso para o curso que quero','/que-exames-preciso/',1],
[['matricula','matriculas','portal das matriculas'],'Matrícula na escola e apoios (ASE)','/guia/matriculas-ase/',1],
[['12 ano','9 ano','12o','9o','secundario','escolaridade','rvcc','equivalencia','efa','acabar os estudos','acabar a escola'],'Quero o 9.º ou o 12.º ano','/guia/escolaridade/'],
[['desempregado','desemprego','subsidio de desemprego'],'Estou desempregado ou quero mudar de profissão','/guia/desempregado/'],
[['depois do 9','depois do 12','curso profissional','cientifico','candidatura','exames nacionais','concurso nacional','provas de ingresso'],'Vou escolher o que estudar','/guia/escolher-estudos/'],
[['orientacao','nao sei o que','vocacional','escolher curso','o que estudar','psicologo'],'Quero ajuda para escolher o meu caminho','/guia/orientacao/'],
[['centro qualifica','centros qualifica','qualifica'],'Centros Qualifica perto de ti','/centros-qualifica/'],
[['rvcc','certificar competencias','reconhecimento de competencias'],'O que é o RVCC (certificar o que já sabes)','/guia/rvcc/'],
[['glossario','sigla','o que quer dizer','ects'],'Glossário: as palavras da formação explicadas','/glossario/'],
[['carta','cam ','obrigatori','licenca','motorista','camiao','haccp','seguranca privada','vigilante','empilhador'],'Preciso de um curso obrigatório','/guia/curso-obrigatorio/'],
[['40 horas','empresa','trabalhadores','formacao continua','cheque-formacao','cheque formacao'],'Tenho uma empresa','/guia/empresas/'],
[['maiores de 23','cadeira','universidade senior','por gosto'],'Quero aprender por gosto ou voltar a estudar','/guia/aprender-por-gosto/'],
[['gratis','gratuit','iefp'],'Formação grátis do IEFP perto de ti','/iefp/'],
[['escola profissional acores','escola profissional madeira','escolas profissionais acores','escolas profissionais madeira','profij'],'Escolas profissionais nos Açores e na Madeira','/ilhas/escolas-profissionais/'],
[['rede valorizar','reativar','qualifica.in','form.acores','rvcc acores','centro qualifica madeira'],'Programas de formação e RVCC nos Açores e na Madeira','/ilhas/programas/'],
[['acores','madeira','ilha','funchal','ponta delgada'],'Formação nos Açores e na Madeira','/ilhas/']];
// Intenções: palavras que dizem o TIPO de formação (curta, à noite, grátis, superior), não o tema.
// Saem da pesquisa literal, dão atalhos e filtram os resultados.
const INT=[
{n:'curtos',k:['curto','curtos','curta','curtas','rapido','rapidos','rapida','rapidas','curta duracao','poucas horas','25 horas','50 horas','modulo','modulos','modular'],f:x=>x.k==='f'||(x.k==='o'&&x.t.includes('curta')),
 a:[['Turmas curtas e grátis do IEFP perto de ti','/iefp/'],['O que é uma UFCD (módulo de 25 ou 50 horas)','/glossario/']],ex:'cursos curtos de informática'},
{n:'à noite',k:['noite','a noite','pos laboral','pos laborais','depois do trabalho','fim do dia','final do dia','noturno','noturna','nocturno','nocturna'],f:x=>x.k==='o'&&x.t.includes('noite'),
 a:[['Turmas grátis do IEFP em horário pós-laboral','/iefp/?h=pos'],['Cursos para adultos à noite perto de ti','/oferta-formativa/adultos/']],ex:'cozinha à noite'},
{n:'de manhã',k:['manha','de manha','manhas'],f:x=>x.k==='o'&&x.t.includes('manha'),a:[['Turmas grátis do IEFP perto de ti','/iefp/']],ex:'inglês de manhã'},
{n:'à tarde',k:['tarde','a tarde','de tarde','tardes'],f:x=>x.k==='o'&&x.t.includes('tarde'),a:[['Turmas grátis do IEFP perto de ti','/iefp/']],ex:'informática à tarde'},
{n:'grátis',k:['gratis','gratuito','gratuita','gratuitos','gratuitas','de graca','sem pagar','sem custos'],f:x=>x.k==='o',
 a:[['Formação grátis do IEFP perto de ti','/iefp/']],ex:'cabeleireira grátis'},
{n:'no ensino superior',k:['superior','ensino superior'],f:x=>x.k==='s'||x.k==='i',
 a:[['Ensino superior: universidades e politécnicos','/superior/'],['Vou escolher o que estudar','/guia/escolher-estudos/']],ex:'ensino superior enfermagem'},
{k:['nao sei','nao sei o que','indeciso','indecisa','o que estudar','que curso','que cursos','o que fazer','ajuda a escolher','vocacao','vocacional','teste vocacional','nao faco ideia','qualquer coisa'],
 a:[['Não sei o que quero: descobre pelos teus gostos','/interesses/'],['Quero ajuda para escolher o meu caminho','/guia/orientacao/']]}];
INT.forEach(I=>I.k.sort((a,b)=>b.length-a.length));
async function load(){if(!D){const r=await fetch('/pesquisa.json');const J=await r.json();const AK={};J.forEach(x=>{if(x[0]==='q'&&x[4])AK[x[4]]=(AK[x[4]]||'')+' '+norm(x[2])});
D=J.map(x=>({k:x[0],id:x[1],l:x[2],s:x[3],n:' '+norm((x[0]==='f'||x[0]==='c'||x[0]==='q'||x[0]==='a'?x[1]+' ':'')+x[2])+(x[0]==='d'?(AK[x[4]]||''):'')+' ',g:x[5]?' '+norm(x[5])+' ':'',t:x[6]||''}))}return D}
const K={q:'Qualificação',f:'UFCD',c:'UC',a:'Área',d:'Na tua zona',e:'Entidade',p:'Centro IEFP',o:'Turma grátis',r:'Curso nas ilhas',i:'Ensino superior',s:'Curso superior',g:'Escola ou centro'},P={q:'qualificacao',f:'ufcd',c:'uc',a:'area',e:'entidade',p:'iefp',o:'oferta',r:'oferta',i:'instituicao',g:'oferta-formativa/e'},O='daoqipsgrefc';
const href=x=>x.k==='d'?`/area/${x.id}/`:`/${x.k==='s'?'curso':P[x.k]}/${encodeURIComponent(x.id)}/`;
const alt=w=>SIN[w]||[w];
const has=(x,w)=>alt(w).some(a=>x.n.includes(a)||x.g.includes(' '+a));
const inteira=(x,w)=>alt(w).some(a=>x.n.includes(' '+a+' ')||x.g.includes(' '+a+' '));
const inicio=(x,w)=>alt(w).some(a=>x.n.includes(' '+a)||x.g.includes(' '+a));
const lugar=(x,w)=>w.some(p=>x.g.includes(' '+p+' '));
const linha=(x)=>`<a href="${href(x)}"><span class="k">${'fcqa'.includes(x.k)?K[x.k]+' '+esc(x.id):K[x.k]}</span><span>${esc(x.l)}</span></a>`;
const procura=(d,w,fs)=>d.filter(x=>fs.every(I=>I.f(x))&&w.every(p=>has(x,p))&&(x.k!=='d'||lugar(x,w))).map(x=>({x,r:w.every(p=>inteira(x,p))?0:w.every(p=>inicio(x,p))?1:2})).sort((a,b)=>a.r-b.r||O.indexOf(a.x.k)-O.indexOf(b.x.k)||b.x.s-a.x.s).slice(0,40).map(h=>h.x);
async function run(){const v=norm(inp.value);if(v.length<2){box.hidden=true;return}
const v0=' '+v+' ';let vq=v0;const it=[];
INT.forEach(I=>{let m=false;I.k.forEach(k=>{if(vq.includes(' '+k+' ')){m=true;vq=vq.split(' '+k+' ').join(' ')}});if(m)it.push(I)});
let tirou=false;GUIAS.forEach(g=>{if(g[3])g[0].forEach(k=>{if(vq.includes(' '+k+' ')){tirou=true;vq=vq.split(' '+k+' ').join(' ')}})});
let w=vq.trim().split(' ').filter(p=>p&&!STOP.has(p));if(!w.length&&!it.length&&!tirou)w=v.split(' ');
const d=await load();const fs=it.filter(I=>I.f);
const vistos=new Set(),atalhos=[];
it.flatMap(I=>I.a).concat(GUIAS.filter(g=>g[0].some(k=>v0.includes(k.length<4?' '+k:k))).map(g=>[g[1],g[2]])).forEach(a=>{if(!vistos.has(a[1])){vistos.add(a[1]);atalhos.push(a)}});
let html=atalhos.slice(0,3).map(a=>`<a class="guia" href="${a[1]}"><span class="k">Atalho</span><span>${esc(a[0])}</span></a>`).join('');
if(!w.length){const ex=it.find(I=>I.ex);if(ex)html+=`<a class="vazio"><span>Diz também o tema, por exemplo “${esc(ex.ex)}”.</span></a>`}
else{let hits=procura(d,w,fs);if(hits.some(x=>x.k==='s'))html+=`<a class="guia" href="/superior/?procura=${encodeURIComponent(w.join(' '))}#procurar-curso"><span class="k">Superior</span><span>Todas as escolas com «${esc(w.join(' '))}»</span></a>`;
if(!hits.length&&fs.length){hits=procura(d,w,[]);if(hits.length)html+=`<a class="vazio"><span>Agora não há nada ${esc(fs.map(I=>I.n).join(', '))} sobre isto. Mostramos tudo o que há sobre o tema.</span></a>`}
html+=hits.length?hits.map(linha).join(''):(atalhos.length?'':'<a class="vazio"><span>Sem resultados. Experimenta uma palavra mais curta, como “cozinha”, ou o nome da tua cidade.</span></a>')}
box.innerHTML=html;box.hidden=false}
inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,150)});inp.addEventListener('focus',load,{once:true});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=box.querySelector('a[href]');if(a)location.href=a.href}if(e.key==='Escape'){box.hidden=true}});
document.addEventListener('click',e=>{if(!w.contains(e.target))box.hidden=true});
try{const q=new URLSearchParams(location.search).get('q');if(q&&(w.classList.contains('hsearch')||!document.querySelector('.hsearch'))){inp.value=q;run();inp.focus()}}catch(e){}
});
})();
