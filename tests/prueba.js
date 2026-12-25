// Pruebas de Muestrario (Playwright). Uso: npm i playwright axe-core · node tests/prueba.js
const http = require("http"), fs = require("fs"), path = require("path"), cp = require("child_process"), { chromium } = require("playwright");
const axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"), ROOT = path.join(__dirname, ".."), CAP = process.env.CAPTURAS;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith(path.sep)) f += "index.html"; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(e ? "" : d); }); });
let ok = 0; const fallos = [], eq = (n, a, b) => JSON.stringify(a) === JSON.stringify(b) ? ok++ : fallos.push(`${n}: esperado ${JSON.stringify(b)}, salió ${JSON.stringify(a)}`), si = (n, v) => eq(n, !!v, true);
const T = n => fs.readFileSync(path.join(__dirname, "tipos", n)).toString("base64");
const CARPETA = { "--- Favoritos ---/Alfa/Alfa-Regular.ttf": T("Alfa-Regular.ttf"), "--- Favoritos ---/Alfa/Alfa-Bold.ttf": T("Alfa-Bold.ttf"), "otf/Alfa-Regular 2.ttf": T("Alfa-Regular.ttf"), "otf/Beta-Regular.ttf": T("Beta-Regular.ttf"), "otf/GammaSwsh.ttf": T("GammaSwsh.ttf"), "Delta.woff": T("Delta.woff"), "Epsilon.ttc": T("Epsilon.ttc"), "LT_53740.ttf": T("LT_53740.ttf"), "Zeta-Antigua.ttf": T("Zeta-Antigua.ttf"), "Rota.ttf": Buffer.alloc(400, 7).toString("base64"), "vieja.pfb": "AAAA", "leeme.txt": "AAAA", "._Alfa.ttf": "AAAA" };
// La carpeta de prueba es de verdad: vive en el almacén privado del navegador (OPFS) y el selector la devuelve
const monta = (pg, c) => pg.evaluate(async c => {
  const o = await navigator.storage.getDirectory(), raiz = await o.getDirectoryHandle("Tipos", { create: true });
  for (const [p, b] of Object.entries(c)) { const ps = p.split("/"), n = ps.pop(); let d = raiz; for (const s of ps) d = await d.getDirectoryHandle(s, { create: true }); const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(Uint8Array.from(atob(b), x => x.charCodeAt(0))); await w.close(); }
}, c);
(async () => {
  try { cp.execFileSync("node", [path.join(ROOT, "herramientas/sellar.js"), "--comprobar"], { stdio: "pipe" }); ok++; } catch (e) { fallos.push("sellado: " + e.stderr); }
  await new Promise(r => srv.listen(0, r)); const URL = `http://localhost:${srv.address().port}/`, br = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const nuevo = async (o = {}) => {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "es-ES", ...o }), pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
    await ctx.addInitScript(() => { window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle("Tipos"); });
    await pg.goto(URL); await pg.waitForSelector("h1"); return { ctx, pg, errs };
  };
  const listo = (pg, n) => pg.waitForFunction(n => /archivos?$/.test(document.querySelector("#cuenta")?.textContent) && document.querySelectorAll(".caja").length >= n && !document.querySelector(".caja.esp"), n);
  const accesible = async (pg, n, sin = []) => { await pg.evaluate(axe); const v = await pg.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] }).then(r => r.violations.map(x => x.id + ": " + x.nodes.slice(0, 2).map(y => y.target + " " + (y.any[0] || {}).message).join(" / ")))); eq("axe " + n, v.filter(x => !sin.some(s => x.startsWith(s))), []); };
  const cap = (pg, n) => CAP && pg.screenshot({ path: path.join(CAP, n + ".png") });

  { const { ctx, pg, errs } = await nuevo(); await monta(pg, CARPETA); await accesible(pg, "bienvenida"); await cap(pg, "1-bienvenida");
    await pg.click("#otra"); await listo(pg, 8);
    si("cuenta sin contar ocultos ni pfb", /^8 familias · 10 archivos$/.test(await pg.locator("#cuenta").innerText()));
    eq("nombre de verdad en los archivos en clave", await pg.locator('.pie b:text-is("Nombre Real")').count(), 1);
    eq("la antigua se arregla sola", await pg.evaluate(() => document.fonts.check('20px "' + CARG.get(FUENTES.find(f => f.n.startsWith("Zeta")).id).css + '"')), true); eq("solo la rota falla", await pg.locator(".mu.mal").count(), 1);
    eq("woff y ttc se ven", await pg.evaluate(() => ["Delta", "Epsilon"].map(n => /^"?mu\d+/.test([...document.querySelectorAll(".caja")].find(c => c.querySelector("b").textContent === n).querySelector(".mu").style.fontFamily))), [true, true]);
    si("avisa de la que no tiene ñ", /sin ñ/.test(await pg.locator('.caja:has(b:text-is("Beta")) .det').innerText()));
    await pg.fill("#tx", "Año"); await pg.waitForTimeout(400); eq("recuadra lo que falta", await pg.locator(".caja .falta").allInnerTexts(), ["ñ"]);
    await pg.click("#fam"); await listo(pg, 9); si("sin familias, juntando la copia « 2»", /^9 tipografías · 10 archivos$/.test(await pg.locator("#cuenta").innerText())); await pg.click("#fam");
    await pg.click('.ir:has-text("Favoritos")'); await listo(pg, 1); eq("carpeta", await pg.locator("#titulo").innerText(), "Favoritos"); si("carpeta filtra", /^1 familia · 2 archivos$/.test(await pg.locator("#cuenta").innerText()));
    await pg.fill("#q", "gam"); await pg.waitForSelector("#q-todas"); await pg.click("#q-todas"); await listo(pg, 1); eq("busca en todas", await pg.locator(".pie b").allInnerTexts(), ["Gamma Swsh"]);
    await pg.click(".est"); eq("favorita guardada", await pg.evaluate(() => JSON.parse(localStorage["muestrario.fav"])), ["Tipos/otf/GammaSwsh.ttf"]);
    await pg.click(".ver"); await pg.waitForSelector("#fi .enorme"); await pg.click('[data-ras="swsh"]'); si("enciende las florituras", /"swsh"( 1)?(,|$)/.test(await pg.evaluate(() => document.querySelector("#fi .f").style.fontFeatureSettings)));
    await accesible(pg, "ficha"); await pg.keyboard.press("Escape"); await pg.fill("#q", ""); await pg.click('[data-sel="todas"]'); await listo(pg, 8);
    await pg.click('.caja:has(b:text-is("Alfa")) .ver'); await pg.waitForSelector("#fi .enorme"); eq("estilos sin repetir", await pg.locator("[data-est] .det").allInnerTexts(), ["Regular", "Bold"]); eq("dónde está, con la copia", await pg.locator("[data-ruta]").count(), 2);
    await pg.click("#fi-sig"); await pg.waitForSelector(".castella b"); eq("siguiente", await pg.locator("#sh-t").innerText(), "Beta"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(100);
    await accesible(pg, "claro"); await cap(pg, "2-claro"); await pg.click("#aj"); await pg.click('[data-theme-set="dark"]'); await accesible(pg, "ajustes oscuro"); await pg.keyboard.press("Escape"); await accesible(pg, "oscuro"); await cap(pg, "3-oscuro");
    // Al volver: abre sola la carpeta recordada, conserva la favorita y nota los cambios
    await pg.evaluate(async () => { const r = await (await navigator.storage.getDirectory()).getDirectoryHandle("Tipos"); await r.removeEntry("Delta.woff"); }); await pg.reload(); await listo(pg, 7);
    si("recuerda la carpeta y nota lo borrado", /^7 familias · 9 archivos$/.test(await pg.locator("#cuenta").innerText())); eq("sigue la favorita", await pg.locator("#n-fav").innerText(), "1");
    await pg.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true)); await pg.reload(); await ctx.setOffline(true); await pg.reload(); await listo(pg, 7); ok++;
    eq("sin errores", errs, []); await ctx.close(); }

  // 56.000 archivos: la página solo tiene las tarjetas que se ven, y buscar es inmediato
  { const { ctx, pg, errs } = await nuevo(); const ms = await pg.evaluate(() => { const r = { id: "r1", nombre: "Muchas", abierta: true, files: new Map() }; RAICES.push(r); for (let i = 0; i < 56000; i++) apunta(r, `c${i % 60}/s${i % 900}/Letra${String.fromCharCode(65 + i % 26, 97 + (i / 26 | 0) % 26, 97 + (i / 676 | 0) % 26)}x${i / 3 | 0}-${["Regular", "Bold", "Italic"][i % 3]}.otf`); const t = performance.now(); ordena(); render(); return performance.now() - t; });
    si("56.000 en menos de 4 s (" + Math.round(ms) + " ms)", ms < 4000); si("pocas tarjetas", await pg.locator(".caja").count() < 80);
    const b = await pg.evaluate(() => { const t = performance.now(); ui.q = "letraab"; pintaTodo(true); return performance.now() - t; }); si("buscar en menos de 400 ms (" + Math.round(b) + ")", b < 400); console.log("56.000:", Math.round(ms), "ms; buscar:", Math.round(b), "ms");
    await pg.evaluate(() => { ui.q = ""; pintaTodo(true); document.querySelector("#lista").scrollTop = 1e6; }); await pg.waitForTimeout(400); si("al bajar hay tarjetas", await pg.evaluate(() => { const l = document.querySelector("#lista").getBoundingClientRect(); return [...document.querySelectorAll(".caja")].some(c => { const r = c.getBoundingClientRect(); return r.top < l.bottom && r.bottom > l.top; }); })); eq("sin errores (muchas)", errs, []); await ctx.close(); }

  // Móvil, con archivos sueltos y letra muy grande
  { const { ctx, pg } = await nuevo({ viewport: { width: 390, height: 844 }, hasTouch: true }); await pg.setInputFiles("#in-files", ["Alfa-Regular.ttf", "Beta-Regular.ttf"].map(n => path.join(__dirname, "tipos", n))); await listo(pg, 2);
    await cap(pg, "4-movil"); await pg.evaluate(() => { PREF.fs = "xl"; applyLook(); pintaLista(true); }); await pg.waitForTimeout(300); eq("no se sale de ancho", await pg.evaluate(() => document.documentElement.scrollWidth), 390);
    const peq = await pg.evaluate(() => [...document.querySelectorAll("button,select,input:not([hidden])")].filter(x => { const r = x.getBoundingClientRect(); return r.width && r.height < 43.5; }).map(x => x.id || x.className)); eq("44 px", peq, []);
    await pg.click("#cajon"); si("cajón de carpetas", await pg.locator("#lado").isVisible()); await accesible(pg, "móvil, carpetas", ["landmark-one-main", "page-has-heading-one"]); await pg.click('[data-sel="fav"]'); si("vuelve a la lista", await pg.locator("#nada").isVisible()); await ctx.close(); }
  await br.close(); srv.close(); console.log(ok + " correctas"); if (fallos.length) { console.error("FALLOS:\n- " + fallos.join("\n- ")); process.exit(1); }
})();
