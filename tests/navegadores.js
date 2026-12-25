// Lo esencial en el motor de Safari y en Firefox, con archivos sueltos. Uso: node tests/navegadores.js [chromium webkit firefox]
const fs = require("fs"), os = require("os"), path = require("path"), pw = require("playwright"), A = require("./arnes"), { eq, si } = A;
(async () => {
  await A.sirve(); const f = n => path.join(__dirname, "tipos", n), cuales = process.argv.slice(2);
  for (const m of cuales.length ? cuales : ["webkit", "firefox"]) try {
    // Con carpeta propia: en una ventana privada, WebKit no guarda en IndexedDB
    const ctx = await pw[m].launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), "tp-")), { viewport: { width: 1280, height: 800 }, locale: "es-ES", acceptDownloads: true }), pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
    const listo = n => pg.waitForFunction(n => /archivos?$/.test(document.querySelector("#cuenta")?.textContent) && document.querySelectorAll(".caja").length >= n && !document.querySelector(".caja.esp"), n);
    const elige = async () => { await pg.setInputFiles("#in-files", ["Alfa-Regular.ttf", "Alfa-Bold.ttf", "Beta-Regular.ttf", "Delta.woff", "Epsilon.ttc", "GammaSwsh.ttf"].map(f)); await listo(5); };
    await pg.goto(A.URL); await pg.waitForSelector("h1"); await elige(); eq(m + ": todas se ven", await pg.locator(".mu.mal").count(), 0); eq(m + ": familias", await pg.locator(".pie b").allInnerTexts(), ["Alfa", "Beta", "Delta", "Epsilon", "Gamma Swsh"]);
    await pg.locator('.caja:has(b:text-is("Beta")) [data-fav]').click(); await pg.locator('.caja:has(b:text-is("Beta")) .ver').click(); await pg.waitForSelector("#fi .enorme"); await pg.fill("#nota", "hola"); await pg.click('[data-h="lienzo"]'); await pg.fill("#lz-t", "aba");
    let [d] = await Promise.all([pg.waitForEvent("download"), pg.click('[data-h="lzSvg"]')]); eq(m + ": contorno", fs.readFileSync(await d.path(), "utf8").split("<path").length, 4);
    await pg.keyboard.press("Escape"); await pg.reload(); await pg.waitForSelector("h1"); await elige(); eq(m + ": favorita y nota guardadas", await pg.evaluate(() => { const x = de("beta"); return [x.l.has("fav"), x.n]; }), [true, "hola"]); eq(m + ": sin errores", errs, []); await ctx.close();
  } catch (e) { A.fallos.push(m + ": " + String(e.message).split("\n")[0]); }
  A.cierra(); A.fin();
})();
