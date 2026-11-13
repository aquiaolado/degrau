(()=>{const bars=[...document.querySelectorAll('.perto')];if(!bars.length)return;
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return 6371*Math.hypot(x,y)};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tf=([a,b])=>b<-20?[39.4+(a-36.9)*.5,-14.2+(b+31.3)*.5]:(b<-13&&a<34?[a+4.3,b+4.6]:[a,b]);
const pts=r=>r.dataset.pts.split(';').map(p=>p.split(',').map(Number));
let leaflet=null;function loadLeaflet(){if(leaflet)return leaflet;leaflet=new Promise((ok,ko)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='/mapa/leaflet.css';document.head.appendChild(l);const s=document.createElement('script');s.src='/mapa/leaflet.js';s.onload=()=>ok(window.L);s.onerror=ko;document.head.appendChild(s)});return leaflet}
for(const bar of bars){const T=document.getElementById(bar.dataset.target);if(!T)continue;
const rows=[...T.querySelectorAll('a.row[data-pts]')];if(!rows.length){bar.hidden=true;continue}
const q=c=>bar.querySelector(c),btn=q('.p-btn'),sel=q('.p-dist'),msg=q('.p-msg'),res=q('.p-res'),list=q('.p-list'),mais=q('.p-mais'),nEl=q('.p-n'),mapBtn=q('.p-mapa'),mapEl=q('.p-map');
let sorted=[],shown=0;const STEP=15;
function more(){for(const [k,el] of sorted.slice(shown,shown+STEP)){const c=el.cloneNode(true);c.hidden=false;const ch=c.querySelector('.chips');if(ch){const s=document.createElement('span');s.className='chip';s.textContent=k<1?'menos de 1 km':(k<10?k.toFixed(1).replace('.',','):Math.round(k))+' km';ch.prepend(s)}list.appendChild(c)}shown=Math.min(shown+STEP,sorted.length);mais.hidden=shown>=sorted.length;nEl.textContent=`${shown} de ${sorted.length}`}
function place(lat,lon){const seen=new Set();sorted=rows.filter(r=>{const h=r.getAttribute('href');if(seen.has(h))return false;seen.add(h);return true}).map(r=>[Math.min(...pts(r).map(([a,b])=>km(lat,lon,a,b))),r]).sort((a,b)=>a[0]-b[0]);list.innerHTML='';shown=0;more();res.hidden=false;res.scrollIntoView({behavior:'smooth',block:'start'})}
btn.addEventListener('click',()=>{if(!navigator.geolocation){msg.textContent='Este navegador não deixa saber a localização. Escolhe o distrito.';return}
btn.disabled=true;msg.textContent='A procurar onde estás…';
navigator.geolocation.getCurrentPosition(p=>{btn.disabled=false;msg.textContent='Ordenado pela distância a ti. A tua localização não sai do teu telemóvel.';place(p.coords.latitude,p.coords.longitude)},
()=>{btn.disabled=false;msg.textContent='Não foi possível saber onde estás. Escolhe o teu distrito na lista.';sel.focus()},{enableHighAccuracy:false,timeout:10000,maximumAge:600000})});
mais.addEventListener('click',more);
function pick(v,scroll){const dets=[...T.querySelectorAll('details[data-dist]')];let first=null;
for(const d of dets){const on=!v||d.dataset.dist.split(' ').includes(v);d.hidden=!on;d.open=!!v&&on;if(on&&!first)first=d}
for(const r of rows){if(r.closest('details'))continue;r.hidden=!!v&&!(r.dataset.dist||'').split(' ').includes(v)}
if(scroll&&v)(first||T).scrollIntoView({behavior:'smooth',block:'start'})}
sel.addEventListener('change',()=>{pick(sel.value,true);lsSet('degrau-distrito',sel.value)});
const saved=lsGet('degrau-distrito');if(saved&&sel.querySelector(`option[value="${saved}"]`)){sel.value=saved;pick(saved,false)}
if(mapBtn)mapBtn.addEventListener('click',async()=>{if(!mapEl.hidden){mapEl.hidden=true;mapBtn.textContent='Ver no mapa';return}
mapEl.hidden=false;mapBtn.textContent='Esconder o mapa';if(mapEl.dataset.ok)return;mapEl.textContent='A carregar o mapa…';
try{const L=await loadLeaflet();mapEl.textContent='';const m=L.map(mapEl,{scrollWheelZoom:false,attributionControl:false,zoomSnap:.5}).setView([39.6,-8],6);
const dk=matchMedia('(prefers-color-scheme: dark)').matches;
const boxes=[];const geo=await (await fetch('/mapa/distritos.json')).json();L.geoJSON(geo,{style:f=>f.properties.box?{color:dk?'#5a6c88':'#8a96a8',weight:1,dashArray:'4 4',fill:false}:{color:dk?'#3a4c68':'#b9c2cf',weight:1,fillColor:dk?'#162236':'#ffffff',fillOpacity:1},interactive:false,onEachFeature:(f,l)=>{if(f.properties.box){boxes.push(l.getBounds());L.marker(l.getBounds().getNorthWest(),{icon:L.divIcon({className:'p-lbl',html:esc(f.properties.box),iconSize:null,iconAnchor:[-5,-4]}),interactive:false,keyboard:false}).addTo(m)}}}).addTo(m);mapEl.style.background=dk?'#0f1724':'#dbe7f3';
const g=new Map(),seen=new Set();for(const r of rows){const h=r.getAttribute('href');if(seen.has(h))continue;seen.add(h);const label=(r.children[1]||r).childNodes[0].textContent.trim();for(const p of pts(r)){const k=p.join(',');if(!g.has(k))g.set(k,{p,items:[]});g.get(k).items.push([h,label])}}
const b=[];for(const {p:p0,items} of g.values()){const p=tf(p0);b.push(p);const n=items.length;L.circleMarker(p,{radius:rows.length>500?Math.min(2.5+Math.sqrt(n)*.6,9):Math.min(4+Math.sqrt(n)*1.5,15),color:'#18263b',weight:2,fillColor:'#f2b705',fillOpacity:.9}).addTo(m).bindPopup(`<b>${n} ${n==1?'resultado':'resultados'}</b><br>`+items.slice(0,12).map(([h,l])=>`<a href="${esc(h)}">${esc(l)}</a>`).join('<br>')+(n>12?`<br>e mais ${n-12}…`:''))}
for(const bx of boxes)if(b.some(p=>bx.contains(p)))b.push([bx.getSouth(),bx.getWest()],[bx.getNorth(),bx.getEast()]);m.fitBounds(b,{padding:[20,20],maxZoom:10});mapEl.dataset.ok=1;mapEl.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){console.error(e);mapEl.textContent='Não foi possível carregar o mapa.'}});
}})();
