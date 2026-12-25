# Muestrario · Ver tipografías sin instalarlas

© 2026 **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

Eliges una carpeta y ves todas sus tipografías (.otf, .ttf, .ttc, .woff, .woff2) con tu propio texto, sin instalarlas. Agrupa por familias, junta las repetidas, busca por nombre, guarda favoritas y enseña de cada una sus letras, si le faltan eñes o tildes, sus adornos OpenType, sus datos y dónde está. Nada sale del ordenador.

Pensada para carpetas grandes (más de 50.000 archivos) y en la nube: al abrir la carpeta solo lee los nombres; cada archivo se abre cuando su tarjeta está en pantalla.

En Chrome y Edge recuerda la carpeta. En Safari y Firefox hay que elegirla cada vez.

Se publica con GitHub Pages: https://indalo-apps.github.io/muestrario/

## Archivos
`index.html`, `app.css`, `contenido.js` (textos y novedades), `fuentes.js` (familia por el nombre y lectura del archivo), `carpetas.js` (carpetas y carga bajo demanda), `app.js` (pantallas), `sw.js` (sin conexión), `herramientas/` y `tests/`.

## Versión nueva
Cambiar `app-version` (index.html) y `VERSION` (contenido.js), añadir la novedad y ejecutar `node herramientas/sellar.js`.

## Pruebas
`npm i playwright axe-core` y `node tests/prueba.js`. Las tipografías de prueba se generan con `python3 tests/genera.py` (fontTools).

## Fuentes
Iconos y dibujos propios. No incluye tipografías ni librerías de terceros.

## Aviso
Cada tipografía tiene su licencia: compruébala antes de usarla en un trabajo. La app puede contener errores.
