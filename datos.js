/* Tipografías · favoritas, listas, descartadas, notas y etiquetas. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
// Cada dato va suelto con su hora: PLANO[«clave⇥campo»] = [valor, hora]. Al juntar dos dispositivos gana, dato a dato, el más reciente.
// Campos de una familia: «l:<lista>» 1/0 · «d» 1/0 (descartada) · «n» nota · «e:<etiqueta>» 1/0. De una lista: clave «» y campo «lista:<id>» = nombre o null
const SEP = "\t"; let PLANO = {};
const IDX = new Map(), LISTAS = new Map(); // clave → {l:Set, d, n, e:Set} · id → nombre
const VACIA = { l: new Set(), d: 0, n: "", e: new Set() };
function indexa(k, v) {
  const i = k.indexOf(SEP), c = k.slice(0, i), campo = k.slice(i + 1);
  if (!c) { if (campo.startsWith("lista:")) v == null ? LISTAS.delete(campo.slice(6)) : LISTAS.set(campo.slice(6), String(v)); return; }
  let x = IDX.get(c); if (!x) IDX.set(c, x = { l: new Set(), d: 0, n: "", e: new Set() });
  const t = campo[0], r = campo.slice(2);
  if (t === "l") v ? x.l.add(r) : x.l.delete(r); else if (t === "e") v ? x.e.add(r) : x.e.delete(r); else if (t === "d") x.d = v ? 1 : 0; else if (t === "n") x.n = v || "";
}
function reindexa() { IDX.clear(); LISTAS.clear(); LISTAS.set("fav", "Favoritas"); for (const k in PLANO) indexa(k, PLANO[k][0]); }
const buenDato = v => Array.isArray(v) && typeof v[1] === "number" && (v[0] === null || ["string", "number"].includes(typeof v[0]));
function junta(a, b) { let n = 0; for (const k in b) { const x = b[k], y = a[k]; if (!k.includes(SEP) || !buenDato(x)) continue; if (!y || x[1] > y[1] || (x[1] === y[1] && JSON.stringify(x[0]) > JSON.stringify(y[0]))) { if (!y || y[0] !== x[0]) n++; a[k] = x; } } return n; }
function apuntaDato(clave, campo, v) { const k = clave + SEP + campo, y = PLANO[k]; PLANO[k] = [v, Math.max(Date.now(), y ? y[1] + 1 : 0)]; indexa(k, v); guardaDatos(); }
const de = c => IDX.get(c) || VACIA;

let tDatos = 0, tSync = 0, canal = null; try { canal = new BroadcastChannel("muestrario"); } catch (e) {}
function guardaDatos() { clearTimeout(tDatos); tDatos = setTimeout(escribeDatos, 150); }
async function escribeDatos() {
  clearTimeout(tDatos); tDatos = 0;
  // Se junta con lo que haya guardado otra ventana, dentro de la misma operación
  const ok = await DB.haz("datos", "readwrite", s => { const q = s.get("plano"); q.onsuccess = () => { if (q.result) junta(PLANO, q.result); s.put(PLANO, "plano"); }; });
  if (!ok) { toast("No se ha podido guardar en este navegador"); return; }
  canal && canal.postMessage("datos"); clearTimeout(tSync); tSync = setTimeout(() => RAICES.forEach(r => r.sync && r.abierta && escribeCarpeta(r)), 1500);
}
async function traeDatos() {
  const p = await DB.haz("datos", "readonly", s => s.get("plano")); if (p && typeof p === "object") junta(PLANO, p);
  // Favoritas de la 1.0: eran rutas de archivo; ahora se guardan por familia
  const v = store.get(KEY + ".fav", null); if (Array.isArray(v)) { v.filter(x => typeof x === "string").forEach(x => { const k = familiaDe(x.slice(x.lastIndexOf("/") + 1)).clave + SEP + "l:fav"; if (!PLANO[k]) PLANO[k] = [1, 1]; }); await escribeDatos(); try { localStorage.removeItem(KEY + ".fav"); } catch (e) {} }
  reindexa();
}
if (canal) canal.onmessage = async () => { const p = await DB.haz("datos", "readonly", s => s.get("plano")); if (p && junta(PLANO, p)) { reindexa(); alCambiarDatos(); } };
addEventListener("pagehide", () => { guardaFichas(); if (tDatos) escribeDatos(); });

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

/* ----- Lo que tiene una tarjeta (una familia puede juntar varias claves) ----- */
const enLista = (it, id) => { for (const c of it.cas) if (de(c).l.has(id)) return true; return false; };
function ponLista(it, id, v) { if (v) apuntaDato(it.rep.ca, "l:" + id, 1); else it.cas.forEach(c => { if (de(c).l.has(id)) apuntaDato(c, "l:" + id, 0); }); }
const descartada = it => { for (const c of it.cas) if (de(c).d) return true; return false; };
const ponDescarte = (it, v) => it.cas.forEach(c => { if (!!de(c).d !== !!v) apuntaDato(c, "d", v ? 1 : 0); });
const notaDe = it => { for (const c of it.cas) if (de(c).n) return de(c).n; return ""; };
const ponNota = (it, t) => it.cas.forEach((c) => { const v = c === it.rep.ca ? t : ""; if (de(c).n !== v) apuntaDato(c, "n", v); });
const propias = it => { const s = new Set(); it.cas.forEach(c => de(c).e.forEach(e => s.add(e))); return s; };
const deCarpeta = it => { const s = new Set(); it.todos.forEach(f => f.et && f.et.forEach(e => s.add(e))); return s; };
function ponEtiqueta(it, e, v) { if (v) apuntaDato(it.rep.ca, "e:" + e, 1); else it.cas.forEach(c => { if (de(c).e.has(e)) apuntaDato(c, "e:" + e, 0); }); }
function nuevaLista(n) { const id = "l" + Date.now().toString(36); apuntaDato("", "lista:" + id, n); return id; }
