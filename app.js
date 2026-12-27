/* Tipografías · Verlas sin instalarlas. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const KEY="muestrario"; // el nombre antiguo de la app: no cambiarlo (ni la base de datos ni «_muestrario»), que ahí están las listas y notas
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=n=>n.toLocaleString("es-ES",{useGrouping:"always"});
const varios=(n,u,v)=>num(n)+" "+(n===1?u:v);
const PREF=Object.assign({theme:"auto",fs:"m",texto:"",tam:44,vista:"cuad",fam:true},store.get(KEY+".pref",{}));
if(typeof PREF.texto!=="string")PREF.texto="";PREF.tam=Math.min(120,Math.max(18,+PREF.tam||44));
const savePref=()=>store.set(KEY+".pref",PREF);
const ui={sel:{t:"todas"},q:"",abre:new Set(),cajon:false};
let ITEMS=[],ficha=null;const FIJAS=[];

function toast(msg,act){const t=$("#toast"),sp=document.createElement("span");sp.textContent=msg;t.replaceChildren(sp);t.classList.remove("act");
  if(act){const b=document.createElement("button");b.className="toast-act";b.textContent=act.label;b.addEventListener("click",()=>{t.classList.remove("on");act.fn()});t.append(b);t.classList.add("act")}
  const d=$("#sheet").open?$("#sheet"):document.body;if(t.parentElement!==d)d.append(t);
  t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("on"),act?act.ms||6000:2800)}
function verCmp(a,b){const x=String(a).split(".").map(Number),y=String(b).split(".").map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0}
function download(name,content,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function copia(txt,msg){try{await navigator.clipboard.writeText(txt);toast(msg)}catch(e){toast("No se ha podido copiar")}}

/* ===================== APARIENCIA ===================== */
const THEMES=[["auto","Automático"],["light","Claro"],["dark","Oscuro"]];
const FS=[["s","Pequeña",.92],["m","Normal",1],["l","Grande",1.12],["xl","Muy grande",1.25]];
const mqDark=matchMedia("(prefers-color-scheme: dark)");
function applyLook(){
  const dark=PREF.theme==="dark"||(PREF.theme==="auto"&&mqDark.matches);
  document.documentElement.dataset.theme=dark?"dark":"light";
  // La franja del navegador sigue el tema elegido a mano, no solo el del sistema
  document.querySelectorAll('meta[name="theme-color"]').forEach((m,i)=>m.content=(PREF.theme==="auto"?i===1:dark)?"#121416":"#f3f4f1");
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
  compara:ic('<rect x="3" y="5" width="7.500" height="14" rx="1.500"/><rect x="13.500" y="5" width="7.500" height="14" rx="1.500"/>'),
  quita:ic('<circle cx="12" cy="12" r="8.500"/><path d="M6 18L18 6"/>'),
  marca:ic('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.200"/>'),
  filtro:ic('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  puntos:ic('<circle cx="5" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="19" cy="12" r="1.200"/>'),
  ojo:ic('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'),
  papel:ic('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  imprime:ic('<path d="M7 8V3h10v5M7 17H4V9h16v8h-3"/><path d="M7 14h10v7H7z"/>'),
  pluma:ic('<path d="M4 20l3-9 8-8 6 6-8 8z"/><path d="M4 20l7-7"/>'),
  nube:ic('<path d="M7 18.500a4.500 4.500 0 0 1-.500-8.970A6 6 0 0 1 18 10.500a4 4 0 0 1 0 8z"/>'),
  papelera:ic('<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>'),
  info:ic('<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.010"/>'),
  fuera:ic('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'),
  copiar:ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>')
};

/* ===================== VENTANAS ===================== */
const hoja=$("#sheet");
const AVISO=$("#toast"); // vive dentro de la ventana abierta: hay que sacarlo antes de vaciarla
function openSheet(title,body,foot,clase){
  if(hoja._al){const al=hoja._al;hoja._al=null;al()}ficha=null;hoja.className=clase||"";
  document.body.append(AVISO);hoja.innerHTML=`<div class="sheet-cab"><h2 id="sh-t" tabindex="-1">${title}</h2><button class="xbtn" data-close aria-label="Cerrar">${IC.equis}</button></div>
    <div class="sheet-body" tabindex="0" role="region" aria-labelledby="sh-t">${body}</div>${foot===""?"":`<div class="sheet-foot">${foot||`<button class="btn primary block" data-close>Entendido</button>`}</div>`}`;
  if(!hoja.open){const a=document.activeElement,c=a&&a.closest&&a.closest(".caja"),it=c&&ITEMS[+c.dataset.i],b=a&&a.closest&&a.closest("button");hoja._de={k:it?it.rep.k:null,que:b?b.dataset.fav!=null?"[data-fav]":b.dataset.fija!=null?"[data-fija]":".ver":".ver",id:a?a.id:"",h:b&&b.dataset.h};hoja.showModal()}hoja.append(AVISO);const h=$("#sh-t");h&&h.focus();
}
// Lo que haya que hacer al cerrar se hace en el momento: el aviso «close» llega después, cuando puede haber ya otra ventana abierta
function alCerrar(){const al=hoja._al;hoja._al=null;ficha=null;document.body.append(AVISO);hoja.innerHTML="";if(al)al();devuelveFoco()}
// Si al cerrar se ha repintado la lista, el foco vuelve a la tarjeta (la última que se ha visto) o al botón de donde se salió
function devuelveFoco(){
  const d=hoja._de;hoja._de=null;if(!d||hoja.open)return;const a=document.activeElement;if(a&&a!==document.body&&a.isConnected&&!d.k)return;
  if(d.k&&$("#lista")){pintaLista();let i=ITEMS.findIndex(it=>it.rep.k===d.k);if(i<0)i=ITEMS.findIndex(it=>it.todos.some(f=>f.k===d.k));
    if(i>=0){if(!V.nodos.has(i)){$("#lista").scrollTop=Math.max(0,Math.floor(i/V.cols)*V.alto-$("#lista").clientHeight/3);pintaLista()}const n=V.nodos.get(i);if(n){n.querySelector(d.que).focus();return}}}
  const e=d.id&&document.getElementById(d.id)||d.h&&document.querySelector(`#lado [data-h="${d.h}"],#bandeja [data-h="${d.h}"]`)||$("#lista")||$("main button");e&&e.focus()}
function closeSheet(){if(hoja.open){hoja.close();alCerrar()}}
hoja.addEventListener("close",()=>{if(!hoja.open&&hoja.innerHTML)alCerrar()});
hoja.addEventListener("click",e=>{if(e.target===hoja||e.target.closest("[data-close]"))closeSheet()});

/* ===================== CARPETAS ABIERTAS ===================== */
const limpiaNom=s=>s.replace(/!$/,"").replace(/^[\s\-–—_.]+|[\s\-–—_.]+$/g,"")||s;
const abiertas=()=>RAICES.filter(r=>r.abierta);
function alCambiarDatos(){if($("#lista")){pintaLado();pintaTodo()}}
async function abreCarpeta(){
  if(!PUEDE_CARPETAS){$("#in-dir").click();return}
  let h;try{h=await showDirectoryPicker({id:"tipografias",mode:"read"})}catch(e){if(e.name!=="AbortError")toast("Este navegador no ha dejado abrir la carpeta");return}
  await entra(h);
}
async function entra(h){
  for(const r of RAICES)if(r.handle&&await r.handle.isSameEntry(h).catch(()=>false)){r.abierta?refresca(r):reabre(r);return}
  // Una carpeta que ya está dentro de otra no se añade dos veces: saldría cada archivo repetido, como si fuera una copia
  for(const r of RAICES){const c=r.handle&&await r.handle.resolve(h).catch(()=>null);if(c&&c.length){if(!r.abierta)await reabre(r);if(!r.abierta)return;const p=c.join("/");ui.sel={t:"dir",r:r.id,p};for(let i=0;i<=c.length;i++)ui.abre.add(r.id+"/"+c.slice(0,i).join("/"));render();toast(`«${limpiaNom(h.name)}» ya está dentro de «${limpiaNom(r.nombre)}»`);refresca(r);return}}
  const dentro=[];for(const r of RAICES){const c=r.handle&&await h.resolve(r.handle).catch(()=>null);if(c&&c.length)dentro.push(r)}
  const r={id:"r"+Date.now().toString(36)+RAICES.length,nombre:h.name,handle:h,abierta:true,extras:[],zips:[],enzip:{},nuevas:{}};dentro.forEach(quitaRaiz);RAICES.push(r);ui.sel={t:"dir",r:r.id,p:""};ui.abre.add(r.id+"/");
  if(dentro.length)toast(`«${limpiaNom(h.name)}» ya incluye «${limpiaNom(dentro[0].nombre)}», que deja de salir aparte`);
  await refresca(r);
}
// Quien venga de la 2.1 con una carpeta y una subcarpeta suya añadidas se queda solo con la grande
async function quitaAnidadas(){for(const a of RAICES.slice())for(const b of RAICES.slice()){if(a===b||!a.handle||!b.handle||!RAICES.includes(a)||!RAICES.includes(b))continue;const c=await a.handle.resolve(b.handle).catch(()=>null);if(c&&c.length){quitaRaiz(b);toast(`«${limpiaNom(b.nombre)}» ya está dentro de «${limpiaNom(a.nombre)}»: sale una sola vez`)}}}
function quitaRaiz(r){quitaFuentes(r.id);RAICES.splice(RAICES.indexOf(r),1);if(r.handle){DB.quita(r.id);olvidaFichas(r.nombre)}if(ui.sel.r===r.id)ui.sel={t:"todas"}}
async function reabre(r){
  const modo={mode:r.sync?"readwrite":"read"};let ok=false;
  try{ok=await r.handle.queryPermission(modo)==="granted"||await r.handle.requestPermission(modo)==="granted";if(!ok&&r.sync)ok=await r.handle.queryPermission({mode:"read"})==="granted"}catch(e){}
  if(!ok){toast("Hace falta tu permiso para volver a leer la carpeta");return}
  abreGuardada(r);refresca(r);
}
function abreGuardada(r){r.abierta=true;if(r.rutas){r.rutas.forEach(p=>apunta(r,p));r.rutas=null;apuntaZips(r)}ui.abre.add(r.id+"/");if(ui.sel.t==="dir"&&!raiz(ui.sel.r))ui.sel={t:"todas"};ordena();ponSitio();render();if(!tFichasPend)ponAncla()}
const UN_MES=30*864e5;
async function refresca(r){
  if(r.contando!=null)return;r.contando=0;render();if(r.sync)leeCarpeta(r);
  const x=await recorre(r,n=>{r.contando=n;const e=$("#cuenta");if(e)e.textContent=`Buscando tipografías… ${num(n)}`});
  r.contando=null;r.viejas=x.viejas;ajRefresca();if(!RAICES.includes(r))return;
  const antes=new Set(FUENTES.filter(f=>f.r===r.id&&!f.z).map(f=>f.p)),ya=antes.size>0;
  if(!x.rutas.length&&x.malas.length&&ya){toast("No se ha podido leer la carpeta. ¿Está conectada?");render();return}
  // Lo de una subcarpeta que hoy no se ha podido leer se queda como estaba
  const ciega=p=>x.malas.some(m=>p.startsWith(m)),antesCiega=p=>(r.fallidas||[]).some(m=>p.startsWith(m)),suma=(a,b)=>[...a,...(b||[]).filter(p=>ciega(p)&&!a.includes(p))];
  r.extras=suma(x.extras,r.extras);r.zips=suma(x.zips,r.zips);r._x=null;for(const z in r.enzip)if(!r.zips.includes(z))delete r.enzip[z];
  // Se conservan las que siguen; solo se añaden las nuevas y se quitan las que ya no están
  const hay=new Set(x.rutas),q=FUENTES.filter(f=>{const ok=f.r!==r.id||(f.z?!!r.enzip[f.z.zp]:hay.has(f.p)||ciega(f.p));if(!ok)suelta(f.id);return ok});
  if(q.length!==FUENTES.length){FUENTES.length=0;q.forEach(f=>FUENTES.push(f));estVieja=true}
  const hoy=Date.now();r.nuevas=r.nuevas||{};for(const p in r.nuevas)if(!hay.has(p)&&!ciega(p)||hoy-r.nuevas[p]>UN_MES)delete r.nuevas[p];
  let n=0;x.rutas.forEach(p=>{if(!antes.has(p)){if(ya&&!antesCiega(p)){r.nuevas[p]=hoy;n++}apunta(r,p)}});r.fallidas=x.malas;r.vista=hoy;const nm=x.malas.length;
  if(nm)toast(nm===1?`No se ha podido leer «${limpiaNom(x.malas[0].split("/").slice(-2)[0])}». Se deja como estaba.`:`${num(nm)} subcarpetas no se han podido leer. Se dejan como estaban.`);
  else if(n)toast(n===1?"Hay una tipografía nueva":`Hay ${num(n)} archivos nuevos`,{label:"Ver",fn(){ui.sel={t:"nuevas"};pintaLado();pintaTodo(true)}});
  ordena();render();DB.pon(r);ajRefresca();
}
function deArchivos(lista,abrir){
  const fs=[...lista].filter(a=>vale(a.name));if(!fs.length){toast("Ahí no hay tipografías (.otf, .ttf, .ttc, .woff o .woff2)");return}
  const rel=fs[0].webkitRelativePath,nombre=rel?rel.split("/")[0]:"Archivos sueltos",ruta=a=>a.webkitRelativePath?a.webkitRelativePath.split("/").slice(1).join("/"):a.name;
  // Los archivos sueltos van siempre a la misma carpeta, sin repetir; una carpeta que se vuelve a elegir sustituye a la de antes
  let r=RAICES.find(x=>x.files&&(rel?!x.sueltas&&x.nombre===nombre:x.sueltas));if(r&&rel){quitaRaiz(r);r=null}const nueva=!r;
  if(nueva)r={id:"r"+Date.now().toString(36)+RAICES.length,nombre,abierta:true,sueltas:!rel,files:new Map(),enzip:{},nuevas:{},extras:[],zips:[]};
  const fp=[],mismo=(a,b)=>a.name===b.name&&a.size===b.size&&a.lastModified===b.lastModified;let abre=null;
  fs.forEach(a=>{let p=ruta(a),i=2;while(r.files.has(p)&&!mismo(r.files.get(p),a))p=i+++"/"+ruta(a);abre=abre||p;if(!r.files.has(p)){r.files.set(p,a);fp.push(p)}});
  const otros=rel?[...lista].filter(a=>!a.name.startsWith("._")&&!vale(a.name)):[],de=x=>otros.filter(a=>x.includes(extDe(a.name))).map(a=>{r.files.set(ruta(a),a);return ruta(a)});
  if(rel){r.extras=de([...EXT_IMG,...EXT_DOC]);r.zips=de(["zip"])}r.viejas=(r.viejas||0)+[...lista].filter(a=>extDe(a.name)==="pfb").length;
  if(nueva)RAICES.push(r);fp.forEach(p=>apunta(r,p));ui.sel={t:"dir",r:r.id,p:""};ui.q="";if($("#q"))$("#q").value="";ui.abre.add(r.id+"/");ordena();render();
  if(abrir){const i=ITEMS.findIndex(it=>it.todos.some(f=>f.r===r.id&&f.p===abre));if(i>=0)verFicha(i,ITEMS[i].todos.find(f=>f.r===r.id&&f.p===abre).id)}
  else toast(!fp.length?"Esos archivos ya estaban":rel?"El navegador no recuerda esta carpeta: la próxima vez hay que volver a elegirla":"Se quedan aquí hasta que cierres o recargues la app");
}
// Se borra al momento, también lo leído de sus tipografías; «Deshacer» lo pone todo como estaba, sin volver a leer nada
function olvida(r){
  const i=RAICES.indexOf(r),sel=ui.sel,pre=r.nombre+"/",fichas=[...FICHAS.values()].filter(x=>x.k.startsWith(pre)),rutas=r.rutas||FUENTES.filter(f=>f.r===r.id&&!f.z).map(f=>f.p);
  quitaRaiz(r);ordena();render();
  toast(`«${limpiaNom(r.nombre)}» ya no está en la app. Tus archivos siguen en su sitio.`,{label:"Deshacer",ms:12000,async fn(){
    if(RAICES.includes(r)||RAICES.some(x=>x.nombre===r.nombre&&!!x.handle===!!r.handle)){toast("Esa carpeta ya está en la app");return}
    fichas.forEach(x=>FICHAS.set(x.k,x));RAICES.splice(i,0,r);r.rutas=rutas;ui.sel=sel;if(r.abierta)abreGuardada(r);else render();
    if(r.handle){if(fichas.length)DB.haz("fichas","readwrite",s=>{fichas.forEach(x=>s.put(x))});DB.pon(r);if(r.abierta&&!r.vista&&r.contando==null)refresca(r)}toast(`«${limpiaNom(r.nombre)}» está otra vez en la app`)}})}

/* ===================== LISTA ===================== */
const COL=new Intl.Collator("es",{numeric:true,sensitivity:"base"});
const ORD_EXT={otf:0,ttf:1,ttc:2,otc:2,woff2:3,woff:4};
const nota=f=>Math.abs(f.peso-400)+(f.cursiva?1000:0)+f.raro*300+(ORD_EXT[f.ext]||0);
// Con lo que dicen los archivos ya abiertos se corrigen nombres y familias; lo aprendido de uno vale para los de su mismo nombre
const nombreReal=f=>{const x=f.fi;return x&&x.F&&nombreVale(x.F)?familiaReal(x,f.n):null};
function aplicaFichas(lista){
  const todas=!lista,alias=new Map(),reales=new Map();lista=lista||FUENTES;if(todas)fichasNuevas=false;
  for(const f of lista){if(!f.fi||f.ap===f.fi&&f.rr){if(f.rr&&!enClave(f)&&!alias.has(f.cp))alias.set(f.cp,f.rr[0]);continue}const n=nombreReal(f);if(n){reales.set(f,n);if(!enClave(f)&&!alias.has(f.cp))alias.set(f.cp,n[0])}}
  for(const f of lista){
    const x=f.fi,propio=reales.get(f)||f.ap===x&&f.rr||null,R=propio?propio[0]:alias.get(f.cp);if(!R||f.ap===x&&f.R===R&&f.fam===R)continue;f.R=R;f.ap=x;f.rr=propio;estVieja=true;
    f.fam=R;f.clave=claveDe(R);
    if(propio){const o=familiaDe(f.n),s=estiloDe([...trozos(propio[1]),...trozos(x.S||"")]);let e=f.cp!==f.clave&&(s.dado||s.cursiva||s.raro)?s:o.ek==="400"&&s.ek!=="400"||s.dado&&s.raro<=o.raro&&o.peso===400?s:o;
      if(e.peso===400&&!e.dado&&x.p>=100&&x.p<=950&&x.p!==400&&!e.raro)e=arma(x.p,e.cursiva||!!x.i,e.otros,e.raros);
      f.peso=e.peso;f.cursiva=e.cursiva;f.raro=e.raro;f.leg=e.leg;f.ek=e.ek}
    ponBusca(f);
  }
}
let ORDEN=[];
function ordena(){aplicaFichas();ORDEN=FUENTES.slice();const m=new Map();ORDEN.forEach(f=>{if(!m.has(f.fam))m.set(f.fam,0)});
  const let0=s=>/^\p{L}/u.test(s)?0:1;[...m.keys()].sort((a,b)=>let0(a)-let0(b)||COL.compare(a,b)).forEach((k,i)=>m.set(k,i));ORDEN.sort((a,b)=>m.get(a.fam)-m.get(b.fam)||a.peso-b.peso||a.cursiva-b.cursiva||a.raro-b.raro||a.id-b.id);
  const e=new Map();for(const f of ORDEN)if(f.et)f.et.forEach(x=>{if(!e.has(x))e.set(x,new Set());e.get(x).add(f.clave)});ETS=e}
let ETS=new Map();
const claveUna=f=>f.clave+"|"+f.ek;
const FIL={esp:0,flor:0,var:0,vers:0,est:0,ext:""},FILTROS=[["esp","Con eñes y tildes",x=>x.e===1],["flor","Con florituras o alternativas",x=>FLORES.some(r=>(x.r||"").includes(r))||/ss\d\d/.test(x.r||"")],["var","Variables",x=>x.v>0],["vers","Con versalitas",x=>/smcp|c2sc/.test(x.r||"")]];
const nFil=()=>FILTROS.filter(f=>FIL[f[0]]).length+(FIL.est?1:0)+(FIL.ext?1:0);
function filtra(){
  const s=ui.sel,ps=llano(ui.q).split(/\s+/).filter(Boolean),pre=s.t==="dir"&&s.p?s.p+"/":"",M=new Map(),et=s.t==="etiq"?s.e:null,E=estados(),EF=FIL.est&&!PREF.fam?new Map():null;let sa=0;
  for(const f of ORDEN){
    const x=E.get(f.clave);
    if(s.t==="desc"){if(!x||!x.d)continue}else if(x&&x.d&&s.t!=="lista")continue;
    if(s.t==="dir"&&(f.r!==s.r||(pre&&!f.p.startsWith(pre))))continue;
    if(s.t==="lista"&&(!x||!x.l.has(s.id)))continue;
    if(s.t==="nuevas"&&!f.nv)continue;
    if(et&&!(f.et&&f.et.includes(et))&&!(x&&x.e.has(et)))continue;
    if(FIL.ext&&f.ext!==FIL.ext)continue;
    if(ps.length&&!f.fi)sa++;
    if(EF){if(!EF.has(f.clave))EF.set(f.clave,new Set());EF.get(f.clave).add(claveUna(f))}
    if(ps.length&&!ps.every(w=>f.q.includes(w)||(x&&(llano(x.n).includes(w)||[...x.e].some(e=>llano(e).includes(w))))))continue;
    const k=PREF.fam?f.clave:claveUna(f);let it=M.get(k);if(!it)M.set(k,it={k,todos:[],rep:f});it.todos.push(f);if(nota(f)<nota(it.rep))it.rep=f;
  }
  ITEMS=[...M.values()];
  for(const it of ITEMS)it.estilos=PREF.fam?new Set(it.todos.map(claveUna)).size:1;
  FIL.sin=0;ui.sinAutor=sa;const fs=FILTROS.filter(f=>FIL[f[0]]);
  if(fs.length)ITEMS=ITEMS.filter(it=>{const xs=it.todos.filter(f=>f.fi).map(f=>f.fi);if(!xs.length){FIL.sin++;return false}return fs.every(f=>xs.some(f[2]))});
  if(FIL.est)ITEMS=ITEMS.filter(it=>(EF?EF.get(it.rep.clave).size:it.estilos)>=4);
  return ITEMS.reduce((a,i)=>a+i.todos.length,0);
}
const esFav=it=>enLista(it,"fav");
function cambiaFav(it){ponLista(it,"fav",!esFav(it));cuentaListas()}
// El texto, con lo que la fuente no tiene recuadrado (así no engaña la letra de repuesto del navegador)
function muestra(txt,info){
  const R=info&&info.letras;if(!R)return esc(txt);
  return [...txt].map(c=>!c.trim()||tiene(R,c.codePointAt(0))?esc(c):`<span class="falta">${esc(c)}</span>`).join("");
}
const nomItem=it=>PREF.fam?it.rep.fam:it.rep.fam+(it.rep.leg==="Regular"?"":" "+it.rep.leg);
// Si la fuente es de adornos y no tiene casi ninguna letra del texto, se enseñan los signos que sí tiene
function deAdornos(t,info){const R=info&&info.letras;if(!R)return null;const l=[...t].filter(c=>c.trim());return l.length&&faltan(R,t).length>new Set(l).size/2?(a=>a?[...a[1]].filter(c=>tiene(R,c.codePointAt(0))).join(""):signos(R,8).join(" "))(alfabetoDe(R))||null:null}
const textoDe=(nom,info)=>{const t=PREF.texto.trim()?PREF.texto:nom;return deAdornos(t,info)||t};
const donde=f=>{const p=f.p.split("/");p.pop();return p.length?limpiaNom(p[p.length-1]):limpiaNom(raiz(f.r).nombre)};
const CV=document.createElement("canvas").getContext("2d");
// Mide la tinta de verdad y encoge o mueve la muestra para que no se corte ningún trazo; todas apoyan en la misma línea
function encaja(mu,txt,css,info,tam,alto){
  const s=document.createElement("span");s.innerHTML=muestra(txt,info);s.style.fontFamily=`"${css}"`;mu.replaceChildren(s);
  const ancho=(mu.clientWidth||280)-28;CV.font=`${tam}px "${css}"`;const m=CV.measureText(txt),l=Math.max(0,m.actualBoundingBoxLeft),r=Math.max(m.actualBoundingBoxRight,1),a=Math.max(m.actualBoundingBoxAscent,1),d=Math.max(m.actualBoundingBoxDescent,0);
  const k=Math.max(.3,Math.min(1,ancho/(l+r),(alto-8)/(a+d))),base=alto>tam*2?(alto+(a-d)*k)/2:Math.min(alto-4-d*k,Math.max(a*k+4,alto*.68)),nat=alto/2+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)*k/2;
  s.style.fontSize=tam*k+"px";s.style.lineHeight=alto+"px";s.style.transform=`translate(${(l*k).toFixed(1)}px,${(base-nat).toFixed(1)}px)`;
  // Las que cambian de forma con el tamaño (eje opsz) no miden en la página lo mismo que en el lienzo de medir: se corrige con lo que ocupan de verdad
  if(info&&info.ejes&&info.ejes.some(e=>e.tag==="opsz"))for(let i=0;i<2;i++){const r=document.createRange();r.selectNodeContents(s);const w=r.getBoundingClientRect().width;if(w<=ancho+1)break;s.style.fontSize=parseFloat(s.style.fontSize)*ancho/w*.995+"px"}
}

/* ----- Cuadrícula virtual: solo existen en la página las tarjetas que se ven ----- */
const V={cols:1,alto:160,nodos:new Map()};
function mide(){
  const l=$("#lista");if(!l)return;const w=l.clientWidth-24,rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
  V.cols=PREF.vista==="lista"?1:Math.max(1,Math.floor(w/Math.max(250,PREF.tam*6.2)));V.alto=Math.round(PREF.tam*1.75+rem*4.1+12);
  $("#pliego").style.height=Math.ceil(ITEMS.length/V.cols)*V.alto+24+(ITEMS.length>=60?78:0)+"px"; // el hueco del final es para el botón de letras, que si no tapa la última estrella
}
const letraDe=it=>{const c=llano(it.rep.fam)[0]||"#";return c>="a"&&c<="z"?c.toUpperCase():"#"};
function pintaLista(vacia){
  const l=$("#lista"),g=$("#pliego");if(!l)return;
  if(vacia){V.nodos.clear();g.innerHTML=""}
  mide();
  const f0=Math.floor(l.scrollTop/V.alto),a=Math.max(0,f0-1)*V.cols,z=Math.min(ITEMS.length,(Math.ceil((l.scrollTop+l.clientHeight)/V.alto)+1)*V.cols);
  for(const [i,n] of V.nodos)if((i<a||i>=z)&&!n.contains(document.activeElement)){n.remove();V.nodos.delete(i)}
  for(let i=a;i<z;i++){let n=V.nodos.get(i);if(!n){n=tarjeta(i);V.nodos.set(i,n);const s=[...g.children].find(x=>+x.dataset.i>i);g.insertBefore(n,s||null)}coloca(n,i);if(n._pide)n._pide()}
  const it=ITEMS[Math.min(ITEMS.length-1,Math.ceil(l.scrollTop/V.alto)*V.cols)];if(it)$("#az b").textContent=letraDe(it);$("#az").hidden=ITEMS.length<60;
}
function coloca(n,i){n.style.left=`calc(12px + (100% - 24px) * ${(i%V.cols)/V.cols})`;n.style.width=`calc((100% - 24px) / ${V.cols})`;n.style.top=12+Math.floor(i/V.cols)*V.alto+"px";n.style.height=V.alto+"px"}
function tarjeta(i){
  const it=ITEMS[i],f=it.rep,n=document.createElement("div");n.className="caja";n.dataset.i=i;n.setAttribute("role","listitem");n.setAttribute("aria-setsize",ITEMS.length);n.setAttribute("aria-posinset",i+1);
  const est=PREF.fam&&it.estilos>1?` · ${num(it.estilos)} estilos`:"",ets=[...new Set([...propias(it),...deCarpeta(it)])],nt=notaDe(it);
  n.innerHTML=`<div class="tarj"><button class="ver" data-ver="${i}"><span class="mu" aria-hidden="true"></span><span class="pie"><b>${esc(nomItem(it))}</b><span class="det">${ets.length?`<em>${esc(ets.slice(0,2).join(", "))}</em> · `:""}${nt?"con nota · ":""}${esc(donde(f))}${est}<span class="avi"></span></span></span></button>
    <button class="est fij" data-fija="${i}" aria-pressed="${estaFija(it)}" aria-label="Comparar: ${esc(nomItem(it))}">${IC.compara}</button><button class="est" data-fav="${i}" aria-pressed="${esFav(it)}" aria-label="Favorita: ${esc(nomItem(it))}">${IC.estrella}</button></div>`;
  const mu=n.querySelector(".mu"),av=n.querySelector(".avi");
  const di=c=>{
    if(c.estado==="lista"){n.classList.remove("esp");const nr=nombreReal(f);if(nr&&f.fam!==nr[0]){f.fam=nr[0];n.querySelector(".pie b").textContent=nomItem(it);n.querySelector("[data-fav]").setAttribute("aria-label","Favorita: "+nomItem(it))}
      encaja(mu,textoDe(nomItem(it),c.info),c.css,c.info,PREF.tam,PREF.tam*1.75);const x=c.info&&faltan(c.info.letras,"ñáéíóú");const al=c.info&&alfabetoDe(c.info.letras);av.textContent=al?` · alfabeto ${al[0]}`:c.info&&deAdornos("abcdefghij",c.info)?" · adornos":x&&x.length?(x.includes("ñ")?" · sin ñ":" · sin tildes"):""}
    else if(c.estado==="mal"){n.classList.remove("esp");mu.className="mu mal";mu.textContent=c.error}
    else{n.classList.add("esp");mu.textContent=c.lento?"Trayéndola de la nube…":""}
  };
  n.classList.add("esp");const vive=()=>n.isConnected;
  // La muestra se mide, así que se pide cuando la tarjeta ya está en la página
  n._pide=()=>{n._pide=null;const ya=CARG.get(f.id);if(ya&&ya.estado==="lista")pide(f,di,vive);else setTimeout(()=>{if(vive())pide(f,di,vive)},110)};
  return n;
}
const IMPR=new Set();
enUso=id=>{if(IMPR.has(id))return true;if(ficha&&ficha.it.todos.some(f=>f.id===id))return true;if(FIJAS.some(it=>it.rep.id===id))return true;for(const i of V.nodos.keys())if(ITEMS[i]&&ITEMS[i].rep.id===id)return true;return false};

/* ===================== PANTALLA ===================== */
function arbol(){
  const N=new Map();
  for(const f of FUENTES){const ps=f.p.split("/");ps.pop();let k=f.r+"/";N.set(k,(N.get(k)||0)+1);let p="";for(const s of ps){p+=(p?"/":"")+s;k=f.r+"/"+p;N.set(k,(N.get(k)||0)+1)}}
  const H=new Map();for(const k of N.keys()){const i=k.indexOf("/"),r=k.slice(0,i),p=k.slice(i+1);if(!p)continue;const j=p.lastIndexOf("/"),pk=r+"/"+(j<0?"":p.slice(0,j));if(!H.has(pk))H.set(pk,[]);H.get(pk).push(p.slice(j+1))}
  const rama=(r,p,nom,niv)=>{
    const k=r+"/"+p,hs=H.get(k)||[],ab=ui.abre.has(k),act=ui.sel.t==="dir"&&ui.sel.r===r&&ui.sel.p===p;
    return `<li><div class="nodo" style="--n:${niv}">${hs.length?`<button class="abre" data-abre="${esc(k)}" aria-expanded="${ab}" aria-label="Subcarpetas de ${esc(limpiaNom(nom))}">${IC.chev}</button>`:`<span class="abre"></span>`}<button class="ir" data-dir="${esc(k)}"${act?' aria-current="true"':""} title="${esc(nom)}"><span>${esc(limpiaNom(nom))}</span> <i>${num(N.get(k)||0)}</i></button></div>${ab&&hs.length?`<ul>${hs.sort((a,b)=>COL.compare(limpiaNom(a),limpiaNom(b))).map(h=>rama(r,(p?p+"/":"")+h,h,niv+1)).join("")}</ul>`:""}</li>`};
  return abiertas().map(r=>rama(r.id,"",r.nombre,0)).join("");
}
const mismaSel=(a,b)=>["t","r","p","id","e"].every(k=>(a[k]||"")===(b[k]||""));
function filaSel(s,i,x,n){return `<li><div class="nodo"><button class="ir gr" data-sel="${esc(JSON.stringify(s))}"${mismaSel(ui.sel,s)?' aria-current="true"':""}>${i||""}<span>${esc(x)}</span> <i${s.t==="lista"?` data-nl="${esc(s.id)}"`:""}>${n}</i></button></div></li>`}
// Cuántas familias distintas de las abiertas tiene cada lista
function cuentas(){const c={l:{},e:{},d:0};for(const [k,x] of estados()){x.l.forEach(i=>c.l[i]=(c.l[i]||0)+1);if(x.d)c.d++;x.e.forEach(e=>(c.e[e]=c.e[e]||new Set()).add(k))}for(const [e,s] of ETS){const t=c.e[e]=c.e[e]||new Set();s.forEach(k=>t.add(k))}return c}
function cuentaListas(){const c=cuentas();document.querySelectorAll("[data-nl]").forEach(e=>e.textContent=num(c.l[e.dataset.nl]||0))}
function pintaLado(){
  const l=$("#lado");if(!l)return;const y=l.scrollTop,cerradas=RAICES.filter(r=>!r.abierta),c=cuentas(),nv=new Set(FUENTES.filter(f=>f.nv).map(f=>f.clave)).size;
  const ets=Object.entries(c.e).filter(x=>x[1].size).sort((a,b)=>b[1].size-a[1].size||COL.compare(a[0],b[0]));
  l.innerHTML=`<h2 class="solo-m cab-m">Carpetas y listas</h2><ul>${filaSel({t:"todas"},IC.letras,"Todas",num(FUENTES.length))}${nv?filaSel({t:"nuevas"},IC.chispas,"Nuevas",num(nv)):""}${c.d||ui.sel.t==="desc"?filaSel({t:"desc"},IC.quita,"Descartadas",num(c.d)):""}</ul>
    <h2>Listas</h2><ul>${[...LISTAS].sort((a,b)=>(b[0]==="fav")-(a[0]==="fav")||COL.compare(a[1],b[1])).map(([id,n])=>filaSel({t:"lista",id},id==="fav"?IC.estrella:IC.lista,n,num(c.l[id]||0))).join("")}</ul><button class="btn block" data-h="listaNueva">${IC.mas}Nueva lista</button>
    ${ets.length?`<details${ui.etAb||ui.sel.t==="etiq"?" open":""} id="d-et"><summary>Etiquetas <i>${num(ets.length)}</i></summary><ul>${ets.map(([e,s])=>filaSel({t:"etiq",e},IC.marca,e,num(s.size))).join("")}</ul></details>`:""}
    <h2>Carpetas</h2><ul>${arbol()}</ul>
    ${cerradas.map(r=>`<button class="btn block" data-reabre="${r.id}">${IC.carpeta}Volver a abrir «${esc(limpiaNom(r.nombre))}»</button>`).join("")}
    <button class="btn block" id="otra">${IC.mas}Añadir carpeta</button>`;
  l.scrollTop=y;const d=$("#d-et");d&&d.addEventListener("toggle",()=>ui.etAb=d.open);
}
function titulo(){const s=ui.sel;return s.t==="todas"?"Todas":s.t==="nuevas"?"Nuevas":s.t==="desc"?"Descartadas":s.t==="lista"?LISTAS.get(s.id)||"Lista":s.t==="etiq"?s.e:limpiaNom(s.p?s.p.split("/").pop():(raiz(s.r)||{nombre:""}).nombre)}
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
    ${sueltasAntes?`<p class="hint">Los archivos sueltos de antes hay que volver a elegirlos: el navegador no los recuerda.</p>`:""}
    ${PUEDE_CARPETAS?`<p class="hint">También puedes arrastrar la carpeta a esta ventana.</p>`:`<p class="hint">El navegador hablará de «subir» o «cargar» los archivos: es su forma de decirlo, no se envía nada. Con Chrome o Edge en el ordenador, la app además recuerda la carpeta.</p>`}</main>`;
    return;
  }
  if(a.className!=="mesa"){
    a.className="mesa";V.nodos.clear();
    a.innerHTML=`<header class="arr">
      <button class="btn ico solo-m" id="cajon" aria-expanded="false" aria-controls="lado" aria-label="Carpetas">${IC.carpeta}</button>
      <div class="campo muestra"><label class="sr" for="tx">Texto de muestra</label><input type="text" id="tx" value="${esc(PREF.texto)}" placeholder="Escribe tu texto" autocomplete="off" spellcheck="false">
        <label class="sr" for="tx-m">Textos preparados</label><select id="tx-m"><option value="" disabled selected>Textos</option>${TEXTOS.map((t,i)=>`<option value="${i}">${esc(t[0])}</option>`).join("")}</select></div>
      <div class="tam"><label for="tam">Tamaño</label><input type="range" id="tam" min="18" max="120" value="${PREF.tam}"><output for="tam" id="tam-v">${PREF.tam}</output></div>
      <button class="btn ico" id="aj" aria-label="Ajustes">${IC.ajustes}</button></header>
    <nav id="lado" aria-label="Carpetas y favoritas"></nav>
    <main><div class="barra"><div class="tit"><h1 id="titulo"></h1><p id="cuenta" role="status"></p><p id="avisa-a" class="hint" hidden></p></div>
      <button class="btn" id="rep">${IC.ojo}Repasar</button><button class="btn ico solo-m" id="plega" aria-expanded="false" aria-controls="utiles" aria-label="Buscar, filtrar y más">${IC.buscar}</button>
      <div id="utiles"><div class="campo"><label class="sr" for="q">Buscar por nombre, autor, carpeta o nota</label>${IC.buscar}<input type="search" id="q" value="${esc(ui.q)}" placeholder="Buscar nombre, autor…" autocomplete="off" spellcheck="false"></div>
      <button class="btn" id="fil"></button><button class="tog" id="fam" aria-pressed="${PREF.fam}">Por familias</button>
      <div class="vsw" role="group" aria-label="Forma de verlas"><button data-vista="cuad" aria-pressed="${PREF.vista==="cuad"}" aria-label="Cuadrícula">${IC.cuad}</button><button data-vista="lista" aria-pressed="${PREF.vista==="lista"}" aria-label="Lista">${IC.lista}</button></div><button class="btn ico" id="mas" aria-label="Más cosas que hacer con estas tipografías">${IC.puntos}</button></div></div>
      <div id="lista" tabindex="0" role="region" aria-label="Tipografías"><div id="nada" hidden></div><div id="pliego" role="list" aria-label="Tipografías"></div></div><button class="btn" id="az" hidden><b>A</b><span class="sr">, ir a otra letra</span></button><div id="bandeja" hidden></div></main>`;
    $("#lista").addEventListener("scroll",()=>{cancelAnimationFrame(V.raf);V.raf=requestAnimationFrame(()=>pintaLista())},{passive:true});
    let wA=0;new ResizeObserver(()=>{const x=$("#lista");if(!x)return;const w=x.clientWidth;pintaLista(w!==wA);wA=w}).observe($("#lista"));
  }
  pintaLado();pintaTodo();marcaNueva();if(ui.q||nFil())plegado(false);
}
const plegado=si=>{const m=$(".mesa main");if(m){m.classList.toggle("abierto",!si);$("#plega").setAttribute("aria-expanded",!si)}};
/* ----- Al volver, todo como estaba: carpeta o lista, búsqueda, filtros, comparar y altura (búsqueda y filtros, solo si fue hace menos de 12 horas) ----- */
let SITIO=store.get(KEY+".sitio",null),ANCLA=null,tFichasPend=true;
if(!SITIO||typeof SITIO!=="object"||!SITIO.sel)SITIO=null;
const sueltasAntes=!!(SITIO&&SITIO.sueltas);
function guardaSitio(){
  if(!abiertas().length||SITIO)return;const l=$("#lista"),it=l&&l.scrollTop>V.alto/2&&ITEMS[Math.floor(l.scrollTop/V.alto)*V.cols],fil={};for(const k of ["esp","flor","var","vers","est","ext"])fil[k]=FIL[k];
  store.set(KEY+".sitio",{t:Date.now(),sel:ui.sel,q:ui.q,fil,abre:[...ui.abre].slice(-200),fijas:FIJAS.map(x=>x.rep.k),y:it?it.rep.k:null,sueltas:RAICES.some(r=>r.sueltas)});
}
addEventListener("pagehide",guardaSitio);document.addEventListener("visibilitychange",()=>{if(document.hidden)guardaSitio()});
function ponSitio(){
  const s=SITIO;if(!s)return;const x=s.sel;if(x.t==="dir"&&!(raiz(x.r)&&raiz(x.r).abierta)){if(RAICES.some(r=>r.id===x.r))return;s.sel={t:"todas"}}
  if(x.t==="lista"&&!LISTAS.has(x.id))s.sel={t:"todas"};SITIO=null;ui.sel=s.sel;(s.abre||[]).forEach(k=>ui.abre.add(k));
  if(Date.now()-s.t<432e5){ui.q=typeof s.q==="string"?s.q:"";Object.assign(FIL,s.fil||{});if($("#q"))$("#q").value=ui.q}
  (s.fijas||[]).slice(0,4).forEach(k=>{const f=FUENTES.find(y=>y.k===k);if(f&&!FIJAS.some(y=>y.rep===f)){const todos=PREF.fam?FUENTES.filter(y=>y.clave===f.clave):[f];FIJAS.push({k:PREF.fam?f.clave:claveUna(f),todos,rep:f,estilos:PREF.fam?new Set(todos.map(claveUna)).size:1})}});ANCLA=s.y||null;
}
function ponAncla(){const k=ANCLA,l=$("#lista");ANCLA=null;if(!k||!l)return;const i=ITEMS.findIndex(it=>it.todos.some(f=>f.k===k));if(i>0){l.scrollTop=Math.floor(i/V.cols)*V.alto+12;pintaLista()}}
function pintaTodo(arriba){
  if(!$("#lista"))return;if(ui.sel.t==="lista"&&!LISTAS.has(ui.sel.id))ui.sel={t:"todas"};if(arriba){$("#lista").scrollTop=0;if(fichasNuevas)ordena()}
  const n=filtra(),cont=abiertas().find(r=>r.contando!=null),nf=nFil();$("#titulo").textContent=titulo();
  $("#cuenta").textContent=cont&&!n?`Buscando tipografías… ${num(cont.contando)}`:(PREF.fam?varios(ITEMS.length,"familia","familias"):varios(ITEMS.length,"tipografía","tipografías"))+` · ${varios(n,"archivo","archivos")}`+(cont?" · comprobando si hay cambios…":"")+(FIL.sin?` · ${num(FIL.sin)} sin leer aún`:"");
  const av=$("#avisa-a");av.hidden=!(ui.q&&ui.sinAutor);if(!av.hidden)av.textContent=`El autor solo se busca en las ya leídas: aquí faltan ${num(ui.sinAutor)}.`;
  $("#fil").innerHTML=`${IC.filtro}Filtros${nf?` (${nf})`:""}`;$("#fil").classList.toggle("puesto",nf>0);$("#rep").disabled=!ITEMS.length;
  const v=$("#nada");v.hidden=ITEMS.length>0||!!cont;$("#pliego").hidden=!ITEMS.length;
  if(!v.hidden)v.innerHTML=nf?`<p>Ninguna cumple esos filtros${FIL.sin?`, pero ${varios(FIL.sin,"familia está","familias están")} sin leer`:""}.</p><button class="btn" data-h="sinFiltros">Quitar los filtros</button>${FIL.sin?`<button class="btn" data-h="fichar">Leer esta carpeta</button>`:""}`
    :ui.q?`<p>Ninguna tipografía responde a «${esc(ui.q)}» aquí.</p>${ui.sel.t!=="todas"?`<button class="btn" id="q-todas">Buscar en todas</button>`:""}`
    :ui.sel.t==="lista"?`<p>Esta lista está vacía. ${ui.sel.id==="fav"?"Toca la estrella de una tipografía para guardarla aquí.":"Abre una tipografía y elige esta lista en «Listas»."}</p>`:ui.sel.t==="desc"?`<p>No has descartado ninguna.</p>`:ui.sel.t==="nuevas"?`<p>No hay nada nuevo.</p>`:`<p>En esta carpeta no hay tipografías que se puedan mostrar.</p>`;
  pintaLista(true);pintaBandeja();
}
/* ===================== FICHA ===================== */
const etiqHTML=(it)=>{const p=propias(it),c=deCarpeta(it);return `${[...c].filter(e=>!p.has(e)).map(e=>`<span class="etq" title="Viene del nombre de la carpeta">${esc(e)}<span class="sr"> (de la carpeta)</span></span>`).join("")}${[...p].map(e=>`<button class="etq" data-h="quitaEt" data-v="${esc(e)}" aria-label="Quitar la etiqueta ${esc(e)}">${esc(e)} ${IC.equis}</button>`).join("")}`};
const listasHTML=it=>[...LISTAS].map(([id,n])=>`<button class="tog" data-h="enLista" data-v="${esc(id)}" aria-pressed="${enLista(it,id)}">${esc(n)}</button>`).join("")+`<button class="btn" data-h="listaNueva">${IC.mas}Nueva lista</button>`;
function verFicha(i,j){
  const it=ITEMS[i];if(!it)return;const vistos=new Map();
  it.todos.forEach(f=>{const k=claveUna(f),o=vistos.get(k);if(!o||(ORD_EXT[f.ext]||0)<(ORD_EXT[o.ext]||0))vistos.set(k,f)});
  const est=[...vistos.values()],f=j!=null?FUENTES.find(x=>x.id===j)||it.rep:it.rep,ex=extrasDe(it);
  openSheet(esc(it.rep.fam),`<div id="fi"></div>
    ${est.length>1?`<h3 id="est-t">Estilos (${num(est.length)})</h3><ul class="estilos${est.length>6?" corta":""}" id="estilos">${est.slice(0,120).map(x=>`<li><button data-est="${x.id}" aria-pressed="${x.id===f.id}"><span class="mu" aria-hidden="true"></span><span class="det">${esc(x.leg)}</span></button></li>`).join("")}</ul>${est.length>6?`<button class="btn" data-h="masEstilos">Ver los ${num(est.length)} estilos</button>`:""}`:""}
    <h3>Listas, etiquetas y nota</h3><div class="tgs" id="fi-l">${listasHTML(it)}</div><div class="tgs" id="fi-e">${etiqHTML(it)}</div>
    <div class="dos"><div><label for="et-n">Añadir una etiqueta</label><div class="campo"><input type="text" id="et-n" list="et-l" maxlength="40" autocomplete="off"><button class="btn" data-h="ponEt">Añadir</button></div><datalist id="et-l">${Object.keys(cuentas().e).map(e=>`<option value="${esc(e)}">`).join("")}</datalist></div>
    <div><label for="nota">Nota</label><textarea id="nota" rows="2" maxlength="600">${esc(notaDe(it))}</textarea></div></div>
    <div id="fi-b"></div>
    ${ex.img.length?`<h3>Muestras del autor (${num(ex.img.length)})</h3><div class="carteles">${ex.img.slice(0,12).map((p,n)=>`<button class="cartel" data-h="cartel" data-v="${n}" aria-label="Ver en grande ${esc(p.split("/").pop())}"><img alt="" data-cartel="${n}"></button>`).join("")}</div>`:""}
    ${ex.doc.length?`<h3>Licencia e instrucciones</h3><div class="tgs">${ex.doc.slice(0,8).map((p,n)=>`<button class="btn" data-h="docu" data-v="${n}">${IC.papel}${esc(p.split("/").pop())}</button>`).join("")}</div>`:""}
    <div id="fi-d"></div>`,
    `<div class="acciones tres"><button class="btn" id="fi-ant"${i?"":" disabled"}>${IC.izq}Anterior</button><button class="btn est2" id="fi-fav" aria-pressed="${esFav(it)}">${IC.estrella}Favorita</button><button class="btn" id="fi-sig"${i<ITEMS.length-1?"":" disabled"}>Siguiente${IC.chev}</button></div>`,"ancha");if(hoja._de&&(hoja._de.k||!hoja._de.id)){hoja._de.k=it.rep.k;hoja._de.que=".ver"}
  ficha={i,it,f,ex,ras:new Set(RASGOS_DE_SERIE),ejes:{},signos:0};pintaFicha();
  const raizOb=$(".sheet-body"),ob=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;ob.unobserve(t);
    if(t.dataset.cartel){ponCartel(t,it,ex.img[+t.dataset.cartel]);return}
    const x=FUENTES.find(y=>y.id===+t.dataset.est),m=t.querySelector(".mu");
    x&&pide(x,c=>{if(c.estado==="lista")encaja(m,textoDe(it.rep.fam,c.info),c.css,c.info,32,54);else if(c.estado==="mal")m.textContent="No se puede mostrar"},()=>m.isConnected)}),{root:raizOb});
  hoja.querySelectorAll("[data-est],[data-cartel]").forEach(b=>ob.observe(b));
}
const cssRas=(disp,ras)=>[...disp||[]].map(t=>`"${t}" ${ras.has(t)?1:0}`).join(",")||"normal";
function estiloFi(){const e=Object.entries(ficha.ejes).map(([t,v])=>`"${t}" ${v}`).join(",");hoja.querySelectorAll(".f").forEach(x=>{if(!x.dataset.solo)x.style.fontFeatureSettings=cssRas(ficha.disp,ficha.ras);x.style.fontVariationSettings=e||"normal"})}
const nomRas=r=>RASGOS[r]||"Variante "+(+r.slice(2));
function pintaFicha(){
  const F=ficha,f=F.f,q=$("#fi"),q2=$("#fi-b"),q3=$("#fi-d");
  pide(f,c=>{
    if(ficha!==F||F.f!==f||!q.isConnected)return;
    if(c.estado==="mal"){q.innerHTML=`<p class="aviso">${esc(c.error)}. Puede estar dañado o ser de un formato antiguo.</p>`;q2.innerHTML="";q3.innerHTML=datos(f,c);tamanos(f);return}
    if(c.estado!=="lista"){q.innerHTML=`<p class="hint">${c.lento?"Trayéndola de la nube…":"Cargando…"}</p>`;q2.innerHTML=q3.innerHTML="";return}
    const R=c.info&&c.info.letras,pl=PREF.texto.trim()||f.fam,ad=deAdornos(pl,c.info),t=ad||pl,s=x=>muestra(x,c.info),falt=R?faltan(R,CASTELLANO):null,dec=F.disp=c.info?c.info.rasgos:[],otros=dec.filter(r=>!RASGOS_DE_SERIE.includes(r)&&!["case","ordn","frac","tnum","pnum","lnum"].includes(r));
    F.R=R;F.alf=alfabetoDe(R);q.innerHTML=`<p class="f enorme">${s(t)}</p>
      <p class="castella">${F.alf?`Es una tipografía de alfabeto ${F.alf[0]}: no tiene letras latinas.`:ad?"Es una fuente de adornos o símbolos: estos son algunos de sus signos.":falt===null?"":falt.length===0?"✓ Tiene eñes, tildes, ¿ y ¡":`⚠ Le falta para el castellano: <b>${falt.map(esc).join(" ")}</b>`}</p>
      <div class="acciones izq"><button class="btn" data-h="fijaFicha">${IC.compara}<span>${estaFija(F.it)?"Quitar de comparar":"Comparar"}</span></button><button class="btn" data-h="lienzo">${IC.pluma}Lienzo</button><button class="btn" data-h="bajaFicha">${IC.baja}Descargar</button><button class="btn" data-h="descartaFicha">${IC.quita}<span>${descartada(F.it)?"Recuperar":"Descartar"}</span></button></div>`;
    q2.innerHTML=`${dec.length?`<h3>Adornos y variantes</h3><div class="tgs">${dec.map(r=>`<button class="tog" data-ras="${r}" aria-pressed="${F.ras.has(r)}">${nomRas(r)}</button>`).join("")}</div>`:""}
      ${otros.length&&!ad?`<details class="mas"><summary>El alfabeto con cada adorno</summary>${otros.map(r=>`<p class="hint">${nomRas(r)}</p><p class="f abc med" data-solo="1" style='font-feature-settings:"${r}" 1'>${s("ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz")}</p>`).join("")}</details>`:""}
      ${c.info&&c.info.ejes.length?`<h3>Ajustes de la fuente variable</h3>${c.info.ejes.map(e=>`<div class="tam eje"><label for="ej-${esc(e.tag.trim())}">${esc(EJES[e.tag]||e.tag)}</label><input type="range" id="ej-${esc(e.tag.trim())}" data-eje="${esc(e.tag)}" min="${e.min}" max="${e.max}" step="${(e.max-e.min)>20?1:.01}" value="${e.def}"><output for="ej-${esc(e.tag.trim())}">${dec2(e.def)}</output></div>`).join("")}`:""}
      <div class="tamanos">${[48,30,20,14].map(z=>`<div><i>${z}</i><p class="f" style="font-size:${z}px">${s(t)}</p></div>`).join("")}</div>
      ${ad?"":`<h3>Letras y números</h3><p class="f abc">${s("ABCDEFGHIJKLMNÑOPQRSTUVWXYZ")}<br>${s("abcdefghijklmnñopqrstuvwxyz")}<br>${s("0123456789")}<br>${s("ÁÉÍÓÚÜ áéíóúü ¿? ¡! « » & @ € % ( ) — ; :")}</p>
      ${R&&faltan(R,"ABCñáéíóú¿¡«»€").length?`<p class="hint">Lo recuadrado no está en esta tipografía: se ve con otra letra.</p>`:""}`}
      ${R?`<details class="mas" id="d-sg"${ad?" open":""}><summary>Todos los signos</summary><p class="hint">Toca uno para copiarlo.</p><div class="signos f"></div><button class="btn" data-h="masSignos">Ver más signos</button></details>`:""}`;
    q3.innerHTML=datos(f,c);hoja.querySelectorAll(".f").forEach(x=>x.style.fontFamily=`"${c.css}"`);estiloFi();
    const e=q.querySelector(".enorme");CV.font=`100px "${c.css}"`;const m=CV.measureText(t);e.style.lineHeight=Math.min(3,Math.max(1.3,(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/100*1.12)).toFixed(2);e.style.paddingLeft=Math.max(.05,m.actualBoundingBoxLeft/100+.03).toFixed(2)+"em";
    F.signos=0;const d=$("#d-sg");if(d){if(d.open)ACC.masSignos();d.addEventListener("toggle",()=>{if(d.open&&!F.signos)ACC.masSignos()})}tamanos(f);
  },()=>ficha===F);
}
const copiasDe=f=>ORDEN.filter(x=>claveUna(x)===claveUna(f));
function datos(f,c){
  const n=c.info&&c.info.nombres||{},cop=copiasDe(f),d=(a,b)=>b?`<dt>${a}</dt><dd>${esc(b.length>400?b.slice(0,400)+"…":b)}</dd>`:"";
  return `<h3>Datos</h3><dl>${d("Nombre",n[4]||[n[16]||n[1],n[17]||n[2]].filter(Boolean).join(" "))}${d("Estilo",f.leg)}${d("Autor",n[9])}${d("Fundición",n[8])}${d("Derechos",n[0])}${d("Licencia",n[13])}${d("Formato",[f.ext.toUpperCase(),c.info&&c.info.tipo,c.bytes&&kb(c.bytes)].filter(Boolean).join(" · "))}${d("Signos",c.info&&c.info.glifos?num(c.info.glifos):"")}</dl>
    <h3>${cop.length>1?`Dónde está (${num(cop.length)} archivos)`:"Dónde está"}</h3><ul class="rutas">${cop.slice(0,30).map(x=>`<li><span>${esc(x.k.replace("!/","/").split("/").join(" › "))} <small data-tam="${x.id}"></small></span>${x!==f?`<button class="btn" data-otra="${x.id}" aria-label="Ver ${esc(x.n)}">Ver</button>`:""}<button class="btn" data-ruta="${esc(x.k)}" aria-label="Copiar la ruta de ${esc(x.n)}">${IC.copiar}</button></li>`).join("")}</ul>`;
}
const kb=b=>num(Math.max(1,Math.round(b/1024)))+" KB";
// Dos archivos con el mismo nombre pueden ser distintos: se dice con el tamaño (no hace falta descargarlos)
async function tamanos(f){
  const l=copiasDe(f).slice(0,30);if(l.length<2)return;let base=null;try{base=(await archivo(f)).size}catch(e){}
  for(const x of l){const e=hoja.querySelector(`[data-tam="${x.id}"]`);if(!e)return;try{const t=(await archivo(x)).size;e.textContent=x===f?`· ${kb(t)}, la que estás viendo`:x.ext!==f.ext?`· ${kb(t)}, otro formato`:t===base?`· ${kb(t)}, copia igual`:`· ${kb(t)}, versión distinta`}catch(z){}}
}

/* ===================== EVENTOS ===================== */
let tq=0;
const dec2=n=>String(+(+n).toFixed(2)).replace(".",",");
const ACC={}; // acciones de los botones con data-h
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.h)return ACC[d.h](d.v,b);
  if(d.ver!=null)return verFicha(+d.ver);
  if(d.fija!=null){fija(ITEMS[+d.fija]);return}
  if(d.fav!=null){const it=ITEMS[+d.fav];cambiaFav(it);b.setAttribute("aria-pressed",esFav(it));if(ui.sel.t==="lista"&&ui.sel.id==="fav"&&!esFav(it)){pintaTodo();toast("Quitada de favoritas",{label:"Deshacer",fn(){ponLista(it,"fav",1);cuentaListas();pintaTodo()}})}return}
  if(d.sel||d.dir!=null){if(d.sel)ui.sel=JSON.parse(d.sel);else{const i=d.dir.indexOf("/");ui.sel={t:"dir",r:d.dir.slice(0,i),p:d.dir.slice(i+1)};ui.abre.add(d.dir)}
    pintaTodo(true);pintaLado();const a=$('#lado [aria-current]');if(matchMedia("(max-width:899px)").matches)cajon(false);else a&&a.focus();return}
  if(d.abre){ui.abre.has(d.abre)?ui.abre.delete(d.abre):ui.abre.add(d.abre);pintaLado();const x=document.querySelector(`[data-abre="${CSS.escape(d.abre)}"]`);x&&x.focus();return}
  if(d.reabre)return reabre(raiz(d.reabre));
  if(d.vista){PREF.vista=d.vista;savePref();document.querySelectorAll("[data-vista]").forEach(x=>x.setAttribute("aria-pressed",x===b));$("#lista").scrollTop=0;return pintaLista(true)}
  if(d.est||d.otra){ficha.f=FUENTES.find(x=>x.id===+(d.est||d.otra));ficha.ejes={};hoja.querySelectorAll("[data-est]").forEach(x=>x.setAttribute("aria-pressed",x===b));pintaFicha();$(".sheet-body").scrollTop=0;return}
  if(d.ras){ficha.ras.has(d.ras)?ficha.ras.delete(d.ras):ficha.ras.add(d.ras);b.setAttribute("aria-pressed",ficha.ras.has(d.ras));return estiloFi()}
  if(d.ruta)return copia(d.ruta,"Ruta copiada");
  if(d.fsz||d.themeSet){if(d.fsz)PREF.fs=d.fsz;else PREF.theme=d.themeSet;savePref();applyLook();b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));return pintaLista(true)}
  switch(b.id){
    case"otra":return abreCarpeta();case"sueltas":return $("#in-files").click();case"aj":return verAjustes();case"cajon":return cajon(!ui.cajon);
    case"plega":return plegado($(".mesa main").classList.contains("abierto"));case"set-ya":return recarga();
    case"fam":PREF.fam=!PREF.fam;savePref();b.setAttribute("aria-pressed",PREF.fam);return pintaTodo(true);
    case"rep":return repasa();case"fil":return verFiltros();case"mas":return verMas();case"az":return verLetras();
    case"q-todas":ui.sel={t:"todas"};pintaLado();return pintaTodo(true);
    case"fi-ant":return pasa(-1);case"fi-sig":return pasa(1);
    case"fi-fav":{const it=ficha.it;cambiaFav(it);refrescaFicha();return}
    case"privacy":return desdeAj(verPrivacidad);case"set-nov":return desdeAj(()=>verNovedades());case"set-install":return desdeAj(openInstall);case"inst-now":return installNow();
    case"set-upd":{const m=$("#upd-msg");m.textContent="Buscando…";const v=await buscarVersion(true);m.textContent=v===null?"No se ha podido comprobar. ¿Hay conexión?":verCmp(v,VERSION)>0?`Hay una versión nueva (${v}). Toca «Actualizar ahora».`:"✓ Tienes la última versión.";return}
    case"inst-copy":return copia(location.origin+location.pathname,"Enlace copiado");
  }
});
function refrescaFicha(){if(!ficha)return;const it=ficha.it;$("#fi-fav").setAttribute("aria-pressed",esFav(it));$("#fi-l").innerHTML=listasHTML(it);$("#fi-e").innerHTML=etiqHTML(it);ficha.toca=true;const s=document.querySelector(`.caja [data-fav="${ficha.i}"]`);s&&s.setAttribute("aria-pressed",esFav(it));hoja._al=()=>{pintaLado();pintaTodo()}}
function pasa(n){if(!ficha)return;const i=ficha.i+n,id=document.activeElement&&document.activeElement.id,al=hoja._al;if(!ITEMS[i])return;hoja._al=null;verFicha(i);hoja._al=al;const l=$("#lista");l.scrollTop=Math.max(0,Math.floor(i/V.cols)*V.alto-l.clientHeight/3);const b=id&&document.getElementById(id);b&&!b.disabled&&b.focus()}
function cajon(si){ui.cajon=si;document.body.classList.toggle("cajon",si);const c=$("#cajon");c.setAttribute("aria-expanded",si);if(!si){c.focus();pintaLista()}}
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="q"){clearTimeout(tq);tq=setTimeout(()=>{ui.q=t.value.trim();pintaTodo(true)},180)}
  else if(t.id==="tx"||t.id==="tx2"){PREF.texto=t.value.slice(0,200);savePref();if(t.id==="tx2"){$("#tx").value=PREF.texto;pintaComparar()}clearTimeout(tq);tq=setTimeout(()=>pintaLista(true),80)}
  else if(t.id==="nota"){const it=ficha.it;ponNota(it,t.value.trim());ficha.toca=true;hoja._al=()=>{ponNota(it,t.value.trim());pintaLado();pintaTodo()}}
  else if(t.id==="tam"){const l=$("#lista"),i=Math.floor(l.scrollTop/V.alto)*V.cols;PREF.tam=+t.value;$("#tam-v").value=t.value;applyTam();mide();l.scrollTop=Math.floor(i/V.cols)*V.alto;pintaLista(true)}
  else if(t.dataset.eje){ficha.ejes[t.dataset.eje]=+t.value;t.nextElementSibling.value=dec2(t.value);estiloFi()}
  else if(t.dataset.lz)cambiaLienzo(t)});
document.addEventListener("change",e=>{const t=e.target;
  if(t.id==="tam")savePref();
  else if(t.id==="tx-m"){PREF.texto=TEXTOS[+t.value][1];$("#tx").value=PREF.texto;t.value="";savePref();pintaLista(true)}
  else if(t.id==="in-dir"||t.id==="in-files"){if(t.files.length)deArchivos(t.files);t.value=""}
  else if(t.id==="fil-ext"){FIL.ext=t.value;pintaTodo(true)}
  else if(t.id==="in-copia"){if(t.files[0]){traeCopia(t.files[0])}t.value=""}});
document.addEventListener("keydown",e=>{const campo=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
  if(REP&&!campo&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&teclaRepaso(e))return;
  if(ficha&&(e.key==="ArrowLeft"||e.key==="ArrowRight")&&!campo){e.preventDefault();pasa(e.key==="ArrowLeft"?-1:1)}
  else if(e.key==="Enter"&&e.target.id==="et-n"){e.preventDefault();ACC.ponEt()}
  else if(e.key==="Enter"&&e.target.id==="nl-n"){e.preventDefault();hoja.querySelector("[data-si]").click()}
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

