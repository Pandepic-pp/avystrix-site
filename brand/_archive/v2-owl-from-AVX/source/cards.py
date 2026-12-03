"""Avystrix business cards (3.5 x 2 in at 300 dpi = 1050 x 600 px).

Run:  python3 brand/source/cards.py
Writes brand/business-cards/:  card-front / card-back  (.svg = trim size, live text; -bleed.svg = +0.125in bleed)
Text is live (Bricolage Grotesque, Instrument Sans, IBM Plex Mono: free Google fonts) so it stays editable in Figma.
The logo and AVYSTRIX wordmark are vector shapes.
"""
import os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build as B
from geo import NAVY, WH, OR, TL, circ, sparkle, svg, shoot
from font import word

SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(SITE, "brand", "business-cards")
W, H, BLEED = 1050, 600, 38          # 0.125 in at 300 dpi
DEEP = "#062C43"; TEAL_DK = "#2E6F7A"

# Placeholders: replace in Figma (or here) with the real person's details.
PERSON = dict(name="Your Name", title="JOB TITLE", email="name@avystrix.com",
              phone="+91 00000 00000", web="avystrix.com", place="India")

def stars(seed, x0, y0, x1, y1, n, avoid=None):
    rnd = random.Random(seed); out = ""
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if avoid and avoid(x, y): continue
        out += circ((x, y), rnd.uniform(0.6, 2.0), WH, f'opacity="{rnd.uniform(.2, .8):.2f}"')
    return out

def front(uid):
    out = (f'<defs><radialGradient id="fg{uid}" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#0B3550"/>'
           f'<stop offset="1" stop-color="{NAVY}"/></radialGradient></defs>'
           f'<rect x="-100" y="-100" width="{W+200}" height="{H+200}" fill="url(#fg{uid})"/>')
    out += f'<g id="stars">{stars(5, -60, -60, W+60, H+60, 140, avoid=lambda x, y: 330 < x < 720 and 70 < y < 540)}</g>'
    out += (f'<g id="orbits" fill="none" stroke="{TL}" stroke-linecap="round">'
            f'<ellipse cx="525" cy="640" rx="620" ry="190" stroke-opacity=".22" stroke-width="2" stroke-dasharray="2 12"/>'
            f'<ellipse cx="525" cy="700" rx="520" ry="200" stroke-opacity=".14" stroke-width="2"/></g>')
    out += circ((1000, 420), 6, OR) + sparkle((104, 120), 12, WH, .16) + sparkle((960, 88), 9, OR, .16) + sparkle((150, 500), 8, TL, .16)
    out += f'<g id="logo">{B.place(B.mark("cf"), 525, 238, 258)}'
    a, tw = word("AVYSTRIX", 0, 0, 44, B.WM_S, B.WM_T, WH, "cfm")
    out += word("AVYSTRIX", 525, 412, 44, B.WM_S, B.WM_T, WH, "cfa", anchor="middle")[0]
    out += word("TECHNOLOGIES", 525, 478, 13, B.SUB_S, 0.62, TL, "cfb", anchor="middle")[0] + "</g>"
    return out

def back(uid):
    P = PERSON
    split = 690
    out = f'<rect x="-100" y="-100" width="{W+200}" height="{H+200}" fill="{WH}"/>'
    out += f'<clipPath id="pc{uid}"><rect x="{split}" y="-100" width="{W - split + 100}" height="{H+200}"/></clipPath>'
    out += f'<g id="panel" clip-path="url(#pc{uid})"><rect x="{split}" y="-100" width="{W - split + 100}" height="{H+200}" fill="{NAVY}"/>'
    out += stars(11, split, -60, W + 60, H + 60, 55, avoid=lambda x, y: 780 < x < 960 and 150 < y < 450)
    out += f'<ellipse cx="{(split+W)/2}" cy="560" rx="330" ry="120" fill="none" stroke="{TL}" stroke-opacity=".22" stroke-width="2" stroke-dasharray="2 12"/>'
    out += circ((1010, 150), 5, OR) + sparkle((740, 80), 8, WH, .16) + "</g>"
    out += f'<g id="logo">{B.place(B.mark("cb"), (split + W) / 2, 255, 190)}'
    out += word("AVYSTRIX", (split + W) / 2, 388, 30, B.WM_S, B.WM_T, WH, "cba", anchor="middle")[0]
    out += word("TECHNOLOGIES", (split + W) / 2, 436, 10, B.SUB_S, 0.62, TL, "cbb", anchor="middle")[0] + "</g>"
    x = 70
    out += f'<text id="name" x="{x}" y="150" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="62" letter-spacing="-1.5" fill="{NAVY}">{P["name"]}</text>'
    out += f'<text id="title" x="{x+2}" y="196" font-family="IBM Plex Mono, monospace" font-size="21" letter-spacing="3.4" fill="{TEAL_DK}">{P["title"]}</text>'
    out += f'<rect x="{x+2}" y="226" width="64" height="5" fill="{OR}"/>'
    rows = [("email", P["email"]), ("phone", P["phone"]), ("web", P["web"]), ("place", P["place"])]
    y = 305
    for key, val in rows:
        out += circ((x + 8, y - 8), 5.5, OR)
        out += f'<text id="{key}" x="{x+32}" y="{y}" font-family="Instrument Sans, sans-serif" font-weight="500" font-size="28" fill="{NAVY}">{val}</text>'
        y += 52
    out += f'<text id="tagline" x="{x+2}" y="{H-62}" font-family="IBM Plex Mono, monospace" font-size="16" letter-spacing="2.6" fill="{TEAL_DK}">WE BUILD BEYOND THE SURFACE.</text>'
    return out

def write(name, body, bleed=False):
    vb = f"{-BLEED} {-BLEED} {W+2*BLEED} {H+2*BLEED}" if bleed else f"0 0 {W} {H}"
    w, h = (W + 2 * BLEED, H + 2 * BLEED) if bleed else (W, H)
    s = svg(w, h, body, vb=vb)
    if bleed:   # trim + safe guides as a hidden layer, handy in Figma
        g = (f'<g id="guides" display="none" fill="none" stroke-width="2"><rect x="0" y="0" width="{W}" height="{H}" stroke="#f0f"/>'
             f'<rect x="{BLEED}" y="{BLEED}" width="{W-2*BLEED}" height="{H-2*BLEED}" stroke="#0af" stroke-dasharray="8 6"/></g>')
        s = s.replace("</svg>", g + "</svg>")
    p = os.path.join(OUT, name + ".svg"); open(p, "w").write(s)
    return p, w, h

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for side, fn in (("front", front), ("back", back)):
        write(f"card-{side}-bleed", fn(side[0] + "b"), bleed=True)
        p, w, h = write(f"card-{side}", fn(side[0]), bleed=False)
        # PNG preview via an HTML wrapper so the Google fonts load from node_modules
        fonts = lambda pkg, f, fam, wt: (f"@font-face{{font-family:'{fam}';font-weight:{wt};src:url('file://"
                                         + f"{SITE}/node_modules/{pkg}/files/{f}".replace(" ", "%20") + "')}")
        css = (fonts("@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2", "Bricolage Grotesque", "200 800")
               + fonts("@fontsource-variable/instrument-sans", "instrument-sans-latin-wght-normal.woff2", "Instrument Sans", "400 700")
               + fonts("@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-400-normal.woff2", "IBM Plex Mono", "400"))
        html = os.path.join(HERE, ".tmp-card.html"); os.makedirs(HERE, exist_ok=True)
        open(html, "w").write(f"<!doctype html><style>{css}body{{margin:0}}</style>" + open(p).read())
        subprocess.run([B.CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                        "--virtual-time-budget=3000", f"--window-size={W},{H}", f"--screenshot={os.path.join(OUT, f'card-{side}.png')}",
                        "file://" + html], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        os.remove(html)
    print("cards written to", OUT)
