// /candidaturas/: simulador de candidatura. Tudo corre no teu aparelho; as notas ficam só no localStorage deste navegador.
(()=>{
const $=id=>document.getElementById(id);
const ST=$('cand-setor'),Q=$('cand-q'),TI=$('cand-tirar'),TD=$('cand-tirados');
const SO=$('cand-so'),FS=$('cand-fase'),FI=$('cand-fase-info');
const RG=$('cand-regime'),CU=$('cand-curso'),TB=$('cand-disc'),PV=$('cand-provas'),MD=$('cand-media'),D=$('cand-dist'),R=$('cand-res'),I=$('cand-res-info'),MR=$('cand-media-res');
if(!RG||!TB)return;
const KEY='degrau-simulador-v1';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=(x,d=1)=>x==null||isNaN(x)?'':x.toFixed(d).replace('.',',');
const pn=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(x)?null:x};
const r1=x=>Math.round(x*10+1e-9)/10;
// média para o acesso: calculada até às décimas, sem arredondamento (Guia Geral de Exames)
const t1=x=>Math.floor(x*10+1e-9)/10;
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
// Disciplinas de cada curso científico-humanístico: [nome, anos (3, 2 ou 1 = só 12.º), exame que costuma contar]
const PRE={
 ct:[['Português',3,'639'],['Inglês',2],['Filosofia',2],['Educação Física',3],['Matemática A',3,'635'],['Física e Química A',2,'715'],['Biologia e Geologia',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]],
 se:[['Português',3,'639'],['Inglês',2],['Filosofia',2],['Educação Física',3],['Matemática A',3,'635'],['Economia A',2,'712'],['Geografia A',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]],
 lh:[['Português',3,'639'],['Inglês',2],['Filosofia',2],['Educação Física',3],['História A',3,'623'],['Geografia A',2,'719'],['Mat. Aplicada às Ciências Sociais',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]],
 ou:[['Português',3,'639'],['Inglês',2],['Filosofia',2],['Educação Física',3],['Disciplina de 3 anos',3],['Disciplina de 2 anos (1)',2],['Disciplina de 2 anos (2)',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]],
 av:[['Português',3,'639'],['Inglês',2],['Filosofia',2],['Educação Física',3],['Desenho A',3,'706'],['Geometria Descritiva A',2,'708'],['História da Cultura e das Artes',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]]};
// Exames nacionais: [código, nome, provas de ingresso que satisfaz, comum?]. Tabela B da DGES: o exame 635 serve para as provas 16, 17 e 19.
const EX=[['639','Português',['18'],1],['635','Matemática A',['16','17','19'],1],['715','Física e Química A',['07'],1],['702','Biologia e Geologia',['02'],1],['712','Economia A',['04'],1],['719','Geografia A',['09'],1],['623','História A',['11'],1],['835','Matemática Aplicada às Ciências Sociais (MACS)',['17'],1],['714','Filosofia',['06'],1],['706','Desenho A',['03'],1],['708','Geometria Descritiva A',['10'],1],['724','História da Cultura e das Artes',['12'],1],['550','Inglês',['13'],1],
 ['735','Matemática B',['16','17']],['723','História B',['11']],['734','Literatura Portuguesa',['15']],['517','Francês',['08']],['547','Espanhol (iniciação)',['05']],['847','Espanhol (continuação)',['05']],['501','Alemão',['01']],['732','Latim A',['14']],['848','Mandarim',['20']],['849','Italiano',['21']],['138','Português Língua Segunda',['18']]];
const EXN={};EX.forEach(x=>EXN[x[0]]=x[1]);
const OLD={'01':'501','02':'702','03':'706','04':'712','05':'847','06':'714','07':'715','08':'517','09':'719','10':'708','11':'623','12':'724','13':'550','14':'732','15':'734','16':'635','17':'835','18':'639','19':'635','20':'848','21':'849'};
const RINFO={n25:'Nos 3 exames que escolheres (Português, uma disciplina de 3 anos e uma de 2 anos), o exame vale 25 % da nota da disciplina.',
 n0:'Os exames não entram na média do secundário. Contam só como provas de ingresso.',
 x30:'Nos 3 exames obrigatórios (Português e mais dois), o exame valeu 30 % da nota da disciplina.',
 n30:'O exame valia 30 % da nota da disciplina em que o fizeste.',
 media:'Escreve a média final que está no teu diploma ou certificado. Os exames contam só como provas de ingresso.'};
let C=[],PROVAS=[],AREAS={},FAM=[],SEG=[],lim={};
let S={r:'n25',c:'ct',d:null,e:{},m:'',z:'',st:'',q:'',f:'1',so:'',xf:[],xc:[]};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object')S=Object.assign(S,o)}catch(e){}
if(!Array.isArray(S.xf))S.xf=[];if(!Array.isArray(S.xc))S.xc=[];if(!S.e||typeof S.e!=='object')S.e={};
// versão antiga guardava as notas por prova de ingresso (S.p); passa para exames
if(S.p&&typeof S.p==='object'){for(const k of ['16','19',...Object.keys(S.p)]){const v=S.p[k];const x=OLD[k];if(x&&v!=null&&v!==''&&S.e[x]==null)S.e[x]=v}delete S.p}
if(Array.isArray(S.d))S.d.forEach(d=>{if(d[5]&&OLD[d[5]])d[5]=OLD[d[5]]});
// nota de um exame (0 a 200). Quem escreve 15,6 quer dizer 156.
// Educação Física: desde os cursos do DL 55/2018 (acabam em 2021 ou depois) conta para todos os cursos; antes, só para Desporto (Guia Geral de Exames 2026, p. 30)
const efTodos=()=>S.r==='n25'||S.r==='x30'||S.r==='n0';
// Média nacional dos exames (0 a 200): 2024 = DGEEC, cursos científico-humanísticos, 1.ª fase; 2025 = comunicado do Governo, 1.ª fase, todos os alunos
const EXM={'639':[116.4,126],'635':[126],'735':[135.1],'835':[119,92],'715':[114.2],'702':[103.9],'712':[131.3],'719':[102.6],'623':[127],'723':[126.6],'714':[103.6],'706':[146.4,136],'708':[107.4,89],'724':[120.8,126],'550':[131.5,141],'517':[131.4],'547':[138.6,131],'734':[113.4],'501':[115.7]};
const exm=c=>{const v=EXM[c];return v?(v[1]!=null?`média nacional 2025: ${v[1]}`:`média nacional 2024: ${nf(v[0],0)}`):''};
const exn=c=>{let v=pn(S.e[c]);if(v==null||v<0)return null;if(v<=20)v*=10;return v>200?null:v};
// nota numa prova de ingresso: o melhor exame que a satisfaz
const PG={};EX.forEach(([c,,ps])=>ps.forEach(p=>(PG[p]=PG[p]||[]).push(c)));
const gp=p=>{let b=null;for(const c of PG[p]||[]){const v=exn(c);if(v!=null&&(b==null||v>b))b=v}return b};
if(!Array.isArray(S.d))S.d=PRE[S.c].map(([n,t,x])=>[n,t,'','','',x||'']);
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

function exOpts(sel){return '<option value="">—</option>'+EX.map(([c,n])=>`<option value="${esc(c)}"${c===sel?' selected':''}>${esc(n)}</option>`).join('')}
// 21/11: notas por lista (0 a 20) e lista de disciplinas do secundário
function notaOpts(v){const s=String(v==null?'':v).trim();let o='<option value="">—</option>';for(let n=20;n>=0;n--)o+=`<option value="${n}"${s===String(n)?' selected':''}>${n}</option>`;if(s&&!/^(1?\d|20)$/.test(s))o+=`<option value="${esc(s)}" selected>${esc(s)}</option>`;return o}
(()=>{if(document.getElementById('cand-disc-lista'))return;const dl=document.createElement('datalist');dl.id='cand-disc-lista';dl.innerHTML=["Português", "Inglês", "Francês", "Alemão", "Espanhol", "Filosofia", "Educação Física", "Matemática A", "Matemática B", "Matemática Aplicada às Ciências Sociais", "Física e Química A", "Biologia e Geologia", "Geometria Descritiva A", "Economia A", "Geografia A", "História A", "História B", "História da Cultura e das Artes", "Desenho A", "Literatura Portuguesa", "Latim A", "Grego", "Sociologia", "Psicologia B", "Ciência Política", "Direito", "Antropologia", "Filosofia A", "Biologia", "Física", "Química", "Geologia", "Economia C", "Geografia C", "Aplicações Informáticas B", "Clássicos da Literatura", "Oficina de Artes", "Oficina Multimédia B", "Materiais e Tecnologias", "Oficina de Design", "Inglês (12.º ano)"].map(n=>`<option value="${n}">`).join('');document.body.appendChild(dl)})();
// 21/11: o exame de cada linha é o da própria disciplina (pelo nome); escrever a nota faz esse exame contar
const nmEx=t=>norm(t).replace(/\(.*?\)/g,'').replace(/^mat\.\s*/,'matematica ').replace(/\s+/g,' ').trim();
const exOf=d=>d[5]||(d[0]&&EX.find(x=>nmEx(x[1])===nmEx(d[0]))||[])[0]||'';
const exU=d=>{const c=exOf(d);return c&&exn(c)!=null?c:''};
function drawDisc(){
  const ex=S.r==='n25'||S.r==='x30'||S.r==='n30';
  document.querySelectorAll('.cand-excol').forEach(e=>e.hidden=!ex);
  TB.innerHTML=S.d.map((d,i)=>{
    const t=+d[1],on=[t>=2,t>=2,t!==2];
    const ano=k=>`<td><select class="n" data-i="${i}" data-k="${k+2}" aria-label="${esc(d[0])}, ${10+k}.º ano"${on[k]?'':' disabled'}>${notaOpts(on[k]?d[k+2]:'')}</select></td>`;
    return `<tr><td><input data-i="${i}" data-k="0" value="${esc(d[0])}" aria-label="Disciplina" list="cand-disc-lista" placeholder="Escolhe ou escreve"></td><td><select data-i="${i}" data-k="1" aria-label="Duração de ${esc(d[0])}"><option value="3"${t===3?' selected':''}>3 anos</option><option value="2"${t===2?' selected':''}>10.º e 11.º</option><option value="1"${t===1?' selected':''}>Só 12.º</option></select></td>${ano(0)}${ano(1)}${ano(2)}<td>${(c=>c?`<input class="n e" data-p="${esc(c)}" data-i="${i}" inputmode="decimal" placeholder="—" title="Exame nacional de ${esc(EXN[c]||d[0])}, de 0 a 200" aria-label="Nota do exame nacional de ${esc(d[0])}, de 0 a 200" value="${esc(S.e[c]||'')}">`:'')(exOf(d))}</td><td><button type="button" class="x" data-del="${i}" aria-label="Tirar ${esc(d[0])}">×</button></td></tr>`}).join('');
}
function drawProvas(){
  // 21/11: só os exames que juntaste, cada um numa linha (exame + nota); o resto fica escondido
  const ja=new Set(S.d.map(exOf).filter(Boolean));
  if(!Array.isArray(S.ox))S.ox=Object.keys(S.e).filter(c=>!ja.has(c)&&EXN[c]&&exn(c)!=null);
  S.ox=S.ox.filter((c,k,a)=>!c||(!ja.has(c)&&a.indexOf(c)===k));
  const opts=sel=>'<option value="">Escolhe o exame…</option>'+EX.filter(([c])=>c===sel||(!ja.has(c)&&!S.ox.includes(c))).map(([c,n])=>`<option value="${esc(c)}"${c===sel?' selected':''}>${esc(n)}</option>`).join('');
  PV.innerHTML=S.ox.map((c,k)=>`<div class="cand-ox"><select class="sim-in" data-ox="${k}" aria-label="Exame">${opts(c)}</select><input class="sim-in" data-p="${esc(c)}" type="number" min="0" max="200" step="0.1" inputmode="decimal" placeholder="nota" aria-label="Nota do exame, de 0 a 200" value="${esc(c?S.e[c]||'':'')}"${c?'':' disabled'}><button type="button" class="x" data-oxdel="${k}" aria-label="Tirar este exame">×</button>${c&&exm(c)?`<small class="hint">${exm(c)}</small>`:''}</div>`).join('')+'<button type="button" class="btn sec cand-oxadd" data-oxadd="1">+ Juntar outro exame</button>';
}

function drawRegime(){
  RG.value=S.r;CU.value=S.c;MD.value=S.m;if(D)D.value=S.z;if(ST)ST.value=S.st;if(Q)Q.value=S.q;if(FS)FS.value=S.f;
  $('cand-regime-info').textContent=RINFO[S.r];
  if(FI)FI.textContent=S.f==='2'?'Na 2.ª fase concorres às vagas que sobraram da 1.ª. Comparamos com o último colocado da 2.ª fase do ano passado. Os cursos que encheram na 1.ª fase não abrem vagas na 2.ª.':'A 1.ª fase é a que tem mais vagas. Comparamos com o último colocado da 1.ª fase do ano passado.';
  $('cand-notas').hidden=S.r==='media';$('cand-media-box').hidden=S.r!=='media';
}

// Média do secundário (0 a 200). Devolve {sem, com} = sem e com Educação Física, ou null.
function media(){
  if(S.r==='media'){let m=pn(S.m);if(m==null)return null;if(m>20)m=m/10;if(m<0||m>20)return null;return {sem:r1(m)*10,com:r1(m)*10,n:0,falta:[]}}
  const w=S.r==='n25'?.25:S.r==='n30'||S.r==='x30'?.3:0,sem=[],com=[],falta=[],lst=[],fora=[];let nex=0;
  // desde 2025/26 (Portaria 278/2023, art. 33.º): média ponderada pela duração, 3 anos = 3, 2 anos = 2, anual = 1
  const pond=S.r==='n25';
  for(const d of S.d){
    const t=+d[1],ks=t===3?[2,3,4]:t===2?[2,3]:[4];
    if(ks.some(k=>{const x=pn(d[k]);return x!=null&&(x<0||x>20)}))fora.push(d[0]||'disciplina sem nome');
    const g=ks.map(k=>pn(d[k])).filter(x=>x!=null&&x>=0&&x<=20);
    if(!g.length)continue;
    const nm=norm(d[0]);if(/moral|religi/.test(nm))continue;
    let cfd=Math.round(g.reduce((a,b)=>a+b,0)/g.length+1e-9);const cif=cfd;let ceu=null;
    const e5=exU(d);if(w&&e5){nex++;const ce=exn(e5);if(ce!=null){ceu=ce;cfd=Math.round((1-w)*cfd+w*ce/10+1e-9)}else falta.push(d[0])}
    lst.push([d[0],t,cif,ceu,cfd,/educacao fisica/.test(nm)]);
    const pw=pond?(t===3?3:t===2?2:1):1;
    com.push([cfd,pw]);if(!/educacao fisica/.test(nm))sem.push([cfd,pw]);
  }
  if(!sem.length)return fora.length?{fora,lst,nada:1}:null;
  const avg=a=>t1(a.reduce((x,[v,p])=>x+v*p,0)/a.reduce((x,[,p])=>x+p,0))*10;
  return {sem:avg(sem),com:avg(com.length?com:sem),n:com.length,falta,nex,lst,fora,pond,w};
}

// Nota de candidatura num curso: a melhor entre os conjuntos de exames que tens.
function nota(c,M){
  const alts=c[5];if(!alts)return null;
  const f=c[9],mi=c[10]||[],ws=f&&f[0]!=null?f[0]:50,wp=f&&f[1]!=null?f[1]:50,aprox=!f||f[2]!=null;
  const m=M?(c[12]==='813'||efTodos()?M.com:M.sem):null;
  let best=null;
  for(const a of alts){
    const it=a.map(x=>{const [cod,pw]=String(x).split('@');return {cod,pw:pw?+pw:null,g:gp(cod)}});
    if(it.some(x=>x.g==null))continue;
    const okP=mi[1]==null||it.every(x=>x.g>=mi[1]);
    const prov=it.reduce((s,x)=>s+x.g,0)/it.length;
    let nc=null;
    if(m!=null){
      const sw=it.reduce((s,x)=>s+(x.pw||0),0);
      if(it.every(x=>x.pw)&&Math.abs(ws+sw-100)<0.6)nc=(ws*m+it.reduce((s,x)=>s+x.pw*x.g,0))/100;
      else nc=(ws*m+wp*prov)/(ws+wp);
      nc=r1(nc);
    }
    const ok=okP&&(nc==null||mi[0]==null||nc>=mi[0]);
    const cand={nc,prov,ok,okP,it,aprox};
    if(!best||(cand.ok&&!best.ok)||(cand.ok===best.ok&&((cand.nc??cand.prov)>(best.nc??best.prov))))best=cand;
  }
  return best;
}

// nota de referência: último colocado do ano passado na fase escolhida
const U=c=>S.f==='2'?(c[14]?c[14][0]:null):c[6],UA=c=>S.f==='2'?(c[14]?c[14][1]:''):c[7];
// caminhos possíveis: a mesma lista das páginas de profissões (só neste aparelho)
const CK='degrau-caminhos';
const cam=()=>{try{const v=JSON.parse(localStorage.getItem(CK)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
const camSet=v=>{try{localStorage.setItem(CK,JSON.stringify(v))}catch(e){}};
const href=c=>c[16]||`/curso/${c[0]}/`;
// Quanto te falta para chegar ao último colocado (ou ao mínimo): o exame que mais rende, ou a média
function falta(c,b){
  if(!b||b.nc==null||!b.it.length)return '';
  const f=c[9],mi=c[10]||[],ws=f&&f[0]!=null?f[0]:50,wp=f&&f[1]!=null?f[1]:50,u=U(c);
  if(!b.okP&&mi[1]!=null){const low=b.it.filter(x=>x.g<mi[1]);if(low.length)return `Precisas de pelo menos ${nf(mi[1],0)} em ${low.map(x=>esc(PN(x.cod))).join(' e ')} (é o mínimo de cada prova neste curso).`}
  let alvo=null,txt='';
  if(!b.ok&&mi[0]!=null&&b.nc<mi[0]){alvo=mi[0];txt='para chegares ao mínimo do curso'}
  else if(b.ok&&u!=null&&b.nc<u){alvo=u;txt='para chegares ao último colocado do ano passado'}
  if(alvo==null)return '';
  const d=alvo-b.nc,all=b.it.every(x=>x.pw)&&Math.abs(ws+b.it.reduce((t,x)=>t+(x.pw||0),0)-100)<0.6,n=b.it.length;
  const o=b.it.map(x=>{const w=all?x.pw/100:wp/(ws+wp)/n;return {x,need:Math.ceil(x.g+d/w-1e-9)}}).sort((p,q)=>p.need-q.need)[0];
  const dm=ws?Math.ceil(d/(ws/(all?100:ws+wp))-1e-9)/10:null;
  let h=`Faltam-te ${nf(d)} pontos ${txt}. `;
  const ex=Object.keys(S.e).find(k=>exn(k)===o.x.g&&EX.some(e=>e[0]===k&&e[2].includes(o.x.cod)));
  if(o.need<=200)h+=`Chegas lá com ${o.need} no exame de ${esc(ex?EXN[ex]:PN(o.x.cod))} (tens ${nf(o.x.g,0)}${ex&&exm(ex)?`; ${exm(ex)}`:''})`;
  else h+='Só com os exames não chegas';
  if(dm!=null&&dm<=4)h+=`${o.need<=200?', ou se subires':': precisas de subir'} a tua média ${nf(dm)} ${dm===1?'valor':'valores'}`;
  return h+'.';
}
const PN=c=>{const p=PROVAS.find(x=>x[0]===c);return p?p[1]:c};
function row(c,b){
  const f=c[9],mi=c[10];
  const parts=[];
  if(b){parts.push('Com '+b.it.map(x=>PN(x.cod)).join(' + '));}
  if(f&&f[0]!=null)parts.push(`${f[0]} % secundário, ${f[1]} % exames${f[2]?`, ${f[2]} % pré-requisito`:''}`);else parts.push('fórmula: confirma na instituição');
  if(mi&&mi[0]!=null)parts.push(`mínimo ${mi[0]}`);
  const ft=falta(c,b);
  let chips='';
  if(b&&b.nc!=null){const cls=!b.ok?'no':U(c)==null||b.nc>=U(c)+5?'ok':b.nc>=U(c)?'mid':'no';chips+=`<span class="chip ${cls}">A tua nota: ${nf(b.nc)}${b.aprox?' (aprox.)':''}</span>`}
  chips+=U(c)!=null?`<span class="chip lv">Último colocado ${UA(c)}: ${nf(U(c))}</span>`:'<span class="chip lv">Sem nota de referência</span>';
  if(c[11])chips+=`<span class="chip lv" title="${esc(c[11])}">Tem pré-requisito</span>`;
  const fm=FAM[c[13]]||'',h=href(c),ext=/^https?:/.test(h),sg=c[15]!=null?SEG[c[15]]:null,on=cam().some(x=>x.u===h);
  let go=`<a href="${esc(h)}"${ext?' rel="noopener" target="_blank"':''}>Ver o curso${ext?' (Guia da DGES)':''}</a>`;
  if(sg){go+=`<a href="${esc(sg[1])}">Que trabalho dá: ${esc(sg[0])}</a>`;
    const np=sg[3],nc=sg[4];if(np||nc)go+=`<a href="${esc(sg[1])}#degraus">Outros degraus: ${[nc?nc+' CTeSP':'',np?np+(np===1?' curso profissional':' cursos profissionais'):''].filter(Boolean).join(' e ')}</a>`}
  go+=`<a href="/bolsas/?c=${esc(c[0])}">Quanto podes ter de bolsa</a>`;
  go+=`<button type="button" class="cam" data-cam="${esc(h)}" data-t="${esc(c[1])}" data-g="${esc(c[2])}" aria-pressed="${on}">${on?'✓ Está nos teus caminhos possíveis':'+ Juntar aos meus caminhos possíveis'}</button>`;
  return `<div class="sim-item"><a class="row sim-row" href="${esc(h)}"${ext?' rel="noopener" target="_blank"':''}><span class="code">${c[8]!=null?esc(c[8])+' vagas':''}</span><span>${esc(c[1])}<small class="hint">${esc(c[2])}${c[3]?' · '+esc(c[3]):''}${c[4]==='p'?' · público':' · privado'}</small><small class="hint">${esc(parts.join(' · '))}</small>${ft?`<small class="sim-falta">${ft}</small>`:''}</span><span class="chips">${chips}</span></a><div class="sim-go sim-act">${go}<button type="button" data-tc="${esc(c[0])}" aria-label="Tirar ${esc(c[1])}, ${esc(c[2])}">✕ Tirar este curso</button>${fm?`<button type="button" data-tf="${esc(fm)}">✕ Tirar toda a área: ${esc(fm)}</button>`:''}</div></div>`;
}
// "Para onde te levam": os tipos de trabalho dos cursos ao teu alcance, com ligação às páginas de profissões e aos outros degraus
function dest(arr){
  const n={};for(const [c] of arr)if(c[15]!=null)n[c[15]]=(n[c[15]]||0)+1;
  const top=Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,8);
  const k=cam().length;
  let h='<div class="sim-dest"><h3>E depois do curso?</h3>';
  if(top.length)h+='<p class="hint">Os cursos ao teu alcance levam a estes trabalhos. Vê como é o dia a dia, o que se ganha e todos os caminhos para lá chegar, incluindo CTeSP e cursos profissionais.</p><div class="sim-go">'+top.map(i=>`<a href="${esc(SEG[i][1])}">${esc(SEG[i][0])} (${n[i]})</a>`).join('')+'</div>';
  else h+='<p class="hint">Não encontrámos cursos ao teu alcance com estes exames. Há outros degraus: CTeSP de 2 anos sem exames nacionais, cursos profissionais e o concurso para maiores de 23 anos.</p><div class="sim-go"><a href="/profissoes/">Ver as profissões e os degraus</a></div>';
  h+='<p class="hint" style="margin:10px 0 0">Forças Armadas e polícia (Academia Militar, Escola Naval, Academia da Força Aérea, Ciências Policiais) não entram no concurso nacional: têm concurso próprio, com provas físicas e médicas. <a href="/profissoes/leis-politica-e-seguranca/forcas-armadas/">Vê como é o trabalho nas Forças Armadas</a>.</p>';
  h+=`<p class="hint" style="margin:10px 0 0">Gostaste de algum curso? Toca em "+ Juntar aos meus caminhos possíveis" e guarda-o.${k?` <a href="/profissoes/#caminhos">${k===1?'Ver o teu caminho possível':`Ver os teus ${k} caminhos possíveis`}</a>.`:''}</p></div>`;
  return h;
}
function grupo(k,tit,txt,arr){
  if(!arr.length)return '';
  const n=lim[k]||40;
  return `<h3>${esc(tit)} (${arr.length})</h3>${txt?`<p class="hint">${esc(txt)}</p>`:''}`+arr.slice(0,n).map(([c,b])=>row(c,b)).join('')+(arr.length>n?`<p><button type="button" class="btn" data-mais="${k}">Mostrar mais</button></p>`:'');
}
function drawTirar(){if(SO){SO.innerHTML='<option value="">Todas as áreas</option>'+[...FAM].sort((a,b)=>a.localeCompare(b,'pt')).map(f=>`<option${f===S.so?' selected':''}>${esc(f)}</option>`).join('')}if(!TI)return;
  const XF=new Set(S.xf),cnt={};for(const c of C){const f=FAM[c[13]];cnt[f]=(cnt[f]||0)+1}
  TI.innerHTML='<option value="">Escolhe uma área para tirar…</option>'+FAM.filter(f=>!XF.has(f)).sort((a,b)=>a.localeCompare(b,'pt')).map(f=>`<option value="${esc(f)}">${esc(f)} (${cnt[f]||0})</option>`).join('');
}
function drawTirados(){if(!TD)return;
  if(!S.xf.length&&!S.xc.length){TD.innerHTML='';return}
  const nm=id=>{const c=C.find(x=>x[0]===id);return c?c[1]+' · '+c[2]:id};
  TD.innerHTML='<p><b>Tiraste da lista</b> (toca para repor)</p><div class="sim-tir">'+S.xf.map(f=>`<button type="button" data-rf="${esc(f)}">${esc(f)} (área) ×</button>`).join('')+S.xc.map(id=>`<button type="button" data-rc="${esc(id)}">${esc(nm(id))} ×</button>`).join('')+'<button type="button" data-rall="1">Repor tudo</button></div>';
}
// Nota final de cada disciplina, com avisos (disciplina abaixo de 10, falta o exame de Português)
function tabCFD(M,avisos){
  if(!M.lst||!M.lst.length)return avisos.length?'<p class="hint">'+avisos.join(' ')+'</p>':'';
  const b10=M.lst.filter(x=>x[4]<10).map(x=>x[0]);
  if(b10.length)avisos.push(`Com menos de 10 não fazes a disciplina: ${esc(b10.join(', '))}. Para concluir o secundário precisas de pelo menos 10 em todas.`);
  if(S.r==='n25'&&!M.lst.some(x=>/^portugu/i.test(x[0])&&x[3]!=null)&&!S.d.some(d=>exU(d)==='639'||exU(d)==='138'))avisos.push('Para acabar o secundário em 2026 ou depois tens de fazer o exame de Português e mais dois. Escreve as notas na coluna Exame.');
  const anos={3:'3 anos',2:'2 anos',1:'anual'};
  return (avisos.length?'<div class="notice" style="margin:10px 0">'+avisos.map(a=>`<p class="hint" style="margin:4px 0">${a}</p>`).join('')+'</div>':'')+
   `<details style="margin-top:8px"><summary>Ver a nota final de cada disciplina</summary><div class="tabela"><table><thead><tr><th>Disciplina</th><th>Escola</th>${M.w?`<th>Exame</th>`:''}<th>Nota final</th>${M.pond?'<th>Peso</th>':''}</tr></thead><tbody>`+
   M.lst.map(([n,t,ci,ce,cf,ef])=>`<tr><td>${esc(n)}${ef&&!efTodos()?' <small class="hint">(só Desporto)</small>':''}</td><td>${ci}</td>${M.w?`<td>${ce!=null?nf(ce,0):'—'}</td>`:''}<td><b>${cf}</b></td>${M.pond?`<td>×${t===3?3:t===2?2:1}</td>`:''}</tr>`).join('')+
   `</tbody></table></div><p class="hint">${M.w?`Nota final = ${100-M.w*100} % da nota da escola + ${M.w*100} % do exame, arredondada às unidades. `:''}${M.pond?'A média pesa as disciplinas pela duração: 3 anos ×3, 2 anos ×2, anuais ×1.':'A média é a média simples das disciplinas.'} Educação Moral e Religiosa não conta.</p></details>`;
}
function run(){
  let M=media();
  const avisos=[];
  if(M&&M.fora&&M.fora.length)avisos.push(`As notas vão de 0 a 20. Vê ${esc(M.fora.join(', '))}: há uma nota fora da escala, que não contamos.`);
  if(M&&M.nada){MR.innerHTML='<p class="hint">'+avisos.join(' ')+'</p>';M=null}
  else if(M){const ME=efTodos()?M.com:M.sem;MR.innerHTML=`<p class="sim-res">A tua média do secundário: ${nf(ME/10)} valores (${nf(ME)} em 200)</p>`+(S.r==='media'?'':efTodos()?'<p class="hint">Conta Educação Física, como manda a lei para quem acabou em 2021 ou depois.</p>':M.com!==M.sem?`<p class="hint">Com Educação Física, que no teu caso só conta nos cursos de Desporto: ${nf(M.com)}.</p>`:'')+(M.falta.length?`<p class="hint">Falta a nota do exame de ${esc(M.falta.join(', '))} (na coluna Exame). Até lá, contamos só a nota da escola.</p>`:'')+tabCFD(M,avisos)}
  else MR.innerHTML=S.r==='media'?'<p class="hint">Escreve a tua média para calcularmos a nota de candidatura.</p>':'<p class="hint">Escreve as tuas notas para calcularmos a média.</p>';
  if(!R){const cta=document.getElementById('med-cta');if(cta)cta.hidden=!M;return}
  const tem=Object.keys(S.e).filter(k=>exn(k)!=null);
  if(M&&S.r==='n25'&&M.nex>3)MR.innerHTML+='<p class="hint">Tens mais de 3 exames na coluna Exame. Para a média só contam 3: Português, uma disciplina de 3 anos e uma de 2 anos. Os outros contam só como provas de ingresso.</p>';
  const v20=tem.filter(k=>{const v=pn(S.e[k]);return v!=null&&v>0&&v<=20});
  if(v20.length)MR.innerHTML+=`<p class="hint">Os exames vão de 0 a 200. Lemos ${v20.map(k=>esc(EXN[k])+' '+nf(pn(S.e[k]))+' como '+nf(exn(k),0)).join(', ')}.</p>`;
  if(!C.length){return}
  drawTirados();
  if(!tem.length){R.innerHTML='';I.textContent='Escreve a nota de pelo menos um exame (no passo 2) para veres os cursos.';return}
  const L=[];
  const XF=new Set(S.xf),XC=new Set(S.xc),q=norm(S.q).trim();let nt=0;
  for(const c of C){if(S.z&&c[3]!==S.z)continue;if(S.st&&c[4]!==S.st)continue;if(q&&!norm(c[1]+' '+c[2]+' '+c[3]).includes(q))continue;if(S.so&&FAM[c[13]]!==S.so)continue;const b=nota(c,M);if(!b)continue;if(XC.has(c[0])||XF.has(FAM[c[13]])){nt++;continue}L.push([c,b])}
  let h='';
  if(!M){
    const ok=L.filter(([,b])=>b.okP).sort((x,y)=>(U(y[0])||0)-(U(x[0])||0));
    I.textContent=`${ok.length} cursos aceitam os teus exames. Junta as notas do secundário para veres a tua nota em cada um.`;
    h=grupo('t','Cursos que aceitam os teus exames','',ok);
  }else{
    const g={a:[],b:[],c:[],d:[],e:[],f:[],x:[]};
    for(const p of L){const [c,b]=p;if(!b.ok){g.x.push(p);continue}
      if(U(c)==null)(S.f==='2'&&c[6]!=null?g.f:g.e).push(p);else if(b.nc>=U(c)+5)g.a.push(p);else if(b.nc>=U(c))g.b.push(p);else if(b.nc>=U(c)-10)g.c.push(p);else g.d.push(p)}
    const byU=(x,y)=>(U(y[0])||0)-(U(x[0])||0)||x[0][1].localeCompare(y[0][1],'pt');
    g.a.sort(byU);g.b.sort(byU);g.e.sort((x,y)=>x[0][1].localeCompare(y[0][1],'pt'));g.f.sort((x,y)=>x[0][1].localeCompare(y[0][1],'pt'));
    const gap=(x,y)=>(U(x[0])-x[1].nc)-(U(y[0])-y[1].nc);g.c.sort(gap);g.d.sort(gap);
    const n=g.a.length+g.b.length+g.e.length;
    I.textContent=`Encontrámos ${L.length} cursos que aceitam os teus exames. Em ${n} a tua nota chega à do último colocado ou não há nota de referência.`;
    h=grupo('a','Boa margem','A tua nota está pelo menos 5 pontos acima do último colocado.',g.a)
     +grupo('b','À justa','A tua nota está entre a do último colocado e 5 pontos acima. Pode correr bem, mas as notas mudam de ano para ano.',g.b)
     +grupo('e','Sem nota de referência','Cursos privados (a candidatura é feita na própria escola), cursos novos ou cursos sem colocados no ano passado. Chegas aos mínimos.',g.e)
     +grupo('f','Sem colocados na 2.ª fase do ano passado','Quase sempre porque as vagas acabaram na 1.ª fase. Confirma as vagas da 2.ª fase quando saírem.',g.f)
     +grupo('c','Um pouco abaixo','Até 10 pontos abaixo do último colocado. Vale a pena pôr em opções mais abaixo da lista.',g.c)
     +grupo('d','Mais difícil','Mais de 10 pontos abaixo do último colocado.',g.d)
     +(g.x.length?`<details class="px"><summary>Não chegas aos mínimos (${g.x.length})</summary>${g.x.slice(0,lim.x||40).map(([c,b])=>row(c,b)).join('')}${g.x.length>(lim.x||40)?`<p><button type="button" class="btn" data-mais="x">Mostrar mais</button></p>`:''}</details>`:'');
  }
  if(nt)I.textContent+=` Tiraste ${nt} da lista.`;
  if(h)h=dest(M?L.filter(([c,b])=>b.ok&&(U(c)==null||b.nc>=U(c)-10)):L.filter(([,b])=>b.okP))+h;
  R.innerHTML=h||'<p class="hint">Nenhum curso aceita só estes exames nesta zona. Junta outro exame ou muda a zona.</p>';
}
const redo=()=>{lim={};save();run()};
RG.addEventListener('change',()=>{S.r=RG.value;drawRegime();drawDisc();drawProvas();redo()});
CU.addEventListener('change',()=>{S.c=CU.value;S.d=PRE[S.c].map(([n,t,x])=>[n,t,'','','',x||'']);drawDisc();drawProvas();redo()});
MD.addEventListener('input',()=>{S.m=MD.value;redo()});
D&&D.addEventListener('change',()=>{S.z=D.value;redo()});
TB.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.p){const c=t.dataset.p;if(t.value==='')delete S.e[c];else{S.e[c]=t.value;if(t.dataset.i!=null&&S.d[+t.dataset.i])S.d[+t.dataset.i][5]=c}redo();return}const i=+t.dataset.i,k=+t.dataset.k;if(isNaN(i))return;S.d[i][k]=t.value;if(k===1)drawDisc();redo()});
TB.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.k==='0'){S.d[+t.dataset.i][5]='';drawDisc();drawProvas();redo();return}if(t.tagName==='SELECT'){S.d[+t.dataset.i][+t.dataset.k]=t.value;if(+t.dataset.k===1||+t.dataset.k===5){drawDisc();drawProvas()}redo()}});
TB.addEventListener('click',ev=>{const i=ev.target.dataset&&ev.target.dataset.del;if(i!=null){S.d.splice(+i,1);drawDisc();drawProvas();redo()}});
$('cand-add').addEventListener('click',()=>{S.d.push(['',3,'','','','']);drawDisc();save();const ins=TB.querySelectorAll('input[data-k="0"]');ins[ins.length-1].focus()});
PV.addEventListener('input',ev=>{const c=ev.target.dataset.p;if(!c)return;const v=ev.target.value;if(v==='')delete S.e[c];else S.e[c]=v;redo()});
PV.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.ox==null)return;const k=+t.dataset.ox,old=S.ox[k],nv=t.value;if(old&&S.e[old]!=null&&nv&&S.e[nv]==null){S.e[nv]=S.e[old]}if(old)delete S.e[old];S.ox[k]=nv;drawProvas();const inp=PV.querySelector(`input[data-p="${nv}"]`);if(inp)inp.focus();redo()});
PV.addEventListener('click',ev=>{const t=ev.target;if(t.dataset.oxdel!=null){const k=+t.dataset.oxdel,c=S.ox[k];if(c)delete S.e[c];S.ox.splice(k,1);drawProvas();redo()}else if(t.dataset.oxadd){S.ox.push('');drawProvas();const sl=PV.querySelectorAll('select[data-ox]');sl[sl.length-1].focus();save()}});
R&&R.addEventListener('click',ev=>{const ds=ev.target.dataset||{};if(ds.cam){let v=cam();const u=ds.cam;v=v.some(x=>x.u===u)?v.filter(x=>x.u!==u):v.concat([{u,t:ds.t,g:ds.g}]);camSet(v);run();return}if(ds.mais){lim[ds.mais]=(lim[ds.mais]||40)+100;run()}
  else if(ds.tc){if(!S.xc.includes(ds.tc))S.xc.push(ds.tc);save();run()}
  else if(ds.tf){if(!S.xf.includes(ds.tf))S.xf.push(ds.tf);drawTirar();save();run()}});
TD&&TD.addEventListener('click',ev=>{const ds=ev.target.dataset||{};
  if(ds.rf)S.xf=S.xf.filter(f=>f!==ds.rf);else if(ds.rc)S.xc=S.xc.filter(f=>f!==ds.rc);else if(ds.rall){S.xf=[];S.xc=[]}else return;
  drawTirar();redo()});
TI&&TI.addEventListener('change',()=>{if(TI.value&&!S.xf.includes(TI.value))S.xf.push(TI.value);drawTirar();redo()});
ST&&ST.addEventListener('change',()=>{S.st=ST.value;redo()});
if(FS)FS.addEventListener('change',()=>{S.f=FS.value==='2'?'2':'1';redo()});
SO&&SO.addEventListener('change',()=>{S.so=SO.value;redo()});
Q&&Q.addEventListener('input',()=>{S.q=Q.value;redo()});
drawRegime();
if(R)fetch('/dados/candidaturas.json').then(r=>r.json()).then(j=>{C=j.cursos;PROVAS=j.provas;AREAS=j.areas||{};FAM=j.familias||[];SEG=j.segmentos||[];drawTirar();drawDisc();drawProvas();run()});
drawDisc();drawProvas();run();
window.__degrauSim={media,nota,run,set:o=>{S=Object.assign(S,o)},get S(){return S},get C(){return C},U};
})();
