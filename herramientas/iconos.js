// © 2026 Carlos Moreno Otto. Todos los derechos reservados.
// Genera los iconos y og.png con Playwright (dibujo propio en SVG, sin tipografías ajenas): node herramientas/iconos.js
const { chromium } = require("playwright"), path = require("path"), RAIZ = path.join(__dirname, "..");
const T = "#16191c", P = "#f3f4f1", G = "#8d9499";
// Una «a» de trazo de pluma ancha entre las líneas de la pauta
const letra = k => `<g transform="translate(512 512) scale(${k}) translate(-512 -512)">
  <path d="M90 300H934" stroke="${G}" stroke-width="10" stroke-dasharray="34 26"/><path d="M90 744H934" stroke="${P}" stroke-width="16"/>
  <path fill="${P}" fill-rule="evenodd" d="M640 300H748V640C748 690 772 706 822 690L836 724C800 752 758 768 720 764C672 760 648 730 642 684C600 736 540 768 470 764C350 756 268 664 270 542C272 404 372 298 512 296C562 296 606 310 640 338ZM640 420C612 374 572 350 524 352C438 356 386 432 388 534C390 634 436 696 506 698C560 698 610 666 640 612Z"/></g>`;
const svg = (k, w = 1024, h = 1024, x = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${T}"/>${x || letra(k)}</svg>`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), p = await b.newPage();
  const png = async (n, s, w, h) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${s}`); await p.screenshot({ path: path.join(RAIZ, n) }); };
  for (const [n, t] of [["icon-1024.png", 1024], ["icon-512.png", 512], ["icon-192.png", 192], ["apple-touch-icon.png", 180], ["icon-167.png", 167], ["icon-152.png", 152], ["favicon-32.png", 32]]) await png(n, svg(1), t, t);
  await png("icon-maskable-512.png", svg(.78), 512, 512);
  await png("og.png", svg(1, 1200, 630, `<g transform="translate(20 40) scale(.54)">${letra(1)}</g><text x="620" y="300" font-family="sans-serif" font-weight="700" font-size="92" fill="${P}">Muestrario</text><text x="624" y="366" font-family="sans-serif" font-size="36" fill="${P}">Ver tipografías sin instalarlas</text>`), 1200, 630);
  await b.close();
})();
