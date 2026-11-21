// /bolsas/: simulador de bolsa de estudo da DGES (ano letivo 2026/27). Tudo corre no teu aparelho; nada é guardado nem enviado.
// Regras: RABEEES (Despacho 8442-A/2012, republicado pelo Despacho 7253/2024) + Portaria 331-B/2026/1 (alojamento, deslocado, incentivo).
(()=>{
const $=id=>document.getElementById(id);
const F=$('bo-form'),OUT=$('bo-res');
if(!F||!OUT)return;
const IAS=537.13,PMAX=697,SMN=920;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const eur=(x,d=2)=>{const [i,f]=Math.abs(x).toFixed(d).split('.');return (x<0?'−':'')+i.replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+(f?','+f:'')+' €'};
const pn=v=>{const x=parseFloat(String(v==null?'':v).replace(/\s/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return isNaN(x)?null:x};
const val=id=>{const el=$(id);return el?el.value:''};
const chk=name=>{const el=F.querySelector(`input[name="${name}"]:checked`);return el?el.value:''};
const ceil=x=>Math.ceil(x-1e-9);

// art. 43.º n.º 2-3: percentagem do escalão aplicada ao valor mínimo do intervalo (leitura literal; confirma nos SAS)
function patAdd(P){
  if(P>96*IAS)return 0.20*96*IAS;
  if(P>30*IAS)return 0.15*30*IAS;
  if(P>10*IAS)return 0.10*10*IAS;
  return 0;
}
function calc(o){
  const r={passos:[],avisos:[]};
  const n=o.n,R=o.R||0,P=o.P||0;
  if(!n||n<1){r.erro='Diz quantas pessoas vivem contigo (contando contigo).';return r}
  const te=!!o.te,ded=te?Math.min(o.trab||0,14*SMN):0;
  const pa=patAdd(P);
  const tot=Math.max(0,R-ded)+pa;
  const C=tot/n;
  const lim=23*IAS+(te?2*SMN:0),limPat=(te?241:240)*IAS;
  const PE=Math.min(o.prop==null?PMAX:o.prop,PMAX);
  const ref=(o.parcial?5.5:11)*IAS+PE;
  r.C=C;r.lim=lim;r.ref=ref;r.PE=PE;
  r.passos.push(['Rendimento da família no ano passado',eur(R),'art. 34.º']);
  if(te&&ded)r.passos.push(['Tira o que ganhaste a trabalhar (até 14 salários mínimos)','− '+eur(ded),'art. 9.º, n.º 1, c)']);
  if(pa)r.passos.push(['Junta uma parte das poupanças','+ '+eur(pa),'art. 43.º']);
  r.passos.push([`A dividir por ${String(n).replace('.',',')} ${n===1?'pessoa':'pessoas'}: rendimento por pessoa`,eur(C),'art. 45.º']);
  r.passos.push(['Limite para teres bolsa'+(te?' (trabalhador-estudante)':''),eur(lim),te?'art. 5.º, g) e art. 9.º, n.º 1, b)':'art. 5.º, g)']);
  r.patOk=P<=limPat;r.limPat=limPat;
  r.ok=r.patOk&&C<=lim;
  if(r.ok){
    r.passos.push([`Bolsa de referência: ${o.parcial?'5,5':'11'} × IAS + propina (${eur(PE)})`,eur(ref),'art. 14.º']);
    const base=ref-C,mn=1.25*PE;
    r.passos.push(['Bolsa base: referência − rendimento por pessoa',eur(base),'art. 15.º, n.º 1']);
    let b=base;
    if(b<mn){b=mn;r.passos.push(['Fica abaixo do mínimo, por isso recebes o mínimo (125 % da propina)',eur(mn),'art. 15.º, n.º 4']);}
    if(o.inc){b=b*1.6;r.passos.push(['Incapacidade de 60 % ou mais: mais 60 %',eur(b),'art. 16.º, n.º 6']);}
    r.bolsa=ceil(b);
    r.passos.push(['Arredonda para cima, ao euro',eur(r.bolsa,0),'art. 16.º, n.º 5']);
  }else{
    r.falta=C-lim;
    r.sem28=r.patOk&&C<=28*IAS;
  }
  r.desl=!!o.desl;
  r.aloj=o.desl?(r.ok?0.30*IAS:(r.sem28?0.15*IAS:0)):0;
  r.incent=!!o.abono1&&!!o.ano1;
  r.ilhas=!!o.ilhas&&(r.ok);
  return r;
}

// distância entre concelhos (centros), para estimar se és deslocado (50 km, Portaria 331-B/2026/1, art. 14.º, n.º 3)
const CON=(window.BO_CONCELHOS||[]);
function km(a,b){const R=6371,t=Math.PI/180,dl=(b[2]-a[2])*t,dn=(b[3]-a[3])*t,x=Math.sin(dl/2)**2+Math.cos(a[2]*t)*Math.cos(b[2]*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function fillCon(){const opts='<option value="">Escolhe…</option>'+CON.map((c,i)=>`<option value="${i}">${esc(c[0])} (${esc(c[1])})</option>`).join('');['bo-casa','bo-escola'].forEach(id=>{const s=$(id);if(s)s.innerHTML=opts})}
function dist(){const a=CON[+val('bo-casa')],b=CON[+val('bo-escola')];if(val('bo-casa')===''||val('bo-escola')===''||!a||!b)return null;return km(a,b)}

// curso vindo de outra página (?c=<id>)
let CURSO=null;
const qs=new URLSearchParams(location.search),cid=qs.get('c');
function showCurso(){
  const box=$('bo-curso');if(!box)return;
  if(!CURSO){box.innerHTML='';return}
  box.innerHTML=`<p class="sim-sum"><b>${esc(CURSO[1])}</b><br><small class="hint">${esc(CURSO[2])}${CURSO[3]?' · '+esc(CURSO[3]):''} · ${CURSO[4]==='p'?'ensino público':'ensino privado'}</small></p>`;
  if(CURSO[4]==='p'){$('bo-prop').value=String(PMAX)}else if(!$('bo-prop').value){$('bo-prop').value=''}
  if(CURSO[3]){const k=CON.findIndex(c=>c[0].toLowerCase()===String(CURSO[3]).toLowerCase());if(k>=0)$('bo-escola').value=String(k)}
}

function read(){
  const d=chk('desl');let desl=d==='sim';const km_=dist();
  if(d==='nao-sei'&&km_!=null)desl=km_>=50;
  return {n:pn(val('bo-n')),R:pn(val('bo-r')),P:pn(val('bo-p')),te:chk('te')==='sim',trab:pn(val('bo-trab')),prop:pn(val('bo-prop')),
    parcial:chk('reg')==='parcial',desl,km:km_,dsel:d,inc:chk('inc')==='sim',abono1:chk('ab')==='sim',ano1:chk('ano1')==='sim',ilhas:chk('ilhas')==='sim'};
}
function show(){
  const o=read();
  F.querySelectorAll('[data-se]').forEach(x=>{const [k,v]=x.dataset.se.split('=');x.hidden=chk(k)!==v});
  const kmEl=$('bo-km');if(kmEl)kmEl.textContent=o.km==null?'':`Entre os centros dos dois concelhos são cerca de ${Math.round(o.km)} km em linha reta: ${o.km>=50?'contas como deslocado (50 km ou mais).':'não contas como deslocado (menos de 50 km).'} É uma estimativa; quem decide é a DGES.`;
  if(o.n==null||o.R==null){OUT.innerHTML='<p class="hint">Preenche quantas pessoas são e quanto ganharam para veres o resultado.</p>';return}
  const r=calc(o);
  if(r.erro){OUT.innerHTML=`<p class="hint">${esc(r.erro)}</p>`;return}
  let h='';
  if(r.ok){
    h+=`<div class="bo-big ok"><p>Pelas contas, <b>tens direito a bolsa</b>.</p><p class="bo-v">${eur(r.bolsa,0)} <small>por ano</small></p><p>Cerca de ${eur(r.bolsa/10)} por mês, em 10 prestações.</p></div>`;
  }else if(!r.patOk){
    h+=`<div class="bo-big no"><p>Pelas contas, <b>não tens direito a bolsa</b>: as poupanças da família passam o limite de ${eur(r.limPat,0)} (art. 5.º, h).</p></div>`;
  }else{
    h+=`<div class="bo-big no"><p>Pelas contas, <b>não tens direito a bolsa</b>.</p><p>O rendimento por pessoa fica ${eur(r.falta)} acima do limite.</p></div>`;
  }
  const ex=[];
  if(r.desl&&r.ok)ex.push(`<li><b>Alojamento:</b> mais ${eur(0.30*IAS)} por mês, por estares deslocado, quer fiques numa residência quer num quarto (Portaria 331-B/2026/1, art. 11.º, n.º 2). Se pediste residência e não houve vaga, podes receber mais, conforme o preço dos quartos no concelho (art. 11.º, n.º 4 a 6; valores por confirmar).</li>`);
  if(r.desl&&!r.ok&&r.sem28)ex.push(`<li><b>Mesmo sem bolsa, podes pedir ajuda para o alojamento:</b> o teu rendimento por pessoa está abaixo de ${eur(28*IAS,0)} e estás deslocado. O complemento vai até metade do valor normal, cerca de ${eur(0.15*IAS)} por mês (Despacho 7253/2024, art. 20.º-D; valor de 2026/27 por confirmar). Pede-o até 31 de outubro.</li>`);
  if(r.ok&&o.ilhas)ex.push(`<li><b>Viagem:</b> uma ida e volta por ano entre a ilha e o sítio onde estudas, até ${eur(IAS)} (art. 21.º).</li>`);
  if(r.ok&&o.inc)ex.push(`<li><b>Incapacidade:</b> podes pedir também até ${eur(3*IAS)} por ano para produtos de apoio (art. 24.º).</li>`);
  if(r.incent)ex.push(`<li><b>Bolsa de incentivo:</b> por entrares no 1.º ano com abono de família do 1.º escalão, podes ter mais ${eur(2*IAS)} (Portaria 331-B/2026/1, art. 15.º). Confirma as condições na DGES.</li>`);
  if(ex.length)h+=`<h3>Podes ter também</h3><ul class="bo-ex">${ex.join('')}</ul>`;
  if(o.dsel==='nao-sei'&&o.km==null)h+='<p class="hint">Não disseste se ficas deslocado. Escolhe os dois concelhos, no passo 3, para vermos se tens direito ao alojamento.</p>';
  h+=`<details class="px"${r.ok?'':' open'}><summary>Vê as contas, passo a passo</summary><div class="tabela"><table class="bo-t"><tbody>${r.passos.map(p=>`<tr><td>${esc(p[0])}</td><td class="n">${esc(p[1])}</td><td class="hint">${esc(p[2])}</td></tr>`).join('')}</tbody></table></div><p class="hint">IAS de 2026: 537,13 €. Salário mínimo de 2026: 920 €. Propina máxima de licenciatura em 2026/27: 697 €. Os artigos sem outra indicação são do regulamento de bolsas (Despacho 7253/2024).</p></details>`;
  if(!r.ok&&r.patOk){h+='<p>Há outras ajudas: muitas câmaras municipais, fundações e as próprias universidades e politécnicos têm bolsas com outras regras. Pergunta nos serviços de ação social da escola e na tua câmara.</p>'}
  OUT.innerHTML=h;
}
fillCon();
F.addEventListener('input',show);F.addEventListener('change',show);
if(cid)fetch('/dados/candidaturas.json').then(r=>r.json()).then(j=>{CURSO=(j.cursos||[]).find(c=>c[0]===cid)||null;showCurso();show()}).catch(()=>{});
show();
window.__degrauBolsa={calc,patAdd};
})();
