"""LinkedIn assets built around the Avystrix logo.

Run:  python3 brand/source/linkedin.py
Writes brand/linkedin-cover (1128x191 @2x), linkedin-page-logo and linkedin-page-logo-alt (400x400 @2x), as .svg + .png.
Text uses the website fonts (Bricolage Grotesque, Instrument Sans, IBM Plex Mono), loaded from node_modules for the PNGs.
"""
import os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import logo as L

SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
BRAND = L.BRAND

def circ(cx, cy, r, fill, extra=""): return f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r:.2f}" fill="{fill}" {extra}/>'
def sparkle(cx, cy, r, fill, k=0.16):
    q = r * k
    return (f'<path d="M{cx} {cy-r} Q{cx+q} {cy-q} {cx+r} {cy} Q{cx+q} {cy+q} {cx} {cy+r} '
            f'Q{cx-q} {cy+q} {cx-r} {cy} Q{cx-q} {cy-q} {cx} {cy-r}Z" fill="{fill}"/>')
def stars(seed, w, h, n, avoid=None, rmax=1.3):
    rnd = random.Random(seed); out = ""
    for _ in range(n):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        if avoid and avoid(x, y): continue
        out += circ(x, y, rnd.uniform(0.4, rmax), L.FOAM, f'opacity="{rnd.uniform(.15, .75):.2f}"')
    return out

def svg(w, h, body, uid, variant="dark"):
    return (f'<svg {L.NS} width="{w}" height="{h}" viewBox="0 0 {w} {h}">{L.defs(L.PALETTES[variant], uid)}{body}</svg>')

def owl(x, y, h):
    """owl with its left/top at (x, y), h tall"""
    m = h / L.OWL[3]
    return f'<g transform="translate({x - L.OWL[0]*m:.3f} {y:.3f}) scale({m:.9f})">{L.OWL_G}</g>', L.OWL[2] * m

def word(x, y, a_h):
    """'Avystrix' letters with the capital A's top at ~y"""
    k = a_h / L.A_H
    return (f'<g transform="translate({x:.3f} {y - L.WORD[1]*k:.3f}) scale({k:.9f})">{L.WORD_G}</g>', L.WORD[2] * k, L.WORD[3] * k)

def block(x, y, a_h):
    """wordmark + orange rule + tagline, as in the full logo. Returns svg, width, height"""
    k = a_h / L.A_H
    h = (L.FULL[3] - L.WORD[1]) * k
    return (f'<g transform="translate({x:.3f} {y - L.WORD[1]*k:.3f}) scale({k:.9f})">{L.WORD_G}{L.TAG_P}{L.UNDER_R}</g>', L.FULL[2] * k, h)

# ---------------------------------------------------------------- cover
def cover():
    W, H = 1128, 191
    out = (f'<defs><linearGradient id="cbg" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="{L.ABYSS}"/>'
           f'<stop offset=".55" stop-color="#05233A"/><stop offset="1" stop-color="#0B3A57"/></linearGradient>'
           f'<radialGradient id="cgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{L.MIST}" stop-opacity=".15"/>'
           f'<stop offset="1" stop-color="{L.MIST}" stop-opacity="0"/></radialGradient>'
           f'<mask id="cmoon"><rect width="{W}" height="{H}" fill="#fff"/>{circ(1076, 31, 25, "#000")}</mask></defs>'
           f'<rect width="{W}" height="{H}" fill="url(#cbg)"/>')
    out += (f'<g fill="none" stroke="{L.MIST}" stroke-linecap="round">'
            f'<ellipse cx="640" cy="300" rx="660" ry="150" transform="rotate(-6 640 300)" stroke-opacity=".2" stroke-width="1.2" stroke-dasharray="1 7"/>'
            f'<ellipse cx="700" cy="345" rx="600" ry="190" transform="rotate(-6 700 345)" stroke-opacity=".12" stroke-width="1.2"/></g>')
    out += stars(21, W, H, 170, avoid=lambda x, y: 290 < x < 1080 and 20 < y < 175)
    nodes = [(52, 30), (98, 58), (150, 42), (184, 84), (132, 98), (226, 112), (258, 70)]
    edges = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 1), (3, 5), (5, 6), (6, 3)]
    out += f'<g stroke="{L.MIST}" stroke-opacity=".35" stroke-width="1">' + "".join(
        f'<line x1="{nodes[a][0]}" y1="{nodes[a][1]}" x2="{nodes[b][0]}" y2="{nodes[b][1]}"/>' for a, b in edges) + "</g>"
    out += "".join(circ(n[0], n[1], 3 if i % 3 == 0 else 2.2, L.FOAM, 'opacity=".85"') for i, n in enumerate(nodes))
    moon = circ(1066, 38, 26, L.FOAM, 'opacity=".9"')
    out += f'<g mask="url(#cmoon)">{moon}</g>'
    out += circ(1110, 148, 4, L.SUNSET) + sparkle(262, 160, 4.5, L.SUNSET) + sparkle(300, 140, 5, L.FOAM) + sparkle(986, 28, 4, L.MIST)
    out += f'<ellipse cx="560" cy="96" rx="330" ry="95" fill="url(#cgl)"/>'
    # lockup: owl + (wordmark, rule, tagline), same height
    mh = 88
    o, ow = owl(0, 0, mh)
    b, bw, bh = block(0, 0, 50)
    gap = 26; total = ow + gap + bw
    x0 = 330; y0 = (H - mh) / 2 + 2
    out += f'<g id="logo" transform="translate({x0} {y0:.2f})">{o}<g transform="translate({ow+gap:.2f} {(mh-bh)/2:.2f})">{b}</g></g>'
    dx = x0 + total + 36
    out += f'<line x1="{dx:.0f}" y1="58" x2="{dx:.0f}" y2="134" stroke="{L.MIST}" stroke-opacity=".45"/>'
    out += (f'<text x="{dx+28:.0f}" y="86" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="23" letter-spacing="-0.4" fill="{L.FOAM}">We build beyond</text>'
            f'<text x="{dx+28:.0f}" y="113" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="23" letter-spacing="-0.4" fill="{L.FOAM}">the surface.</text>'
            f'<text x="{dx+28:.0f}" y="138" font-family="IBM Plex Mono, monospace" font-size="10.5" letter-spacing="1.6" fill="{L.SUNSET}">WEBSITES · APPS · ERP · AI</text>')
    return W, H, svg(W, H, out, "cv")

# ---------------------------------------------------------------- page logo (400x400)
def page_logo():
    S = 400
    out = (f'<defs><radialGradient id="pbg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#0B3550"/>'
           f'<stop offset="1" stop-color="{L.ABYSS}"/></radialGradient></defs>'
           f'<rect width="{S}" height="{S}" fill="url(#pbg)"/>{stars(9, S, S, 60, avoid=lambda x, y: 55 < x < 345 and 90 < y < 320)}')
    out += sparkle(60, 66, 7, L.FOAM) + sparkle(346, 336, 5, L.MIST) + sparkle(352, 70, 4.5, L.SUNSET)
    mh = 118
    o, ow = owl(0, 0, mh)
    w, ww, wh = word(0, 0, 56)
    stack_h = mh + 26 + wh
    ty = (S - stack_h) / 2
    out += (f'<g id="logo"><g transform="translate({(S-ow)/2:.2f} {ty:.2f})">{o}</g>'
            f'<g transform="translate({(S-ww)/2:.2f} {ty+mh+26:.2f})">{w}</g></g>')
    return S, S, svg(S, S, out, "pl")

def page_logo_alt():
    """owl on a moon disc, light palette, for a calmer, bolder avatar"""
    S = 400; c = (200, 200); R = 158
    out = (f'<defs><radialGradient id="abg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#0B3550"/><stop offset="1" stop-color="{L.ABYSS}"/></radialGradient>'
           f'<clipPath id="amc"><circle cx="{c[0]}" cy="{c[1]}" r="{R}"/></clipPath></defs>'
           f'<rect width="{S}" height="{S}" fill="url(#abg)"/>{stars(3, S, S, 70, avoid=lambda x, y: ((x-200)**2+(y-200)**2) ** .5 < R + 10)}')
    out += circ(c[0], c[1], R + 9, "none", f'stroke="{L.MIST}" stroke-opacity=".22" stroke-width="1.5"') + circ(c[0], c[1], R, L.FOAM)
    out += f'<g clip-path="url(#amc)">{circ(c[0] + 150, c[1] - 120, 205, "#E3ECEA")}</g>'
    o, ow = owl(0, 0, 112)
    out += f'<g transform="translate({(S-ow)/2:.2f} {(S-112)/2 + 2:.2f})">{o}</g>'
    out += sparkle(58, 70, 7, L.FOAM) + sparkle(344, 330, 5, L.MIST) + sparkle(352, 74, 4, L.SUNSET)
    return S, S, svg(S, S, out, "al", "light")

# ---------------------------------------------------------------- render
def render(name, w, h, svg_text, scale=2):
    p = os.path.join(BRAND, name + ".svg"); open(p, "w", encoding="utf-8").write(svg_text)
    f = lambda pkg, fn, fam, wt: ("@font-face{font-family:'%s';font-weight:%s;src:url('file://%s')}" %
                                  (fam, wt, f"{SITE}/node_modules/{pkg}/files/{fn}".replace(" ", "%20")))
    css = (f("@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2", "Bricolage Grotesque", "200 800")
           + f("@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-400-normal.woff2", "IBM Plex Mono", "400"))
    html = os.path.join(HERE, ".tmp-li.html")
    open(html, "w").write(f"<!doctype html><style>{css}body{{margin:0}}</style>" + svg_text)
    subprocess.run([L.CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                    "--virtual-time-budget=3000", f"--force-device-scale-factor={scale}", f"--window-size={w},{h}",
                    f"--screenshot={os.path.join(BRAND, name + '.png')}", "file://" + html],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    os.remove(html)

if __name__ == "__main__":
    for name, fn in (("linkedin-cover", cover), ("linkedin-page-logo", page_logo), ("linkedin-page-logo-alt", page_logo_alt)):
        w, h, s = fn(); render(name, w, h, s)
    print("linkedin assets written")
