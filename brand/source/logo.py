"""Recolours the Avystrix owl logo (brand/original/avystrix-original-corel.svg) to the website palette
and exports the mark, wordmark and lockups.

Run:  python3 brand/source/logo.py     (needs Google Chrome for the PNG renders)

Original blues -> brand palette:  accent = orange, owl/letters = navy (on light) or foam (on dark).
"""
import os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
BRAND = os.path.abspath(os.path.join(HERE, ".."))
SRC = os.path.join(BRAND, "original", "avystrix-original-corel.svg")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

ABYSS, DEEP, FOAM, SUNSET, MIST, TEAL_DK = "#031A29", "#062C43", "#F3F8F5", "#FF6B35", "#9CC9C5", "#2E6F7A"
ORANGE_LT, ORANGE_DK = "#FF7A47", "#C93E12"

# Geometry measured from the original (its own units; the artwork is 1281017 x 1047265)
OWL = (101995, 0, 1066245, 646691)          # x, y, w, h of the owl
WORD = (0, 689754, 1270235, 246275)          # "Avystrix" letters
A_H = 202519                                  # height of the capital A
FULL = (0, 0, 1281017, 1047265)              # owl + wordmark + underline + tagline

PALETTES = {
    "dark":  dict(owl=FOAM, letters=FOAM, tag=MIST, wing_end=FOAM),     # for dark backgrounds
    "light": dict(owl=DEEP, letters=ABYSS, tag=ABYSS, wing_end=DEEP),   # for white / foam backgrounds
}

def _round(s):
    """Shrink path data: whole numbers are plenty at this scale."""
    s = re.sub(r'\bd="([^"]*)"', lambda m: 'd="' + re.sub(r"(-?\d+)\.\d+", r"\1", m.group(1)) + '"', s)
    return re.sub(r'points="([^"]*)"', lambda m: 'points="' + re.sub(r"(-?\d+)\.\d+", r"\1", m.group(1)) + '"', s)

def _parts():
    raw = open(SRC, encoding="utf-8").read()
    def grab(gid):
        i = raw.index(f'<g id="{gid}">')
        depth, j = 0, i
        for m in re.finditer(r"<g\b|</g>", raw[i:]):
            depth += 1 if m.group() == "<g" else -1
            if depth == 0:
                j = i + m.end(); break
        return raw[i:j]
    owl = grab("_105553243932928")
    word = grab("_105553243956640")
    tag = re.search(r'<path class="fil7".*?/>', raw, re.S).group()
    under = re.search(r'<rect class="fil8".*?/>', raw).group()
    return owl, word, tag, under

OWL_G, WORD_G, TAG_P, UNDER_R = _parts()

def defs(p, uid):
    o = p["wing_end"]
    return f'''<defs><style type="text/css"><![CDATA[
.str0{{stroke:{p["owl"]};stroke-width:20.87;stroke-miterlimit:22.9256}}
.fil2{{fill:{p["owl"]}}}.fil5,.fil6{{fill:{p["letters"]}}}.fil7{{fill:{p["tag"]};fill-rule:nonzero}}
.fil8{{fill:url(#{uid}0)}}.fil4{{fill:url(#{uid}1)}}.fil1{{fill:url(#{uid}2)}}.fil3{{fill:url(#{uid}3)}}.fil0{{fill:url(#{uid}4)}}
]]></style>
<linearGradient id="{uid}0" gradientUnits="userSpaceOnUse" x1="0" y1="960533" x2="1268964" y2="964326"><stop offset="0" stop-color="{ORANGE_LT}"/><stop offset="1" stop-color="{ORANGE_DK}"/></linearGradient>
<linearGradient id="{uid}1" gradientUnits="userSpaceOnUse" xlink:href="#{uid}0" x1="1100466" y1="754169" x2="1245836" y2="888980"/>
<linearGradient id="{uid}2" gradientUnits="userSpaceOnUse" x1="173983" y1="221720" x2="416873" y2="353570"><stop offset="0" stop-color="{ORANGE_LT}"/><stop offset="1" stop-color="{ORANGE_DK}"/></linearGradient>
<linearGradient id="{uid}3" gradientUnits="userSpaceOnUse" x1="927145" y1="326118" x2="1055994" y2="332378"><stop offset="0" stop-color="{ORANGE_DK}"/><stop offset="1" stop-color="{ORANGE_LT}"/></linearGradient>
<linearGradient id="{uid}4" gradientUnits="userSpaceOnUse" x1="102774" y1="5279" x2="682267" y2="444814"><stop offset="0" stop-color="{SUNSET}"/><stop offset="0.54" stop-color="{o}"/><stop offset="1" stop-color="{o}"/></linearGradient>
</defs>'''

NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="shape-rendering:geometricPrecision;fill-rule:evenodd;clip-rule:evenodd"'

def wrap(w, h, vb, body, p, uid):
    return _round(f'<svg {NS} width="{w:.1f}" height="{h:.1f}" viewBox="{vb}">{defs(p, uid)}{body}</svg>')

def full(variant, uid="f"):
    p = PALETTES[variant]
    x, y, w, h = FULL
    body = OWL_G + WORD_G + TAG_P + UNDER_R
    return wrap(w / 1000, h / 1000, f"{x} {y} {w} {h}", body, p, uid)

def mark(variant, uid="m"):
    p = PALETTES[variant]; x, y, w, h = OWL
    return wrap(w / 1000, h / 1000, f"{x} {y} {w} {h}", OWL_G, p, uid)

def wordmark(variant, uid="w"):
    p = PALETTES[variant]; x, y, w, h = WORD
    return wrap(w / 1000, h / 1000, f"{x} {y} {w} {h}", WORD_G, p, uid)


def block(variant, uid="b"):
    """Wordmark + orange rule + tagline (the lower part of the full logo)."""
    p = PALETTES[variant]; y = WORD[1]; w = FULL[2]; h = FULL[3] - y
    return wrap(w / 1000, h / 1000, f"0 {y} {w} {h}", WORD_G + TAG_P + UNDER_R, p, uid)

def flat(svg_text, variant, uid):
    """Same artwork with colours written inline (no CSS classes / linked gradients), for tools like Figma."""
    p = PALETTES[variant]
    cls = {"fil0": f"url(#{uid}4)", "fil1": f"url(#{uid}2)", "fil2": p["owl"], "fil3": f"url(#{uid}3)",
           "fil4": f"url(#{uid}1)", "fil5": p["letters"], "fil6": p["letters"], "fil7": p["tag"], "fil8": f"url(#{uid}0)"}
    def sub(m):
        names = m.group(1).split(); attrs = ["fill-rule=\"evenodd\""]
        for n in names:
            if n in cls: attrs.append(f'fill="{cls[n]}"')
            if n == "str0": attrs.append(f'stroke="{p["owl"]}" stroke-width="20.87" stroke-miterlimit="22.9256"')
        if "fil7" in names: attrs[0] = 'fill-rule="nonzero"'
        return " ".join(attrs)
    s = re.sub(r'class="([^"]*)"', sub, svg_text)
    s = re.sub(r'<style.*?</style>', "", s, flags=re.S)
    s = s.replace(f'<linearGradient id="{uid}1" gradientUnits="userSpaceOnUse" xlink:href="#{uid}0" x1="1100466" y1="754169" x2="1245836" y2="888980"/>',
                  f'<linearGradient id="{uid}1" gradientUnits="userSpaceOnUse" x1="1100466" y1="754169" x2="1245836" y2="888980"><stop offset="0" stop-color="{ORANGE_LT}"/><stop offset="1" stop-color="{ORANGE_DK}"/></linearGradient>')
    return s

# Horizontal lockup, drawn in px units: owl (mark_h tall) + "Avystrix" (capital A = a_h tall)
def lockup_parts(mark_h=34.0, a_h=20.0, gap=10.0):
    m = mark_h / OWL[3]; k = a_h / A_H
    owl_w = OWL[2] * m; word_w = WORD[2] * k; word_h = WORD[3] * k
    W = owl_w + gap + word_w; H = mark_h
    body_owl = f'<g transform="translate({-OWL[0]*m:.4f} 0) scale({m:.9f})">{OWL_G}</g>'
    wy = (H - word_h) / 2 - WORD[1] * k
    body_word = f'<g transform="translate({owl_w+gap:.4f} {wy:.4f}) scale({k:.9f})">{WORD_G}</g>'
    return W, H, body_owl + body_word

def lockup(variant, uid="l", **kw):
    p = PALETTES[variant]; W, H, body = lockup_parts(**kw)
    return wrap(W, H, f"0 0 {W:.2f} {H:.2f}", body, p, uid)

def tile(uid="t", bg=ABYSS, size=512, owl_w=0.8, radius=0.22):
    """Square app-icon style tile: owl centred on navy."""
    p = PALETTES["dark"]; x, y, w, h = OWL
    k = size * owl_w / w
    body = (f'<rect width="{size}" height="{size}" rx="{size*radius:.1f}" fill="{bg}"/>'
            f'<g transform="translate({(size - w*k)/2 - x*k:.3f} {(size - h*k)/2 - y*k + size*0.01:.3f}) scale({k:.9f})">{OWL_G}</g>')
    return wrap(size, size, f"0 0 {size} {size}", body, p, uid)

def shoot(svg_path, png_path, w, h, scale=1, bg="transparent"):
    html = os.path.join(HERE, ".tmp-shot.html")
    open(html, "w").write(f'<!doctype html><body style="margin:0;background:{bg}"><img src="file://{svg_path.replace(" ", "%20")}" width="{w}" height="{h}" style="display:block"></body>')
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                    "--default-background-color=00000000", f"--force-device-scale-factor={scale}",
                    f"--window-size={w},{h}", f"--screenshot={png_path}", "file://" + html],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    os.remove(html)

def write(name, svg, png_w=None):
    p = os.path.join(BRAND, name + ".svg")
    open(p, "w", encoding="utf-8").write(svg)
    if png_w:
        m = re.search(r'width="([\d.]+)" height="([\d.]+)"', svg)
        ratio = float(m.group(2)) / float(m.group(1))
        shoot(p, os.path.join(BRAND, name + ".png"), png_w, round(png_w * ratio))

if __name__ == "__main__":
    for v in ("dark", "light"):
        write(f"avystrix-logo-full-{v}", full(v), 1600)
        write(f"avystrix-logo-horizontal-{v}", lockup(v), 1600)
        write(f"avystrix-mark-{v}", mark(v), 1200)
        write(f"avystrix-wordmark-{v}", wordmark(v), 1400)
    write("avystrix-icon-tile", tile(), 512)
    print("logo files written to", BRAND)
