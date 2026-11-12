(()=>{const inp=document.getElementById('q'),box=document.getElementById('res');if(!inp)return;let D=null,t;
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function load(){if(!D){const r=await fetch('/pesquisa.json');D=(await r.json()).map(x=>[...x,norm(x[1]+' '+x[2])])}return D}
const K={q:'Qualificação',f:'UFCD',c:'UC',a:'Área',e:'Entidade'},P={q:'qualificacao',f:'ufcd',c:'uc',a:'area',e:'entidade'};
async function run(){const v=norm(inp.value.trim());if(v.length<2){box.hidden=true;return}const w=v.split(/\s+/);const d=await load();
const hits=d.filter(x=>w.every(p=>x[4].includes(p))).sort((a,b)=>'aqefc'.indexOf(a[0])-'aqefc'.indexOf(b[0])||b[3]-a[3]).slice(0,30);
box.innerHTML=hits.length?hits.map(x=>`<a href="/${P[x[0]]}/${encodeURIComponent(x[1])}/"><span class="k">${x[0]==="e"?K.e:K[x[0]]+" "+esc(x[1])}</span><span>${esc(x[2])}</span></a>`).join(''):'<a><span></span><span>Sem resultados.</span></a>';box.hidden=false}
inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,150)});inp.addEventListener('focus',load,{once:true});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=box.querySelector('a[href]');if(a)location.href=a.href}if(e.key==='Escape'){box.hidden=true}});
document.addEventListener('click',e=>{if(!e.target.closest('.search'))box.hidden=true})})();
