# Tipografías · Verlas sin instalarlas

© 2026 **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

Antes se llamaba «Muestrario» (hasta la 2.0.2). Por dentro se conservan las claves antiguas (`muestrario`, `_muestrario/`) para no perder lo guardado.

Eliges una carpeta y ves todas sus tipografías (.otf, .ttf, .ttc, .woff, .woff2) con tu propio texto, sin instalarlas. Agrupa por familias, junta las repetidas, busca por nombre, guarda favoritas y enseña de cada una sus letras, si le faltan eñes o tildes, sus adornos OpenType, sus datos y dónde está. Nada sale del ordenador.

**Versión 2.0**: repasar una a una, comparar, listas, notas y etiquetas (también las que ya llevan las carpetas entre paréntesis), filtros, muestras del autor y licencia, todos los signos, lienzo con imagen PNG y contorno SVG, descarga en zip, catálogo para imprimir, informe de copias, contenido de los .zip y listas compartidas dentro de la propia carpeta (`_muestrario/`, un archivo por dispositivo).

Pensada para carpetas grandes (más de 50.000 archivos) y en la nube: al abrir la carpeta solo lee los nombres; cada archivo se abre cuando su tarjeta está en pantalla.

En Chrome y Edge recuerda la carpeta. En Safari y Firefox hay que elegirla cada vez.

Se publica con GitHub Pages: https://indalo-apps.github.io/tipografias/

**Versión 3.1**: Ajustes en tarjetas con estados, «Deshacer» al quitar una carpeta y fecha de la última copia (`muestrario.copia`).

**Versión 3.0**: listas, notas y descartes por tipografía (clave `~familia` en `datos.js`; lo guardado hasta la 2.1, por nombre de archivo, se sigue leyendo), recuperar una copia tal cual, nombres reales sin recortar y los 31 puntos de la auditoría de la 2.1.

## Archivos
`index.html`, `app.css`, `contenido.js` (textos y novedades), `fuentes.js` (familia por el nombre y lectura del archivo), `carpetas.js` (carpetas, zip y carga bajo demanda), `app.js` (lista y ficha), `datos.js` (listas y notas, dato a dato con su hora), `extras.js` (repasar, comparar, lienzo, catálogo, informe), `arranque.js` (instalar y actualizar), `lib/` (opentype.js, solo se carga al sacar un contorno), `sw.js` (sin conexión), `herramientas/` y `tests/`.

## Versión nueva
Cambiar `app-version` (index.html) y `VERSION` (contenido.js), añadir la novedad y ejecutar `node herramientas/sellar.js`.

## Pruebas
`npm i playwright axe-core` y `node tests/prueba.js`, `node tests/auditoria.js` (los fallos de la auditoría de la 2.1) y `node tests/navegadores.js` (WebKit y Firefox). GitHub las pasa en cada propuesta de cambio. Las tipografías de prueba se generan con `python3 tests/genera.py` (fontTools).

## Fuentes
Iconos y dibujos propios. No incluye tipografías. Contornos: [opentype.js](https://github.com/opentypejs/opentype.js), licencia MIT (`lib/opentype.LICENSE.txt`).

## Aviso
Cada tipografía tiene su licencia: compruébala antes de usarla en un trabajo. La app puede contener errores.
