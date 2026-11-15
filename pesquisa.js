(()=>{
// Turmas cujo início previsto já passou desde a última geração do site: esconder nas listas e mostrar o aviso na página da turma
try{const hoje=new Date().toISOString().slice(0,10);document.querySelectorAll('[data-ini]').forEach(el=>{const d=el.dataset.ini;if(!d||d>=hoje)return;if(el.classList.contains('aviso-ini'))el.hidden=false;else if(el.classList.contains('row'))el.remove()})}catch(e){}
const inp=document.getElementById('q'),box=document.getElementById('res');if(!inp)return;let D=null,t;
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
const GUIAS=[[['12 ano','9 ano','12o','9o','secundario','escolaridade','rvcc','equivalencia','efa','acabar os estudos','acabar a escola'],'Quero o 9.º ou o 12.º ano','/guia/escolaridade/'],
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
[['acores','madeira','ilha','funchal','ponta delgada'],'Formação nos Açores e na Madeira','/ilhas/']];
async function load(){if(!D){const r=await fetch('/pesquisa.json');const J=await r.json();const AK={};J.forEach(x=>{if(x[0]==='q'&&x[4])AK[x[4]]=(AK[x[4]]||'')+' '+norm(x[2])});
D=J.map(x=>({k:x[0],id:x[1],l:x[2],s:x[3],n:' '+norm((x[0]==='f'||x[0]==='c'||x[0]==='q'||x[0]==='a'?x[1]+' ':'')+x[2])+(x[0]==='d'?(AK[x[4]]||''):'')+' ',g:x[5]?' '+norm(x[5])+' ':''}))}return D}
const K={q:'Qualificação',f:'UFCD',c:'UC',a:'Área',d:'Na tua zona',e:'Entidade',p:'Centro IEFP',o:'Turma grátis',r:'Curso nas ilhas',i:'Ensino superior',s:'Curso superior'},P={q:'qualificacao',f:'ufcd',c:'uc',a:'area',e:'entidade',p:'iefp',o:'oferta',r:'oferta',i:'instituicao'},O='daoqipsrefc';
const href=x=>x.k==='d'?`/area/${x.id}/`:`/${x.k==='s'?'curso':P[x.k]}/${encodeURIComponent(x.id)}/`;
const alt=w=>SIN[w]||[w];
const has=(x,w)=>alt(w).some(a=>x.n.includes(a)||x.g.includes(' '+a));
const inteira=(x,w)=>alt(w).some(a=>x.n.includes(' '+a+' ')||x.g.includes(' '+a+' '));
const inicio=(x,w)=>alt(w).some(a=>x.n.includes(' '+a)||x.g.includes(' '+a));
const lugar=(x,w)=>w.some(p=>x.g.includes(' '+p+' '));
async function run(){const v=norm(inp.value);if(v.length<2){box.hidden=true;return}
let w=v.split(' ').filter(p=>p&&!STOP.has(p));if(!w.length)w=v.split(' ');
const d=await load();const vq=' '+v+' ';
const gs=GUIAS.filter(g=>g[0].some(k=>vq.includes(k.length<4?' '+k:k))).slice(0,2);
const hits=d.filter(x=>w.every(p=>has(x,p))&&(x.k!=='d'||lugar(x,w))).map(x=>({x,r:w.every(p=>inteira(x,p))?0:w.every(p=>inicio(x,p))?1:2})).sort((a,b)=>a.r-b.r||O.indexOf(a.x.k)-O.indexOf(b.x.k)||b.x.s-a.x.s).slice(0,40).map(h=>h.x);
box.innerHTML=gs.map(g=>`<a class="guia" href="${g[2]}"><span class="k">Guia</span><span>${esc(g[1])}</span></a>`).join('')+(hits.length?hits.map(x=>`<a href="${href(x)}"><span class="k">${'fcqa'.includes(x.k)?K[x.k]+' '+esc(x.id):K[x.k]}</span><span>${esc(x.l)}</span></a>`).join(''):(gs.length?'':'<a class="vazio"><span>Sem resultados. Experimenta uma palavra mais curta, como “cozinha”, ou o nome da tua cidade.</span></a>'));box.hidden=false}
inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,150)});inp.addEventListener('focus',load,{once:true});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=box.querySelector('a[href]');if(a)location.href=a.href}if(e.key==='Escape'){box.hidden=true}});
document.addEventListener('click',e=>{if(!e.target.closest('.search'))box.hidden=true});
try{const q=new URLSearchParams(location.search).get('q');if(q){inp.value=q;run();inp.focus()}}catch(e){}
})();
