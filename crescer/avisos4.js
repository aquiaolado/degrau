/* Degrau 24 Nov 2026 (lote 4): pedir avisos de turmas novas por concelho/área e pelas páginas seguidas. Envia para /avisos/turmas.php. */
(function(){
"use strict";
function ler(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
var RE=/^\/(qualificacao|ufcd|uc|area|formacao)\/[A-Za-z0-9_-]+\/([a-z0-9-]+\/)?$/;
function seg(){return ler("degrau-seguir",[]).map(function(x){return x.u}).filter(function(u){return RE.test(u)}).slice(0,30)}
document.querySelectorAll("form.av4").forEach(function(f){
 f.hidden=false;
 var s=seg(),cb=f.querySelector("[name=seg]");
 if(!s.length&&cb)cb.closest("label").hidden=true;
 f.addEventListener("submit",function(ev){ev.preventDefault();
  var msg=f.querySelector(".av4-msg"),em=f.querySelector("[name=email]"),ac=f.querySelector("[name=aceito]");
  if(!em.value||!em.checkValidity()){msg.textContent="Escreve um email válido.";em.focus();return}
  if(!ac.checked){msg.textContent="Para receber avisos tens de aceitar.";return}
  var fd=new FormData();fd.append("email",em.value);fd.append("aceito","1");fd.append("site",f.querySelector("[name=site]").value);
  fd.append("c",f.dataset.c||"");fd.append("a",f.dataset.a||"");if(cb&&cb.checked)fd.append("seg",seg().join(","));
  msg.textContent="A enviar…";
  fetch("/avisos/turmas.php",{method:"POST",body:fd}).then(function(r){return r.json()}).then(function(j){msg.textContent=j.msg;
   if(j.ok){f.querySelector("button").disabled=true;if(window.degrauEv)window.degrauEv("avisos-turmas")}})
  .catch(function(){msg.textContent="Não foi possível enviar agora. Tenta mais tarde."})});
});
})();
