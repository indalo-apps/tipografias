/* Muestrario · abrir carpetas, recordar las elegidas y cargar las tipografías según hacen falta.
   © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const PUEDE_CARPETAS = "showDirectoryPicker" in window;
const FUENTES = [];            // {id, r (carpeta raíz), p (ruta), n (archivo), ext, fam, clave, estilo, peso, cursiva, raro, q}
const RAICES = [];             // {id, nombre, handle?, files?, abierta, viejas, contando}
let sigId = 0;

const DB = {
  async abrir() { if (this.db) return this.db; return this.db = await new Promise((s, n) => { const r = indexedDB.open("muestrario", 1); r.onupgradeneeded = () => r.result.createObjectStore("raices", { keyPath: "id" }); r.onsuccess = () => s(r.result); r.onerror = () => n(r.error); }); },
  async haz(modo, fn) { try { const db = await this.abrir(); return await new Promise((s, n) => { const t = db.transaction("raices", modo), q = fn(t.objectStore("raices")); t.oncomplete = () => s(q && q.result); t.onerror = t.onabort = () => n(t.error); }); } catch (e) { return null; } },
  todas() { return this.haz("readonly", s => s.getAll()).then(x => x || []); },
  pon(r) { return this.haz("readwrite", s => s.put({ id: r.id, nombre: r.nombre, handle: r.handle, rutas: FUENTES.filter(f => f.r === r.id).map(f => f.p), viejas: r.viejas || 0 })); },
  quita(id) { return this.haz("readwrite", s => s.delete(id)); }
};
function apunta(r, p) {
  const n = p.slice(p.lastIndexOf("/") + 1), f = { id: ++sigId, r: r.id, p, n, ext: extDe(n), ...familiaDe(n) };
  f.q = llano(f.fam + " " + f.estilo + " " + n + " " + p); f.k = r.nombre + "/" + p; FUENTES.push(f); return f;
}
function quitaFuentes(rid) { for (let i = FUENTES.length - 1; i >= 0; i--) if (FUENTES[i].r === rid) { suelta(FUENTES[i].id); FUENTES.splice(i, 1); } }
const raiz = id => RAICES.find(r => r.id === id);
const vale = n => !n.startsWith("._") && EXTS.includes(extDe(n));

// Recorre la carpeta con varias lecturas a la vez. Solo mira nombres: no abre ni descarga ningún archivo.
async function recorre(r, avisa) {
  const rutas = [], cola = [[r.handle, ""]]; let vivos = 0, viejas = 0, malas = 0;
  await new Promise(fin => {
    const sigue = () => { while (vivos < 12 && cola.length) { vivos++; uno(cola.pop()).finally(() => { vivos--; if (!vivos && !cola.length) fin(); else sigue(); }); } };
    const uno = async ([h, pre]) => {
      try {
        for await (const [n, x] of h.entries()) {
          if (x.kind === "directory") { if (n !== "__MACOSX" && !n.startsWith(".")) cola.push([x, pre + n + "/"]); }
          else if (vale(n)) { rutas.push(pre + n); if (rutas.length % 500 === 0) avisa(rutas.length); }
          else if (EXT_VIEJAS.includes(extDe(n)) && extDe(n) === "pfb") viejas++;
        }
      } catch (e) { malas++; }
    };
    sigue();
  });
  return { rutas, viejas, malas };
}

/* ----- Cargar bajo demanda ----- */
// CARG: id → {estado:"cola"|"lee"|"lista"|"mal", css, info, face, uso, lento, error, oyen:Set}
const CARG = new Map(), COLA = [], TOPE_VIVAS = 260, A_LA_VEZ = 8;
let leyendo = 0, reloj = 0;
const dirs = new Map();
async function archivo(f) {
  const r = raiz(f.r);
  if (r.files) return r.files.get(f.p);
  const ps = f.p.split("/"), n = ps.pop(); let h = r.handle, ac = r.id;
  for (const s of ps) { ac += "/" + s; if (!dirs.has(ac)) { if (dirs.size > 4000) dirs.clear(); const pr = h.getDirectoryHandle(s); pr.catch(() => dirs.delete(ac)); dirs.set(ac, pr); } h = await dirs.get(ac); }
  return (await h.getFileHandle(n)).getFile();
}
// «quiere» dice si aún hace falta cuando le llega el turno (si se ha pasado de largo, no se lee)
function pide(f, oye, quiere) {
  let c = CARG.get(f.id);
  if (c && c.estado === "mal" && c.reintenta) { CARG.delete(f.id); c = null; }
  if (!c) { c = { estado: "cola", oyen: new Set() }; CARG.set(f.id, c); }
  c.uso = ++reloj;
  if (c.estado === "lista" || c.estado === "mal") { oye(c); return; }
  c.oyen.add(oye); c.quiere = quiere;
  if (c.estado === "cola") { const i = COLA.indexOf(f); if (i >= 0) COLA.splice(i, 1); COLA.push(f); turno(); }
}
function turno() {
  while (leyendo < A_LA_VEZ && COLA.length) {
    const f = COLA.shift(), c = CARG.get(f.id);
    if (!c) continue;
    if (c.quiere && !c.quiere()) { CARG.delete(f.id); continue; }
    leyendo++; lee(f, c).finally(() => { leyendo--; turno(); limpia(); });
  }
}
async function lee(f, c) {
  c.estado = "lee";
  const di = () => { const o = [...c.oyen]; if (c.estado !== "lee") c.oyen.clear(); o.forEach(fn => fn(c)); };
  const lento = setTimeout(() => { c.lento = true; di(); }, 1500);
  try {
    let buf;
    try { const a = await archivo(f); c.bytes = a.size; buf = await a.arrayBuffer(); } catch (e) { c.reintenta = true; throw new Error("leer"); }
    if (buf.byteLength < 100) throw new Error("vacia");
    try { buf = await aSuelta(buf); } catch (e) {}
    try { c.info = analiza(buf); } catch (e) { c.info = null; }
    c.css = "mu" + f.id; c.face = new FontFace(c.css, buf);
    try { await c.face.load(); } catch (e) { c.face = new FontFace(c.css, arregla(buf)); await c.face.load(); }
    if (c.info && c.info.letras) delete c.info.letras.pares;
    document.fonts.add(c.face);
    c.estado = "lista";
  } catch (e) { c.estado = "mal"; c.face = null; c.error = e.message === "leer" ? "No se ha podido leer el archivo" : e.message === "vacia" ? "El archivo está vacío" : "El navegador no admite este archivo"; }
  clearTimeout(lento); if (!CARG.has(f.id) && c.face) document.fonts.delete(c.face); di();
}
function suelta(id) { const c = CARG.get(id); if (c) { if (c.face) document.fonts.delete(c.face); CARG.delete(id); } }
let enUso = () => false;
function limpia() {
  const v = [...CARG].filter(([, c]) => c.estado === "lista"); if (v.length <= TOPE_VIVAS) return;
  v.sort((a, b) => a[1].uso - b[1].uso).slice(0, v.length - TOPE_VIVAS).forEach(([id]) => { if (!enUso(id)) suelta(id); });
}
