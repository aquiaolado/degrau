/* Degrau: filtro da tabela de notas de entrada (/notas-de-entrada/) */
(function(){var t=document.getElementById("c5-t");if(!t)return;var tb=t.tBodies[0],rows=[].slice.call(tb.rows),
q=document.getElementById("c5-q"),d=document.getElementById("c5-d"),o=document.getElementById("c5-o"),p=document.getElementById("c5-p"),c=document.getElementById("c5-c");
var tx=rows.map(function(r){return r.textContent.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase()});
var ord=rows.slice(),tm,usado=0;
function n(s){return s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim()}
function f(){var w=n(q.value).split(/\s+/).filter(Boolean),dv=d.value,pv=p.checked,k=0;
 rows.forEach(function(r,i){var ok=(!dv||r.dataset.d===dv)&&(!pv||r.dataset.p==="1")&&w.every(function(x){return tx[i].indexOf(x)>=0});r.hidden=!ok;if(ok)k++});
 c.textContent=k+" cursos";if(!usado&&(w.length||dv||pv)){usado=1;if(window.degrauEv)degrauEv("notas-filtrar")}}
function s(){var v=o.value,l=ord.slice();if(v!=="a")l.sort(function(a,b){return (v==="n"?-1:1)*(parseFloat(a.dataset.n)-parseFloat(b.dataset.n))});
 l.forEach(function(r){tb.appendChild(r)})}
q.addEventListener("input",function(){clearTimeout(tm);tm=setTimeout(f,150)});d.addEventListener("change",f);p.addEventListener("change",f);o.addEventListener("change",s);
try{var u=new URLSearchParams(location.search).get("q");if(u)q.value=u}catch(e){}f()})();
