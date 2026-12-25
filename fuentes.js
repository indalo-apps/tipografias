/* Muestrario · leer una tipografía y deducir su familia. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const EXTS = ["otf", "ttf", "ttc", "otc", "woff2", "woff"];
const EXT_VIEJAS = ["pfb", "pfm", "afm", "fon", "eot", "dfont"];
const extDe = n => { const i = n.lastIndexOf("."); return i < 0 ? "" : n.slice(i + 1).toLowerCase(); };
const sinExt = n => n.replace(/\.[^.]+$/, "");
const llano = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/* ----- Familia a partir del nombre del archivo (sin abrirlo) ----- */
// Palabras de estilo, con las abreviaturas de Adobe, Linotype y compañía, y su grosor
const PESO = { hairline: 100, thin: 100, th: 100, ultralight: 200, extralight: 200, ultlt: 200, ul: 200, xlight: 200, light: 300, lt: 300, lig: 300, book: 380, bk: 380, regular: 400, reg: 400, rg: 400, roman: 400, normal: 400, medium: 500, med: 500, md: 500, mdm: 500, demi: 600, dm: 600, semibold: 600, demibold: 600, smbd: 600, sb: 600, db: 600, bold: 700, bd: 700, bld: 700, negrita: 700, extrabold: 800, ultrabold: 800, xbold: 800, heavy: 850, hv: 850, black: 900, blk: 900, bla: 900, bl: 900, xblk: 950, ultra: 950, fat: 950 };
const CURSIVA = ["italic", "ital", "it", "ita", "itl", "italica", "oblique", "obl", "slanted", "slant", "kursiv", "inclined"];
const OTRAS = ["semi", "extra", "ext", "extended", "extd", "extnd", "ex", "wide", "wd", "cond", "condensed", "cn", "cnd", "narrow", "nar", "compressed", "comp", "xcond", "xcn", "scn", "expanded", "capt", "caption", "disp", "display", "subh", "subhead", "text", "sc", "osf", "lf", "tf", "smallcaps", "caps", "exp", "expert", "tab", "webfont", "web", "otf", "ttf", "woff", "variablefont", "variable", "vf", "wght", "opsz", "wdth", "copy", "copia", "x", "font", "fonts"];
const ESTILO = new Set([...Object.keys(PESO), ...CURSIVA, ...OTRAS]);
const trozos = s => s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(/[\s_\-.,()[\]+]+/).filter(Boolean);
function familiaDe(archivo) {
  // El « 2» o « 3» del final lo pone el Mac al copiar: es la misma tipografía
  const base = sinExt(archivo).trim().replace(/([^\d\s.]) \d$/, "$1"), t = trozos(base), est = [];
  let n = t.length;
  // «Archer-BoldItal-Pro»: la marca Pro o Std va detrás del estilo
  if (n > 2 && /^(pro|std)$/i.test(t[n - 1]) && ESTILO.has(t[n - 2].toLowerCase())) { const m = t.pop(); n--; let k = n; while (k > 1 && ESTILO.has(t[k - 1].toLowerCase())) k--; t.splice(k, 0, m); n++; }
  while (n > 1 && (ESTILO.has(t[n - 1].toLowerCase()) || (/^\d$/.test(t[n - 1]) && ESTILO.has((t[n - 2] || "").toLowerCase())))) { n--; est.unshift(t[n]); }
  const fam = t.slice(0, n).join(" ") || base, bajos = est.map(x => x.toLowerCase());
  let peso = 400; const j = bajos.join(" ");
  if (/\b(extra|ultra) ?(bold|bd)/.test(j)) peso = 800; else if (/\b(extra|ultra) ?(light|lt)/.test(j)) peso = 200; else if (/\b(semi|demi) ?(bold|bd)/.test(j)) peso = 600;
  else for (const b of bajos) if (PESO[b]) { peso = PESO[b]; break; }
  const cursiva = bajos.some(b => CURSIVA.includes(b)), raro = bajos.filter(b => OTRAS.includes(b) && !["otf", "ttf", "woff", "text", "web", "webfont"].includes(b)).length;
  return { fam, clave: llano(fam).replace(/[^\p{L}\p{N}]/gu, "") || llano(fam), estilo: est.filter(x => !/^(otf|ttf|woff|webfont|\d)$/i.test(x)).join(" ") || "Regular", peso, cursiva, raro };
}

// Nombres de archivo que no dicen nada (LT_53740, TMSC____): al abrirlos se enseña su nombre de verdad
const enClave = f => /_{2,}|\d{4,}|^lte?_?\d+/i.test(sinExt(f.n)) || /^[A-Z0-9_]{4,8}$/.test(sinExt(f.n));

/* ----- Contenedores: WOFF y TTC se pasan a una fuente suelta ----- */
async function infla(u8) {
  const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
function monta(sabor, tablas) {
  const n = tablas.length, tot = tablas.reduce((a, t) => a + ((t.d.length + 3) & ~3), 12 + 16 * n), out = new Uint8Array(tot), v = new DataView(out.buffer);
  const e = Math.floor(Math.log2(n || 1)), sr = 16 * 2 ** e;
  v.setUint32(0, sabor); v.setUint16(4, n); v.setUint16(6, sr); v.setUint16(8, e); v.setUint16(10, n * 16 - sr);
  let o = 12 + 16 * n;
  tablas.sort((a, b) => a.tag < b.tag ? -1 : 1).forEach((t, i) => {
    const p = 12 + 16 * i; for (let k = 0; k < 4; k++) out[p + k] = t.tag.charCodeAt(k);
    v.setUint32(p + 4, t.sum); v.setUint32(p + 8, o); v.setUint32(p + 12, t.d.length); out.set(t.d, o); o += (t.d.length + 3) & ~3;
  });
  return out.buffer;
}
const tagEn = (v, o) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
async function aSuelta(buf) {
  const v = new DataView(buf), firma = tagEn(v, 0);
  if (firma === "ttcf") {
    const b = v.getUint32(12), n = v.getUint16(b + 4), T = [];
    for (let i = 0; i < n; i++) { const p = b + 12 + 16 * i; T.push({ tag: tagEn(v, p), sum: v.getUint32(p + 4), d: new Uint8Array(buf, v.getUint32(p + 8), v.getUint32(p + 12)) }); }
    return monta(v.getUint32(b), T);
  }
  if (firma === "wOFF") {
    const n = v.getUint16(12), T = [];
    for (let i = 0; i < n; i++) {
      const p = 44 + 20 * i, c = v.getUint32(p + 8), l = v.getUint32(p + 12); let d = new Uint8Array(buf, v.getUint32(p + 4), c);
      if (c < l) d = await infla(d); T.push({ tag: tagEn(v, p), sum: v.getUint32(p + 16), d });
    }
    return monta(v.getUint32(4), T);
  }
  return buf;
}

/* ----- Datos de dentro ----- */
function analiza(buf) {
  const v = new DataView(buf), f = tagEn(v, 0), T = {};
  if (f === "wOF2") return null;
  const n = v.getUint16(4);
  for (let i = 0; i < n; i++) { const p = 12 + 16 * i; T[tagEn(v, p)] = [v.getUint32(p + 8), v.getUint32(p + 12)]; }
  const seguro = (fn, d) => { try { return fn(); } catch (e) { return d; } };
  return {
    tipo: f === "OTTO" ? "OpenType (curvas PostScript)" : "TrueType",
    nombres: seguro(() => nombres(v, T.name), {}),
    glifos: seguro(() => v.getUint16(T.maxp[0] + 4), 0),
    letras: seguro(() => letras(v, T.cmap), null),
    rasgos: seguro(() => rasgos(v, T.GSUB), []),
    ejes: seguro(() => ejes(v, T.fvar), [])
  };
}
function nombres(v, t) {
  if (!t) return {};
  const b = t[0], n = v.getUint16(b + 2), so = b + v.getUint16(b + 4), out = {}, pts = {};
  for (let i = 0; i < n; i++) {
    const p = b + 6 + 12 * i, pl = v.getUint16(p), lang = v.getUint16(p + 4), id = v.getUint16(p + 6), len = v.getUint16(p + 8), o = so + v.getUint16(p + 10);
    if (id > 25) continue;
    const pt = pl === 3 ? (lang === 0x409 ? 3 : (lang & 0x3ff) === 0x0a ? 4 : 1) : pl === 0 ? 1 : lang === 0 ? 2 : 0;
    if (pts[id] !== undefined && pts[id] >= pt) continue;
    const u = new Uint8Array(v.buffer, o, len), s = new TextDecoder(pl === 1 ? "macintosh" : "utf-16be").decode(u).replace(/\0/g, "").trim();
    if (s) { out[id] = s; pts[id] = pt; }
  }
  return out;
}
// Tramos [desde, hasta] de los caracteres que tiene la fuente
function letras(v, t) {
  const b = t[0], n = v.getUint16(b + 2); let mejor = null, pm = -1, simbolo = false;
  for (let i = 0; i < n; i++) {
    const p = b + 4 + 8 * i, pl = v.getUint16(p), en = v.getUint16(p + 2), o = b + v.getUint32(p + 4), fm = v.getUint16(o);
    if (![0, 4, 6, 12].includes(fm)) continue;
    const pt = pl === 3 && en === 10 ? 5 : pl === 3 && en === 1 ? 4 : pl === 0 ? 3 : pl === 3 && en === 0 ? 2 : 0;
    if (pt > pm) { pm = pt; mejor = [o, fm]; simbolo = pl === 3 && en === 0; }
  }
  if (!mejor || pm === 0) return null;
  const [o, fm] = mejor, R = [], P = R.pares = [], mete = (c, g) => { P.push([c, g]); const u = R[R.length - 1]; if (u && u[1] === c - 1) u[1] = c; else R.push([c, c]); };
  if (fm === 4) {
    const sc = v.getUint16(o + 6) / 2, fin = o + 14, ini = fin + 2 * sc + 2, dl = ini + 2 * sc, ro = dl + 2 * sc;
    for (let i = 0; i < sc; i++) {
      const a = v.getUint16(ini + 2 * i), z = v.getUint16(fin + 2 * i), d = v.getUint16(dl + 2 * i), r = v.getUint16(ro + 2 * i);
      for (let c = a; c <= z && c < 0xffff; c++) {
        let g; if (!r) g = (c + d) & 0xffff; else { const q = ro + 2 * i + r + 2 * (c - a); g = q + 1 < v.byteLength ? v.getUint16(q) : 0; if (g) g = (g + d) & 0xffff; }
        if (g) mete(c, g);
      }
    }
  } else if (fm === 12) { const k = v.getUint32(o + 12); for (let i = 0; i < k; i++) { const a = v.getUint32(o + 16 + 12 * i), z = v.getUint32(o + 20 + 12 * i), g = v.getUint32(o + 24 + 12 * i); R.push([a, z]); for (let c = a; c <= z && P.length < 70000; c++) P.push([c, g + c - a]); } }
  else if (fm === 6) { const a = v.getUint16(o + 6), k = v.getUint16(o + 8); for (let i = 0; i < k; i++) { const g = v.getUint16(o + 10 + 2 * i); if (g) mete(a + i, g); } }
  else for (let i = 0; i < 256; i++) { const g = v.getUint8(o + 6 + i); if (g) mete(i, g); }
  R.simbolo = simbolo; return R;
}
// Muchas tipografías de los noventa traen errores pequeños que el navegador no perdona.
// Se rehace en memoria la tabla de caracteres y se quitan las tablas prescindibles; el archivo no se toca.
function arregla(buf) {
  const v = new DataView(buf), n = v.getUint16(4), T = [], G = [], usar = ["head", "hhea", "maxp", "hmtx", "OS/2", "name", "post", "cvt ", "fpgm", "prep", "loca", "glyf", "CFF ", "gasp"]; let cm;
  for (let i = 0; i < n; i++) { const p = 12 + 16 * i, tag = tagEn(v, p), o = v.getUint32(p + 8), l = v.getUint32(p + 12); if (tag === "cmap") cm = [o, l]; else if (usar.includes(tag)) T.push({ tag, sum: v.getUint32(p + 4), d: new Uint8Array(buf, o, Math.min(l, buf.byteLength - o)) }); }
  const R = letras(v, cm); if (!R) throw new Error("sin caracteres");
  const tope = v.getUint16(T.find(t => t.tag === "maxp").d.byteOffset + 4);
  for (let [c, g] of R.pares.sort((a, b) => a[0] - b[0])) {
    if (g >= tope) continue; if (R.simbolo && c >= 0xf000 && c < 0xf100) c -= 0xf000;
    const u = G[G.length - 1]; if (u && c <= u[1]) continue; if (u && u[1] === c - 1 && u[2] + c - u[0] === g) u[1] = c; else G.push([c, c, g]);
  }
  const d = new Uint8Array(28 + 12 * G.length), w = new DataView(d.buffer);
  w.setUint16(2, 1); w.setUint16(4, 3); w.setUint16(6, 10); w.setUint32(8, 12); w.setUint16(12, 12); w.setUint32(16, 16 + 12 * G.length); w.setUint32(24, G.length);
  G.forEach((g, i) => g.forEach((x, j) => w.setUint32(28 + 12 * i + 4 * j, x)));
  T.push({ tag: "cmap", sum: 0, d }); return monta(v.getUint32(0), T);
}
function tiene(R, c) {
  if (!R) return true;
  const hay = x => { let a = 0, z = R.length - 1; while (a <= z) { const m = (a + z) >> 1; if (x < R[m][0]) z = m - 1; else if (x > R[m][1]) a = m + 1; else return true; } return false; };
  return hay(c) || (R.simbolo && c < 256 && hay(0xf000 + c));
}
function rasgos(v, t) {
  if (!t) return [];
  const b = t[0] + v.getUint16(t[0] + 6), n = v.getUint16(b), s = new Set();
  for (let i = 0; i < n; i++) s.add(tagEn(v, b + 2 + 6 * i));
  return [...s].filter(x => RASGOS[x] || /^ss\d\d$/.test(x)).sort();
}
function ejes(v, t) {
  if (!t) return [];
  const b = t[0], o = b + v.getUint16(b + 4), n = v.getUint16(b + 8), sz = v.getUint16(b + 10), fx = p => v.getInt32(p) / 65536, out = [];
  for (let i = 0; i < n; i++) { const p = o + sz * i; if (!(v.getUint16(p + 16) & 1)) out.push({ tag: tagEn(v, p), min: fx(p + 4), def: fx(p + 8), max: fx(p + 12) }); }
  return out;
}
const CASTELLANO = "ñÑáéíóúüÁÉÍÓÚÜ¿¡";
const faltan = (R, txt) => [...new Set([...txt])].filter(c => c.trim() && !tiene(R, c.codePointAt(0)));
