/* Muestrario · textos fijos. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const VERSION = "1.0";
// La más nueva arriba; frases cortas.
const NOVEDADES = [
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
