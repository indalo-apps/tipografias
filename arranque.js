/* Tipografías · instalar, actualizar y arrancar. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
/* ===================== INSTALAR EN LA PANTALLA DE INICIO ===================== */
const UA=navigator.userAgent;
const IS_IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const IS_ANDROID=/Android/.test(UA);
const IN_APP=/FBAN|FBAV|Instagram|Line\/|; wv\)|GSA\//.test(UA);
const IOS_OTHER=IS_IOS&&/CriOS|FxiOS|EdgiOS/.test(UA);
const IS_IPAD=/iPad/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let deferredPrompt=null;
function iosVersion(){const sv=UA.match(/Version\/(\d+)(?:\.(\d+))?.*Safari/);if(sv&&!IOS_OTHER)return [+sv[1],+(sv[2]||0)];const os=UA.match(/OS (\d+)_(\d+)/);return os?[+os[1],+os[2]]:[0,0]}
function isStandalone(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}
addEventListener("beforeinstallprompt",ev=>{ev.preventDefault();deferredPrompt=ev;});
addEventListener("appinstalled",()=>{deferredPrompt=null;closeSheet()});
async function installNow(){if(!deferredPrompt)return;deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null}
const SV=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SHARE_SVG=SV('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>');
const DOTS_SVG=SV('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>');
const MENU3_SVG=SV('<path d="M5 7h14M5 12h14M5 17h10"/>');
const HDOTS_SVG=SV('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>');
const PLUS_SVG=SV('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>');
function openInstall(){
  if(deferredPrompt&&!IS_IOS){installNow();return}
  let body;
  if(IN_APP){
    body=`<p>Has abierto el enlace dentro de otra app. Para instalarla, ábrela primero en el navegador:</p>
      <ol class="steps-list"><li><span>Toca el menú ${DOTS_SVG} o el botón ${SHARE_SVG} de esta pantalla.</span></li>
      <li><span>Elige <b>«Abrir en ${IS_IOS?"Safari":"Chrome"}»</b> (o «Abrir en el navegador»).</span></li>
      <li><span>Allí, ve a <b>Ajustes → Cómo añadirla a la pantalla de inicio</b>.</span></li></ol>`;
  }else if(IS_IOS){
    const [maj,min]=iosVersion(),dev=IS_IPAD?"iPad":"iPhone";
    const ver=maj?`<p class="hintbox">Tu ${dev} tiene <b>iOS ${maj}${min?"."+min:""}</b>. Estos son los pasos para esa versión.</p>`:"";
    const end=`<li><span>Si aparece <b>«Abrir como app web»</b>, déjalo activado y pulsa <span class="kbd">Añadir</span> (arriba a la derecha).</span></li>
      <li><span>Listo: el icono <b>Tipografías</b> aparecerá en tu pantalla de inicio. Ábrela siempre desde ahí.</span></li>`;
    if(maj&&(maj<16||(maj===16&&min<4))&&IOS_OTHER){
      body=ver+`<p>En esta versión de iOS solo se puede instalar desde <b>Safari</b>:</p>
        <ol class="steps-list"><li><span>Copia el enlace y ábrelo en <b>Safari</b>. <button class="btn" id="inst-copy" style="margin-top:6px">Copiar enlace</button></span></li>
        <li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG} de la barra de abajo.</span></li>
        <li><span>Elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }else if(IOS_OTHER){
      body=ver+`<p>Desde este navegador (o desde Safari):</p>
        <ol class="steps-list"><li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG}, en la barra de direcciones o en el menú del navegador.</span></li>
        <li><span>Elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}. Si no está, toca <b>«Más»</b> o baja en la lista.</span></li>${end}</ol>`;
    }else if(maj>=26){
      body=ver+`<ol class="steps-list">
        <li><span>${maj>=27&&!IS_IPAD?`Toca el botón ${MENU3_SVG} de tres rayas que está a la izquierda, dentro de la barra de la dirección (abajo).`:`Toca el botón ${HDOTS_SVG} que está a la derecha de la barra de la dirección${IS_IPAD?" (arriba)":" (abajo)"}.`}</span></li>
        <li><span>Toca <b>«Compartir»</b> ${SHARE_SVG}.</span></li>
        <li><span>Toca <b>«Ver más»</b> si hace falta, baja en la lista y elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }else{
      body=ver+`<ol class="steps-list">
        <li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG}${IS_IPAD?", arriba a la derecha.":", en el centro de la barra de abajo. Si no ves la barra, desliza un poco la página hacia arriba."}</span></li>
        <li><span>Baja en la lista y elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }
  }else if(IS_ANDROID){
    body=`<p>En el móvil Android, con Chrome:</p><ol class="steps-list">
      <li><span>Toca el menú ${DOTS_SVG} (arriba a la derecha).</span></li>
      <li><span>Elige <b>«Añadir a pantalla de inicio»</b> o <b>«Instalar aplicación»</b>.</span></li>
      <li><span>Pulsa <span class="kbd">Instalar</span>. El icono aparecerá en tu pantalla de inicio.</span></li></ol>`;
  }else{
    body=`<p>En el ordenador, con Chrome o Edge, queda como un programa más, con su icono y su ventana:</p>
      <ol class="steps-list"><li><span>Busca el icono de instalar ${PLUS_SVG} a la derecha de la barra de direcciones.</span></li></ol>`;
  }
  openSheet("Instalar la app",`<div class="about"><img src="icon-192.png" alt="" width="56" height="56"><span class="hint" style="margin:0">Gratis, sin tienda y sin registrarse</span></div>${body}
    <p class="hint">Una vez instalada se abre a pantalla completa, funciona sin conexión y se actualiza sola.</p>`,
    deferredPrompt?`<button class="btn primary block" id="inst-now">Instalar ahora</button>`:null);
}
if(/[?&]instalar\b/.test(location.search)&&!isStandalone()){history.replaceState(null,"",location.pathname);setTimeout(openInstall,400)}

/* ===================== ACTUALIZACIÓN AUTOMÁTICA ===================== */
function verNovedades(desde){const t=NOVEDADES.filter(([v])=>!desde||verCmp(v,desde)>0);if(t.length)openSheet(desde?"¡La app se ha actualizado!":"Novedades",t.slice(0,4).map(([v,i])=>`<h3>Versión ${v}</h3><ul>${i.map(x=>`<li>${x}</li>`).join("")}</ul>`).join(""))}
(function(){const v=store.get(KEY+".version",null);store.set(KEY+".version",VERSION);if(v&&verCmp(VERSION,v)>0)setTimeout(()=>verNovedades(v),600)})();
const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==="localhost";
let avisada="",nueva="",lastCheck=0;
const recarga=()=>location.replace(location.pathname+"?u="+Date.now());
// Con una carpeta abierta no se recarga sola (podría volver a pedir permiso): se avisa con un botón
// El aviso dura unos segundos; la marca en el botón de Ajustes y «Actualizar ahora» se quedan
function marcaNueva(){const b=$("#aj");if(!b||!nueva)return;b.classList.add("hay");b.setAttribute("aria-label",`Ajustes. Hay una versión nueva, la ${nueva}`);const h=$("#set-ya-h");if(h){h.hidden=false;$("#set-ya-v").textContent=nueva}}
function actualizar(v){nueva=v;marcaNueva();if(!abiertas().length&&!hoja.open){recarga();return}if(avisada!==v){avisada=v;toast("Hay una versión nueva",{label:"Actualizar",fn:recarga,ms:12000})}}
async function buscarVersion(force){
  if(!EN_WEB||(!force&&Date.now()-lastCheck<30000))return null;lastCheck=Date.now();
  try{const j=await (await fetch("version.json?v="+Date.now(),{cache:"no-store"})).json(),v=typeof j.version==="string"?j.version:null;if(v)alDia=verCmp(v,VERSION)<=0;if(v&&!alDia)actualizar(v);return v}catch(e){return null}
}
setInterval(buscarVersion,5*60*1000);addEventListener("focus",()=>buscarVersion());addEventListener("pageshow",()=>buscarVersion());
if(/[?&]u=/.test(location.search))history.replaceState(null,"",location.pathname);

/* ===================== ARRANQUE ===================== */
// Con la app instalada en Chrome o Edge, «Abrir con Tipografías» entrega aquí los archivos
if("launchQueue" in window)launchQueue.setConsumer(async p=>{if(!p.files||!p.files.length)return;await listo;const fs=(await Promise.all(p.files.map(h=>h.getFile().catch(()=>null)))).filter(Boolean);closeSheet();if(fs.length)deArchivos(fs,true)});
// Una ventana abierta con la versión anterior no deja preparar los datos: se dice, y al cerrarla sigue sola
function esperaAlmacen(vieja){if(!vieja){$("#app").className="hola";$("#app").innerHTML=`<main class="bien"><h1>Abriendo tus tipografías…</h1><p>El navegador está tardando un poco más de lo normal.</p></main>`;return}$("#app").className="hola";$("#app").innerHTML=`<main class="bien"><h1>Cierra la otra pestaña de Tipografías (antes Muestrario)</h1><p>Parece que hay otra pestaña o ventana abierta con la versión anterior. Ciérrala, o toca allí «Actualizar», y esta seguirá sola. No se pierde nada.</p></main>`}
const listo=(async()=>{
  await traeDatos();const g0=await DB.todas(),g=g0||[];DB.leidas=!!g0;
  for(const r of g)if(r.handle){const x={...r,abierta:false};RAICES.push(x);
    try{if(await r.handle.queryPermission({mode:"read"})==="granted"){abreGuardada(x);refresca(x)}}catch(e){}}
  await quitaAnidadas();ordena();render();buscarVersion();
  const nf=await traeFichas();tFichasPend=false;if(nf&&abiertas().length){ordena();pintaLado();pintaTodo()}ponAncla();
})();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if(EN_WEB&&"serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").then(r=>r.update()).catch(()=>{}));
