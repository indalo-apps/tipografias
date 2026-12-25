// Piezas comunes de las pruebas: servidor, navegador y una carpeta de verdad en el almacén privado del navegador (OPFS)
const http = require("http"), fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const A = module.exports = { ok: 0, fallos: [], version: null };
A.eq = (n, a, b) => JSON.stringify(a) === JSON.stringify(b) ? A.ok++ : A.fallos.push(`${n}: esperado ${JSON.stringify(b)}, salió ${JSON.stringify(a)}`);
A.si = (n, v) => A.eq(n, !!v, true);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/version.json" && A.version) { r.writeHead(200, { "content-type": "application/json" }); return r.end(JSON.stringify({ version: A.version })); } let f = path.join(ROOT, u); if (f.endsWith(path.sep)) f += "index.html"; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(e ? "" : d); }); });
A.sirve = async () => { await new Promise(r => srv.listen(0, r)); return A.URL = `http://localhost:${srv.address().port}/`; };
A.cierra = () => srv.close();
A.T = n => fs.readFileSync(path.join(__dirname, "tipos", n)).toString("base64");
A.monta = (pg, c) => pg.evaluate(async c => { const raiz = await (await navigator.storage.getDirectory()).getDirectoryHandle("Tipos", { create: true });
  for (const [p, b] of Object.entries(c)) { const ps = p.split("/"), n = ps.pop(); let d = raiz; for (const s of ps) d = await d.getDirectoryHandle(s, { create: true }); const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(Uint8Array.from(atob(b), x => x.charCodeAt(0))); await w.close(); } }, c);
A.fin = () => { console.log(A.ok + " correctas"); if (A.fallos.length) { console.error("FALLOS:\n- " + A.fallos.join("\n- ")); process.exit(1); } };
