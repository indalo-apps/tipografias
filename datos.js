/* Tipografías · favoritas, listas, descartadas, notas y etiquetas. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
// Cada dato va suelto con su hora: PLANO[«clave⇥campo»] = [valor, hora]. Al juntar dos dispositivos gana, dato a dato, el más reciente.
// Clave: «~familia» con el nombre de verdad · «?familia» si el archivo aún no se ha leído · sin marca, lo guardado hasta la 2.1 (por nombre de archivo).
// Campos de una familia: «l:<lista>» 1/0 · «d» 1/0 (descartada) · «n» nota · «e:<etiqueta>» 1/0. null = como si no estuviera.
// De una lista: clave «» y campo «lista:<id>» = nombre o null · «borr:<id>» = nombre de una lista borrada, para poder recuperarla
const SEP = "\t"; let PLANO = {};
const IDX = new Map(), LISTAS = new Map(), BORRADAS = new Map(); // clave guardada → Map(campo → [valor, hora]) · id → nombre
const VACIA = { l: new Set(), d: 0, n: "", e: new Set() };
let EST = new Map(), estVieja = true; // familia de la pantalla → {l, d, n, e}
function indexa(k, x) {
  const i = k.indexOf(SEP), c = k.slice(0, i), campo = k.slice(i + 1), v = x[0]; estVieja = true;
  if (!c) { const m = campo.startsWith("lista:") ? LISTAS : campo.startsWith("borr:") ? BORRADAS : null, id = campo.slice(campo.indexOf(":") + 1); if (m) v == null ? m.delete(id) : m.set(id, String(v)); return; }
  let y = IDX.get(c); if (!y) IDX.set(c, y = new Map()); y.set(campo, x);
}
function reindexa() { IDX.clear(); LISTAS.clear(); BORRADAS.clear(); LISTAS.set("fav", "Favoritas"); for (const k in PLANO) indexa(k, PLANO[k]); }
// Una familia reúne archivos con nombres distintos: se junta lo guardado con cualquiera de sus claves. Lo de la 3.0 manda sobre lo antiguo
function estados() {
  if (!estVieja) return EST; estVieja = false; EST = new Map(); if (!IDX.size) return EST; const S = new Map();
  for (const f of FUENTES) for (const k of ["~" + f.clave, "?" + f.cp, f.ca]) if (IDX.has(k)) { let s = S.get(f.clave); if (!s) S.set(f.clave, s = new Set()); s.add(k); }
  for (const [c, ks] of S) {
    const nue = new Map(), ant = new Map();
    for (const k of ks) for (const [campo, x] of IDX.get(k)) {
      if (k[0] === "~" || k[0] === "?") { const y = nue.get(campo); if (x[0] !== null && (!y || x[1] > y[1] || (x[1] === y[1] && k[0] === "~"))) nue.set(campo, x); }
      else if (x[0]) { const y = ant.get(campo); ant.set(campo, campo === "n" && y && !y.split("\n").includes(x[0]) ? y + "\n" + x[0] : y || x[0]); }
    }
    const o = { l: new Set(), d: 0, n: "", e: new Set() }, pon = (campo, v) => { if (!v) return; const t = campo[0], r = campo.slice(2); if (t === "l") o.l.add(r); else if (t === "e") o.e.add(r); else if (t === "d") o.d = 1; else if (t === "n") o.n = String(v); };
    ant.forEach((v, campo) => { if (!nue.has(campo)) pon(campo, v); }); nue.forEach((x, campo) => pon(campo, x[0])); EST.set(c, o);
  }
  return EST;
}
const de = c => estados().get(c) || VACIA;
const buenDato = v => Array.isArray(v) && typeof v[1] === "number" && (v[0] === null || ["string", "number"].includes(typeof v[0]));
function junta(a, b) { let n = 0; for (const k in b) { const x = b[k], y = a[k]; if (!k.includes(SEP) || !buenDato(x)) continue; if (!y || x[1] > y[1] || (x[1] === y[1] && JSON.stringify(x[0]) > JSON.stringify(y[0]))) { if (!y || y[0] !== x[0]) n++; a[k] = x; } } return n; }
function apuntaDato(clave, campo, v, desde = 0) { const k = clave + SEP + campo, y = PLANO[k]; PLANO[k] = [v, Math.max(Date.now(), y ? y[1] + 1 : 0, desde)]; indexa(k, PLANO[k]); apuntaPend(k); guardaDatos(); }

/* ----- Lo último se apunta al momento en localStorage: el almacén grande tarda un instante y, si se cierra la pestaña antes, se perdía ----- */
const KP = KEY + ".pend";
function apuntaPend(k) { const p = store.get(KP, null) || {}; p[k] = PLANO[k]; store.set(KP, p); }
function quitaPend(hecho) { const p = store.get(KP, null); if (!p) return; for (const k in p) if (hecho[k] && hecho[k][1] >= p[k][1]) delete p[k]; if (Object.keys(p).length) store.set(KP, p); else try { localStorage.removeItem(KP); } catch (e) {} }

let tDatos = 0, tSync = 0, canal = null; try { canal = new BroadcastChannel("muestrario"); } catch (e) {}
function guardaDatos() { clearTimeout(tDatos); tDatos = setTimeout(escribeDatos, 150); }
async function escribeDatos() {
  clearTimeout(tDatos); tDatos = 0; let hecho = {};
  // Se junta con lo que haya guardado otra ventana, dentro de la misma operación
  const ok = await DB.haz("datos", "readwrite", s => { const q = s.get("plano"); q.onsuccess = () => { if (q.result && junta(PLANO, q.result)) reindexa(); hecho = { ...PLANO }; s.put(hecho, "plano"); }; });
  if (!ok) { toast("No se ha podido guardar en este navegador"); return false; }
  quitaPend(hecho); canal && canal.postMessage("datos"); clearTimeout(tSync); tSync = setTimeout(() => RAICES.forEach(r => r.sync && r.abierta && escribeCarpeta(r)), 1500); return true;
}
async function traeDatos() {
  const p = await DB.haz("datos", "readonly", s => s.get("plano")); if (p && typeof p === "object") junta(PLANO, p);
  const q = store.get(KP, null); if (q && typeof q === "object") { junta(PLANO, q); await escribeDatos(); }
  // Favoritas de la 1.0: eran rutas de archivo; ahora se guardan por familia
  const v = store.get(KEY + ".fav", null); if (Array.isArray(v)) { v.filter(x => typeof x === "string").forEach(x => { const k = claveVieja(x.slice(x.lastIndexOf("/") + 1)) + SEP + "l:fav"; if (!PLANO[k]) PLANO[k] = [1, 1]; }); if (await escribeDatos()) try { localStorage.removeItem(KEY + ".fav"); } catch (e) {} }
  reindexa();
}
if (canal) canal.onmessage = async () => { const p = await DB.haz("datos", "readonly", s => s.get("plano")); if (p && junta(PLANO, p)) { reindexa(); alCambiarDatos(); } };
addEventListener("pagehide", () => { guardaFichas(); if (tDatos) escribeDatos(); });

/* ----- Recuperar una copia tal cual ----- */
// Lo que cambiaría: [clave, valor de ahora, valor de la copia]
function cambiosDe(o) { const l = []; for (const k of new Set([...Object.keys(PLANO), ...Object.keys(o)])) { if (!k.includes(SEP)) continue; const a = PLANO[k] ? PLANO[k][0] : null, b = buenDato(o[k]) ? o[k][0] : null; if (a !== b) l.push([k, a, b]); } return l; }
// Todo queda como en la copia y con hora de ahora, en su mismo orden, para que valga también en los demás ordenadores. Devuelve cómo deshacerlo
function ponCopia(o) {
  const antes = { ...PLANO }, puesto = {}; let t = Math.max(Date.now(), ...Object.values(PLANO).map(x => x[1] + 1));
  for (const [k] of cambiosDe(o)) if (!buenDato(o[k])) puesto[k] = [null, t];
  Object.keys(o).filter(k => k.includes(SEP) && buenDato(o[k])).sort((a, b) => o[a][1] - o[b][1]).forEach(k => { puesto[k] = [o[k][0], ++t]; });
  Object.assign(PLANO, puesto); reindexa(); escribeDatos();
  return () => { let t2 = Math.max(Date.now(), t + 1); for (const k of Object.keys(puesto).sort((a, b) => (antes[a] ? antes[a][1] : 0) - (antes[b] ? antes[b][1] : 0))) if (PLANO[k][1] === puesto[k][1]) PLANO[k] = [antes[k] ? antes[k][0] : null, ++t2]; reindexa(); escribeDatos(); }; // lo que se haya tocado después se respeta
}

/* ----- Guardar también dentro de la carpeta (OneDrive, iCloud): un archivo por dispositivo, así nunca chocan ----- */
const APARATO = (() => { let a = store.get(KEY + ".aparato", null); if (typeof a !== "string" || !/^[a-z0-9]{6,12}$/.test(a)) { a = Math.random().toString(36).slice(2, 10).padEnd(8, "0"); store.set(KEY + ".aparato", a); } return a; })();
const puedeEscribir = async r => { try { return await r.handle.queryPermission({ mode: "readwrite" }) === "granted"; } catch (e) { return false; } };
async function escribeCarpeta(r) {
  if (!r.handle || !await puedeEscribir(r)) { r.sinPermiso = true; return false; }
  try { const d = await r.handle.getDirectoryHandle(DIR_DATOS, { create: true }), w = await (await d.getFileHandle(`datos-${APARATO}.json`, { create: true })).createWritable(); await w.write(JSON.stringify({ app: KEY, v: 2, plano: PLANO })); await w.close(); r.sinPermiso = false; return true; } catch (e) { r.sinPermiso = true; return false; }
}
async function leeCarpeta(r) {
  if (!r.handle) return 0; let n = 0;
  try { const d = await r.handle.getDirectoryHandle(DIR_DATOS); for await (const [nom, h] of d.entries()) if (/^datos-.*\.json$/.test(nom) && nom !== `datos-${APARATO}.json`) try { const o = JSON.parse(await (await h.getFile()).text()); if (o.app === KEY && o.plano) n += junta(PLANO, o.plano); } catch (e) {} } catch (e) {}
  if (n) { reindexa(); guardaDatos(); alCambiarDatos(); } return n;
}

/* ----- Lo que tiene una tarjeta: vale para la familia que se ve en ella ----- */
const estadoDe = it => de(it.rep.clave);
// Antes de guardar se usa el nombre de verdad de sus archivos, si ya se han abierto
function ponDato(it, campo, v) {
  aplicaFichas(it.todos); estVieja = true; let t = 0;
  for (const k of new Set(it.todos.flatMap(f => ["~" + f.clave, "?" + f.cp, "?" + f.clave]))) { const x = PLANO[k + SEP + campo]; if (x) t = Math.max(t, x[1] + 1); }
  apuntaDato((it.rep.R ? "~" : "?") + it.rep.clave, campo, v, t);
}
const enLista = (it, id) => estadoDe(it).l.has(id);
const ponLista = (it, id, v) => ponDato(it, "l:" + id, v ? 1 : 0);
const descartada = it => !!estadoDe(it).d;
const ponDescarte = (it, v) => ponDato(it, "d", v ? 1 : 0);
const notaDe = it => estadoDe(it).n;
const ponNota = (it, t) => { if (notaDe(it) !== t) ponDato(it, "n", t); };
const propias = it => estadoDe(it).e;
const deCarpeta = it => { const s = new Set(); it.todos.forEach(f => f.et && f.et.forEach(e => s.add(e))); return s; };
const ponEtiqueta = (it, e, v) => ponDato(it, "e:" + e, v ? 1 : 0);
function nuevaLista(n) { const id = "l" + Date.now().toString(36); apuntaDato("", "lista:" + id, n); return id; }
function borraLista(id) { apuntaDato("", "borr:" + id, LISTAS.get(id)); apuntaDato("", "lista:" + id, null); }
function recuperaLista(id) { apuntaDato("", "lista:" + id, BORRADAS.get(id)); apuntaDato("", "borr:" + id, null); }
