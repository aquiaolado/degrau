// /candidaturas/: "Onde posso entrar?" — tudo corre no teu aparelho e nada fica guardado nem é enviado
(()=>{
const P=document.getElementById('cand-provas'),N=document.getElementById('cand-nota'),D=document.getElementById('cand-dist'),R=document.getElementById('cand-res'),I=document.getElementById('cand-res-info');
if(!P)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=x=>String(x).replace('.',',');
let C=[],lim={a:60,b:30};
fetch('/dados/candidaturas.json').then(r=>r.json()).then(j=>{
  C=j.cursos;const sel=new Set();
  P.innerHTML=j.provas.map(([c,n])=>`<label style="display:inline-flex;align-items:center;gap:6px;margin:4px 12px 4px 0;min-height:32px"><input type="checkbox" value="${esc(c)}"${sel.has(c)?' checked':''}> ${esc(n)}</label>`).join('');
  run();
});
function row(c){return `<a class="row" href="/curso/${esc(c[0])}/"><span class="code">${c[8]!=null?esc(c[8])+' vagas':''}</span><span>${esc(c[1])}<br><small class="hint">${esc(c[2])}${c[3]?' · '+esc(c[3]):''}${c[4]==='p'?' · público':' · privado'}</small></span><span class="chips">${c[6]!=null?`<span class="chip lv">Último colocado ${c[7]}: ${nf(c[6])}</span>`:'<span class="chip lv">Sem nota de referência</span>'}</span></a>`}
function more(k){return `<p><button type="button" class="btn" data-mais="${k}">Mostrar mais</button></p>`}
function run(){
  const sel=[...P.querySelectorAll('input:checked')].map(x=>x.value),nota=parseFloat(String(N.value).replace(',','.')),dist=D.value;
  if(!sel.length){R.innerHTML='';I.textContent='Escolhe pelo menos um exame.';return}
  const S=new Set(sel);
  const ok=C.filter(c=>c[5]&&(!dist||c[3]===dist)&&c[5].some(a=>a.every(x=>S.has(x))));
  ok.sort((x,y)=>(y[6]||0)-(x[6]||0)||x[1].localeCompare(y[1],'pt'));
  let h='';
  if(!isNaN(nota)){
    const a=ok.filter(c=>c[6]==null||c[6]<=nota),b=ok.filter(c=>c[6]!=null&&c[6]>nota).reverse();
    I.textContent=`${ok.length} cursos aceitam os teus exames. ${a.length} com nota do último colocado igual ou abaixo da tua.`;
    h+=`<h3>Ao teu alcance (${a.length})</h3>`+a.slice(0,lim.a).map(row).join('')+(a.length>lim.a?more('a'):'');
    if(b.length)h+=`<h3>Um pouco acima da tua nota (${b.length})</h3>`+b.slice(0,lim.b).map(row).join('')+(b.length>lim.b?more('b'):'');
  }else{
    I.textContent=`${ok.length} cursos aceitam os teus exames. Escreve a tua nota para ver quais estão ao teu alcance.`;
    h=ok.slice(0,lim.a).map(row).join('')+(ok.length>lim.a?more('a'):'');
  }
  R.innerHTML=h||'<p class="hint">Nenhum curso aceita só estes exames. Junta outro exame ou muda a zona.</p>';
}
P.addEventListener('change',()=>{lim={a:60,b:30};run()});N.addEventListener('input',run);D.addEventListener('change',run);
R.addEventListener('click',ev=>{const k=ev.target.dataset&&ev.target.dataset.mais;if(k){lim[k]+=100;run()}});
})();
