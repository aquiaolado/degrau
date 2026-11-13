(()=>{const btn=document.getElementById('perto-btn'),sel=document.getElementById('perto-dist'),msg=document.getElementById('perto-msg'),res=document.getElementById('perto-res'),list=document.getElementById('perto-list'),mais=document.getElementById('perto-mais'),nEl=document.getElementById('perto-n');if(!btn)return;
const rows=[...document.querySelectorAll('#por-distrito a.row[data-lat]')];let sorted=[],shown=0;const STEP=15;
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return 6371*Math.hypot(x,y)};
function more(){const next=sorted.slice(shown,shown+STEP);for(const [k,el] of next){const c=el.cloneNode(true);const ch=c.querySelector('.chips');if(ch){const s=document.createElement('span');s.className='chip';s.textContent=k<1?'menos de 1 km':(k<10?k.toFixed(1).replace('.',','):Math.round(k))+(k<1?'':' km');ch.prepend(s)}list.appendChild(c)}shown+=next.length;mais.hidden=shown>=sorted.length;nEl.textContent=`${shown} de ${sorted.length}`}
function place(lat,lon){const seen=new Set();sorted=rows.filter(r=>{const h=r.getAttribute('href');if(seen.has(h))return false;seen.add(h);return true}).map(r=>[km(lat,lon,+r.dataset.lat,+r.dataset.lon),r]).sort((a,b)=>a[0]-b[0]);list.innerHTML='';shown=0;more();res.hidden=false;res.scrollIntoView({behavior:'smooth',block:'start'})}
btn.addEventListener('click',()=>{if(!navigator.geolocation){msg.textContent='Este navegador não deixa saber a localização. Escolhe o distrito.';return}
btn.disabled=true;msg.textContent='A procurar onde estás…';
navigator.geolocation.getCurrentPosition(p=>{btn.disabled=false;msg.textContent='Ordenado pela distância a ti. A tua localização não sai do teu telemóvel.';place(p.coords.latitude,p.coords.longitude)},
()=>{btn.disabled=false;msg.textContent='Não foi possível saber onde estás. Escolhe o teu distrito na lista.';sel.focus()},{enableHighAccuracy:false,timeout:10000,maximumAge:600000})});
mais.addEventListener('click',more);
function pick(v,scroll){for(const d of document.querySelectorAll('#por-distrito details[data-dist]')){const on=!v||d.dataset.dist===v;d.hidden=!on;d.open=!!v&&on}if(scroll&&v){const d=document.querySelector(`#por-distrito details[data-dist="${v}"]`);if(d)d.scrollIntoView({behavior:'smooth',block:'start'})}}
sel.addEventListener('change',()=>{pick(sel.value,true);try{localStorage.setItem('degrau-distrito',sel.value)}catch(e){}});
try{const v=localStorage.getItem('degrau-distrito');if(v&&sel.querySelector(`option[value="${v}"]`)){sel.value=v;pick(v,false)}}catch(e){}
})();
