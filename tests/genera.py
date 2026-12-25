# © 2026 Carlos Moreno Otto. Genera tipografías mínimas (cajas) para las pruebas: python3 tests/genera.py
import os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont, TTCollection
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tipos"); os.makedirs(D, exist_ok=True)
def hace(n, fam, est, chars, ancho=500, ps=None):
    def caja(w):
        p = TTGlyphPen(None); p.moveTo((50, 0)); p.lineTo((50, 700)); p.lineTo((w - 50, 700)); p.lineTo((w - 50, 0)); p.closePath(); return p.glyph()
    cm = {ord(c): "g%04x" % ord(c) for c in chars}; o = [".notdef"] + sorted(set(cm.values()))
    fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(o); fb.setupCharacterMap(cm); fb.setupGlyf({g: caja(ancho) for g in o})
    fb.setupHorizontalMetrics({g: (ancho, 50) for g in o}); fb.setupHorizontalHeader(ascent=800, descent=-200)
    fb.setupNameTable({"familyName": fam, "styleName": est, "designer": "Prueba", **({"psName": ps} if ps else {})}); fb.setupOS2(sTypoAscender=800, usWinAscent=800, usWinDescent=200); fb.setupPost()
    if "swsh" in n.lower():
        from fontTools.feaLib.builder import addOpenTypeFeaturesFromString as add; add(fb.font, "feature swsh { sub g0061 by g0062; } swsh;")
    fb.save(os.path.join(D, n))
B = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,-"; E = B + "ñÑáéíóúüÁÉÍÓÚÜ¿¡"
hace("Alfa-Regular.ttf", "Alfa", "Regular", E); hace("Alfa-Bold.ttf", "Alfa", "Bold", E, 700); hace("Beta-Regular.ttf", "Beta", "Regular", B); hace("GammaSwsh.ttf", "Gamma Swsh", "Regular", E); hace("LT_53740.ttf", "Nombre Real", "Regular", E)
hace("Adornos-Extras.ttf", "Adornos Extras", "Regular", "\u2605\u2665\u2766\u273f"); hace("Kappa-SmbdIt.ttf", "Kappa Real", "SemiBold Italic", E); hace("KappaDos-Regular.ttf", "KappaDos", "Regular", B)
# Para la auditoría de la 2.1
hace("Aurora.ttf", "Aurora", "Regular", E); hace("Boreal.ttf", "Boreal", "Regular", E, 600); hace("KRx-Bold.ttf", "Kappa Real", "Bold", E, 650)
hace("CrimsonText-Regular.ttf", "Crimson Text", "Regular", E, ps="CrimsonText-Regular"); hace("CrimsonText-SemiBold.ttf", "Crimson Text SemiBold", "Regular", E, 560, ps="CrimsonText-SemiBold")
hace("SundayLight.ttf", "Sunday Light", "Regular", E, ps="SundayLight"); hace("Griega.ttf", "Griega", "Regular", "αβγδεζηθικλμνξοπρστυφχψω!?&%#()")
for n in ("Delta", "Epsilon", "Zeta"): hace(n + ".tmp", n, "Regular", E)
f = TTFont(os.path.join(D, "Delta.tmp")); f.flavor = "woff"; f.save(os.path.join(D, "Delta.woff"))
c = TTCollection(); c.fonts = [TTFont(os.path.join(D, "Epsilon.tmp")), TTFont(os.path.join(D, "Alfa-Bold.ttf"))]; c.save(os.path.join(D, "Epsilon.ttc"))
# Como muchas de los noventa: la tabla de caracteres trae un dato mal (rangeShift) y el navegador la rechaza
b = bytearray(open(os.path.join(D, "Zeta.tmp"), "rb").read()); import struct
for i in range(struct.unpack(">H", b[4:6])[0]):
    if b[12 + 16 * i:16 + 16 * i] == b"cmap":
        o = struct.unpack(">I", b[20 + 16 * i:24 + 16 * i])[0]
        for k in range(struct.unpack(">H", b[o + 2:o + 4])[0]):
            t = o + struct.unpack(">I", b[o + 8 + 8 * k:o + 12 + 8 * k])[0]
            if b[t:t + 2] == b"\0\4": b[t + 12:t + 14] = b"\0\3"
open(os.path.join(D, "Zeta-Antigua.ttf"), "wb").write(b)
import zipfile
with zipfile.ZipFile(os.path.join(D, "paquete.zip"), "w", zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(D, "KappaDos-Regular.ttf"), "Omega/Omega-Regular.ttf"); z.writestr("Omega/leeme.txt", "hola"); z.writestr("__MACOSX/Omega/._Omega-Regular.ttf", "x")
for n in ("Delta", "Epsilon", "Zeta"): os.remove(os.path.join(D, n + ".tmp"))
