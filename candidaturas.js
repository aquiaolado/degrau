// /candidaturas/: simulador de candidatura. Tudo corre no teu aparelho; as notas ficam só no localStorage deste navegador.
(()=>{
const $=id=>document.getElementById(id);
const ST=$('cand-setor'),Q=$('cand-q'),TI=$('cand-tirar'),TD=$('cand-tirados');
const RG=$('cand-regime'),CU=$('cand-curso'),TB=$('cand-disc'),PV=$('cand-provas'),MD=$('cand-media'),D=$('cand-dist'),R=$('cand-res'),I=$('cand-res-info'),MR=$('cand-media-res');
if(!RG||!TB)return;
const KEY='degrau-simulador-v1';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=(x,d=1)=>x==null||isNaN(x)?'':x.toFixed(d).replace('.',',');
const pn=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(x)?null:x};
const r1=x=>Math.round(x*10+1e-9)/10;
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
// Disciplinas de cada curso científico-humanístico: [nome, anos (3, 2 ou 1 = só 12.º), exame que costuma contar]
const PRE={
 ct:[['Português',3,'18'],['Inglês',2],['Filosofia',2],['Educação Física',3],['Matemática A',3,'19'],['Física e Química A',2,'07'],['Biologia e Geologia',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]],
 se:[['Português',3,'18'],['Inglês',2],['Filosofia',2],['Educação Física',3],['Matemática A',3,'19'],['Economia A',2,'04'],['Geografia A',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]],
 lh:[['Português',3,'18'],['Inglês',2],['Filosofia',2],['Educação Física',3],['História A',3,'11'],['Geografia A',2,'09'],['Mat. Aplicada às Ciências Sociais',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]],
 av:[['Português',3,'18'],['Inglês',2],['Filosofia',2],['Educação Física',3],['Desenho A',3,'03'],['Geometria Descritiva A',2,'10'],['História da Cultura e das Artes',2],['Opção do 12.º (1)',1],['Opção do 12.º (2)',1]]};
const RINFO={n25:'Nos 3 exames que escolheres (Português, uma disciplina de 3 anos e uma de 2 anos), o exame vale 25 % da nota da disciplina.',
 n0:'Os exames não entram na média do secundário. Contam só como provas de ingresso.',
 n30:'O exame valia 30 % da nota da disciplina em que o fizeste.',
 media:'Escreve a média final que está no teu diploma ou certificado. Os exames contam só como provas de ingresso.'};
let C=[],PROVAS=[],AREAS={},FAM=[],lim={};
let S={r:'n25',c:'ct',d:null,p:{},m:'',z:'',st:'',q:'',xf:[],xc:[]};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object')S=Object.assign(S,o)}catch(e){}
if(!Array.isArray(S.xf))S.xf=[];if(!Array.isArray(S.xc))S.xc=[];
if(!Array.isArray(S.d))S.d=PRE[S.c].map(([n,t,x])=>[n,t,'','','',x||'']);
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

function exOpts(sel){return '<option value="">—</option>'+PROVAS.map(([c,n])=>`<option value="${esc(c)}"${c===sel?' selected':''}>${esc(n)}</option>`).join('')}
function drawDisc(){
  const ex=S.r==='n25'||S.r==='n30';
  document.querySelectorAll('.cand-excol').forEach(e=>e.hidden=!ex);
  TB.innerHTML=S.d.map((d,i)=>{
    const t=+d[1],on=[t>=2,t>=2,t!==2];
    const ano=k=>`<td><input class="n" data-i="${i}" data-k="${k+2}" inputmode="numeric" aria-label="${esc(d[0])}, ${10+k}.º ano" value="${esc(on[k]?d[k+2]:'')}"${on[k]?'':' disabled'}></td>`;
    return `<tr><td><input data-i="${i}" data-k="0" value="${esc(d[0])}" aria-label="Disciplina"></td><td><select data-i="${i}" data-k="1" aria-label="Duração de ${esc(d[0])}"><option value="3"${t===3?' selected':''}>3 anos</option><option value="2"${t===2?' selected':''}>10.º e 11.º</option><option value="1"${t===1?' selected':''}>Só 12.º</option></select></td>${ano(0)}${ano(1)}${ano(2)}<td${ex?'':' hidden'}><select data-i="${i}" data-k="5" aria-label="Exame de ${esc(d[0])}">${exOpts(d[5])}</select></td><td><button type="button" class="x" data-del="${i}" aria-label="Tirar ${esc(d[0])}">×</button></td></tr>`}).join('');
}
function drawProvas(){
  PV.innerHTML=PROVAS.map(([c,n])=>`<label><span>${esc(n)}</span><input class="sim-in" data-p="${esc(c)}" type="number" min="0" max="200" step="0.1" inputmode="decimal" placeholder="—" value="${esc(S.p[c]||'')}"></label>`).join('');
}
function drawRegime(){
  RG.value=S.r;CU.value=S.c;MD.value=S.m;D.value=S.z;ST.value=S.st;Q.value=S.q;
  $('cand-regime-info').textContent=RINFO[S.r];
  $('cand-notas').hidden=S.r==='media';$('cand-media-box').hidden=S.r!=='media';
}

// Média do secundário (0 a 200). Devolve {sem, com} = sem e com Educação Física, ou null.
function media(){
  if(S.r==='media'){let m=pn(S.m);if(m==null)return null;if(m>20)m=m/10;if(m<0||m>20)return null;return {sem:r1(m)*10,com:r1(m)*10,n:0,falta:[]}}
  const w=S.r==='n25'?.25:S.r==='n30'?.3:0,sem=[],com=[],falta=[];
  for(const d of S.d){
    const t=+d[1],ks=t===3?[2,3,4]:t===2?[2,3]:[4];
    const g=ks.map(k=>pn(d[k])).filter(x=>x!=null&&x>=0&&x<=20);
    if(!g.length)continue;
    const nm=norm(d[0]);if(/moral|religi/.test(nm))continue;
    let cfd=Math.round(g.reduce((a,b)=>a+b,0)/g.length+1e-9);
    if(w&&d[5]){const ce=pn(S.p[d[5]]);if(ce!=null)cfd=Math.round((1-w)*cfd+w*ce/10+1e-9);else falta.push(d[0])}
    com.push(cfd);if(!/educacao fisica/.test(nm))sem.push(cfd);
  }
  if(!sem.length)return null;
  const avg=a=>r1(a.reduce((x,y)=>x+y,0)/a.length)*10;
  return {sem:avg(sem),com:avg(com.length?com:sem),n:com.length,falta};
}

// Nota de candidatura num curso: a melhor entre os conjuntos de exames que tens.
function nota(c,M){
  const alts=c[5];if(!alts)return null;
  const f=c[9],mi=c[10]||[],ws=f&&f[0]!=null?f[0]:50,wp=f&&f[1]!=null?f[1]:50,aprox=!f||f[2]!=null;
  const m=M?(c[12]==='813'?M.com:M.sem):null;
  let best=null;
  for(const a of alts){
    const it=a.map(x=>{const [cod,pw]=String(x).split('@');return {cod,pw:pw?+pw:null,g:pn(S.p[cod])}});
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

const PN=c=>{const p=PROVAS.find(x=>x[0]===c);return p?p[1]:c};
function row(c,b){
  const f=c[9],mi=c[10];
  const parts=[];
  if(b){parts.push('Com '+b.it.map(x=>PN(x.cod)).join(' + '));}
  if(f&&f[0]!=null)parts.push(`${f[0]} % secundário, ${f[1]} % exames${f[2]?`, ${f[2]} % pré-requisito`:''}`);else parts.push('fórmula: confirma na instituição');
  if(mi&&mi[0]!=null)parts.push(`mínimo ${mi[0]}`);
  let chips='';
  if(b&&b.nc!=null){const cls=!b.ok?'no':c[6]==null||b.nc>=c[6]+5?'ok':b.nc>=c[6]?'mid':'no';chips+=`<span class="chip ${cls}">A tua nota: ${nf(b.nc)}${b.aprox?' (aprox.)':''}</span>`}
  chips+=c[6]!=null?`<span class="chip lv">Último colocado ${c[7]}: ${nf(c[6])}</span>`:'<span class="chip lv">Sem nota de referência</span>';
  if(c[11])chips+=`<span class="chip lv" title="${esc(c[11])}">Tem pré-requisito</span>`;
  const fm=FAM[c[13]]||'';
  return `<div class="sim-item"><a class="row sim-row" href="/curso/${esc(c[0])}/"><span class="code">${c[8]!=null?esc(c[8])+' vagas':''}</span><span>${esc(c[1])}<small class="hint">${esc(c[2])}${c[3]?' · '+esc(c[3]):''}${c[4]==='p'?' · público':' · privado'}</small><small class="hint">${esc(parts.join(' · '))}</small></span><span class="chips">${chips}</span></a><div class="sim-act"><button type="button" data-tc="${esc(c[0])}" aria-label="Tirar ${esc(c[1])}, ${esc(c[2])}">✕ Tirar este curso</button>${fm?`<button type="button" data-tf="${esc(fm)}">✕ Tirar toda a área: ${esc(fm)}</button>`:''}</div></div>`;
}
function grupo(k,tit,txt,arr){
  if(!arr.length)return '';
  const n=lim[k]||40;
  return `<h3>${esc(tit)} (${arr.length})</h3>${txt?`<p class="hint">${esc(txt)}</p>`:''}`+arr.slice(0,n).map(([c,b])=>row(c,b)).join('')+(arr.length>n?`<p><button type="button" class="btn" data-mais="${k}">Mostrar mais</button></p>`:'');
}
function drawTirar(){
  const XF=new Set(S.xf),cnt={};for(const c of C){const f=FAM[c[13]];cnt[f]=(cnt[f]||0)+1}
  TI.innerHTML='<option value="">Escolhe uma área para tirar…</option>'+FAM.filter(f=>!XF.has(f)).sort((a,b)=>a.localeCompare(b,'pt')).map(f=>`<option value="${esc(f)}">${esc(f)} (${cnt[f]||0})</option>`).join('');
}
function drawTirados(){
  if(!S.xf.length&&!S.xc.length){TD.innerHTML='';return}
  const nm=id=>{const c=C.find(x=>x[0]===id);return c?c[1]+' · '+c[2]:id};
  TD.innerHTML='<p><b>Tiraste da lista</b> (toca para repor)</p><div class="sim-tir">'+S.xf.map(f=>`<button type="button" data-rf="${esc(f)}">${esc(f)} (área) ×</button>`).join('')+S.xc.map(id=>`<button type="button" data-rc="${esc(id)}">${esc(nm(id))} ×</button>`).join('')+'<button type="button" data-rall="1">Repor tudo</button></div>';
}
function run(){
  const M=media();
  if(M){MR.innerHTML=`<p class="sim-res">A tua média do secundário: ${nf(M.sem/10)} valores (${nf(M.sem)} em 200)</p>`+(S.r!=='media'&&M.com!==M.sem?`<p class="hint">Com Educação Física, que só conta nos cursos de Desporto: ${nf(M.com)}.</p>`:'')+(M.falta.length?`<p class="hint">Falta a nota do exame de ${esc(M.falta.join(', '))} (passo 3). Até lá, contamos só a nota da escola.</p>`:'')}
  else MR.innerHTML=S.r==='media'?'<p class="hint">Escreve a tua média para calcularmos a nota de candidatura.</p>':'<p class="hint">Escreve as tuas notas para calcularmos a média.</p>';
  const tem=Object.keys(S.p).filter(k=>pn(S.p[k])!=null);
  if(!C.length){return}
  drawTirados();
  if(!tem.length){R.innerHTML='';I.textContent='Escreve a nota de pelo menos um exame (passo 3) para veres os cursos.';return}
  const L=[];
  const XF=new Set(S.xf),XC=new Set(S.xc),q=norm(S.q).trim();let nt=0;
  for(const c of C){if(S.z&&c[3]!==S.z)continue;if(S.st&&c[4]!==S.st)continue;if(q&&!norm(c[1]+' '+c[2]+' '+c[3]).includes(q))continue;const b=nota(c,M);if(!b)continue;if(XC.has(c[0])||XF.has(FAM[c[13]])){nt++;continue}L.push([c,b])}
  let h='';
  if(!M){
    const ok=L.filter(([,b])=>b.okP).sort((x,y)=>(y[0][6]||0)-(x[0][6]||0));
    I.textContent=`${ok.length} cursos aceitam os teus exames. Junta as notas do secundário para veres a tua nota em cada um.`;
    h=grupo('t','Cursos que aceitam os teus exames','',ok);
  }else{
    const g={a:[],b:[],c:[],d:[],e:[],x:[]};
    for(const p of L){const [c,b]=p;if(!b.ok){g.x.push(p);continue}
      if(c[6]==null)g.e.push(p);else if(b.nc>=c[6]+5)g.a.push(p);else if(b.nc>=c[6])g.b.push(p);else if(b.nc>=c[6]-10)g.c.push(p);else g.d.push(p)}
    const byU=(x,y)=>(y[0][6]||0)-(x[0][6]||0)||x[0][1].localeCompare(y[0][1],'pt');
    g.a.sort(byU);g.b.sort(byU);g.e.sort((x,y)=>x[0][1].localeCompare(y[0][1],'pt'));
    const gap=(x,y)=>(x[0][6]-x[1].nc)-(y[0][6]-y[1].nc);g.c.sort(gap);g.d.sort(gap);
    const n=g.a.length+g.b.length+g.e.length;
    I.textContent=`Encontrámos ${L.length} cursos que aceitam os teus exames. Em ${n} a tua nota chega à do último colocado ou não há nota de referência.`;
    h=grupo('a','Boa margem','A tua nota está pelo menos 5 pontos acima do último colocado.',g.a)
     +grupo('b','À justa','A tua nota está entre a do último colocado e 5 pontos acima. Pode correr bem, mas as notas mudam de ano para ano.',g.b)
     +grupo('e','Sem nota de referência','No ano passado sobraram vagas ou o curso é novo. Chegas aos mínimos.',g.e)
     +grupo('c','Um pouco abaixo','Até 10 pontos abaixo do último colocado. Vale a pena pôr em opções mais abaixo da lista.',g.c)
     +grupo('d','Mais difícil','Mais de 10 pontos abaixo do último colocado.',g.d)
     +(g.x.length?`<details class="px"><summary>Não chegas aos mínimos (${g.x.length})</summary>${g.x.slice(0,lim.x||40).map(([c,b])=>row(c,b)).join('')}${g.x.length>(lim.x||40)?`<p><button type="button" class="btn" data-mais="x">Mostrar mais</button></p>`:''}</details>`:'');
  }
  if(nt)I.textContent+=` Tiraste ${nt} da lista.`;
  R.innerHTML=h||'<p class="hint">Nenhum curso aceita só estes exames nesta zona. Junta outro exame ou muda a zona.</p>';
}
const redo=()=>{lim={};save();run()};
RG.addEventListener('change',()=>{S.r=RG.value;drawRegime();drawDisc();redo()});
CU.addEventListener('change',()=>{S.c=CU.value;S.d=PRE[S.c].map(([n,t,x])=>[n,t,'','','',x||'']);drawDisc();redo()});
MD.addEventListener('input',()=>{S.m=MD.value;redo()});
D.addEventListener('change',()=>{S.z=D.value;redo()});
TB.addEventListener('input',ev=>{const t=ev.target,i=+t.dataset.i,k=+t.dataset.k;if(isNaN(i))return;S.d[i][k]=t.value;if(k===1)drawDisc();redo()});
TB.addEventListener('change',ev=>{const t=ev.target;if(t.tagName==='SELECT'){S.d[+t.dataset.i][+t.dataset.k]=t.value;if(+t.dataset.k===1)drawDisc();redo()}});
TB.addEventListener('click',ev=>{const i=ev.target.dataset&&ev.target.dataset.del;if(i!=null){S.d.splice(+i,1);drawDisc();redo()}});
$('cand-add').addEventListener('click',()=>{S.d.push(['',3,'','','','']);drawDisc();save();const ins=TB.querySelectorAll('input[data-k="0"]');ins[ins.length-1].focus()});
PV.addEventListener('input',ev=>{const c=ev.target.dataset.p;if(!c)return;const v=ev.target.value;if(v==='')delete S.p[c];else S.p[c]=v;redo()});
R.addEventListener('click',ev=>{const ds=ev.target.dataset||{};if(ds.mais){lim[ds.mais]=(lim[ds.mais]||40)+100;run()}
  else if(ds.tc){if(!S.xc.includes(ds.tc))S.xc.push(ds.tc);save();run()}
  else if(ds.tf){if(!S.xf.includes(ds.tf))S.xf.push(ds.tf);drawTirar();save();run()}});
TD.addEventListener('click',ev=>{const ds=ev.target.dataset||{};
  if(ds.rf)S.xf=S.xf.filter(f=>f!==ds.rf);else if(ds.rc)S.xc=S.xc.filter(f=>f!==ds.rc);else if(ds.rall){S.xf=[];S.xc=[]}else return;
  drawTirar();redo()});
TI.addEventListener('change',()=>{if(TI.value&&!S.xf.includes(TI.value))S.xf.push(TI.value);drawTirar();redo()});
ST.addEventListener('change',()=>{S.st=ST.value;redo()});
Q.addEventListener('input',()=>{S.q=Q.value;redo()});
drawRegime();
fetch('/dados/candidaturas.json').then(r=>r.json()).then(j=>{C=j.cursos;PROVAS=j.provas;AREAS=j.areas||{};FAM=j.familias||[];drawTirar();drawDisc();drawProvas();run()});
drawDisc();run();
})();
