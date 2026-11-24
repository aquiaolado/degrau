// Degrau, lote 3: «Que cursos dá a minha média» (/que-cursos-da-a-minha-media/) e procura em /que-exames-preciso/.
// Tudo corre no aparelho; as notas ficam só neste navegador (localStorage).
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ev=n=>{try{window.degrauEv&&window.degrauEv(n)}catch(e){}};
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
// procura na lista de cursos (página dos exames)
const QX=$('ac-ex-q');
if(QX){QX.addEventListener('input',()=>{const q=norm(QX.value.trim());
  document.querySelectorAll('#ac-ex-lista li').forEach(li=>{li.hidden=q&&!norm(li.textContent).includes(q)});
  document.querySelectorAll('#ac-ex-lista h3').forEach(h=>{const u=h.nextElementSibling;h.hidden=u&&![...u.children].some(li=>!li.hidden)});
});}
const F=$('ac-f');if(!F)return;
const KEY='degrau-media-v1',R=$('ac-res'),M=$('ac-media'),D=$('ac-dist'),Q=$('ac-q'),P=$('ac-pub');
const inP=[...F.querySelectorAll('[data-p]')];
let C=null,NP={};
try{const g=JSON.parse(localStorage.getItem(KEY)||'{}');if(g.m)M.value=g.m;inP.forEach(i=>{if(g.p&&g.p[i.dataset.p])i.value=g.p[i.dataset.p]});if(g.d)D.value=g.d}catch(e){}
const num=v=>{v=parseFloat(String(v).replace(',','.'));return isFinite(v)?v:null};
const nf=x=>x.toFixed(1).replace('.',',');
function guardar(){try{const p={};inP.forEach(i=>{if(i.value)p[i.dataset.p]=i.value});localStorage.setItem(KEY,JSON.stringify({m:M.value,p,d:D.value}))}catch(e){}}
function calc(){
  if(!C)return;
  const m=num(M.value),ex={};
  inP.forEach(i=>{let v=num(i.value);if(v!=null){if(v<=20)v*=10;if(v>=0&&v<=200)ex[i.dataset.p]=v}});
  if(m==null||m<0||m>20||!Object.keys(ex).length){R.innerHTML='<p class="hint">Escreve a média e pelo menos um exame para ver os cursos.</p>';return}
  guardar();
  const d=D.value,q=norm(Q.value.trim()),so=P.checked,ent=[],perto=[],sem=[];
  for(const c of C){
    if(d&&c.distrito!==d)continue;if(so&&c.setor!=='p')continue;if(q&&!norm(c.curso+' '+c.instituicao).includes(q))continue;
    if(!c.provas||!c.provas.length||!c.formula_sec_prov_pre)continue;
    let best=null;
    for(const cj of c.provas){if(cj.every(p=>ex[p]!=null)){const v=cj.reduce((a,p)=>a+ex[p],0)/cj.length;if(best==null||v>best)best=v}}
    if(best==null)continue;
    const [ps,pp,pr]=c.formula_sec_prov_pre;
    const mn=c.minimos_nc_provas||[95,95];
    let nota=(m*10*ps+best*pp)/(ps+pp); // sem pré-requisito: reparte pelos outros pesos
    nota=Math.round(nota*10)/10;
    const okMin=nota>=mn[0]&&best>=mn[1];
    if(!okMin)continue;
    const r={c,nota,aprox:!!(pr||c.pre_requisitos)};
    if(c.ultimo==null)sem.push(r);else if(nota>=c.ultimo)ent.push(r);else if(c.ultimo-nota<=10)perto.push(r);
  }
  ent.sort((a,b)=>b.c.ultimo-a.c.ultimo);perto.sort((a,b)=>(a.c.ultimo-a.nota)-(b.c.ultimo-b.nota));sem.sort((a,b)=>a.c.curso.localeCompare(b.c.curso));
  const row=(r,t)=>`<a class="ac-r" href="/curso/${esc(r.c.id)}/"><span class="ac-n">${nf(r.nota)}</span><span><b>${esc(r.c.curso)}</b> · ${esc(r.c.instituicao)}<small class="ac-ex">${t}${r.aprox?' · tem pré-requisitos: conta aproximada':''}</small></span><span class="ac-k"><span class="chip">${esc(r.c.distrito||'')}</span>${r.c.setor==='p'?'<span class="chip lv">Público</span>':'<span class="chip">Privado</span>'}</span></a>`;
  const bloco=(tit,arr,f,vazio)=>`<div class="ac-res-h"><h2>${tit}</h2><span class="chip">${arr.length}</span></div>`+(arr.length?`<div class="ac-lista">${arr.slice(0,300).map(f).join('')}</div>${arr.length>300?'<p class="hint">Mostramos os primeiros 300. Usa o distrito ou a procura para afinar.</p>':''}`:`<p class="hint">${vazio}</p>`);
  R.innerHTML=bloco('Entravas (pela nota de 2025)',ent,r=>row(r,`Último colocado ${r.c.ano}: ${nf(r.c.ultimo)}`),'Com estas notas e estes exames, nenhum curso. Experimenta juntar outro exame ou tirar filtros.')
    +bloco('Ficas perto (até 1 valor abaixo)',perto,r=>row(r,`Último colocado ${r.c.ano}: ${nf(r.c.ultimo)} · faltam ${nf(r.c.ultimo-r.nota)}`),'Nenhum.')
    +bloco('Sem nota de referência (privados e cursos novos): cumpres os mínimos',sem,r=>row(r,'Sem colocados no concurso nacional para comparar'),'Nenhum.')
    +'<p class="hint">A tua nota está na coluna da esquerda, de 0 a 200. A conta usa o melhor conjunto de exames que tens para cada curso.</p>';
  ev('media-calculada');
}
let t;const agendar=()=>{clearTimeout(t);t=setTimeout(calc,250)};
F.addEventListener('input',agendar);F.addEventListener('change',agendar);
fetch('/dados/candidaturas.json').then(r=>r.json()).then(j=>{const k=j.campos;C=j.cursos.map(a=>Object.fromEntries(k.map((n,i)=>[n,a[i]])));calc()}).catch(()=>{R.innerHTML='<p class="hint">Não foi possível carregar os dados. Tenta outra vez daqui a pouco.</p>'});
})();
