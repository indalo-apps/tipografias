// Pruebas de Tipografías (Playwright). Uso: npm i playwright axe-core · node tests/prueba.js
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
    eq("woff y ttc se ven", await pg.evaluate(() => ["Delta", "Epsilon"].map(n => /^"?mu\d+/.test([...document.querySelectorAll(".caja")].find(c => c.querySelector("b").textContent === n).querySelector(".mu span").style.fontFamily))), [true, true]);
    si("avisa de la que no tiene ñ", /sin ñ/.test(await pg.locator('.caja:has(b:text-is("Beta")) .det').innerText()));
    await pg.fill("#tx", "Año"); await pg.waitForTimeout(400); eq("recuadra lo que falta", await pg.locator(".caja .falta").allInnerTexts(), ["ñ"]);
    await pg.click("#fam"); await listo(pg, 9); si("sin familias, juntando la copia « 2»", /^9 tipografías · 10 archivos$/.test(await pg.locator("#cuenta").innerText())); await pg.click("#fam");
    await pg.click('.ir:has-text("Favoritos")'); await listo(pg, 1); eq("carpeta", await pg.locator("#titulo").innerText(), "Favoritos"); si("carpeta filtra", /^1 familia · 2 archivos$/.test(await pg.locator("#cuenta").innerText()));
    await pg.fill("#q", "gam"); await pg.waitForSelector("#q-todas"); await pg.click("#q-todas"); await listo(pg, 1); eq("busca en todas", await pg.locator(".pie b").allInnerTexts(), ["Gamma Swsh"]);
    await pg.click(".est[data-fav]"); await pg.waitForTimeout(400); eq("favorita guardada", await pg.evaluate(() => PLANO["~gammaswsh\tl:fav"][0]), 1);
    await pg.click(".ver"); await pg.waitForSelector("#fi .enorme"); await pg.click('[data-ras="swsh"]'); si("enciende las florituras", /"swsh"( 1)?(,|$)/.test(await pg.evaluate(() => document.querySelector("#fi .f").style.fontFeatureSettings)));
    await accesible(pg, "ficha"); await pg.keyboard.press("Escape"); await pg.fill("#q", ""); await pg.click('.ir:has-text("Todas")'); await listo(pg, 8);
    await pg.click('.caja:has(b:text-is("Alfa")) .ver'); await pg.waitForSelector("#fi .enorme"); eq("estilos sin repetir", await pg.locator("[data-est] .det").allInnerTexts(), ["Regular", "Negrita"]); eq("dónde está, con la copia", await pg.locator("[data-ruta]").count(), 2);
    await pg.click("#fi-sig"); await pg.waitForSelector(".castella b"); eq("siguiente", await pg.locator("#sh-t").innerText(), "Beta"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(100);
    await accesible(pg, "claro"); await cap(pg, "2-claro"); await pg.click("#aj"); await pg.click('[data-theme-set="dark"]'); await accesible(pg, "ajustes oscuro"); await pg.keyboard.press("Escape"); await accesible(pg, "oscuro"); await cap(pg, "3-oscuro");
    // Al volver: abre sola la carpeta recordada, conserva la favorita y nota los cambios
    await pg.evaluate(async () => { const r = await (await navigator.storage.getDirectory()).getDirectoryHandle("Tipos"); await r.removeEntry("Delta.woff"); }); await pg.reload(); await listo(pg, 7);
    si("recuerda la carpeta y nota lo borrado", /^7 familias · 9 archivos$/.test(await pg.locator("#cuenta").innerText())); eq("sigue la favorita", await pg.locator('[data-nl="fav"]').innerText(), "1");
    await pg.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true)); await pg.reload(); await ctx.setOffline(true); await pg.reload(); await listo(pg, 7); ok++;
    eq("sin errores", errs, []); await ctx.close(); }

  // 2.0 · listas, notas, etiquetas, descartadas, filtros, zip, nuevas, adornos, informe y carpeta compartida
  { const { ctx, pg, errs } = await nuevo({ acceptDownloads: true }), J = "Kappa/Kappa Font (muy buena)/Kappa-SmbdIt.ttf";
    const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    await monta(pg, { "Uno/Alfa-Regular.ttf": T("Alfa-Regular.ttf"), "Dos/Alfa-Regular 2.ttf": T("Alfa-Regular.ttf"), "Dos/Alfa-Bold.ttf": T("Alfa-Bold.ttf"), "Tres/Alfa-Bold.ttf": T("Alfa-Regular.ttf"), "Beta-Regular.ttf": T("Beta-Regular.ttf"), "GammaSwsh.ttf": T("GammaSwsh.ttf"), "Adornos-Extras.ttf": T("Adornos-Extras.ttf"), [J]: T("Kappa-SmbdIt.ttf"), "Kappa/Kappa Font (muy buena)/cartel.png": PNG, "Kappa/Kappa Font (muy buena)/licencia.txt": "aG9sYQ==", "paquete.zip": T("paquete.zip") });
    await pg.click("#otra"); await listo(pg, 5);
    const tarj = n => pg.locator(`.caja:has(b:text-is("${n}"))`), cuenta = () => pg.locator("#cuenta").innerText(), cierra = async () => { await pg.keyboard.press("Escape"); await pg.waitForSelector("#sheet", { state: "hidden" }); };
    eq("la de adornos enseña sus signos", (await tarj("Adornos Extras").locator(".mu").innerText()).replace(/\s/g, ""), "★♥✿❦");
    si("etiqueta sacada de la carpeta", /Muy buena/.test(await tarj("Kappa Real").locator(".det").innerText()));
    // Al volver a la lista, la familia toma su nombre de verdad
    await pg.click('.ir:has-text("Todas")'); await listo(pg, 5); eq("nombre real de la familia", await tarj("Kappa Real").count(), 1);
    await tarj("Kappa Real").locator(".ver").click(); await pg.waitForSelector("#fi .enorme"); eq("estilo en castellano", await pg.locator("#fi-d dd").nth(1).innerText(), "Seminegrita cursiva");
    await pg.waitForFunction(() => document.querySelector("[data-cartel]")?.naturalWidth === 1 || (document.querySelector("[data-cartel]")?.scrollIntoView(), false)); ok++; eq("licencia a mano", await pg.locator('[data-h="docu"]').innerText(), "licencia.txt");
    await pg.fill("#et-n", "para títulos"); await pg.press("#et-n", "Enter"); await pg.fill("#nota", "Probar en la Joy"); await pg.click('#sheet [data-h="listaNueva"]'); await pg.fill("#nl-n", "Cricut"); await pg.press("#nl-n", "Enter"); await pg.waitForSelector("#fi .enorme");
    eq("queda en la lista nueva", await pg.locator('[data-h="enLista"]:has-text("Cricut")').getAttribute("aria-pressed"), "true"); eq("la nota se conserva", await pg.inputValue("#nota"), "Probar en la Joy"); await pg.click('#d-sg summary'); await pg.waitForSelector(".signos button"); await accesible(pg, "ficha 2.0"); await cierra();
    await pg.click('.ir:has-text("Cricut")'); await listo(pg, 1); si("lista filtra", /^1 familia/.test(await cuenta())); await pg.click("#d-et summary"); await pg.click('.ir:has-text("Para títulos")'); await listo(pg, 1); eq("etiqueta filtra", await pg.locator("#titulo").innerText(), "Para títulos"); await pg.click('.ir:has-text("Todas")');
    await pg.fill("#q", "joy"); await pg.waitForFunction(() => /^1 familia /.test(document.querySelector("#cuenta").textContent)); ok++; await pg.fill("#q", "prueba"); await pg.waitForFunction(() => /^5 familias/.test(document.querySelector("#cuenta").textContent)); ok++; await pg.fill("#q", ""); await pg.waitForTimeout(350); await listo(pg, 5);
    // Copias: mismo nombre, tamaño distinto
    await tarj("Alfa").locator(".ver").click(); await pg.waitForSelector("#fi .enorme"); await pg.click('[data-est]:has-text("Negrita")'); await pg.waitForFunction(() => /versión distinta/.test(document.querySelector("#fi-d .rutas")?.innerText)); ok++; await cierra();
    // Repasar con teclas
    await pg.click("#rep"); await pg.waitForSelector("#rp-m.mu"); await accesible(pg, "repasar"); await pg.keyboard.press("x"); await pg.keyboard.press("f"); await pg.keyboard.press("ArrowRight"); eq("va por la tercera", await pg.locator("#rp-c").innerText(), "3 de 5"); await cierra(); await listo(pg, 4);
    await pg.waitForFunction(() => /^4 familias/.test(document.querySelector("#cuenta").textContent)); ok++; /* la lista se repinta un instante después de cerrar */ eq("y sale en Descartadas", await pg.locator('.ir:has-text("Descartadas") i').innerText(), "1");
    await pg.click('.ir:has-text("Descartadas")'); await listo(pg, 1); await pg.click(".ver"); await pg.waitForSelector("#fi .enorme"); await pg.click('[data-h="descartaFicha"]'); await cierra(); await pg.click('.ir:has-text("Todas")'); await listo(pg, 5);
    // Filtros
    await pg.click("#fil"); await accesible(pg, "filtros"); await pg.click('[data-v="esp"]'); await cierra(); await listo(pg, 3); si("filtro de eñes", /^3 familias/.test(await cuenta())); await pg.click("#fil"); await pg.click('[data-v="flor"]'); await cierra(); await pg.waitForFunction(() => /^1 familia /.test(document.querySelector("#cuenta").textContent)); ok++; await pg.click("#fil"); await pg.click('[data-h="sinFiltros"]'); await listo(pg, 5);
    // Comparar
    for (const n of ["Alfa", "Beta"]) await tarj(n).locator("[data-fija]").click(); await pg.click('[data-h="compara"]'); await pg.waitForSelector(".cmp .mu span"); eq("comparar", await pg.locator(".cmp").count(), 2); await accesible(pg, "comparar"); await cierra(); await pg.click('[data-h="vacia"]');
    // Dentro del .zip y zip de salida
    await pg.click("#mas"); await accesible(pg, "más"); await pg.click('[data-h="verZips"]'); await pg.click('[data-h="zipUno"]'); await pg.waitForSelector("text=1 tipografía"); await cierra(); await pg.fill("#q", "omega"); await listo(pg, 1); eq("la del zip se ve", await pg.locator(".mu.mal").count(), 0);
    await pg.click("#mas"); let [d] = await Promise.all([pg.waitForEvent("download"), pg.click('[data-h="bajaLista"]')]); const z = path.join(require("os").tmpdir(), "m.zip"); await d.saveAs(z); si("zip correcto", /No errors/.test(cp.execFileSync("unzip", ["-t", z]).toString())); await pg.fill("#q", ""); await pg.waitForTimeout(350); await listo(pg, 5);
    // Informe de copias
    await pg.click("#mas"); await pg.click('[data-h="informe"]'); await pg.waitForSelector("#inf-b"); si("una copia sobra", /^1 copias/.test(await pg.locator(".cifra").innerText())); [d] = await Promise.all([pg.waitForEvent("download"), pg.click("#inf-b")]); si("lista de copias", /Copia;ttf/.test(fs.readFileSync(await d.path(), "utf8"))); await cierra();
    // Lienzo
    await tarj("Gamma Swsh").or(tarj("Gamma")).first().locator(".ver").click(); await pg.waitForSelector("#fi .enorme"); await pg.click('[data-h="lienzo"]'); await pg.fill("#lz-t", "ab\nc"); await accesible(pg, "lienzo"); [d] = await Promise.all([pg.waitForEvent("download"), pg.click('[data-h="lzSvg"]')]); const sv = fs.readFileSync(await d.path(), "utf8"); si("contorno", /width="12cm"/.test(sv) && sv.split("<path").length === 4 && sv.split("Z").length === 4);
    [d] = await Promise.all([pg.waitForEvent("download"), pg.click('[data-h="lzPng"]')]); si("imagen", fs.statSync(await d.path()).size > 500); await cierra();
    // Dentro de la carpeta: escribe el suyo y junta el de otro ordenador
    await pg.click("#aj"); await pg.click('[data-h="sync"]'); await pg.waitForSelector('[data-h="sync"][aria-pressed="true"]'); await accesible(pg, "ajustes 2.0"); await cierra();
    const otro = await pg.evaluate(async () => { const d = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("Tipos")).getDirectoryHandle("_muestrario"), n = []; for await (const k of d.keys()) n.push(k); const w = await (await d.getFileHandle("datos-otropc12.json", { create: true })).createWritable(); await w.write(JSON.stringify({ app: "muestrario", v: 2, plano: { "beta\tl:fav": [1, Date.now() + 5], "kappa\tn": ["vieja", 5] } })); await w.close(); return n.length; }); eq("un archivo por ordenador", otro, 1);
    await monta(pg, { "Nueva-Regular.ttf": T("Alfa-Regular.ttf") }); await pg.reload(); await listo(pg, 5); await pg.waitForSelector('.ir:has-text("Nuevas")'); eq("nuevas", await pg.locator('.ir:has-text("Nuevas") i').innerText(), "1");
    await pg.waitForFunction(() => PLANO["beta\tl:fav"]?.[0] === 1); eq("lo de aquí, más reciente, se queda", await pg.evaluate(() => de(FUENTES.find(f => f.n === "Kappa-SmbdIt.ttf").clave).n), "Probar en la Joy"); eq("tras recargar sigue el nombre real", await tarj("Kappa Real").count(), 1); eq("y lo del zip", await pg.evaluate(() => FUENTES.filter(f => f.z).length), 1);
    eq("sin errores 2.0", errs, []); await ctx.close(); }

  // Quien viene de la 1.0 conserva la carpeta y las favoritas
  { const ctx = await br.newContext({ locale: "es-ES" }), p0 = await ctx.newPage(); await p0.route("**/index.html", r => r.fulfill({ contentType: "text/html", body: "<p>x" })); await p0.goto(URL + "index.html"); await monta(p0, { "Alfa-Regular.ttf": T("Alfa-Regular.ttf") });
    await p0.evaluate(async () => { const h = await (await navigator.storage.getDirectory()).getDirectoryHandle("Tipos"); localStorage["muestrario.fav"] = JSON.stringify(["Tipos/Alfa-Regular.ttf"]); localStorage["muestrario.version"] = '"1.0"'; await new Promise(s => { const r = indexedDB.open("muestrario", 1); r.onupgradeneeded = () => r.result.createObjectStore("raices", { keyPath: "id" }); r.onsuccess = () => { const t = r.result.transaction("raices", "readwrite"); t.objectStore("raices").put({ id: "r1", nombre: "Tipos", handle: h, rutas: ["Alfa-Regular.ttf"], viejas: 0 }); t.oncomplete = () => { r.result.close(); s(); }; }; }); });
    await p0.evaluate(() => new Promise(s => { const r = indexedDB.open("muestrario", 1); r.onsuccess = () => { window.db = r.result; s(); }; })); const pg = await ctx.newPage(); await pg.goto(URL); await pg.waitForSelector("text=Cierra la otra pestaña"); ok++; await p0.close(); await listo(pg, 1); eq("viene de la 1.0 con su favorita", await pg.locator('[data-nl="fav"]').innerText(), "1"); eq("sin «nuevas» falsas", await pg.locator('.ir:has-text("Nuevas")').count(), 0); si("cuenta las novedades", await pg.waitForSelector("text=¡La app se ha actualizado!")); await ctx.close(); }

  // 56.000 archivos: la página solo tiene las tarjetas que se ven, y buscar es inmediato
  { const { ctx, pg, errs } = await nuevo(); const ms = await pg.evaluate(() => { const r = { id: "r1", nombre: "Muchas", abierta: true, files: new Map() }; RAICES.push(r); for (let i = 0; i < 56000; i++) apunta(r, `c${i % 60}/s${i % 900}/Letra${String.fromCharCode(65 + i % 26, 97 + (i / 26 | 0) % 26, 97 + (i / 676 | 0) % 26)}x${i / 3 | 0}-${["Regular", "Bold", "Italic"][i % 3]}.otf`); const t = performance.now(); ordena(); render(); return performance.now() - t; });
    si("56.000 en menos de 4 s (" + Math.round(ms) + " ms)", ms < 4000); si("pocas tarjetas", await pg.locator(".caja").count() < 80);
    const b = await pg.evaluate(() => { const t = performance.now(); ui.q = "letraab"; pintaTodo(true); return performance.now() - t; }); si("buscar en menos de 400 ms (" + Math.round(b) + ")", b < 400); console.log("56.000:", Math.round(ms), "ms; buscar:", Math.round(b), "ms");
    await pg.evaluate(() => { ui.q = ""; pintaTodo(true); document.querySelector("#lista").scrollTop = 1e6; }); await pg.waitForTimeout(400); await pg.click("#az"); await pg.click('[data-h="letra"]:text-is("L")'); await pg.waitForTimeout(200); eq("índice A–Z", await pg.locator("#az b").innerText(), "L"); si("al bajar hay tarjetas", await pg.evaluate(() => { const l = document.querySelector("#lista").getBoundingClientRect(); return [...document.querySelectorAll(".caja")].some(c => { const r = c.getBoundingClientRect(); return r.top < l.bottom && r.bottom > l.top; }); })); eq("sin errores (muchas)", errs, []); await ctx.close(); }

  // Móvil, con archivos sueltos y letra muy grande
  { const { ctx, pg } = await nuevo({ viewport: { width: 390, height: 844 }, hasTouch: true }); await pg.setInputFiles("#in-files", ["Alfa-Regular.ttf", "Beta-Regular.ttf"].map(n => path.join(__dirname, "tipos", n))); await listo(pg, 2);
    await cap(pg, "4-movil"); await pg.click("#rep"); await pg.waitForTimeout(500); await cap(pg, "5-movil"); await pg.keyboard.press("Escape"); await pg.click(".ver"); await pg.waitForTimeout(500); await cap(pg, "6-movil"); await pg.keyboard.press("Escape"); await pg.evaluate(() => { PREF.fs = "xl"; applyLook(); pintaLista(true); }); await pg.waitForTimeout(300); eq("no se sale de ancho", await pg.evaluate(() => document.documentElement.scrollWidth), 390);
    const peq = await pg.evaluate(() => [...document.querySelectorAll("button,select,input:not([hidden])")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map(x => x.id || x.className)); eq("44 px", peq, []);
    await pg.click("#cajon"); si("cajón de carpetas", await pg.locator("#lado").isVisible()); await accesible(pg, "móvil, carpetas"); await pg.click('.ir:has-text("Favoritas")'); si("vuelve a la lista", await pg.locator("#nada").isVisible()); await ctx.close(); }
  await br.close(); srv.close(); console.log(ok + " correctas"); if (fallos.length) { console.error("FALLOS:\n- " + fallos.join("\n- ")); process.exit(1); }
})();
