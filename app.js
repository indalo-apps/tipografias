/* Muestrario · Ver tipografías sin instalarlas. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const KEY="muestrario";
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=n=>n.toLocaleString("es-ES",{useGrouping:"always"});
const varios=(n,u,v)=>num(n)+" "+(n===1?u:v);
const PREF=Object.assign({theme:"auto",fs:"m",texto:"",tam:44,vista:"cuad",fam:true},store.get(KEY+".pref",{}));
if(typeof PREF.texto!=="string")PREF.texto="";PREF.tam=Math.min(120,Math.max(18,+PREF.tam||44));
const savePref=()=>store.set(KEY+".pref",PREF);
let FAV=new Set((Array.isArray(store.get(KEY+".fav",[]))?store.get(KEY+".fav",[]):[]).filter(x=>typeof x==="string"));
function guardaFav(){if(!store.set(KEY+".fav",[...FAV]))toast("No se han podido guardar las favoritas en este navegador")}
const ui={sel:{t:"todas"},q:"",abre:new Set(),cajon:false};
let ITEMS=[],ORDEN=[],ficha=null;

function toast(msg,act){const t=$("#toast"),sp=document.createElement("span");sp.textContent=msg;t.replaceChildren(sp);t.classList.remove("act");
  if(act){const b=document.createElement("button");b.className="toast-act";b.textContent=act.label;b.addEventListener("click",()=>{t.classList.remove("on");act.fn()});t.append(b);t.classList.add("act")}
  const d=$("#sheet").open?$("#sheet"):document.body;if(t.parentElement!==d)d.append(t);
  t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("on"),act?act.ms||6000:2800)}
function verCmp(a,b){const x=String(a).split(".").map(Number),y=String(b).split(".").map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0}
function download(name,content,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function copia(txt,msg){try{await navigator.clipboard.writeText(txt);toast(msg)}catch(e){toast("No se ha podido copiar")}}

/* ===================== APARIENCIA ===================== */
const THEMES=[["auto","Automático"],["light","Claro"],["dark","Oscuro"]];
const FS=[["s","Pequeña",.92],["m","Normal",1],["l","Grande",1.12],["xl","Muy grande",1.25]];
const mqDark=matchMedia("(prefers-color-scheme: dark)");
function applyLook(){
  const dark=PREF.theme==="dark"||(PREF.theme==="auto"&&mqDark.matches);
  document.documentElement.dataset.theme=dark?"dark":"light";
  document.documentElement.style.setProperty("--fs",(FS.find(f=>f[0]===PREF.fs)||FS[1])[2]);
}
mqDark.addEventListener&&mqDark.addEventListener("change",applyLook);
applyLook();

/* ===================== ICONOS ===================== */
const SVGA='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const ic=d=>`<svg ${SVGA}>${d}</svg>`;
const IC={
  buscar:ic('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  carpeta:ic('<path d="M3 7a1.5 1.5 0 0 1 1.5-1.5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9.500V17.500A1.5 1.5 0 0 1 19.500 19h-15A1.5 1.5 0 0 1 3 17.500z"/>'),
  mas:ic('<path d="M12 5v14M5 12h14"/>'),
  estrella:ic('<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>'),
  letras:ic('<path d="M3 18L8 6l5 12M4.700 14h6.600"/><circle cx="17.500" cy="14.500" r="3.500"/><path d="M21 11v7"/>'),
  ajustes:ic('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
  cuad:ic('<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>'),
  lista:ic('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  chev:ic('<path d="M9 6l6 6-6 6"/>'),
  izq:ic('<path d="M15 6l-6 6 6 6"/>'),
  equis:ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  baja:ic('<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>'),
  sube:ic('<path d="M12 16V5M7 9.500l5-5 5 5M5 20h14"/>'),
  candado:ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  recarga:ic('<path d="M20 5v5h-5M4 19v-5h5M5.600 9A7.500 7.500 0 0 1 19 10M18.400 15A7.500 7.500 0 0 1 5 14"/>'),
  chispas:ic('<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/>'),
  mail:ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  movil:ic('<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18.500h2"/>'),
  copiar:ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>')
};

/* ===================== VENTANAS ===================== */
const hoja=$("#sheet");
function openSheet(title,body,foot,clase){
  hoja.className=clase||"";
  hoja.innerHTML=`<div class="sheet-cab"><h2 id="sh-t" tabindex="-1">${title}</h2><button class="xbtn" data-close aria-label="Cerrar">${IC.equis}</button></div>
    <div class="sheet-body" tabindex="0" role="region" aria-labelledby="sh-t">${body}</div>${foot===""?"":`<div class="sheet-foot">${foot||`<button class="btn primary block" data-close>Entendido</button>`}</div>`}`;
  if(!hoja.open)hoja.showModal();const h=$("#sh-t");h&&h.focus();
}
function closeSheet(){if(hoja.open)hoja.close()}
hoja.addEventListener("close",()=>{ficha=null;hoja.innerHTML="";document.body.append($("#toast"))});
hoja.addEventListener("click",e=>{if(e.target===hoja||e.target.closest("[data-close]"))closeSheet()});

/* ===================== CARPETAS ABIERTAS ===================== */
const limpiaNom=s=>s.replace(/^[\s\-–—_.]+|[\s\-–—_.]+$/g,"")||s;
const abiertas=()=>RAICES.filter(r=>r.abierta);
async function abreCarpeta(){
  if(!PUEDE_CARPETAS){$("#in-dir").click();return}
  let h;try{h=await showDirectoryPicker({id:"tipografias",mode:"read"})}catch(e){if(e.name!=="AbortError")toast("Este navegador no ha dejado abrir la carpeta");return}
  await entra(h);
}
async function entra(h){
  for(const r of RAICES)if(r.handle&&await r.handle.isSameEntry(h).catch(()=>false)){r.abierta?refresca(r):reabre(r);return}
  const r={id:"r"+Date.now().toString(36)+RAICES.length,nombre:h.name,handle:h,abierta:true};RAICES.push(r);ui.sel={t:"dir",r:r.id,p:""};ui.abre.add(r.id+"/");
  await refresca(r);
}
async function reabre(r){
  let ok=false;try{ok=await r.handle.queryPermission({mode:"read"})==="granted"||await r.handle.requestPermission({mode:"read"})==="granted"}catch(e){}
  if(!ok){toast("Hace falta tu permiso para volver a leer la carpeta");return}
  abreGuardada(r);refresca(r);
}
function abreGuardada(r){r.abierta=true;if(r.rutas){r.rutas.forEach(p=>apunta(r,p));r.rutas=null}ui.abre.add(r.id+"/");if(ui.sel.t==="dir"&&!raiz(ui.sel.r))ui.sel={t:"todas"};ordena();render()}
async function refresca(r){
  if(r.contando!=null)return;r.contando=0;render();
  const x=await recorre(r,n=>{r.contando=n;const e=$("#cuenta");if(e)e.textContent=`Buscando tipografías… ${num(n)}`});
  r.contando=null;r.viejas=x.viejas;
  if(!RAICES.includes(r))return;
  const antes=new Map(FUENTES.filter(f=>f.r===r.id).map(f=>[f.p,f]));
  if(!x.rutas.length&&x.malas&&antes.size){toast("No se ha podido leer la carpeta. ¿Está conectada?");render();return}
  // Se conservan las que siguen; solo se añaden las nuevas y se quitan las que ya no están
  const hay=new Set(x.rutas);let quita=0;
  for(let i=FUENTES.length-1;i>=0;i--){const f=FUENTES[i];if(f.r===r.id&&!hay.has(f.p)){suelta(f.id);f.r=null;quita++}}
  if(quita){const q=FUENTES.filter(f=>f.r);FUENTES.length=0;q.forEach(f=>FUENTES.push(f))}
  x.rutas.forEach(p=>{if(!antes.has(p))apunta(r,p)});
  if(x.malas)toast(x.malas===1?"Una subcarpeta no se ha podido leer":`${num(x.malas)} subcarpetas no se han podido leer`);
  ordena();render();DB.pon(r);
}
function deArchivos(lista){
  const fs=[...lista].filter(a=>vale(a.name));if(!fs.length){toast("Ahí no hay tipografías (.otf, .ttf, .ttc, .woff o .woff2)");return}
  const rel=fs[0].webkitRelativePath,nombre=rel?rel.split("/")[0]:"Archivos sueltos",r={id:"r"+Date.now().toString(36)+RAICES.length,nombre,abierta:true,files:new Map()};
  fs.forEach((a,i)=>{let p=a.webkitRelativePath?a.webkitRelativePath.split("/").slice(1).join("/"):a.name;if(r.files.has(p))p=i+"/"+p;r.files.set(p,a)});
  r.viejas=[...lista].filter(a=>extDe(a.name)==="pfb").length;RAICES.push(r);r.files.forEach((_,p)=>apunta(r,p));
  ui.sel={t:"dir",r:r.id,p:""};ui.abre.add(r.id+"/");ordena();render();
}
function olvida(r){quitaFuentes(r.id);RAICES.splice(RAICES.indexOf(r),1);if(r.handle)DB.quita(r.id);if(ui.sel.r===r.id)ui.sel={t:"todas"};ordena();render();toast(`«${limpiaNom(r.nombre)}» ya no está en la app. Tus archivos siguen en su sitio.`)}

/* ===================== LISTA ===================== */
const COL=new Intl.Collator("es",{numeric:true,sensitivity:"base"});
const ORD_EXT={otf:0,ttf:1,ttc:2,otc:2,woff2:3,woff:4};
const nota=f=>Math.abs(f.peso-400)+(f.cursiva?1000:0)+f.raro*300+(ORD_EXT[f.ext]||0);
function ordena(){ORDEN=FUENTES.slice();const m=new Map();ORDEN.forEach(f=>{if(!m.has(f.fam))m.set(f.fam,0)});
  [...m.keys()].sort(COL.compare).forEach((k,i)=>m.set(k,i));ORDEN.sort((a,b)=>m.get(a.fam)-m.get(b.fam)||a.peso-b.peso||a.cursiva-b.cursiva||a.raro-b.raro||a.id-b.id)}
const claveUna=f=>f.clave+"|"+llano(f.estilo).replace(/[^a-z0-9]/g,"");
function filtra(){
  const s=ui.sel,ps=llano(ui.q).split(/\s+/).filter(Boolean),pre=s.t==="dir"&&s.p?s.p+"/":"",M=new Map();
  for(const f of ORDEN){
    if(s.t==="dir"&&(f.r!==s.r||(pre&&!f.p.startsWith(pre))))continue;
    if(s.t==="fav"&&!FAV.has(f.k))continue;
    if(ps.length&&!ps.every(w=>f.q.includes(w)))continue;
    const k=PREF.fam?f.clave:claveUna(f);let it=M.get(k);if(!it)M.set(k,it={k,todos:[],rep:f});it.todos.push(f);if(nota(f)<nota(it.rep))it.rep=f;
  }
  ITEMS=[...M.values()];
  for(const it of ITEMS)it.estilos=PREF.fam?new Set(it.todos.map(claveUna)).size:1;
  return ITEMS.reduce((a,i)=>a+i.todos.length,0);
}
const esFav=it=>it.todos.some(f=>FAV.has(f.k));
function cambiaFav(it){if(esFav(it))it.todos.forEach(f=>FAV.delete(f.k));else FAV.add(it.rep.k);guardaFav();cuentaFav()}
function cuentaFav(){const e=$("#n-fav");if(e)e.textContent=num(FUENTES.reduce((a,f)=>a+FAV.has(f.k),0))}

// El texto, con lo que la fuente no tiene recuadrado (así no engaña la letra de repuesto del navegador)
function muestra(txt,info){
  const R=info&&info.letras;if(!R)return esc(txt);
  return [...txt].map(c=>!c.trim()||tiene(R,c.codePointAt(0))?esc(c):`<span class="falta">${esc(c)}</span>`).join("");
}
const nomItem=it=>PREF.fam?it.rep.fam:it.rep.fam+(it.rep.estilo==="Regular"?"":" "+it.rep.estilo);
const texto=it=>PREF.texto.trim()?PREF.texto:nomItem(it);
const donde=f=>{const p=f.p.split("/");p.pop();return p.length?limpiaNom(p[p.length-1]):limpiaNom(raiz(f.r).nombre)};

/* ----- Cuadrícula virtual: solo existen en la página las tarjetas que se ven ----- */
const V={cols:1,alto:160,nodos:new Map()};
function mide(){
  const l=$("#lista");if(!l)return;const w=l.clientWidth-24,rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
  V.cols=PREF.vista==="lista"?1:Math.max(1,Math.floor(w/Math.max(250,PREF.tam*6.2)));V.alto=Math.round(PREF.tam*1.75+rem*4.1+12);
  $("#pliego").style.height=Math.ceil(ITEMS.length/V.cols)*V.alto+24+"px";
}
function pintaLista(vacia){
  const l=$("#lista"),g=$("#pliego");if(!l)return;
  if(vacia){V.nodos.clear();g.innerHTML=""}
  mide();
  const a=Math.max(0,Math.floor(l.scrollTop/V.alto)-1)*V.cols,z=Math.min(ITEMS.length,(Math.ceil((l.scrollTop+l.clientHeight)/V.alto)+1)*V.cols);
  for(const [i,n] of V.nodos)if((i<a||i>=z)&&!n.contains(document.activeElement)){n.remove();V.nodos.delete(i)}
  for(let i=a;i<z;i++){let n=V.nodos.get(i);if(!n){n=tarjeta(i);V.nodos.set(i,n);const s=[...g.children].find(x=>+x.dataset.i>i);g.insertBefore(n,s||null)}coloca(n,i)}
}
function coloca(n,i){n.style.left=`calc(12px + (100% - 24px) * ${(i%V.cols)/V.cols})`;n.style.width=`calc((100% - 24px) / ${V.cols})`;n.style.top=12+Math.floor(i/V.cols)*V.alto+"px";n.style.height=V.alto+"px"}
function tarjeta(i){
  const it=ITEMS[i],f=it.rep,n=document.createElement("div");n.className="caja";n.dataset.i=i;n.setAttribute("role","listitem");n.setAttribute("aria-setsize",ITEMS.length);n.setAttribute("aria-posinset",i+1);
  const est=PREF.fam&&it.estilos>1?` · ${num(it.estilos)} estilos`:"";
  n.innerHTML=`<div class="tarj"><button class="ver" data-ver="${i}"><span class="mu" aria-hidden="true"></span><span class="pie"><b>${esc(nomItem(it))}</b><span class="det">${esc(donde(f))}${est}<span class="avi"></span></span></span></button>
    <button class="est" data-fav="${i}" aria-pressed="${esFav(it)}" aria-label="Favorita: ${esc(nomItem(it))}">${IC.estrella}</button></div>`;
  const mu=n.querySelector(".mu"),av=n.querySelector(".avi");
  const di=c=>{
    if(c.estado==="lista"){n.classList.remove("esp");const nm=c.info&&c.info.nombres,real=enClave(f)&&nm&&(nm[16]||nm[1]);
      if(real&&real!==f.fam){f.fam=real;f.q+=" "+llano(real);n.querySelector(".pie b").textContent=nomItem(it);n.querySelector(".est").setAttribute("aria-label","Favorita: "+nomItem(it))}mu.style.fontFamily=`"${c.css}"`;mu.innerHTML=muestra(texto(it),c.info);const x=c.info&&faltan(c.info.letras,"ñáéíóú");av.textContent=x&&x.length?(x.includes("ñ")?" · sin ñ":" · sin tildes"):""}
    else if(c.estado==="mal"){n.classList.remove("esp");mu.className="mu mal";mu.textContent=c.error}
    else{n.classList.add("esp");mu.textContent=c.lento?"Trayéndola de la nube…":""}
  };
  n.classList.add("esp");const ya=CARG.get(f.id);
  if(ya&&ya.estado==="lista")pide(f,di);else setTimeout(()=>{if(n.isConnected)pide(f,di,()=>n.isConnected)},110);
  return n;
}
enUso=id=>{if(ficha&&ficha.it.todos.some(f=>f.id===id))return true;for(const i of V.nodos.keys())if(ITEMS[i]&&ITEMS[i].rep.id===id)return true;return false};

/* ===================== PANTALLA ===================== */
function arbol(){
  const N=new Map();
  for(const f of FUENTES){const ps=f.p.split("/");ps.pop();let k=f.r+"/";N.set(k,(N.get(k)||0)+1);let p="";for(const s of ps){p+=(p?"/":"")+s;k=f.r+"/"+p;N.set(k,(N.get(k)||0)+1)}}
  const H=new Map();for(const k of N.keys()){const i=k.indexOf("/"),r=k.slice(0,i),p=k.slice(i+1);if(!p)continue;const j=p.lastIndexOf("/"),pk=r+"/"+(j<0?"":p.slice(0,j));if(!H.has(pk))H.set(pk,[]);H.get(pk).push(p.slice(j+1))}
  const rama=(r,p,nom,niv)=>{
    const k=r+"/"+p,hs=H.get(k)||[],ab=ui.abre.has(k),act=ui.sel.t==="dir"&&ui.sel.r===r&&ui.sel.p===p;
    return `<li><div class="nodo" style="--n:${niv}">${hs.length?`<button class="abre" data-abre="${esc(k)}" aria-expanded="${ab}" aria-label="Subcarpetas de ${esc(limpiaNom(nom))}">${IC.chev}</button>`:`<span class="abre"></span>`}<button class="ir" data-dir="${esc(k)}"${act?' aria-current="true"':""} title="${esc(nom)}"><span>${esc(limpiaNom(nom))}</span><i>${num(N.get(k)||0)}</i></button></div>${ab&&hs.length?`<ul>${hs.sort((a,b)=>COL.compare(limpiaNom(a),limpiaNom(b))).map(h=>rama(r,(p?p+"/":"")+h,h,niv+1)).join("")}</ul>`:""}</li>`};
  return abiertas().map(r=>rama(r.id,"",r.nombre,0)).join("");
}
function pintaLado(){
  const l=$("#lado");if(!l)return;const y=l.scrollTop,cerradas=RAICES.filter(r=>!r.abierta),b=(t,i,x,n)=>`<li><div class="nodo"><button class="ir gr" data-sel="${t}"${ui.sel.t===t?' aria-current="true"':""}>${i}<span>${x}</span><i${t==="fav"?' id="n-fav"':""}>${n}</i></button></div></li>`;
  l.innerHTML=`<ul>${b("todas",IC.letras,"Todas",num(FUENTES.length))}${b("fav",IC.estrella,"Favoritas","")}</ul>
    <h2>Carpetas</h2><ul>${arbol()}</ul>
    ${cerradas.map(r=>`<button class="btn block" data-reabre="${r.id}">${IC.carpeta}Volver a abrir «${esc(limpiaNom(r.nombre))}»</button>`).join("")}
    <button class="btn block" id="otra">${IC.mas}Añadir carpeta</button>`;
  l.scrollTop=y;cuentaFav();
}
function titulo(){const s=ui.sel;return s.t==="todas"?"Todas":s.t==="fav"?"Favoritas":limpiaNom(s.p?s.p.split("/").pop():(raiz(s.r)||{nombre:""}).nombre)}
function render(){
  const a=$("#app");
  if(!abiertas().length){
    const cerr=RAICES.filter(r=>!r.abierta);a.className="hola";
    a.innerHTML=`<header class="arr"><button class="btn ico" id="aj" aria-label="Ajustes">${IC.ajustes}</button></header>
    <main class="bien"><p class="gran" aria-hidden="true"><i></i><span>Añil</span></p><h1>Mira tus tipografías sin instalarlas</h1>
    <p>Elige la carpeta donde las guardas. Se abren solo para verlas aquí: no se instalan, no se copian y no salen de tu ordenador.</p>
    ${cerr.map(r=>`<button class="btn primary grande" data-reabre="${r.id}">${IC.carpeta}Volver a abrir «${esc(limpiaNom(r.nombre))}»</button>`).join("")}
    <button class="btn ${cerr.length?"":"primary "}grande" id="otra">${IC.carpeta}${cerr.length?"Elegir otra carpeta":"Elegir carpeta"}</button>
    <button class="btn grande" id="sueltas">Elegir archivos sueltos</button>
    ${PUEDE_CARPETAS?`<p class="hint">También puedes arrastrar la carpeta a esta ventana.</p>`:`<p class="hint">El navegador hablará de «subir» o «cargar» los archivos: es su forma de decirlo, no se envía nada. Con Chrome o Edge en el ordenador, la app además recuerda la carpeta.</p>`}</main>`;
    return;
  }
  if(a.className!=="mesa"){
    a.className="mesa";V.nodos.clear();
    a.innerHTML=`<header class="arr">
      <button class="btn ico solo-m" id="cajon" aria-expanded="false" aria-controls="lado" aria-label="Carpetas">${IC.carpeta}</button>
      <div class="campo muestra"><label class="sr" for="tx">Texto de muestra</label><input type="text" id="tx" value="${esc(PREF.texto)}" placeholder="Escribe tu texto" autocomplete="off" spellcheck="false">
        <label class="sr" for="tx-m">Textos preparados</label><select id="tx-m"><option value="" disabled selected>Textos</option>${TEXTOS.map((t,i)=>`<option value="${i}">${esc(t[0])}</option>`).join("")}</select></div>
      <div class="tam"><label for="tam">Tamaño</label><input type="range" id="tam" min="18" max="120" value="${PREF.tam}"></div>
      <button class="btn ico" id="aj" aria-label="Ajustes">${IC.ajustes}</button></header>
    <nav id="lado" aria-label="Carpetas y favoritas"></nav>
    <main><div class="barra"><div class="tit"><h1 id="titulo"></h1><p id="cuenta" role="status"></p></div>
      <div class="campo"><label class="sr" for="q">Buscar por nombre o carpeta</label>${IC.buscar}<input type="search" id="q" value="${esc(ui.q)}" placeholder="Buscar por nombre" autocomplete="off" spellcheck="false"></div>
      <button class="tog" id="fam" aria-pressed="${PREF.fam}">Por familias</button>
      <div class="vsw" role="group" aria-label="Forma de verlas"><button data-vista="cuad" aria-pressed="${PREF.vista==="cuad"}" aria-label="Cuadrícula">${IC.cuad}</button><button data-vista="lista" aria-pressed="${PREF.vista==="lista"}" aria-label="Lista">${IC.lista}</button></div></div>
      <div id="lista" tabindex="0" role="region" aria-label="Tipografías"><div id="nada" hidden></div><div id="pliego" role="list" aria-label="Tipografías"></div></div></main>`;
    $("#lista").addEventListener("scroll",()=>{cancelAnimationFrame(V.raf);V.raf=requestAnimationFrame(()=>pintaLista())},{passive:true});
    new ResizeObserver(()=>pintaLista()).observe($("#lista"));
  }
  pintaLado();pintaTodo();
}
function pintaTodo(arriba){
  if(!$("#lista"))return;if(arriba)$("#lista").scrollTop=0;
  const n=filtra(),cont=abiertas().find(r=>r.contando!=null);$("#titulo").textContent=titulo();
  $("#cuenta").textContent=cont&&!n?`Buscando tipografías… ${num(cont.contando)}`:(PREF.fam?varios(ITEMS.length,"familia","familias"):varios(ITEMS.length,"tipografía","tipografías"))+` · ${varios(n,"archivo","archivos")}`+(cont?" · comprobando si hay cambios…":"");
  const v=$("#nada");v.hidden=ITEMS.length>0||!!cont;$("#pliego").hidden=!ITEMS.length;
  if(!v.hidden)v.innerHTML=ui.q?`<p>Ninguna tipografía se llama «${esc(ui.q)}» aquí.</p>${ui.sel.t!=="todas"?`<button class="btn" id="q-todas">Buscar en todas</button>`:""}`:ui.sel.t==="fav"?`<p>Aún no tienes favoritas. Toca la estrella de una tipografía para guardarla aquí.</p>`:`<p>En esta carpeta no hay tipografías que se puedan mostrar.</p>`;
  pintaLista(true);
}

/* ===================== FICHA ===================== */
function verFicha(i,j){
  const it=ITEMS[i];if(!it)return;const vistos=new Map();
  it.todos.forEach(f=>{const k=claveUna(f),o=vistos.get(k);if(!o||(ORD_EXT[f.ext]||0)<(ORD_EXT[o.ext]||0))vistos.set(k,f)});
  const est=[...vistos.values()],f=j!=null?FUENTES.find(x=>x.id===j)||it.rep:it.rep;ficha={i,it,f,ras:new Set(RASGOS_DE_SERIE),ejes:{}};
  openSheet(esc(it.rep.fam),`<div id="fi"></div>${est.length>1?`<h3>Estilos (${num(est.length)})</h3><ul class="estilos">${est.slice(0,120).map(x=>`<li><button data-est="${x.id}" aria-pressed="${x.id===f.id}"><span class="mu" aria-hidden="true"></span><span class="det">${esc(x.estilo)}</span></button></li>`).join("")}</ul>`:""}`,
    `<div class="acciones"><button class="btn" id="fi-ant"${i?"":" disabled"}>${IC.izq}Anterior</button><button class="btn est2" id="fi-fav" aria-pressed="${esFav(it)}">${IC.estrella}Favorita</button><button class="btn" id="fi-sig"${i<ITEMS.length-1?"":" disabled"}>Siguiente${IC.chev}</button></div>`,"ancha");
  pintaFicha();
  const ob=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;ob.unobserve(e.target);const x=FUENTES.find(y=>y.id===+e.target.dataset.est),m=e.target.querySelector(".mu");
    x&&pide(x,c=>{if(c.estado==="lista"){m.style.fontFamily=`"${c.css}"`;m.innerHTML=muestra(texto(it),c.info)}else if(c.estado==="mal")m.textContent="No se puede mostrar"},()=>m.isConnected)}),{root:$(".sheet-body")});
  document.querySelectorAll("#sheet [data-est]").forEach(b=>ob.observe(b));
}
function estiloFi(){const r=[...ficha.disp||[]].map(t=>`"${t}" ${ficha.ras.has(t)?1:0}`).join(","),e=Object.entries(ficha.ejes).map(([t,v])=>`"${t}" ${v}`).join(",");
  document.querySelectorAll("#fi .f").forEach(x=>{x.style.fontFeatureSettings=r||"normal";x.style.fontVariationSettings=e||"normal"})}
function pintaFicha(){
  const F=ficha,f=F.f,q=$("#fi");
  pide(f,c=>{
    if(ficha!==F||F.f!==f||!q.isConnected)return;
    if(c.estado==="mal"){q.innerHTML=`<p class="aviso">${esc(c.error)}. Puede estar dañado o ser de un formato antiguo.</p>${datos(f,c)}`;return}
    if(c.estado!=="lista"){q.innerHTML=`<p class="hint">${c.lento?"Trayéndola de la nube…":"Cargando…"}</p>`;return}
    const R=c.info&&c.info.letras,t=PREF.texto.trim()||f.fam,s=x=>muestra(x,c.info),falt=R?faltan(R,CASTELLANO):null;F.disp=c.info?c.info.rasgos:[];
    q.innerHTML=`<p class="f enorme">${s(t)}</p>
      <p class="castella">${falt===null?"":falt.length===0?"✓ Tiene eñes, tildes, ¿ y ¡":`⚠ Le falta para el castellano: <b>${falt.map(esc).join(" ")}</b>`}</p>
      ${F.disp.length?`<h3>Adornos y variantes</h3><div class="tgs">${F.disp.map(r=>`<button class="tog" data-ras="${r}" aria-pressed="${F.ras.has(r)}">${RASGOS[r]||"Variante "+(+r.slice(2))}</button>`).join("")}</div>`:""}
      ${c.info&&c.info.ejes.length?`<h3>Ajustes de la fuente variable</h3>${c.info.ejes.map(e=>`<div class="tam eje"><label for="ej-${esc(e.tag.trim())}">${esc(EJES[e.tag]||e.tag)}</label><input type="range" id="ej-${esc(e.tag.trim())}" data-eje="${esc(e.tag)}" min="${e.min}" max="${e.max}" step="${(e.max-e.min)>20?1:.01}" value="${e.def}"></div>`).join("")}`:""}
      <div class="tamanos">${[48,30,20,14].map(z=>`<div><i>${z}</i><p class="f" style="font-size:${z}px">${s(t)}</p></div>`).join("")}</div>
      <h3>Letras y números</h3><p class="f abc">${s("ABCDEFGHIJKLMNÑOPQRSTUVWXYZ")}<br>${s("abcdefghijklmnñopqrstuvwxyz")}<br>${s("0123456789")}<br>${s("ÁÉÍÓÚÜ áéíóúü ¿? ¡! « » & @ € % ( ) — ; :")}</p>
      ${R&&faltan(R,"ABCñáéíóú¿¡«»€").length?`<p class="hint">Lo recuadrado no está en esta tipografía: se ve con otra letra.</p>`:""}
      ${datos(f,c)}`;
    q.querySelectorAll(".f").forEach(x=>x.style.fontFamily=`"${c.css}"`);estiloFi();
  },()=>ficha===F);
}
function datos(f,c){
  const n=c.info&&c.info.nombres||{},k=claveUna(f),cop=ORDEN.filter(x=>claveUna(x)===k),d=(a,b)=>b?`<dt>${a}</dt><dd>${esc(b.length>400?b.slice(0,400)+"…":b)}</dd>`:"";
  return `<h3>Datos</h3><dl>${d("Nombre",n[4]||[n[16]||n[1],n[17]||n[2]].filter(Boolean).join(" "))}${d("Autor",n[9])}${d("Fundición",n[8])}${d("Derechos",n[0])}${d("Licencia",n[13])}${d("Formato",[f.ext.toUpperCase(),c.info&&c.info.tipo,c.bytes&&num(Math.max(1,Math.round(c.bytes/1024)))+" KB"].filter(Boolean).join(" · "))}${d("Signos",c.info&&c.info.glifos?num(c.info.glifos):"")}</dl>
    <h3>${cop.length>1?`Dónde está (${num(cop.length)} archivos)`:"Dónde está"}</h3><ul class="rutas">${cop.slice(0,30).map(x=>`<li><span>${esc(x.k.split("/").join(" › "))}</span><button class="btn" data-ruta="${esc(x.k)}" aria-label="Copiar la ruta de ${esc(x.n)}">${IC.copiar}</button></li>`).join("")}</ul>`;
}

/* ===================== AJUSTES ===================== */
function verAjustes(){
  const vj=RAICES.reduce((a,r)=>a+(r.viejas||0),0);
  openSheet("Ajustes",`<div class="set"><h3>Apariencia</h3><p class="hint" id="fs-l">Tamaño de la letra de la app</p>
  <div class="seg" role="group" aria-labelledby="fs-l">${FS.map(f=>`<button data-fsz="${f[0]}" aria-pressed="${PREF.fs===f[0]}">${f[1]}</button>`).join("")}</div>
  <p class="hint" id="th-l">Tema</p><div class="seg" role="group" aria-labelledby="th-l">${THEMES.map(t=>`<button data-theme-set="${t[0]}" aria-pressed="${PREF.theme===t[0]}">${t[1]}</button>`).join("")}</div>
  ${RAICES.length?`<h3>Carpetas</h3><ul class="rutas">${RAICES.map(r=>`<li><span>${esc(limpiaNom(r.nombre))}</span>${r.handle&&r.abierta?`<button class="btn" data-refr="${r.id}">Buscar cambios</button>`:""}<button class="btn" data-olv="${r.id}">Quitar de la app</button></li>`).join("")}</ul>`:""}
  ${vj?`<p class="hint">Hay ${varios(vj,"archivo","archivos")} PostScript Type 1 (.pfb), un formato antiguo que los navegadores no pueden mostrar.</p>`:""}
  <h3>Favoritas</h3><p class="hint">Se guardan en este navegador. Con la copia puedes llevarlas a otro ordenador que tenga la misma carpeta.</p>
  <div class="acciones"><button class="btn" id="f-lista">${IC.copiar}Copiar la lista</button><button class="btn" id="f-exp">${IC.baja}Descargar copia</button><button class="btn" id="f-imp">${IC.sube}Añadir desde una copia</button></div>
  <h3>Instalar la app</h3>${isStandalone()?`<p class="hint">✓ Ya la estás usando como app instalada.</p>`:`<button class="btn" id="set-install">${IC.movil}Cómo instalarla</button>`}
  <h3>Acerca de</h3><div class="about"><img src="icon-192.png" alt="" width="56" height="56"><div><b>Muestrario</b><br><span class="hint">Carlos Moreno Otto</span></div></div>
  <p class="hint">© 2026 Carlos Moreno Otto. Todos los derechos reservados. Uso personal gratuito.</p>
  <div class="acciones"><a class="btn" href="https://github.com/indalo-apps/muestrario/issues" target="_blank" rel="noopener">${IC.mail}Contacto y sugerencias</a><button class="btn" id="privacy">${IC.candado}Privacidad</button></div>
  <h3>Aviso</h3><p class="hint">La app no incluye tipografías: enseña las tuyas. Cada una tiene su licencia; compruébala antes de usarla en un trabajo. La app puede contener errores.</p>
  <h3>Versión</h3><p class="hint">Versión ${VERSION}. Se actualiza sola cuando hay una versión nueva.</p>
  <div class="acciones"><button class="btn" id="set-upd">${IC.recarga}Buscar actualizaciones</button><button class="btn" id="set-nov">${IC.chispas}Ver novedades</button></div><p class="hint" id="upd-msg" role="status"></p></div>`,"");
}
const verPrivacidad=()=>openSheet("Privacidad",`<p>Muestrario no recoge ningún dato. No hay cuentas, analítica ni publicidad.</p><p>Tus tipografías se leen dentro del navegador, en tu dispositivo, con permiso <b>solo de lectura</b>. No se envían a ningún sitio, no se copian y no se instalan.</p><p>En este navegador se guardan la lista de nombres de archivo de la carpeta, tus favoritas y tus ajustes. «Quitar de la app» borra la lista de esa carpeta, no tus archivos.</p><p>Si la carpeta está en OneDrive o iCloud, abrir una tipografía que no esté descargada hace que esos servicios la descarguen en tu ordenador.</p>`);
async function traeCopia(a){
  try{const o=JSON.parse(await a.text());if(o.app!==KEY||!Array.isArray(o.favoritas))throw 0;const n=FAV.size;o.favoritas.filter(x=>typeof x==="string").forEach(x=>FAV.add(x));guardaFav();render();toast(`Añadidas ${varios(FAV.size-n,"favorita","favoritas")}`)}catch(e){toast("Ese archivo no es una copia de Muestrario")}
}

/* ===================== EVENTOS ===================== */
let tq=0;
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.ver!=null)return verFicha(+d.ver);
  if(d.fav!=null){const it=ITEMS[+d.fav];cambiaFav(it);b.setAttribute("aria-pressed",esFav(it));if(ui.sel.t==="fav"&&!esFav(it)){pintaTodo();toast("Quitada de favoritas",{label:"Deshacer",fn(){it.todos.length&&FAV.add(it.rep.k);guardaFav();cuentaFav();pintaTodo()}})}return}
  if(d.sel||d.dir!=null){if(d.sel)ui.sel={t:d.sel};else{const i=d.dir.indexOf("/");ui.sel={t:"dir",r:d.dir.slice(0,i),p:d.dir.slice(i+1)};ui.abre.add(d.dir)}
    pintaLado();pintaTodo(true);const a=$('#lado [aria-current]');if(matchMedia("(max-width:899px)").matches)cajon(false);else a&&a.focus();return}
  if(d.abre){ui.abre.has(d.abre)?ui.abre.delete(d.abre):ui.abre.add(d.abre);pintaLado();const x=document.querySelector(`[data-abre="${CSS.escape(d.abre)}"]`);x&&x.focus();return}
  if(d.reabre)return reabre(raiz(d.reabre));
  if(d.vista){PREF.vista=d.vista;savePref();document.querySelectorAll("[data-vista]").forEach(x=>x.setAttribute("aria-pressed",x===b));$("#lista").scrollTop=0;return pintaLista(true)}
  if(d.est){ficha.f=FUENTES.find(x=>x.id===+d.est);ficha.ejes={};hoja.querySelectorAll("[data-est]").forEach(x=>x.setAttribute("aria-pressed",x===b));pintaFicha();$(".sheet-body").scrollTop=0;return}
  if(d.ras){ficha.ras.has(d.ras)?ficha.ras.delete(d.ras):ficha.ras.add(d.ras);b.setAttribute("aria-pressed",ficha.ras.has(d.ras));return estiloFi()}
  if(d.ruta)return copia(d.ruta,"Ruta copiada");
  if(d.fsz||d.themeSet){if(d.fsz)PREF.fs=d.fsz;else PREF.theme=d.themeSet;savePref();applyLook();b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));return pintaLista(true)}
  if(d.refr){closeSheet();return refresca(raiz(d.refr))}
  if(d.olv){closeSheet();return olvida(raiz(d.olv))}
  switch(b.id){
    case"otra":return abreCarpeta();case"sueltas":return $("#in-files").click();case"aj":return verAjustes();case"cajon":return cajon(!ui.cajon);
    case"fam":PREF.fam=!PREF.fam;savePref();b.setAttribute("aria-pressed",PREF.fam);return pintaTodo(true);
    case"q-todas":ui.sel={t:"todas"};pintaLado();return pintaTodo(true);
    case"fi-ant":return pasa(-1);case"fi-sig":return pasa(1);
    case"fi-fav":{const it=ficha.it;cambiaFav(it);b.setAttribute("aria-pressed",esFav(it));const s=document.querySelector(`[data-fav="${ficha.i}"]`);s&&s.setAttribute("aria-pressed",esFav(it));return}
    case"f-lista":return FAV.size?copia([...FAV].sort(COL.compare).join("\n"),"Lista copiada"):toast("Aún no tienes favoritas");
    case"f-exp":return download("muestrario-favoritas.json",JSON.stringify({app:KEY,favoritas:[...FAV]},null,1),"application/json");
    case"f-imp":return $("#in-copia").click();
    case"privacy":return verPrivacidad();case"set-nov":return verNovedades();case"set-install":return openInstall();case"inst-now":return installNow();
    case"set-upd":{const m=$("#upd-msg");m.textContent="Buscando…";const v=await buscarVersion(true);m.textContent=v===null?"No se ha podido comprobar. ¿Hay conexión?":verCmp(v,VERSION)>0?`Hay una versión nueva (${v}).`:"✓ Tienes la última versión.";return}
    case"inst-copy":return copia(location.origin+location.pathname,"Enlace copiado");
  }
});
function pasa(n){if(!ficha)return;const i=ficha.i+n,id=document.activeElement&&document.activeElement.id;if(!ITEMS[i])return;verFicha(i);const l=$("#lista");l.scrollTop=Math.max(0,Math.floor(i/V.cols)*V.alto-l.clientHeight/3);const b=id&&document.getElementById(id);b&&!b.disabled&&b.focus()}
function cajon(si){ui.cajon=si;document.body.classList.toggle("cajon",si);const c=$("#cajon");c.setAttribute("aria-expanded",si);if(!si)c.focus()}
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="q"){clearTimeout(tq);tq=setTimeout(()=>{ui.q=t.value.trim();pintaTodo(true)},180)}
  else if(t.id==="tx"){PREF.texto=t.value.slice(0,200);savePref();clearTimeout(tq);tq=setTimeout(()=>pintaLista(true),80)}
  else if(t.id==="tam"){const l=$("#lista"),i=Math.floor(l.scrollTop/V.alto)*V.cols;PREF.tam=+t.value;applyTam();mide();l.scrollTop=Math.floor(i/V.cols)*V.alto;pintaLista()}
  else if(t.dataset.eje){ficha.ejes[t.dataset.eje]=+t.value;estiloFi()}});
document.addEventListener("change",e=>{const t=e.target;
  if(t.id==="tam")savePref();
  else if(t.id==="tx-m"){PREF.texto=TEXTOS[+t.value][1];$("#tx").value=PREF.texto;t.value="";savePref();pintaLista(true)}
  else if(t.id==="in-dir"||t.id==="in-files"){if(t.files.length)deArchivos(t.files);t.value=""}
  else if(t.id==="in-copia"){if(t.files[0]){closeSheet();traeCopia(t.files[0])}t.value=""}});
document.addEventListener("keydown",e=>{
  if(ficha&&(e.key==="ArrowLeft"||e.key==="ArrowRight")&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();pasa(e.key==="ArrowLeft"?-1:1)}
  else if(e.key==="Escape"&&ui.cajon&&!hoja.open)cajon(false)});
const applyTam=()=>document.documentElement.style.setProperty("--tam",PREF.tam+"px");applyTam();
// Arrastrar una carpeta o varias tipografías a la ventana
let arr=0;const esArch=e=>e.dataTransfer&&[...e.dataTransfer.types].includes("Files");
addEventListener("dragenter",e=>{if(esArch(e)){arr++;$("#soltar").hidden=false}});
addEventListener("dragleave",()=>{if(arr&&!--arr)$("#soltar").hidden=true});
addEventListener("dragover",e=>{if(esArch(e))e.preventDefault()});
addEventListener("drop",async e=>{if(!esArch(e))return;e.preventDefault();arr=0;$("#soltar").hidden=true;
  const fs=[...e.dataTransfer.files],hs="getAsFileSystemHandle" in DataTransferItem.prototype?await Promise.all([...e.dataTransfer.items].filter(i=>i.kind==="file").map(i=>i.getAsFileSystemHandle().catch(()=>null))):[];
  const ds=hs.filter(h=>h&&h.kind==="directory");for(const h of ds)await entra(h);
  if(!ds.length){if(fs.some(a=>vale(a.name)))deArchivos(fs);else toast(PUEDE_CARPETAS?"Ahí no hay tipografías":"En este navegador, usa «Elegir carpeta»")}});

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
addEventListener("appinstalled",()=>{deferredPrompt=null;store.set("muestrario.install",1);closeSheet()});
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
      <li><span>Listo: el icono <b>Muestrario</b> aparecerá en tu pantalla de inicio. Ábrela siempre desde ahí.</span></li>`;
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
let avisada="",lastCheck=0;
const recarga=()=>location.replace(location.pathname+"?u="+Date.now());
// Con una carpeta abierta no se recarga sola (podría volver a pedir permiso): se avisa con un botón
function actualizar(v){if(!abiertas().length&&!hoja.open){recarga();return}if(avisada!==v){avisada=v;toast("Hay una versión nueva",{label:"Actualizar",fn:recarga,ms:12000})}}
async function buscarVersion(force){
  if(!EN_WEB||(!force&&Date.now()-lastCheck<30000))return null;lastCheck=Date.now();
  try{const j=await (await fetch("version.json?v="+Date.now(),{cache:"no-store"})).json(),v=typeof j.version==="string"?j.version:null;if(v&&verCmp(v,VERSION)>0)actualizar(v);return v}catch(e){return null}
}
setInterval(buscarVersion,5*60*1000);addEventListener("focus",()=>buscarVersion());addEventListener("pageshow",()=>buscarVersion());
if(/[?&]u=/.test(location.search))history.replaceState(null,"",location.pathname);

/* ===================== ARRANQUE ===================== */
(async()=>{
  const g=await DB.todas();
  for(const r of g)if(r.handle){const x={id:r.id,nombre:r.nombre,handle:r.handle,rutas:r.rutas,viejas:r.viejas,abierta:false};RAICES.push(x);
    try{if(await r.handle.queryPermission({mode:"read"})==="granted"){abreGuardada(x);refresca(x)}}catch(e){}}
  render();buscarVersion();
})();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if(EN_WEB&&"serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").then(r=>r.update()).catch(()=>{}));
