/* Tipografías · repasar, comparar, lienzo, catálogo, filtros, informe de copias y zip.
   © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const boton=(h,i,t,v)=>`<button class="btn" data-h="${h}"${v!=null?` data-v="${esc(v)}"`:""}>${i||""}${t}</button>`;
const opcion=(h,i,t,sub,v)=>`<button class="opc" data-h="${h}"${v!=null?` data-v="${esc(v)}"`:""}>${i}<span><b>${t}</b> <span class="det">${sub}</span></span></button>`;
const nombreArch=s=>s.replace(/[\\/:*?"<>|]+/g,"-").trim().slice(0,80)||"tipografias";
const baja=download; // un Blob ya hecho o un texto
// Trabajo largo en una ventana, con avance y «Parar»
let parar=false;
function avance(tit,txt){parar=false;openSheet(tit,`<p>${txt}</p><progress id="av" max="1" value="0" aria-label="Avance"></progress><p class="hint" id="av-t" role="status">Empezando…</p>`,`<button class="btn block" data-h="para">Parar</button>`);hoja._al=()=>{parar=true};let u=0;return (h,t,x)=>{const a=$("#av");if(!a||Date.now()-u<250&&h<t)return;u=Date.now();a.max=t||1;a.value=h;$("#av-t").textContent=`${num(h)} de ${num(t)}${x||""}`}}
ACC.para=()=>{parar=true;closeSheet()};

/* ===================== LISTAS Y ETIQUETAS ===================== */
function pideNombre(tit,val,ok,fn){
  const vuelve=ficha?{i:ficha.i}:null;
  openSheet(tit,`<label for="nl-n">Nombre</label><div class="campo"><input type="text" id="nl-n" maxlength="40" value="${esc(val)}" autocomplete="off"></div><p class="hint" id="nl-e" role="alert"></p>`,`<button class="btn primary block" data-si>${ok}</button>`);
  hoja.querySelector("[data-si]").onclick=()=>{const n=$("#nl-n").value.trim();if(!n){$("#nl-e").textContent="Escribe un nombre.";$("#nl-n").focus();return}if([...LISTAS.values()].some(x=>llano(x)===llano(n)&&x!==val)){$("#nl-e").textContent="Ya tienes una lista con ese nombre.";return}fn(n);closeSheet();pintaLado();pintaTodo();if(vuelve&&ITEMS[vuelve.i])verFicha(vuelve.i)};
  $("#nl-n").focus();
}
ACC.listaNueva=()=>{const it=ficha&&ficha.it;pideNombre("Nueva lista","","Crear lista",n=>{const id=nuevaLista(n);if(it)ponLista(it,id,1);toast(it?`Guardada en «${n}»`:`Lista «${n}» creada`)})};
ACC.listaNombre=()=>{const id=ui.sel.id;pideNombre("Cambiar el nombre",LISTAS.get(id),"Guardar",n=>apuntaDato("","lista:"+id,n))};
ACC.listaBorra=()=>{const id=ui.sel.id,n=LISTAS.get(id);closeSheet();borraLista(id);ui.sel={t:"todas"};pintaTodo(true);pintaLado();toast(`Lista «${n}» borrada. Se puede recuperar en Ajustes.`,{label:"Deshacer",fn(){recuperaLista(id);ui.sel={t:"lista",id};pintaTodo(true);pintaLado()}})};
ACC.listaVuelve=id=>{const n=BORRADAS.get(id);recuperaLista(id);closeSheet();ui.sel={t:"lista",id};if($("#lista")){pintaTodo(true);pintaLado()}toast(`Lista «${n}» recuperada`)};
ACC.masEstilos=(v,b)=>{const l=$("#estilos");l.classList.remove("corta");b.hidden=true;const x=l.children[6];x&&x.firstChild.focus()};
ACC.enLista=(id,b)=>{const it=ficha.it;ponLista(it,id,!enLista(it,id));refrescaFicha();const x=hoja.querySelector(`[data-h="enLista"][data-v="${CSS.escape(id)}"]`);x&&x.focus()};
ACC.ponEt=()=>{const i=$("#et-n"),v=i.value.trim().replace(/\s+/g," ");if(!v){i.focus();return}const igual=Object.keys(cuentas().e).find(e=>llano(e)===llano(v))||v[0].toUpperCase()+v.slice(1);ponEtiqueta(ficha.it,igual,1);i.value="";refrescaFicha();i.focus()};
ACC.quitaEt=v=>{ponEtiqueta(ficha.it,v,0);refrescaFicha();$("#et-n").focus()};
ACC.descartaFicha=(v,b)=>{const it=ficha.it,s=!descartada(it);ponDescarte(it,s);b.querySelector("span").textContent=s?"Recuperar":"Descartar";refrescaFicha();toast(s?"Descartada: ya no saldrá en la lista":"Recuperada")};
ACC.copiaDatos=()=>{download("tipografias-listas-y-notas.json",JSON.stringify({app:KEY,v:3,fecha:Date.now(),plano:PLANO}),"application/json");apuntaCopia();ajRefresca();toast("Copia descargada")};
ACC.pideCopia=()=>$("#in-copia").click();
ACC.refr=id=>{closeSheet();refresca(raiz(id))};ACC.olvida=id=>{closeSheet();olvida(raiz(id))};
const pidePermiso=async r=>{try{return await r.handle.requestPermission({mode:"readwrite"})==="granted"}catch(e){return false}};
ACC.sync=async id=>{const r=raiz(id);
  if(r.sync){r.sync=false;r.sinPermiso=false;DB.pon(r);ajRefresca();toast("Ya no se guarda en la carpeta. Lo guardado hasta ahora sigue ahí.");return}
  if(!await pidePermiso(r)){toast("Sin tu permiso no se puede escribir en la carpeta");return}
  r.sync=true;DB.pon(r);await leeCarpeta(r);const bien=await escribeCarpeta(r);ajRefresca();toast(bien?"Listas y notas guardadas en la carpeta":"No se ha podido escribir en la carpeta")};
ACC.daPermiso=async id=>{const r=raiz(id);if(!await pidePermiso(r)){toast("Sin tu permiso no se puede escribir en la carpeta");return}await leeCarpeta(r);const bien=await escribeCarpeta(r);ajRefresca();toast(bien?"Listas y notas guardadas en la carpeta":"No se ha podido escribir en la carpeta")};

/* ===================== IR A UNA LETRA, FILTROS Y MÁS ===================== */
function verLetras(){
  const hay=new Map();ITEMS.forEach((it,i)=>{const l=letraDe(it);if(!hay.has(l))hay.set(l,i)});
  openSheet("Ir a la letra",`<div class="abece">${[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ#"].map(l=>`<button class="btn" data-h="letra" data-v="${hay.get(l)??""}"${hay.has(l)?"":" disabled"}${l==="#"?' aria-label="Números y signos"':""}>${l}</button>`).join("")}</div>`,"");
}
ACC.letra=i=>{closeSheet();const l=$("#lista");l.scrollTop=Math.floor(+i/V.cols)*V.alto+(+i?12:0);pintaLista();l.focus()};
const sinLeer=()=>{const m=new Map();for(const it of ITEMS)for(const f of it.todos)if(!f.fi){const k=claveUna(f),o=m.get(k);if(!o||(ORD_EXT[f.ext]||0)<(ORD_EXT[o.ext]||0))m.set(k,f)}else m.set(claveUna(f),null);return [...m.values()].filter(Boolean)};
function conTodo(fn){const g={...FIL};Object.assign(FIL,{esp:0,flor:0,var:0,vers:0,est:0});filtra();const r=fn();Object.assign(FIL,g);filtra();return r}
function verFiltros(){
  const n=conTodo(()=>sinLeer().length);
  openSheet("Filtros",`<div class="tgs">${FILTROS.map(f=>`<button class="tog" data-h="filtro" data-v="${f[0]}" aria-pressed="${!!FIL[f[0]]}">${f[1]}</button>`).join("")}<button class="tog" data-h="filtro" data-v="est" aria-pressed="${!!FIL.est}">Con 4 estilos o más</button></div>
    <label for="fil-ext">Formato</label><div class="campo"><select id="fil-ext"><option value="">Todos</option>${["otf","ttf","woff","woff2"].map(e=>`<option value="${e}"${FIL.ext===e?" selected":""}>.${e}</option>`).join("")}</select></div>
    ${n?`<div class="aviso"><p>Para saber si una tipografía tiene eñes, florituras o variantes hay que abrirla una vez. Aquí quedan <b>${num(n)}</b> sin abrir, y esas no salen al filtrar.</p>${boton("fichar",IC.ojo,"Leer estas "+num(n))}<p class="hint">Se hace una sola vez. Las que estén solo en OneDrive o iCloud se descargan a este ordenador: mejor carpeta a carpeta.</p></div>`:`<p class="hint">✓ Todas las de este apartado están leídas.</p>`}`,
    `<div class="acciones">${boton("sinFiltros","","Quitar filtros")}<button class="btn primary" data-close>Ver resultados</button></div>`);
}
ACC.filtro=(k,b)=>{FIL[k]=FIL[k]?0:1;b.setAttribute("aria-pressed",!!FIL[k]);pintaTodo(true)};
ACC.sinFiltros=()=>{Object.assign(FIL,{esp:0,flor:0,var:0,vers:0,est:0,ext:""});closeSheet();pintaTodo(true)};
ACC.fichar=async()=>{
  const l=conTodo(sinLeer),di=avance("Leyendo tipografías","Se guarda qué signos, adornos y autor tiene cada una. Puedes parar cuando quieras: lo leído se conserva.");let malas=0;const p={v:false};hoja._al=()=>{p.v=true};
  const h=await porTandas(l,6,async f=>{try{const a=await archivo(f);let b=await a.arrayBuffer();try{b=await aSuelta(b)}catch(e){}let info=null;try{info=analiza(b)}catch(e){}apuntaFicha(f,info,a.size)}catch(e){malas++}},di,()=>p.v);
  guardaFichas();const fin=!p.v;hoja._al=null;if(fin)closeSheet();ordena();pintaLado();pintaTodo();toast(`${varios(h-malas,"tipografía leída","tipografías leídas")}${malas?`; ${num(malas)} no se han podido abrir`:""}`);
};
function verMas(){
  const n=ITEMS.length,s=ui.sel,zs=abiertas().reduce((a,r)=>a+(r.zips||[]).length,0),fam=PREF.fam?varios(n,"familia","familias"):varios(n,"tipografía","tipografías");
  openSheet(`Con «${esc(titulo())}»`,`${n?opcion("bajaLista",IC.baja,"Descargar en un zip",`${fam}, para instalarlas o llevarlas a otro aparato`)+opcion("catalogo",IC.imprime,"Catálogo para imprimir o guardar en PDF",`${fam} con el texto que tengas escrito`):""}
    ${opcion("informe",IC.copiar,"Informe de copias","De lo que hay en este apartado, qué está repetido y cuánto ocupa. No borra nada")}
    ${zs?opcion("verZips",IC.carpeta,"Mirar dentro de los .zip",`${varios(zs,"archivo comprimido","archivos comprimidos")} en tus carpetas`):""}
    ${s.t==="nuevas"?opcion("yaVistas",IC.ojo,"Marcar como vistas","Vacía el apartado «Nuevas»"):""}
    ${s.t==="lista"&&s.id!=="fav"?opcion("listaNombre",IC.pluma,"Cambiar el nombre de la lista","")+opcion("listaBorra",IC.quita,"Borrar la lista","Las tipografías siguen en su sitio"):""}`,"");
}
ACC.yaVistas=()=>{closeSheet();FUENTES.forEach(f=>{f.nv=0});abiertas().forEach(r=>{r.nuevas={};DB.pon(r)});ui.sel={t:"todas"};pintaTodo(true);pintaLado()};

/* ===================== REPASAR UNA A UNA ===================== */
let REP=null;
function repasa(){if(!ITEMS.length)return;const l=$("#lista"),i=l.scrollTop<V.alto?0:Math.ceil(l.scrollTop/V.alto)*V.cols;REP={l:ITEMS.slice(),i:Math.min(i,ITEMS.length-1),fav:0,des:0};
  openSheet("Repasar",`<p id="rp-c" class="hint" role="status"></p><div id="rp-m"></div><p id="rp-a" class="f abc"></p><p id="rp-n"></p>`,`<div class="acciones rp"><button class="btn" data-h="rpAnt">${IC.izq}Anterior <kbd>←</kbd></button><button class="btn" data-h="rpDes">${IC.quita}<span>Descartar</span> <kbd>X</kbd></button><button class="btn" data-h="rpCmp">${IC.compara}<span>Comparar</span> <kbd>C</kbd></button><button class="btn est2" data-h="rpFav">${IC.estrella}Favorita <kbd>F</kbd></button><button class="btn primary" data-h="rpSig">Siguiente <kbd>→</kbd>${IC.chev}</button></div>`,"llena");
  hoja._al=()=>{const r=REP;REP=null;pintaLado();const y=$("#lista").scrollTop;pintaTodo();$("#lista").scrollTop=y;if(r&&(r.fav||r.des))toast(`${varios(r.fav,"favorita","favoritas")} y ${varios(r.des,"descartada","descartadas")} en este repaso`)};pintaRepaso()}
function pintaRepaso(){
  const R=REP,it=R.l[R.i],f=it.rep;if(hoja._de&&hoja._de.k)hoja._de.k=f.k;$("#sh-t").textContent=nomItem(it);$("#rp-c").textContent=`${num(R.i+1)} de ${num(R.l.length)}`;$("#rp-a").textContent="";
  $("#rp-n").innerHTML=`${esc(donde(f))}${it.estilos>1?` · ${num(it.estilos)} estilos`:""}${descartada(it)?" · <b>Descartada</b>":""}`;
  hoja.querySelector('[data-h="rpFav"]').setAttribute("aria-pressed",esFav(it));hoja.querySelector('[data-h="rpDes"] span').textContent=descartada(it)?"Recuperar":"Descartar";hoja.querySelector('[data-h="rpCmp"] span').textContent=estaFija(it)?"Quitar":"Comparar";
  const m=$("#rp-m");m.className="";m.textContent="";const aqui=()=>REP===R&&R.l[R.i]===it&&m.isConnected;
  pide(f,c=>{if(!aqui())return;if(c.estado==="mal"){m.textContent=c.error;return}if(c.estado!=="lista"){m.textContent=c.lento?"Trayéndola de la nube…":"";return}
    m.className="mu";m.textContent="";const al=Math.max(160,m.clientHeight),tam=Math.min(150,m.clientWidth/6);encaja(m,textoDe(nomItem(it),c.info),c.css,c.info,tam,al);
    const a=$("#rp-a"),t="ABCDEFGHIJKLMNÑOPQRSTUVWXYZ abcdefghijklmnñopqrstuvwxyz 0123456789",ad=deAdornos(t,c.info);a.style.fontFamily=`"${c.css}"`;a.innerHTML=muestra(ad?signos(c.info.letras,60).join(" "):t,c.info)},aqui);
  // Se van leyendo las dos siguientes para que no haya espera
  [1,2].forEach(n=>{const x=R.l[R.i+n];x&&pide(x.rep,()=>{},()=>REP===R)});
}
const mueveRep=n=>{const i=REP.i+n;if(i<0)return;if(i>=REP.l.length){toast("Era la última");return}REP.i=i;pintaRepaso()};
ACC.rpAnt=()=>mueveRep(-1);ACC.rpSig=()=>mueveRep(1);
ACC.rpFav=()=>{const it=REP.l[REP.i],v=!esFav(it);ponLista(it,"fav",v);REP.fav+=v?1:-1;pintaRepaso()};
ACC.rpDes=()=>{const it=REP.l[REP.i],v=!descartada(it);ponDescarte(it,v);REP.des+=v?1:-1;if(v&&REP.i<REP.l.length-1)mueveRep(1);else pintaRepaso()};
ACC.rpCmp=()=>{fija(REP.l[REP.i]);pintaRepaso()};
function teclaRepaso(e){const a={ArrowRight:"rpSig",ArrowLeft:"rpAnt",f:"rpFav",F:"rpFav",x:"rpDes",X:"rpDes",c:"rpCmp",C:"rpCmp"}[e.key];if(!a)return false;e.preventDefault();ACC[a]();return true}

/* ===================== COMPARAR ===================== */
const estaFija=it=>FIJAS.some(x=>x.rep===it.rep);
function fija(it){const i=FIJAS.findIndex(x=>x.rep===it.rep);if(i>=0)FIJAS.splice(i,1);else if(FIJAS.length>=4){toast("Se comparan cuatro como mucho. Quita una antes.");return}else FIJAS.push(it);pintaBandeja();document.querySelectorAll("[data-fija]").forEach(b=>{const x=ITEMS[+b.dataset.fija];x&&b.setAttribute("aria-pressed",estaFija(x))})}
function pintaBandeja(){const b=$("#bandeja");if(!b)return;b.hidden=!FIJAS.length;b.innerHTML=FIJAS.length?`<span>${esc(FIJAS.map(nomItem).join(" · "))}</span><button class="btn" data-h="vacia">Vaciar</button><button class="btn primary" data-h="compara"${FIJAS.length<2?" disabled":""}>Comparar ${FIJAS.length}</button>`:""}
ACC.fijaFicha=(v,b)=>{fija(ficha.it);b.querySelector("span").textContent=estaFija(ficha.it)?"Quitar de comparar":"Comparar"};
ACC.vacia=()=>{FIJAS.length=0;pintaBandeja();document.querySelectorAll("[data-fija]").forEach(b=>b.setAttribute("aria-pressed","false"))};
ACC.compara=()=>{openSheet("Comparar",`<label for="tx2">Texto</label><div class="campo"><input type="text" id="tx2" value="${esc(PREF.texto)}" placeholder="Escribe tu texto" autocomplete="off" spellcheck="false"></div><div id="cmp"></div>`,"","ancha");hoja._al=()=>{pintaLado();pintaTodo()};pintaComparar()};
function pintaComparar(){const q=$("#cmp");if(!q)return;
  q.innerHTML=FIJAS.map((it,i)=>`<section class="cmp"><header><h3>${esc(nomItem(it))}</h3><button class="btn est2" data-h="cmpFav" data-v="${i}" aria-pressed="${esFav(it)}" aria-label="Favorita: ${esc(nomItem(it))}">${IC.estrella}</button><button class="btn" data-h="cmpQuita" data-v="${i}" aria-label="Quitar ${esc(nomItem(it))}">${IC.equis}</button></header><div class="mu"></div><p class="abc med"></p></section>`).join("");
  const t0=PREF.texto.trim()||"El pingüino añil pidió café";
  FIJAS.forEach((it,i)=>pide(it.rep,c=>{const s=q.children[i];if(!s||c.estado!=="lista"){if(s&&c.estado==="mal")s.querySelector(".mu").textContent=c.error;return}encaja(s.querySelector(".mu"),deAdornos(t0,c.info)||t0,c.css,c.info,72,126);const a=s.querySelector(".abc");a.style.fontFamily=`"${c.css}"`;a.innerHTML=muestra("Aa Bb Cc Dd Ee Ff Gg Hh Rr Ss 0123456789 ñ á ¿?",c.info)},()=>q.isConnected))}
ACC.cmpFav=(i,b)=>{const it=FIJAS[i];cambiaFav(it);b.setAttribute("aria-pressed",esFav(it))};
ACC.cmpQuita=i=>{FIJAS.splice(i,1);if(FIJAS.length)pintaComparar();else closeSheet();$("#sh-t")&&$("#sh-t").focus()};

/* ===================== SIGNOS, MUESTRAS DEL AUTOR Y DOCUMENTOS ===================== */
ACC.masSignos=()=>{const F=ficha,q=$("#fi-b .signos"),l=signos(F.R,240,F.signos);F.signos+=l.length;q.insertAdjacentHTML("beforeend",l.map(c=>{const h=c.codePointAt(0).toString(16).toUpperCase().padStart(4,"0");return `<button data-h="signo" data-v="${esc(c)}" title="U+${h}" aria-label="Copiar ${c.codePointAt(0)>=0xe000&&c.codePointAt(0)<0xf900?"signo U+"+h:esc(c)}">${esc(c)}</button>`}).join(""));const b=hoja.querySelector('[data-h="masSignos"]');b.hidden=l.length<240};
ACC.signo=v=>copia(v,"Signo copiado");
// Las imágenes y los PDF que el autor puso junto a la tipografía (o en la carpeta de encima, si esta es solo «OTF» o «TTF»)
function indiceExtras(r){
  if(r._x)return r._x;const m=new Map(),n=new Map();(r.extras||[]).forEach(p=>{const d=p.slice(0,Math.max(0,p.lastIndexOf("/")));if(!m.has(d))m.set(d,[]);m.get(d).push(p)});
  FUENTES.forEach(f=>{if(f.r===r.id){const d=f.p.slice(0,Math.max(0,f.p.lastIndexOf("/")));n.set(d,(n.get(d)||0)+1)}});return r._x={m,n};
}
function extrasDe(it){
  const s=new Set(),vistos=new Set();
  for(const f of it.todos){if(f.z)continue;const r=raiz(f.r),{m,n}=indiceExtras(r);let d=f.p.slice(0,Math.max(0,f.p.lastIndexOf("/")));
    for(let i=0;i<3;i++){const k=r.id+"/"+d;if(vistos.has(k))break;vistos.add(k);if((n.get(d)||0)<=60&&d)(m.get(d)||[]).forEach(p=>s.add(r.id+"\n"+p));const u=d.split("/").pop();if(!DE_FORMATO.test(u)||!d.includes("/"))break;d=d.slice(0,d.lastIndexOf("/"))}}
  const l=[...s];return {img:l.filter(p=>EXT_IMG.includes(extDe(p))),doc:l.filter(p=>EXT_DOC.includes(extDe(p)))};
}
const extra=x=>{const i=x.indexOf("\n");return porRuta(raiz(x.slice(0,i)),x.slice(i+1))};
const MIMEX={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",pdf:"application/pdf",txt:"text/plain;charset=utf-8"};
async function urlDe(x){const a=await extra(x);return URL.createObjectURL(new Blob([a],{type:MIMEX[extDe(x)]}))}
async function ponCartel(img,it,x){try{const u=await urlDe(x);img.onload=img.onerror=()=>URL.revokeObjectURL(u);img.src=u}catch(e){img.closest("button").hidden=true}}
// Se abre la pestaña al tocar y se rellena después, para que el navegador no la bloquee
async function enPestana(x){const w=open("","_blank");try{const u=await urlDe(x);if(w)w.location=u;else location.href=u;setTimeout(()=>URL.revokeObjectURL(u),6e4)}catch(e){w&&w.close();toast("No se ha podido abrir")}}
ACC.cartel=n=>enPestana(ficha.ex.img[n]);ACC.docu=n=>enPestana(ficha.ex.doc[n]);

/* ===================== DESCARGAR EN ZIP ===================== */
async function bajaZip(its,nom){
  const m=new Map();for(const it of its)for(const f of it.todos){const k=claveUna(f),o=m.get(k);if(!o||(ORD_EXT[f.ext]||0)<(ORD_EXT[o.f.ext]||0))m.set(k,{f,fam:it.rep.fam})}
  const l=[...m.values()],di=avance("Preparando el zip",`${varios(l.length,"tipografía","tipografías")}, una por estilo, sin copias.`),out=[],usados=new Set();let tam=0,malas=0,lleno=false;const p={v:false};hoja._al=()=>{p.v=true};
  await porTandas(l,6,async({f,fam})=>{try{const u=new Uint8Array(await (await archivo(f)).arrayBuffer());if(tam+u.length>15e8){lleno=true;p.v=true;return}tam+=u.length;let n=nombreArch(fam)+"/"+nombreArch(f.n),i=2;while(usados.has(n.toLowerCase()))n=nombreArch(fam)+"/"+nombreArch(sinExt(f.n)+"-"+i++)+"."+f.ext;usados.add(n.toLowerCase());out.push({n,u})}catch(e){malas++}},(h,t)=>di(h,t,` · ${num(Math.round(tam/1e6))} MB`),()=>p.v);
  if(p.v&&!lleno)return;hoja._al=null;closeSheet();if(!out.length){toast("No se ha podido leer ninguna");return}
  baja(nombreArch(nom)+".zip",haceZip(out.sort((a,b)=>a.n<b.n?-1:1)));toast(lleno?"El zip ha llegado al máximo (1,5 GB): faltan tipografías. Hazlo por partes.":`Zip con ${varios(out.length,"tipografía","tipografías")}${malas?`; ${num(malas)} no se han podido leer`:""}`);
}
const MUCHAS=40;
ACC.bajaLista=()=>{
  const n=new Set(ITEMS.flatMap(it=>it.todos.map(claveUna))).size;if(n<=MUCHAS){bajaZip(ITEMS.slice(),titulo());return}
  openSheet("Descargar en un zip",`<p>Son <b>${num(n)}</b> tipografías de «${esc(titulo())}», una por estilo.</p><p class="aviso">Hay que leerlas todas. Las que estén solo en OneDrive o iCloud se descargarán a este ordenador, y puede tardar y ocupar bastante. El zip llega como mucho a 1,5 GB.</p><p class="hint">Si solo quieres unas cuantas, haz antes una lista con ellas.</p>`,`<div class="acciones"><button class="btn" data-close>Cancelar</button>${boton("zipSi",IC.baja,`Descargar las ${num(n)}`)}</div>`)};
ACC.zipSi=()=>bajaZip(ITEMS.slice(),titulo());
ACC.bajaFicha=()=>{const it=ficha.it;bajaZip([it],it.rep.fam)};

/* ===================== CATÁLOGO ===================== */
ACC.catalogo=()=>openSheet("Catálogo",`<p>${varios(ITEMS.length,"tipografía","tipografías")} de «${esc(titulo())}», en A4. En la ventana de imprimir puedes elegir «Guardar como PDF».</p>${ITEMS.length>400?`<p class="aviso">Entran las primeras 400. Para un catálogo a tu gusto, haz antes una lista.</p>`:""}
  <p id="ct-l">Por página</p><div class="seg" role="group" aria-labelledby="ct-l"><button data-h="ctCol" data-v="1" aria-pressed="false">Una columna</button><button data-h="ctCol" data-v="2" aria-pressed="true">Dos columnas</button></div>`,`<button class="btn primary block" data-h="ctHaz">Preparar el catálogo</button>`);
let ctCol=2;ACC.ctCol=(v,b)=>{ctCol=+v;b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b))};
ACC.ctHaz=async()=>{
  const l=ITEMS.slice(0,400),t=titulo(),di=avance("Preparando el catálogo","Se leen las tipografías de la lista."),p={v:false};hoja._al=()=>{p.v=true};const cs=new Map();l.forEach(it=>IMPR.add(it.rep.id));
  await porTandas(l,8,async it=>{cs.set(it,await carga(it.rep,()=>!p.v))},di,()=>p.v);if(p.v){IMPR.clear();return}hoja._al=null;closeSheet();
  const q=$("#impr"),an=ctCol===1?660:318,al=ctCol===1?84:62;q.innerHTML=`<h1>${esc(t)}</h1><p>${varios(l.length,"tipografía","tipografías")} · ${new Date().toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})}</p><div class="ct c${ctCol}">${l.map(()=>`<div class="ci"><div class="mu" style="width:${an}px;height:${al}px"></div><b></b><small></small></div>`).join("")}</div>`;q.classList.add("mide");
  l.forEach((it,i)=>{const d=q.querySelectorAll(".ci")[i],c=cs.get(it);d.querySelector("b").textContent=nomItem(it);d.querySelector("small").textContent=[donde(it.rep),it.estilos>1?it.estilos+" estilos":"",notaDe(it)].filter(Boolean).join(" · ");if(c&&c.estado==="lista")encaja(d.querySelector(".mu"),textoDe(nomItem(it),c.info),c.css,c.info,ctCol===1?48:36,al);else d.querySelector(".mu").textContent="No se puede mostrar"});
  q.classList.remove("mide");await document.fonts.ready;const tit=document.title;document.title=nombreArch("Catálogo · "+t);print();document.title=tit;
  const fin=()=>{q.innerHTML="";IMPR.clear();limpia()};if(matchMedia("print").matches)addEventListener("afterprint",fin,{once:true});else setTimeout(fin,IS_IOS?60000:1000);
};

/* ===================== LIENZO ===================== */
const PAPELES={blanco:["Papel blanco, tinta negra","#ffffff","#16191c"],crema:["Papel crema, tinta sepia","#f5ecd7","#4a2f1b"],negro:["Papel negro, tinta blanca","#141414","#ffffff"],oro:["Papel negro, tinta dorada","#141414","#d9b45b"],nada:["Sin fondo, tinta negra","transparent","#16191c"]};
let LZ=null;
ACC.lienzo=()=>{
  const F=ficha,c=CARG.get(F.f.id);LZ={f:F.f,css:c.css,info:c.info,disp:F.disp||[],ras:new Set(F.ras),ejes:{...F.ejes},t:PREF.texto.trim()||deAdornos(F.it.rep.fam,c.info)||F.it.rep.fam,tam:80,il:1.3,ls:0,al:"center",pa:"blanco",cm:12};const L=LZ,vuelve=F.i;IMPR.add(F.f.id);
  openSheet("Lienzo · "+esc(F.it.rep.fam),`<label for="lz-t">Texto (puedes usar varias líneas)</label><textarea id="lz-t" data-lz="t" rows="3" spellcheck="false">${esc(L.t)}</textarea>
   <div id="lz-m" role="region" tabindex="0" aria-label="Vista del texto"></div><p class="hint" id="lz-z"></p><p class="aviso" id="lz-f" role="status" hidden></p>
   <div class="dos"><div class="tam eje"><label for="lz-a">Tamaño</label><input type="range" id="lz-a" data-lz="tam" min="20" max="220" value="${L.tam}"><output></output></div><div class="tam eje"><label for="lz-i">Entre líneas</label><input type="range" id="lz-i" data-lz="il" min="0.6" max="2.6" step="0.05" value="${L.il}"><output></output></div><div class="tam eje"><label for="lz-l">Entre letras</label><input type="range" id="lz-l" data-lz="ls" min="-0.1" max="0.5" step="0.005" value="0"><output></output></div>
   <div><label for="lz-p">Papel y tinta</label><div class="campo"><select id="lz-p" data-lz="pa">${Object.entries(PAPELES).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join("")}</select></div></div><div><label for="lz-j">Alineación</label><div class="campo"><select id="lz-j" data-lz="al"><option value="left">Izquierda</option><option value="center" selected>Centro</option><option value="right">Derecha</option></select></div></div><div><label for="lz-c">Ancho del contorno, de 1 a 200 cm</label><div class="campo"><input type="text" inputmode="decimal" id="lz-c" data-lz="cm" value="12" aria-describedby="lz-ce"></div><p class="hint" id="lz-ce" role="status"></p></div></div>
   ${L.disp.length?`<h3>Adornos</h3><div class="tgs">${L.disp.map(r=>`<button class="tog" data-h="lzRas" data-v="${r}" aria-pressed="${L.ras.has(r)}">${nomRas(r)}</button>`).join("")}</div>`:""}
   <p class="hint">«Contorno en SVG» sirve para la Cricut y para programas de dibujo: cada letra sale como un trazado, con el ancho que pongas. Si es letra enlazada, une las letras en Design Space con «Soldar».</p>`,
   `<div class="acciones"><button class="btn" data-h="lzVolver">${IC.izq}Volver</button><button class="btn" data-h="lzPng">${IC.baja}Imagen PNG</button><button class="btn primary" data-h="lzSvg">${IC.pluma}Contorno en SVG</button></div>`,"ancha");
  LZ.vuelve=vuelve;hoja._al=()=>{IMPR.delete(L.f.id);LZ=null};pintaLienzo();
};
ACC.lzVolver=()=>{const i=LZ.vuelve;verFicha(i)};
ACC.lzRas=(r,b)=>{LZ.ras.has(r)?LZ.ras.delete(r):LZ.ras.add(r);b.setAttribute("aria-pressed",LZ.ras.has(r));pintaLienzo()};
function cambiaLienzo(t){const k=t.dataset.lz;LZ[k]=["tam","il","ls"].includes(k)?+t.value:k==="cm"?parseFloat(t.value.replace(",","."))||0:t.value;pintaLienzo()}
function estiloLz(css){const L=LZ,p=PAPELES[L.pa],e=Object.entries(L.ejes).map(([t,v])=>`"${t}" ${v}`).join(",");return `font-family:'${css}';font-size:${L.tam}px;line-height:${L.il};letter-spacing:${L.ls}em;text-align:${L.al};color:${p[2]};font-feature-settings:${cssRas(L.disp,L.ras).replace(/"/g,"'")};${e?`font-variation-settings:${e.replace(/"/g,"'")};`:""}white-space:pre;padding:${Math.round(L.tam*.6)}px ${Math.round(L.tam*.7)}px;margin:0;width:max-content;min-width:100%;box-sizing:border-box`}
const cmVale=n=>n>=1&&n<=200;
// La vista se reduce para que quepa a lo ancho; la imagen y el contorno salen a su tamaño
function pintaLienzo(){const m=$("#lz-m"),L=LZ,nf=faltan(L.info&&L.info.letras,L.t);
  $("#lz-a").nextElementSibling.value=L.tam;$("#lz-i").nextElementSibling.value=dec2(L.il);$("#lz-l").nextElementSibling.value=dec2(L.ls);
  const fa=$("#lz-f");fa.hidden=!nf.length;fa.textContent=nf.length?`⚠ Esta tipografía no tiene: ${nf.join(" ")}. En la imagen se ven con otra letra y en el contorno no salen.`:"";
  $("#lz-ce").textContent=cmVale(L.cm)?"":"Escribe un número entre 1 y 200.";m.style.background=PAPELES[LZ.pa][1];m.classList.toggle("cuadros",LZ.pa==="nada");m.innerHTML=`<div class="lz-c"><div style="${estiloLz(L.css)}"></div></div>`;const c=m.firstChild,d=c.firstChild;d.textContent=L.t||" ";
  const w=d.offsetWidth,h=d.offsetHeight,k=Math.min(1,m.clientWidth/w);$("#lz-z").textContent=k<.995?`Se ve reducido al ${Math.round(k*100)} % para que quepa.`:"";
  if(k<.995){d.style.width=w+"px";d.style.transformOrigin="0 0";d.style.transform=`scale(${k})`;c.style.cssText=`width:${Math.floor(w*k)}px;height:${Math.ceil(h*k)}px;overflow:hidden`}}
const b64=b=>new Promise(s=>{const r=new FileReader();r.onload=()=>s(r.result.slice(r.result.indexOf(",")+1));r.readAsDataURL(new Blob([b]))});
ACC.lzPng=async()=>{
  const L=LZ,d=$("#lz-m .lz-c").firstChild,w=Math.ceil(d.offsetWidth),h=Math.ceil(d.offsetHeight),k=Math.min(4,12000/Math.max(w,h));toast("Preparando la imagen…");
  try{
    let b=await bufDe(L.f);if(L.f.ext!=="woff2")try{await new FontFace("prueba",b).load()}catch(e){b=arregla(b)}
    const x=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><style>@font-face{font-family:'lz';src:url(data:font/ttf;base64,${await b64(b)})}</style><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="${estiloLz("lz")}">${esc(L.t)}</div></foreignObject></svg>`;
    const im=new Image();await new Promise((r,n)=>{im.onload=r;im.onerror=n;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(x)});await new Promise(r=>setTimeout(r,150));
    const c=document.createElement("canvas");c.width=w*k;c.height=h*k;const g=c.getContext("2d"),p=PAPELES[L.pa];if(L.pa!=="nada"){g.fillStyle=p[1];g.fillRect(0,0,c.width,c.height)}g.drawImage(im,0,0,c.width,c.height);
    const bl=await new Promise(r=>c.toBlob(r,"image/png"));baja(nombreArch(L.f.fam+" - "+L.t.split("\n")[0]).slice(0,60)+".png",bl);toast("Imagen guardada");
  }catch(e){toast("No se ha podido hacer la imagen en este navegador")}
};
let tOT=null;const traeOT=()=>tOT=tOT||new Promise((s,n)=>{const e=document.createElement("script");e.src="lib/opentype.min.js";e.onload=()=>s(window.opentype);e.onerror=()=>{tOT=null;n(new Error("lib"))};document.head.append(e)});
// Cada contorno se cierra con «Z»: sin él, la Cricut puede dejar un corte abierto
function trazo(cs){const n=x=>+x.toFixed(1);let s="",ab=false;for(const c of cs){if(c.type==="M"){if(ab)s+="Z";s+=`M${n(c.x)} ${n(c.y)}`;ab=true}else if(c.type==="L")s+=`L${n(c.x)} ${n(c.y)}`;else if(c.type==="Q")s+=`Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;else if(c.type==="C")s+=`C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;else if(c.type==="Z"){s+="Z";ab=false}}return s+(ab?"Z":"")}
// Coloca los signos como lo haría un programa de texto: ligaduras y sustituciones elegidas, avance, kerning y separación
function contornos(font,L){
  const sub=font.substitution,ot=(fn,...a)=>{try{return fn(...a)||[]}catch(e){return []}},sc=ot(()=>sub.getDefaultScriptName()),guion=typeof sc==="string"?sc:"DFLT",un=font.unitsPerEm,lineas=[];
  const ras=[...L.ras].filter(r=>L.disp.includes(r)),lig=ras.filter(r=>["liga","dlig","hlig"].includes(r)).flatMap(r=>ot(()=>sub.getLigatures(r,guion))).sort((a,b)=>b.sub.length-a.sub.length),uno=new Map();
  ras.filter(r=>!["liga","dlig","hlig","calt"].includes(r)).forEach(r=>{[...ot(()=>sub.getSingle(r,guion)),...ot(()=>sub.getAlternates(r,guion))].forEach(x=>{const de=Array.isArray(x.sub)?x.sub[0]:x.sub,a=Array.isArray(x.by)?x.by[0]:x.by;if(!uno.has(de))uno.set(de,a)})});
  L.t.split("\n").forEach((t,i)=>{
    let g=[...t].filter(c=>font.charToGlyphIndex(c)>0||!c.trim()).map(c=>font.charToGlyphIndex(c)); // lo que la fuente no tiene se deja fuera: saldría un recuadro
    for(let k=0;k<g.length;k++){const x=lig.find(x=>x.sub.every((s,j)=>g[k+j]===s));if(x)g.splice(k,x.sub.length,x.by)}
    g=g.map(x=>uno.has(x)?uno.get(x):x).map(x=>font.glyphs.get(x));let x=0;const ps=[];
    g.forEach((q,k)=>{ps.push([q,x]);x+=q.advanceWidth||0;if(g[k+1]){let kr=0;try{kr=font.getKerningValue(q,g[k+1])||0}catch(e){}x+=kr+L.ls*un}});lineas.push({ps,w:x,y:i*L.il*un});
  });
  const W=Math.max(...lineas.map(l=>l.w)),out=[];let a=1/0,b=1/0,c=-1/0,d=-1/0;
  lineas.forEach(l=>{const dx=L.al==="left"?0:L.al==="right"?W-l.w:(W-l.w)/2;l.ps.forEach(([q,x])=>{if(!q.index)return;const p=q.getPath(x+dx,l.y,un,{},font);if(!p.commands.length)return;const z=p.getBoundingBox();a=Math.min(a,z.x1);b=Math.min(b,z.y1);c=Math.max(c,z.x2);d=Math.max(d,z.y2);out.push(trazo(p.commands))})});
  if(!out.length)throw new Error("nada");const w=c-a,h=d-b,cm=L.cm;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${cm}cm" height="${+(cm*h/w).toFixed(3)}cm" viewBox="${[a,b,w,h].map(x=>+x.toFixed(1)).join(" ")}"><g fill="#000000" fill-rule="nonzero">${out.map(p=>`<path d="${p}"/>`).join("")}</g></svg>`;
}
ACC.lzSvg=async()=>{
  const L=LZ;if(!cmVale(L.cm)){$("#lz-c").focus();toast("Pon un ancho entre 1 y 200 cm");return}
  if(!L.t.trim()){$("#lz-t").focus();toast("Escribe antes un texto");return}
  if(L.f.ext==="woff2"){const o=FUENTES.find(x=>claveUna(x)===claveUna(L.f)&&x.ext!=="woff2");if(!o){toast("De un .woff2 no se pueden sacar contornos. Hace falta el .otf o el .ttf.");return}L.f=o}
  try{const ot=await traeOT(),b=await bufDe(L.f);let font;try{font=ot.parse(b)}catch(e){font=ot.parse(arregla(b))}
    download(nombreArch(L.f.fam+" - "+L.t.split("\n")[0]).slice(0,60)+".svg",contornos(font,L),"image/svg+xml");toast(`Contorno guardado, de ${dec2(L.cm)} cm de ancho${L.ras.has("calt")&&L.disp.includes("calt")&&/cswh|calt/.test(L.disp.join())?". Las alternativas según el contexto no se aplican al contorno.":""}`);
  }catch(e){toast(e.message==="lib"?"Hace falta conexión la primera vez para sacar contornos":e.message==="nada"?"Esta tipografía no tiene ninguno de esos signos":"De esta tipografía no se pueden sacar contornos")}
};

/* ===================== INFORME DE COPIAS ===================== */
ACC.informe=async()=>{
  const s=ui.sel,pre=s.t==="dir"&&s.p?s.p+"/":"",base=f=>llano(sinExt(f.n).trim().replace(/([^\d\s.]) \d$/,"$1")),M=new Map();
  // De una carpeta o de «Todas», todo; de una lista, una búsqueda o un filtro, lo que se ve (de «Nuevas», también con qué se repiten)
  let l=FUENTES.filter(f=>!f.z);if((s.t==="todas"||s.t==="dir")&&!ui.q&&!nFil())l=l.filter(f=>s.t!=="dir"||(f.r===s.r&&f.p.startsWith(pre)));else{const ve=new Set(ITEMS.flatMap(it=>it.todos));if(s.t==="nuevas"){const b=new Set([...ve].map(base));l=l.filter(f=>b.has(base(f)))}else l=l.filter(f=>ve.has(f))}
  // El mismo archivo visto desde dos carpetas añadidas (sin permiso para comprobarlo) no es una copia
  const sinH=new Set(RAICES.filter(r=>!r.handle).map(r=>r.id)),doble=(a,b)=>a.r!==b.r&&(sinH.has(a.r)||sinH.has(b.r))&&(a.k===b.k||a.k.endsWith("/"+b.k)||b.k.endsWith("/"+a.k));
  l.forEach(f=>{const k=base(f);if(!M.has(k))M.set(k,[]);const g=M.get(k);if(!g.some(x=>doble(x,f)))g.push(f)});const gs=[...M.values()].filter(g=>g.length>1),fs=gs.flat();
  const donde=`En «${esc(titulo())}»${ui.q?`, con la búsqueda «${esc(ui.q)}»`:""}`;if(!fs.length){openSheet("Informe de copias",`<p>${donde} no hay archivos repetidos.</p>`);return}
  const di=avance("Informe de copias",`Se mira el tamaño de los ${num(fs.length)} archivos que comparten nombre. No se abren ni se descargan.`),T=new Map(),p={v:false};hoja._al=()=>{p.v=true};
  await porTandas(fs,16,async f=>T.set(f,(await archivo(f)).size),di,()=>p.v);if(p.v)return;hoja._al=null;
  // De cada grupo se conserva la que esté en Favoritos o, si no, la que tenga la ruta más ordenada (con carpeta propia y sin « 2»)
  const mejor=f=>(/favorit/i.test(f.p)?-100:0)+(/ \d\.[^.]+$/.test(f.n)?20:0)+(f.p.split("/").length<3?5:0)+f.p.length/500,filas=[];let sobra=0,nS=0,nF=0;
  gs.forEach(g=>{const porTam=new Map();g.forEach(f=>{const k=f.ext+T.get(f);if(T.get(f)==null)return;if(!porTam.has(k))porTam.set(k,[]);porTam.get(k).push(f)});const ext=new Set(g.map(f=>f.ext));
    porTam.forEach(c=>{c.sort((a,b)=>mejor(a)-mejor(b));c.forEach((f,i)=>{if(c.length>1){if(i){sobra+=T.get(f);nS++}filas.push([f,i?"Copia":"Conservar"])}else if(ext.size>1){filas.push([f,"Otro formato"]);nF++}})})});
  const cel=x=>/[;"\n]/.test(x)?`"${String(x).replace(/"/g,'""')}"`:/^[=+@-]/.test(x)?"'"+x:x,csv="\ufeff"+[["Tipografía","Estilo","Qué es","Formato","KB","Archivo","Carpeta"],...filas.map(([f,q])=>[f.fam,f.leg,q,f.ext,Math.round(T.get(f)/1024),f.n,f.k.slice(0,f.k.length-f.n.length-1)])].map(r=>r.map(cel).join(";")).join("\r\n");
  openSheet("Informe de copias",`<p class="cifra"><b>${num(nS)}</b> copias que sobran · <b>${num(Math.round(sobra/1e6))} MB</b></p><p>${donde}. Son archivos con el mismo nombre y el mismo tamaño que otro. Además, ${varios(nF,"archivo es","archivos son")} la misma tipografía en otro formato.</p><p class="hint">La lista se abre con Excel o Numbers y dice de cada uno si es «Conservar», «Copia» u «Otro formato». La app no borra nada: revísala antes de borrar tú.</p>`,`<button class="btn primary block" id="inf-b">Descargar la lista (CSV)</button>`);
  $("#inf-b").onclick=()=>download("tipografias-copias.csv",csv,"text/csv;charset=utf-8");
};

/* ===================== MIRAR DENTRO DE LOS ZIP ===================== */
const listaZips=()=>abiertas().flatMap(r=>(r.zips||[]).map(z=>({r,z,e:(r.enzip||{})[z]})));
ACC.verZips=()=>{const l=listaZips(),f=l.filter(x=>!x.e).length;
  openSheet("Archivos .zip",`<p>Al mirar dentro de un .zip, sus tipografías salen en la lista como si fuera una carpeta. No se descomprime nada en tu disco.</p>${f?`<div class="aviso"><p>Quedan <b>${num(f)}</b> por mirar. Los que estén solo en OneDrive o iCloud se descargan enteros a este ordenador.</p>${boton("zipTodos",IC.ojo,"Mirar todos")}</div>`:""}<ul class="rutas">${l.map((x,i)=>`<li><span>${esc(x.z.split("/").pop())}<br><small>${esc(x.z.split("/").slice(0,-1).map(limpiaNom).join(" › "))}</small></span>${x.e?`<small>${x.e.length?varios(x.e.length,"tipografía","tipografías"):"Sin tipografías"}</small>`:boton("zipUno","","Mirar",i)}</li>`).join("")}</ul>`,"")};
async function miraZip({r,z}){const es=await leeZip(await porRuta(r,z));r.enzip[z]=es;es.forEach(e=>apunta(r,z+"!/"+e.n,{zp:z,...e}));return es.length}
ACC.zipUno=async(i,b)=>{const x=listaZips()[i];b.disabled=true;b.textContent="Mirando…";let t;try{const n=await miraZip(x);t=n?varios(n,"tipografía","tipografías"):"Sin tipografías";DB.pon(x.r);ordena();pintaLado();pintaTodo()}catch(e){t="No se ha podido abrir"}const s=document.createElement("small");s.textContent=t;b.replaceWith(s)};
ACC.zipTodos=async()=>{const l=listaZips().filter(x=>!x.e),di=avance("Mirando los .zip","Puedes parar cuando quieras."),p={v:false};hoja._al=()=>{p.v=true};let n=0,m=0;await porTandas(l,3,async x=>{try{n+=await miraZip(x)}catch(e){m++}},di,()=>p.v);new Set(l.map(x=>x.r)).forEach(r=>DB.pon(r));hoja._al=null;if(!p.v)closeSheet();ordena();pintaLado();pintaTodo();toast(`${varios(n,"tipografía encontrada","tipografías encontradas")}${m?`; ${num(m)} .zip no se han podido abrir`:""}`)};
/* ===================== AJUSTES ===================== */
// Cada grupo es una tarjeta y cada apartado una fila con su estado. Lo pendiente lleva punto y letra gruesa: no depende del color
const hace=t=>{const d=x=>new Date(x).setHours(0,0,0,0),n=Math.round((d(Date.now())-d(t))/864e5);return n<=0?"hoy":n===1?"ayer":`hace ${num(n)} días`};
const pend=t=>`<b class="pend"><span aria-hidden="true">● </span>${t}</b>`;
const estado=t=>t?`<span class="e">${t}</span>`:"";
const fila=(q,i,t,e,fin)=>`<button class="f" ${q}>${i}<span class="n">${t}${estado(e)}</span>${fin===undefined?IC.chev:fin}</button>`;
const tarjetaAj=(t,f)=>`<h3>${t}</h3><div class="tj">${f}</div>`;
// Copia de seguridad: cuándo fue la última y si hay algo apuntado después
const KC=KEY+".copia",apuntaCopia=()=>store.set(KC,Math.max(Date.now(),...Object.values(PLANO).map(x=>x[1])));
function estadoCopia(){
  const t=+store.get(KC,0)||0,l=Object.values(PLANO);if(!l.length)return "Todavía no hay listas ni notas";
  const n=l.some(x=>x[1]>t),enCarpeta=RAICES.some(r=>r.sync&&r.abierta&&!r.sinPermiso);
  if(!n)return `Al día · última copia, ${hace(t)}`;
  const s=t?`Hay cambios desde la última copia (${hace(t)})`:"Sin ninguna copia";return enCarpeta?`${s}, pero se guardan en tu carpeta`:pend(s);
}
function estadoCarpeta(r){
  if(r.contando!=null)return "Buscando tipografías…";
  const n=r.rutas?r.rutas.length:FUENTES.reduce((a,f)=>a+(f.r===r.id&&!f.z?1:0),0),c=varios(n,"archivo","archivos");
  if(!r.abierta)return `${c} · ${pend("falta tu permiso para abrirla")}`;
  return [c,r.handle?r.vista&&`revisada ${hace(r.vista)}`:"solo hasta que cierres la app",r.viejas&&varios(r.viejas,"antiguo no se puede ver","antiguos no se pueden ver")].filter(Boolean).join(" · ");
}
function filasCarpeta(r){
  const n=esc(limpiaNom(r.nombre)),v=`data-v="${esc(r.id)}"`;
  return fila(`data-h="carpeta" ${v}`,IC.carpeta,n,estadoCarpeta(r))+(r.handle&&r.abierta?`<button class="f" role="switch" data-h="sync" ${v} aria-checked="${!!r.sync}">${IC.nube}<span class="n">Guardar listas y notas en la carpeta<span class="sr"> «${n}»</span>${estado(r.sync?"Sí":"No · sirve para tenerlas en todos tus ordenadores")}</span><i class="sw" aria-hidden="true"></i></button>`
    +(r.sync&&r.sinPermiso?`<div class="f">${IC.candado}<span class="n">${pend("Falta tu permiso para escribir en la carpeta")}</span><button class="btn" data-h="daPermiso" ${v}>Dar permiso</button></div>`:""):"");
}
let alDia=false;
const cuerpoAj=()=>`${tarjetaAj("Apariencia",`<div class="f op"><span id="fs-l">Letra</span><div class="seg" role="group" aria-labelledby="fs-l">${FS.map(f=>`<button data-fsz="${f[0]}" aria-pressed="${PREF.fs===f[0]}">${f[1]}</button>`).join("")}</div></div>
  <div class="f op"><span id="th-l">Tema</span><div class="seg" role="group" aria-labelledby="th-l">${THEMES.map(t=>`<button data-theme-set="${t[0]}" aria-pressed="${PREF.theme===t[0]}">${t[1]}</button>`).join("")}</div></div>`)}
  ${tarjetaAj("Carpetas",RAICES.map(filasCarpeta).join("")+fila('data-h="masCarpeta"',IC.mas,RAICES.length?"Añadir otra carpeta":"Abrir una carpeta","",""))}
  ${tarjetaAj("Listas y notas",fila('data-h="copiaDatos"',IC.baja,"Descargar copia",estadoCopia(),"")+fila('data-h="pideCopia"',IC.sube,"Recuperar una copia","Antes te dice qué cambiaría","")+(BORRADAS.size?fila('data-h="borradas"',IC.papelera,"Listas borradas",BORRADAS.size===1?"1 se puede recuperar":`${num(BORRADAS.size)} se pueden recuperar`):""))}
  ${tarjetaAj("La app",`<div class="f" id="set-ya-h"${nueva?"":" hidden"}>${IC.chispas}<span class="n">${pend(`Hay una versión nueva: la <span id="set-ya-v">${esc(nueva)}</span>`)}</span><button class="btn primary" id="set-ya">Actualizar ahora</button></div>
  <div class="f">${IC.recarga}<span class="n">Versión ${VERSION}<span class="e" id="upd-msg" role="status">${alDia?"Al día. Se actualiza sola.":"Se actualiza sola"}</span></span><button class="btn" id="set-upd" aria-label="Buscar actualizaciones">Buscar</button></div>
  ${fila('id="set-nov"',IC.chispas,"Novedades")}
  ${isStandalone()?`<div class="f">${IC.movil}<span class="n">Instalar la app${estado("✓ Ya la estás usando instalada")}</span></div>`:fila('id="set-install"',IC.movil,"Instalar la app")}
  <a class="f" href="https://github.com/indalo-apps/tipografias/issues" target="_blank" rel="noopener">${IC.mail}<span class="n">Contacto y sugerencias${estado("Se abre en GitHub")}</span>${IC.fuera}</a>
  ${fila('id="privacy"',IC.candado,"Privacidad")}${fila('data-h="creditos"',IC.info,"Créditos y aviso")}`)}
  <p class="hint pie-aj">Tipografías · © 2026 Carlos Moreno Otto</p>`;
function verAjustes(){openSheet("Ajustes",`<div class="set" id="aj-c">${cuerpoAj()}</div>`,"")}
// Vuelve a pintar Ajustes, si está abierto, sin perder el sitio ni el foco
const cualFoco=()=>{const a=document.activeElement;return !a||!hoja.contains(a)?"":a.id?"#"+CSS.escape(a.id):a.dataset.h?`[data-h="${a.dataset.h}"]`+(a.dataset.v?`[data-v="${CSS.escape(a.dataset.v)}"]`:""):a.dataset.fsz?`[data-fsz="${a.dataset.fsz}"]`:a.dataset.themeSet?`[data-theme-set="${a.dataset.themeSet}"]`:""};
function ajRefresca(){const c=$("#aj-c");if(!c)return;const q=cualFoco(),b=$(".sheet-body"),y=b.scrollTop;c.innerHTML=cuerpoAj();b.scrollTop=y;const x=q&&hoja.querySelector(q);if(x)x.focus({preventScroll:true});else if(q)$("#sh-t").focus({preventScroll:true})}
// Las ventanas que se abren desde Ajustes llevan arriba cómo volver, y al volver se está donde se estaba
let ajDe=null;
function desdeAj(fn){const ven=$("#aj-c")?{q:cualFoco(),y:$(".sheet-body").scrollTop}:null;fn();if(!ven||!hoja.open)return;ajDe=ven;$(".sheet-cab").insertAdjacentHTML("beforebegin",`<div class="vuelve"><button class="btn" data-h="aAjustes">${IC.izq}Ajustes</button></div>`)}
ACC.aAjustes=()=>{const d=ajDe;verAjustes();if(!d)return;$(".sheet-body").scrollTop=d.y;const x=d.q&&hoja.querySelector(d.q);x&&x.focus({preventScroll:true})};
ACC.carpeta=id=>desdeAj(()=>{const r=raiz(id),v=`data-v="${esc(id)}"`;openSheet(esc(limpiaNom(r.nombre)),`<div class="set"><p class="hint">${estadoCarpeta(r)}</p><div class="tj">${r.handle?r.abierta?fila(`data-h="refr" ${v}`,IC.recarga,"Buscar cambios","Tipografías que hayas añadido o quitado",""):fila(`data-h="abreRaiz" ${v}`,IC.carpeta,"Abrir la carpeta","El navegador te pedirá permiso",""):""}${fila(`data-h="olvida" ${v}`,IC.quita,"Quitar de la app","Tus archivos no se tocan, y puedes deshacerlo","")}</div>
  ${r.handle&&r.abierta?`<h3>Guardar listas y notas en la carpeta</h3><p class="hint">Si está en OneDrive o iCloud, así tienes las mismas listas en todos tus ordenadores. La app solo escribe en una subcarpeta llamada «_muestrario»; tus tipografías no se tocan. Se activa en Ajustes.</p>`:""}
  ${r.viejas?`<h3>Archivos antiguos</h3><p class="hint">Hay ${varios(r.viejas,"archivo","archivos")} PostScript Type 1 (.pfb), un formato que los navegadores no pueden mostrar.</p>`:""}
  ${r.handle?"":`<p class="hint">El navegador no recuerda esta carpeta: la próxima vez hay que volver a elegirla.</p>`}</div>`,"")});
ACC.abreRaiz=id=>{closeSheet();reabre(raiz(id))};
ACC.masCarpeta=()=>{closeSheet();abreCarpeta()};
ACC.borradas=()=>desdeAj(()=>openSheet("Listas borradas",`<div class="set"><div class="tj">${[...BORRADAS].map(([id,n])=>fila(`data-h="listaVuelve" data-v="${esc(id)}"`,IC.recarga,`Recuperar «${esc(n)}»`,"","")).join("")}</div></div>`,""));
ACC.creditos=()=>desdeAj(()=>openSheet("Créditos y aviso",`<div class="about"><img src="icon-192.png" alt="" width="56" height="56"><div><b>Tipografías</b><br><span class="hint">Carlos Moreno Otto · versión ${VERSION}</span></div></div>
  <p class="hint">© 2026 Carlos Moreno Otto. Todos los derechos reservados. Uso personal gratuito.</p>
  <h3>Créditos</h3><p>Iconos y dibujos propios. Los contornos de las letras se sacan con opentype.js (licencia MIT).</p>
  <h3>Aviso</h3><p>La app no incluye tipografías: enseña las tuyas. Cada una tiene su licencia; compruébala antes de usarla en un trabajo. La app puede contener errores.</p>`,""));
const verPrivacidad=()=>openSheet("Privacidad",`<p>La app no recoge ningún dato. No hay cuentas, analítica ni publicidad.</p><p>Tus tipografías se leen dentro del navegador, en tu dispositivo, con permiso <b>solo de lectura</b>, salvo que actives «Guardar listas y notas en la carpeta», que escribe únicamente en la subcarpeta «_muestrario». No se envían a ningún sitio, no se copian y no se instalan.</p><p>En este navegador se guardan la lista de nombres de archivo de la carpeta, los datos de las tipografías que has abierto (nombre, autor, qué signos tienen), tus listas, notas y etiquetas, y tus ajustes. «Quitar de la app» borra la lista de esa carpeta y lo leído de sus tipografías, no tus archivos.</p><p>Si la carpeta está en OneDrive o iCloud, abrir una tipografía que no esté descargada hace que esos servicios la descarguen en tu ordenador.</p>`);
async function traeCopia(a){
  let o;try{o=JSON.parse(await a.text());if(o.app!==KEY)throw 0;if(!o.plano||typeof o.plano!=="object"){if(!Array.isArray(o.favoritas))throw 0;o.plano={};o.favoritas.filter(x=>typeof x==="string").forEach(x=>o.plano[claveVieja(x.slice(x.lastIndexOf("/")+1))+SEP+"l:fav"]=[1,1])}}catch(e){toast("Ese archivo no es una copia de esta app");return}
  const c=cambiosDe(o.plano);if(!c.length){closeSheet();toast("Todo está ya como en la copia");return}
  // Qué vuelve y qué se quita, en palabras
  const cuenta=(lado)=>{let n=0,m=0,d=0,e=0;const li=[];for(const [k,x,y] of c){const v=lado?y:x,otro=lado?x:y;if(!v||otro&&!(k.split(SEP)[1]==="n"))continue;const [q,t]=k.split(SEP);if(!q){if(t.startsWith("lista:"))li.push(`la lista «${esc(v)}»`)}else if(t==="n"){if(v!==otro)n++}else if(t==="d")d++;else if(t[0]==="e")e++;else m++}
    return [...li.slice(0,6),n&&varios(n,"nota","notas"),m&&varios(m,"tipografía en una lista","tipografías en listas"),e&&varios(e,"etiqueta","etiquetas"),d&&varios(d,"descartada","descartadas")].filter(Boolean).join(", ")};
  const vu=cuenta(true),qu=cuenta(false),f=o.fecha||a.lastModified;
  openSheet("Recuperar una copia",`<p>Copia del ${new Date(f).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})}.</p>${vu?`<p><b>Vuelven:</b> ${vu}.</p>`:""}${qu?`<p><b>Se quitan o cambian</b> (no están así en la copia): ${qu}.</p>`:""}
    <p class="hint">«Dejarlo como en la copia» sirve para recuperar lo borrado por error. «Añadir solo lo que falta» respeta lo que hayas cambiado después; sirve para juntar dos ordenadores.</p>`,`<div class="acciones"><button class="btn" id="cp-mas">Añadir solo lo que falta</button><button class="btn primary" id="cp-todo">Dejarlo como en la copia</button></div>`);
  const fin=()=>{closeSheet();if($("#lista")){pintaLado();pintaTodo()}};
  $("#cp-mas").onclick=()=>{const n=junta(PLANO,o.plano);reindexa();guardaDatos();fin();toast(n?`Copia añadida: ${varios(n,"cambio","cambios")}`:"No faltaba nada: lo de aquí es más reciente")};
  $("#cp-todo").onclick=()=>{const des=ponCopia(o.plano);apuntaCopia();fin();toast("Todo está como en la copia",{label:"Deshacer",ms:12000,fn(){des();if($("#lista")){pintaLado();pintaTodo()}}})};
}
