(()=>{const inp=document.getElementById('q'),box=document.getElementById('res');if(!inp)return;let D=null,t;
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function load(){if(!D){const r=await fetch('/pesquisa.json');D=(await r.json()).map(x=>({k:x[0],id:x[1],l:x[2],s:x[3],h:x[4],n:norm((x[0]==='f'||x[0]==='c'||x[0]==='q'||x[0]==='a'?x[1]+' ':'')+x[2])}))}return D}
const K={q:'Qualificação',f:'UFCD',c:'UC',a:'Área',e:'Entidade',p:'Centro IEFP',o:'Turma IEFP',r:'Curso nas ilhas',i:'Ensino superior',s:'Curso superior'},P={q:'qualificacao',f:'ufcd',c:'uc',a:'area',e:'entidade',p:'iefp',o:'oferta',r:'oferta',i:'instituicao'},O='aqipsorefc';
const href=x=>x.k==='s'?`/instituicao/${x.h}/#c${encodeURIComponent(x.id)}`:`/${P[x.k]}/${encodeURIComponent(x.id)}/`;
async function run(){const v=norm(inp.value.trim());if(v.length<2){box.hidden=true;return}const w=v.split(/\s+/);const d=await load();
const hits=d.filter(x=>w.every(p=>x.n.includes(p))).sort((a,b)=>O.indexOf(a.k)-O.indexOf(b.k)||b.s-a.s).slice(0,40);
box.innerHTML=hits.length?hits.map(x=>`<a href="${href(x)}"><span class="k">${'fcqa'.includes(x.k)?K[x.k]+' '+esc(x.id):K[x.k]}</span><span>${esc(x.l)}</span></a>`).join(''):'<a><span></span><span>Sem resultados.</span></a>';box.hidden=false}
inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,150)});inp.addEventListener('focus',load,{once:true});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=box.querySelector('a[href]');if(a)location.href=a.href}if(e.key==='Escape'){box.hidden=true}});
document.addEventListener('click',e=>{if(!e.target.closest('.search'))box.hidden=true})})();
