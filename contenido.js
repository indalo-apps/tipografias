/* Tipografías · textos fijos. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const VERSION = "2.1";
// La más nueva arriba; frases cortas.
const NOVEDADES = [
  ["2.1", ["La app se llama ahora <b>Tipografías</b> (antes Muestrario) y tiene dirección nueva. Tus carpetas, listas, favoritas y notas siguen igual. Si la tenías instalada, vuelve a instalarla desde aquí."]],
  ["2.0.2", ["Si hay otra pestaña abierta con la versión anterior, la app lo dice en lugar de quedarse en blanco."]],
  ["2.0", [
    "<b>Repasar</b>: una a una en grande, con las teclas → siguiente, F favorita y X descartar. Las descartadas dejan de salir.",
    "<b>Comparar</b> hasta cuatro con el mismo texto.",
    "<b>Listas</b> propias además de las favoritas, y notas y etiquetas. Las notas que ya pones en las carpetas, como «(muy buena)», salen solas como etiquetas.",
    "<b>Filtros</b>: con eñes y tildes, con florituras, variables, con versalitas o con varios estilos. También se busca por autor.",
    "En cada tipografía: <b>muestras del autor</b>, licencia, todos los signos y el alfabeto con cada adorno.",
    "<b>Lienzo</b> para probar un texto de varias líneas y guardarlo como imagen o como contorno en SVG para la Cricut.",
    "En «···»: descargar en zip, catálogo para imprimir, informe de copias y mirar dentro de los .zip.",
    "Los trazos ya no se cortan, las fuentes de adornos enseñan sus signos y los nombres y estilos se entienden mejor.",
    "En Ajustes puedes guardar tus listas y notas dentro de la propia carpeta, para tenerlas en todos tus ordenadores.",
    "Las listas y favoritas valen ahora para la familia entera, aunque el archivo cambie de carpeta."
  ]],
  ["1.0", [
    "Primera versión: elige una carpeta y mira todas sus tipografías con tu texto, sin instalar nada."
  ]]
];
// Textos de muestra: [nombre del menú, texto]. Vacío = el nombre de cada tipografía.
const TEXTOS = [
  ["El nombre de cada tipografía", ""],
  ["Frase con eñes y tildes", "El pingüino añil pidió café, ¿verdad?"],
  ["Nombre", "Carlos Moreno Otto"],
  ["Lugar", "Almería, Cabo de Gata"],
  ["Abecedario", "Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj"],
  ["Números", "0123456789 € 25-12-2026"]
];
// Adornos y variantes OpenType que se pueden encender en la ficha
const RASGOS = {
  swsh: "Florituras", cswh: "Florituras según el contexto", salt: "Letras alternativas", calt: "Alternativas según el contexto",
  dlig: "Ligaduras decorativas", liga: "Ligaduras", hlig: "Ligaduras históricas", hist: "Formas históricas", titl: "Mayúsculas de título",
  smcp: "Versalitas", c2sc: "Mayúsculas a versalitas", onum: "Números de estilo antiguo", lnum: "Números alineados", tnum: "Números de ancho fijo",
  pnum: "Números proporcionales", frac: "Fracciones", ordn: "Ordinales", zero: "Cero tachado", case: "Signos para mayúsculas",
  init: "Formas iniciales", fina: "Formas finales", ornm: "Adornos"
};
const RASGOS_DE_SERIE = ["liga", "calt"];
const EJES = { wght: "Grosor", wdth: "Ancho", slnt: "Inclinación", ital: "Cursiva", opsz: "Tamaño óptico" };
