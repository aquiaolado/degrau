/* Degrau: formulários de relatos (/relatos/) e do resumo mensal para entidades (/para-entidades/) */
(function(){function liga(id,url,okMsg,ev){var f=document.getElementById(id);if(!f)return;var st=f.querySelector(".av4-msg");
 f.addEventListener("submit",function(e){e.preventDefault();st.textContent="A enviar…";
  fetch(url,{method:"POST",body:new FormData(f)}).then(function(r){return r.json().catch(function(){return{ok:r.ok}})}).then(function(j){
   if(j.ok){f.innerHTML='<p class="prox-ok">'+okMsg+'</p>';if(window.degrauEv)degrauEv(ev)}
   else st.textContent=j.erro||"Não foi possível enviar. Escreve para qual@degrau.eu."}).catch(function(){st.textContent="Não foi possível enviar. Escreve para qual@degrau.eu."})})}
 var r=document.getElementById("c5-rel");
 if(r){try{var p=new URLSearchParams(location.search).get("p");if(p&&/^\/[A-Za-z0-9\/_.-]{1,200}$/.test(p)){r.elements.p.value=p;
  var t=document.title.split(" | ")[0];fetch(p).then(function(x){return x.text()}).then(function(h){var m=h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
   if(m&&!r.elements.o.value){var d=document.createElement("div");d.innerHTML=m[1];r.elements.o.value=d.textContent.trim().slice(0,200)}}).catch(function(){})}}catch(e){}}
 liga("c5-rel","/relatos.php","Obrigado! Recebemos o teu relato. Vamos lê-lo e, se cumprir as regras, publicá-lo em breve.","relato-enviar");
 liga("c5-res","/resumo.php","Obrigado! Fica registado. Enviamos o primeiro resumo quando houver três meses completos de contagens.","resumo-pedir");
})();
