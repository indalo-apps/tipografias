/* Tipografías · abrir carpetas, recordar las elegidas y cargar las tipografías según hacen falta.
   © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const PUEDE_CARPETAS = "showDirectoryPicker" in window;
const FUENTES = [];            // {id, r (raíz), p (ruta), n (archivo), ext, ca (clave por el nombre del archivo), clave, fam, leg, ek, peso…, et (etiquetas de la carpeta), z (entrada de zip), nv (nueva), fi (ficha)}
const RAICES = [];             // {id, nombre, handle?, files?, abierta, viejas, contando, extras, zips, enzip, nuevas, sync}
let sigId = 0;

/* ----- Almacén del navegador ----- */
const DB = {
  async abrir() {
    if (this.db) return this.db;
    return this.db = await new Promise((s, n) => {
      // Otra pestaña solo puede bloquear la base si hay que ampliarla (viene de la 1.0). «onblocked» no siempre llega: se mira la versión y el tiempo
      let vieja = false; try { indexedDB.databases().then(l => { vieja = l.some(d => d.name === "muestrario" && d.version < 2); }).catch(() => {}); } catch (e) {}
      const r = indexedDB.open("muestrario", 2), t = setTimeout(() => esperaAlmacen(vieja), 1500);
      r.onupgradeneeded = () => { const d = r.result, hay = d.objectStoreNames; if (!hay.contains("raices")) d.createObjectStore("raices", { keyPath: "id" }); if (!hay.contains("fichas")) d.createObjectStore("fichas", { keyPath: "k" }); if (!hay.contains("datos")) d.createObjectStore("datos"); };
      r.onsuccess = () => { clearTimeout(t); r.result.onversionchange = () => { r.result.close(); this.db = null; }; s(r.result); }; r.onerror = () => { clearTimeout(t); n(r.error); };
    });
  },
  async haz(que, modo, fn) { try { const db = await this.abrir(); return await new Promise((s, n) => { const t = db.transaction(que, modo), q = fn(t.objectStore(que)); t.oncomplete = () => s(q ? q.result : true); t.onerror = t.onabort = () => n(t.error); }); } catch (e) { return null; } },
  todas() { return this.haz("raices", "readonly", s => s.getAll()); }, // null si no se ha podido leer
  pon(r) { if (!r.handle) return; return this.haz("raices", "readwrite", s => s.put({ id: r.id, nombre: r.nombre, handle: r.handle, rutas: r.rutas || FUENTES.filter(f => f.r === r.id && !f.z).map(f => f.p), vista: r.vista || 0, viejas: r.viejas || 0, extras: r.extras || [], zips: r.zips || [], enzip: r.enzip || {}, nuevas: r.nuevas || {}, fallidas: r.fallidas || [], sync: !!r.sync })); },
  quita(id) { return this.haz("raices", "readwrite", s => s.delete(id)); },
  quitaFichas(nombre) { return this.haz("fichas", "readwrite", s => s.delete(IDBKeyRange.bound(nombre + "/", nombre + "/\uffff"))); }
};

/* ----- Fichas: datos guardados de lo ya abierto ----- */
const FICHAS = new Map(); let porGuardar = [], fichasNuevas = false, tFichas = 0;
function apuntaFicha(f, info, bytes) {
  if (f.fi && f.fi.s === (bytes || 0) && !!f.fi.r === !!(info && info.rasgos.length) && (!info || f.fi.P !== undefined)) return;
  const x = haceFicha(f.k, info, bytes); FICHAS.set(f.k, x); f.fi = x; fichasNuevas = true; ponBusca(f);
  if (raiz(f.r).handle) { porGuardar.push(x); if (!tFichas) tFichas = setTimeout(guardaFichas, 1500); }
}
function guardaFichas() { clearTimeout(tFichas); tFichas = 0; const l = porGuardar; porGuardar = []; if (l.length) DB.haz("fichas", "readwrite", s => { l.forEach(x => s.put(x)); }); }
// Al quitar una carpeta se borra también lo leído de sus tipografías
function olvidaFichas(nombre) { if (RAICES.some(r => r.nombre === nombre)) return; const p = nombre + "/"; porGuardar = porGuardar.filter(x => !x.k.startsWith(p)); for (const k of [...FICHAS.keys()]) if (k.startsWith(p)) FICHAS.delete(k); return DB.quitaFichas(nombre); }
async function traeFichas() { let l = await DB.haz("fichas", "readonly", s => s.getAll()) || [];
  if (DB.leidas) { const hay = new Set(RAICES.map(r => r.nombre)), sobran = new Set(); l = l.filter(x => { const n = x.k.slice(0, x.k.indexOf("/")), ok = hay.has(n); if (!ok) sobran.add(n); return ok; }); sobran.forEach(n => DB.quitaFichas(n)); }
  l.forEach(x => { if (!FICHAS.has(x.k)) FICHAS.set(x.k, x); }); FUENTES.forEach(f => { if (!f.fi && (f.fi = FICHAS.get(f.k))) ponBusca(f); }); return l.length; }

/* ----- Etiquetas que ya están escritas en las carpetas: «Shellow Font (brush) (buena)» ----- */
const cacheEt = new Map();
function etiquetasDe(dir) {
  if (cacheEt.has(dir)) return cacheEt.get(dir);
  const s = new Set();
  for (const m of dir.matchAll(/\(([^()]{3,40})\)/g)) {
    const t = m[1].trim(), b = llano(t);
    if (/\d|%|wf-x|\boff\b|otf|ttf|woff|descomprimido|comprado|font(meme| meme)|^from |fontpack|impressions|^itc$/.test(b)) continue;
    if (/^muy buen[oa]s?$/.test(b)) s.add("Muy buena"); else if (/^buen[oa]s?$/.test(b)) s.add("Buena"); else s.add(t[0].toUpperCase() + t.slice(1));
  }
  const r = s.size ? [...s] : null; cacheEt.set(dir, r); return r;
}
function ponBusca(f) { const x = f.fi; f.q = llano(f.fam + " " + f.leg + " " + f.p + (x ? " " + (x.F || "") + " " + (x.a || "") : "")); }
function apunta(r, p, z) {
  const j = p.lastIndexOf("/"), n = p.slice(j + 1), f = { id: ++sigId, r: r.id, p, n, ext: extDe(n), ...familiaDe(n, [r.files && r.sueltas ? "" : r.nombre, ...p.split("/").slice(0, -1)]) };
  f.cp = f.clave; f.ca = claveVieja(n); f.k = r.nombre + "/" + p; f.et = etiquetasDe(j < 0 ? "" : p.slice(0, j)); f.fi = FICHAS.get(f.k); if (z) f.z = z;
  if (r.nuevas && r.nuevas[p]) f.nv = r.nuevas[p]; ponBusca(f); FUENTES.push(f); estVieja = true; return f;
}
function apuntaZips(r) { for (const [zp, es] of Object.entries(r.enzip || {})) es.forEach(e => apunta(r, zp + "!/" + e.n, { zp, ...e })); }
function quitaFuentes(rid) { for (let i = FUENTES.length - 1; i >= 0; i--) if (FUENTES[i].r === rid) suelta(FUENTES[i].id); const q = FUENTES.filter(f => f.r !== rid); FUENTES.length = 0; q.forEach(f => FUENTES.push(f)); estVieja = true; }
const raiz = id => RAICES.find(r => r.id === id);
const vale = n => !n.startsWith("._") && EXTS.includes(extDe(n));
const EXT_IMG = ["png", "jpg", "jpeg", "webp", "gif"], EXT_DOC = ["pdf", "txt"], DIR_DATOS = "_muestrario";

// Recorre la carpeta con varias lecturas a la vez. Solo mira nombres: no abre ni descarga ningún archivo.
async function recorre(r, avisa) {
  const rutas = [], extras = [], zips = [], cola = [[r.handle, ""]]; let vivos = 0, viejas = 0; const malas = [];
  await new Promise(fin => {
    const sigue = () => { while (vivos < 12 && cola.length) { vivos++; uno(cola.pop()).finally(() => { vivos--; if (!vivos && !cola.length) fin(); else sigue(); }); } };
    const uno = async ([h, pre]) => {
      try {
        for await (const [n, x] of h.entries()) {
          if (x.kind === "directory") { if (n !== "__MACOSX" && n !== DIR_DATOS && !n.startsWith(".")) cola.push([x, pre + n + "/"]); continue; }
          if (n.startsWith("._")) continue; const e = extDe(n);
          if (EXTS.includes(e)) { rutas.push(pre + n); if (rutas.length % 500 === 0) avisa(rutas.length); }
          else if (EXT_IMG.includes(e) || EXT_DOC.includes(e)) extras.push(pre + n);
          else if (e === "zip") zips.push(pre + n);
          else if (e === "pfb") viejas++;
        }
      } catch (e) { malas.push(pre); }
    };
    sigue();
  });
  return { rutas, extras, zips, viejas, malas };
}

/* ----- Leer archivos ----- */
const dirs = new Map();
async function porRuta(r, p) {
  if (r.files) return r.files.get(p);
  const ps = p.split("/"), n = ps.pop(); let h = r.handle, ac = r.id;
  for (const s of ps) { ac += "/" + s; if (!dirs.has(ac)) { if (dirs.size > 4000) dirs.clear(); const pr = h.getDirectoryHandle(s); pr.catch(() => dirs.delete(ac)); dirs.set(ac, pr); } h = await dirs.get(ac); }
  return (await h.getFileHandle(n)).getFile();
}
async function archivo(f) {
  const r = raiz(f.r); if (!f.z) return porRuta(r, f.p);
  const u = await sacaZip(await porRuta(r, f.z.zp), f.z); return new File([u], f.n);
}
// La fuente suelta y, si hace falta, reparada, para dibujar sus contornos o incrustarla en una imagen
async function bufDe(f) { let b = await (await archivo(f)).arrayBuffer(); try { b = await aSuelta(b); } catch (e) {} return b; }

/* ----- ZIP: mirar dentro sin descomprimirlo entero, y crear uno ----- */
async function leeZip(a) {
  const cola = new DataView(await a.slice(Math.max(0, a.size - 65600)).arrayBuffer()); let i = cola.byteLength - 22;
  while (i >= 0 && cola.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw new Error("zip");
  const tam = cola.getUint32(i + 12, true), des = cola.getUint32(i + 16, true); if (des === 0xffffffff) throw new Error("zip64");
  const b = await a.slice(des, des + tam).arrayBuffer(), v = new DataView(b), out = []; let p = 0;
  while (p + 46 <= b.byteLength && v.getUint32(p, true) === 0x02014b50) {
    const ln = v.getUint16(p + 28, true), u8 = new Uint8Array(b, p + 46, ln), n = new TextDecoder(v.getUint16(p + 8, true) & 0x800 ? "utf-8" : "windows-1252").decode(u8), cif = v.getUint16(p + 8, true) & 1;
    if (!cif && vale(n.slice(n.lastIndexOf("/") + 1)) && !n.includes("__MACOSX/") && !n.split("/").includes("..")) out.push({ n, m: v.getUint16(p + 10, true), c: v.getUint32(p + 20, true), s: v.getUint32(p + 24, true), o: v.getUint32(p + 42, true) });
    p += 46 + ln + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
async function sacaZip(a, e) {
  if (e.s > 6e7) throw new Error("grande");
  const h = new DataView(await a.slice(e.o, e.o + 30).arrayBuffer()), d = e.o + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = a.slice(d, d + e.c);
  if (e.m === 0) return new Uint8Array(await b.arrayBuffer()); if (e.m !== 8) throw new Error("método");
  return new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
}
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return t; })();
const crc = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
function haceZip(l) {
  const partes = [], indice = []; let o = 0; const te = new TextEncoder();
  for (const { n, u } of l) {
    const nb = te.encode(n), c = crc(u), h = new DataView(new ArrayBuffer(30)), x = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true); h.setUint32(14, c, true); h.setUint32(18, u.length, true); h.setUint32(22, u.length, true); h.setUint16(26, nb.length, true);
    x.setUint32(0, 0x02014b50, true); x.setUint16(4, 20, true); x.setUint16(6, 20, true); x.setUint16(8, 0x800, true); x.setUint16(14, 33, true); x.setUint32(16, c, true); x.setUint32(20, u.length, true); x.setUint32(24, u.length, true); x.setUint16(28, nb.length, true); x.setUint32(42, o, true);
    partes.push(h.buffer, nb, u); indice.push(x.buffer, nb); o += 30 + nb.length + u.length;
  }
  const t = indice.reduce((a, b) => a + b.byteLength, 0), f = new DataView(new ArrayBuffer(22));
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, l.length, true); f.setUint16(10, l.length, true); f.setUint32(12, t, true); f.setUint32(16, o, true);
  return new Blob([...partes, ...indice, f.buffer], { type: "application/zip" });
}

/* ----- Cargar bajo demanda ----- */
// CARG: id → {estado:"cola"|"lee"|"lista"|"mal", css, info, face, uso, lento, error, oyen:Set}
const CARG = new Map(), COLA = [], TOPE_VIVAS = 260, A_LA_VEZ = 8;
let leyendo = 0, reloj = 0;
// «quiere» dice si aún hace falta cuando le llega el turno (si se ha pasado de largo, no se lee)
function pide(f, oye, quiere) {
  let c = CARG.get(f.id);
  if (c && c.estado === "mal" && c.reintenta) { CARG.delete(f.id); c = null; }
  if (!c) { c = { estado: "cola", oyen: new Map() }; CARG.set(f.id, c); }
  c.uso = ++reloj;
  if (c.estado === "lista" || c.estado === "mal") { oye(c); return; }
  c.oyen.set(oye, quiere || (() => true));
  if (c.estado === "cola") { const i = COLA.indexOf(f); if (i >= 0) COLA.splice(i, 1); COLA.push(f); turno(); }
}
function turno() {
  while (leyendo < A_LA_VEZ && COLA.length) {
    const f = COLA.shift(), c = CARG.get(f.id); if (!c) continue;
    if (![...c.oyen.values()].some(q => q())) { CARG.delete(f.id); continue; }
    leyendo++; lee(f, c).finally(() => { leyendo--; turno(); limpia(); });
  }
}
async function lee(f, c) {
  c.estado = "lee";
  const di = () => { const o = [...c.oyen.keys()]; if (c.estado !== "lee") c.oyen.clear(); o.forEach(fn => fn(c)); };
  const lento = setTimeout(() => { c.lento = true; di(); }, 1500);
  try {
    let buf;
    try { const a = await archivo(f); c.bytes = a.size; buf = await a.arrayBuffer(); } catch (e) { c.reintenta = true; throw new Error("leer"); }
    if (buf.byteLength < 100) throw new Error("vacia");
    try { buf = await aSuelta(buf); } catch (e) {}
    try { c.info = analiza(buf); } catch (e) { c.info = null; }
    if (FUENTES.length && raiz(f.r)) apuntaFicha(f, c.info, c.bytes);
    c.css = "mu" + f.id; c.face = new FontFace(c.css, buf);
    try { await c.face.load(); } catch (e) { c.face = new FontFace(c.css, arregla(buf)); await c.face.load(); }
    if (c.info && c.info.letras) delete c.info.letras.pares;
    document.fonts.add(c.face); c.estado = "lista";
  } catch (e) { c.estado = "mal"; c.face = null; c.error = e.message === "leer" ? "No se ha podido leer el archivo" : e.message === "vacia" ? "El archivo está vacío" : "El navegador no admite este archivo"; }
  clearTimeout(lento); if (!CARG.has(f.id) && c.face) document.fonts.delete(c.face); di();
}
const carga = (f, quiere) => new Promise(s => pide(f, c => { if (c.estado === "lista" || c.estado === "mal") s(c); }, quiere));
function suelta(id) { const c = CARG.get(id); if (c) { if (c.face) document.fonts.delete(c.face); CARG.delete(id); } }
let enUso = () => false;
function limpia() {
  const v = [...CARG].filter(([, c]) => c.estado === "lista"); if (v.length <= TOPE_VIVAS) return;
  v.sort((a, b) => a[1].uso - b[1].uso).slice(0, v.length - TOPE_VIVAS).forEach(([id]) => { if (!enUso(id)) suelta(id); });
}
// Hace algo con muchos elementos, varios a la vez, con avance y parada
async function porTandas(l, n, fn, avisa, para) {
  let i = 0, h = 0; await Promise.all(Array.from({ length: Math.min(n, l.length) }, async () => { while (i < l.length && !(para && para())) { const x = l[i++]; try { await fn(x); } catch (e) {} h++; avisa && avisa(h, l.length); } })); return h;
}
