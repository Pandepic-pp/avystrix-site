import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import *
from font import word, fit_track

"""Builds the Avystrix brand kit (logo marks, lockups, LinkedIn images) into brand/.
Run:  python3 brand/source/build.py   (needs Google Chrome for the PNG renders)"""

BRAND = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
TEAL_DK = "#2E6F7A"

# ------------------------------------------------------------------ mark geometry
BROW, LEG = 43, 58
B = (120.0, 100.0)
BROW_LEN, FOOT_Y, W0, WL, CB, R_EYE = 118, 228, 24, 19, 14, 24

def parts():
    ra, rl = math.radians(BROW), math.radians(LEG)
    T1 = (B[0] - BROW_LEN * math.cos(ra), B[1] - BROW_LEN * math.sin(ra)); T2 = (240 - T1[0], T1[1])
    fl = (FOOT_Y - B[1]) / math.sin(rl)
    F1 = (B[0] - fl * math.cos(rl), FOOT_Y); F2 = (240 - F1[0], FOOT_Y)
    brows = []
    for T in (T1, T2):
        d = norm(sub(T, B)); n = mul(perp(d), W0 / 2)
        brows.append([add(B, n), T, sub(B, n), add(B, mul(d, -W0 * 0.55))])
    legs = []
    for F in (F1, F2):
        a = add(B, mul(norm(sub(B, F)), W0 * 0.35))
        q = band(a, F, WL)
        q[1] = at_y(q[0], q[1], FOOT_Y); q[2] = at_y(q[3], q[2], FOOT_Y)
        legs.append(q)
    cby = B[1] + (FOOT_Y - B[1]) * 0.68
    l = at_y(B, F1, cby); rr = at_y(B, F2, cby)
    bar = [(l[0], cby - CB / 2), (rr[0], cby - CB / 2), (rr[0], cby + CB / 2), (l[0], cby + CB / 2)]
    ang_mid = math.radians((BROW - LEG) / 2); half = math.radians((BROW + LEG) / 2)
    d = (R_EYE + max(W0, WL) / 2 + 5) / math.sin(half)
    eL = (B[0] - d * math.cos(ang_mid), B[1] - d * math.sin(ang_mid)); eR = (240 - eL[0], eL[1])
    beak = [(B[0] - 9, B[1] + 9), (B[0] + 9, B[1] + 9), (B[0], B[1] + 30)]
    star = ((120, 40), 14)
    return dict(brows=brows, legs=legs, bar=bar, eyes=(eL, eR), beak=beak, star=star, T1=T1, F1=F1)

G = parts()
# visual centre of the mark (tuft tips -> feet)
CY = (G["T1"][1] + FOOT_Y) / 2           # ~123.7
VIS_H = FOOT_Y - G["T1"][1]               # ~208.5
VIS_W = 2 * (120 - (G["F1"][0] - (WL / 2) / math.sin(math.radians(LEG))))

def eye_svg(e, col, pupil):
    return circ(e, R_EYE - 3.5, "none", f'stroke="{col}" stroke-width="7"') + circ(e, R_EYE * 0.36, pupil)

def mark(uid, body=WH, acc=OR, star=None, mono=False):
    """Owl mark in 240-unit space. mono=True: one colour, beak knocked out."""
    star = star or acc
    shapes = "".join(poly(p, body) for p in G["brows"] + G["legs"] + [G["bar"]])
    if mono:
        out = (f'<mask id="mk{uid}"><rect x="-20" y="-20" width="280" height="280" fill="#fff"/>'
               f'{poly(G["beak"], "#000")}</mask><g mask="url(#mk{uid})">{shapes}</g>')
        out += "".join(eye_svg(e, body, body) for e in G["eyes"])
        out += sparkle(*G["star"], body, k=0.14)
        return out
    out = shapes + "".join(eye_svg(e, acc, acc) for e in G["eyes"])
    out += poly(G["beak"], acc) + sparkle(*G["star"], star, k=0.14)
    return out

def place(inner, cx, cy, vis_h):
    """place 240-space mark so its visual centre lands at (cx,cy) with given visual height"""
    k = vis_h / VIS_H
    return f'<g transform="translate({cx:.2f} {cy:.2f}) scale({k:.5f}) translate(-120 {-CY:.2f})">{inner}</g>'

BUILD = __name__ == "__main__"   # importing this module (e.g. from web.py) writes nothing

def write(name, w, h, body, bg=None, png_scale=None):
    if not BUILD:
        return
    p = os.path.join(BRAND, name + ".svg")
    open(p, "w").write(svg(w, h, body, bg=bg))
    if png_scale:
        shoot(p, os.path.join(BRAND, name + ".png"), w, h, png_scale)

# ------------------------------------------------------------------ 1. marks
for name, kw, bg in [("avystrix-mark-on-dark", dict(body=WH), None),
                     ("avystrix-mark-on-light", dict(body=NAVY), None),
                     ("avystrix-mark-mono-white", dict(body=WH, mono=True), None),
                     ("avystrix-mark-mono-navy", dict(body=NAVY, mono=True), None)]:
    write(name, 512, 512, place(mark(name, **kw), 256, 256, 400), bg=bg, png_scale=2)

# app-icon / favicon style tile
write("avystrix-icon-tile", 512, 512,
      f'<rect width="512" height="512" rx="112" fill="{NAVY}"/>' + place(mark("tile"), 256, 258, 330), png_scale=1)

# ------------------------------------------------------------------ 2. lockups
WM_S, WM_T = 0.13, 0.30
SUB_S = 0.11

def text_block(uid, x, cy, cap, col, sub_col, align="start"):
    """AVYSTRIX over TECHNOLOGIES; returns svg, width, height"""
    _, tw = word("AVYSTRIX", 0, 0, cap, WM_S, WM_T, col, uid + "w")
    sub_cap = cap * 0.30
    gap = cap * 0.40
    _, sw = word("TECHNOLOGIES", 0, 0, sub_cap, SUB_S, 0.62, sub_col, uid + "x")
    hgt = cap + gap + sub_cap
    y0 = cy - hgt / 2
    if align == "middle":
        a, _ = word("AVYSTRIX", x, y0, cap, WM_S, WM_T, col, uid + "a", anchor="middle")
        b, _ = word("TECHNOLOGIES", x, y0 + cap + gap, sub_cap, SUB_S, 0.62, sub_col, uid + "b", anchor="middle")
    else:
        a, _ = word("AVYSTRIX", x, y0, cap, WM_S, WM_T, col, uid + "a")
        b, _ = word("TECHNOLOGIES", x + cap * 0.02, y0 + cap + gap, sub_cap, SUB_S, 0.62, sub_col, uid + "b")
    return a + b, tw, hgt

def lockup_h(uid, body, word_col, sub_col, bg):
    mh = 200; cap = 62
    _, tw, _ = text_block(uid + "m", 0, 0, cap, word_col, sub_col)
    mw = VIS_W * mh / VIS_H
    pad, gap = 56, 46
    W = int(pad + mw + gap + tw + pad); H = 300
    out = place(mark(uid, body=body), pad + mw / 2, H / 2, mh)
    t, _, _ = text_block(uid, pad + mw + gap, H / 2 + 2, cap, word_col, sub_col)
    return W, H, out + t

def lockup_v(uid, body, word_col, sub_col):
    W, H = 720, 640
    out = place(mark(uid, body=body), W / 2, 228, 300)
    t, _, _ = text_block(uid, W / 2, 500, 58, word_col, sub_col, align="middle")
    return W, H, out + t

for name, args, bg in [("avystrix-logo-horizontal-dark", (WH, WH, TL), NAVY),
                       ("avystrix-logo-horizontal-light", (NAVY, NAVY, TEAL_DK), "#FFFFFF")]:
    W, H, b = lockup_h(name, *args, bg)
    write(name, W, H, b, bg=bg, png_scale=2)
    # transparent twin for placing on any background
    write(name.replace("-dark", "-transparent-for-dark").replace("-light", "-transparent-for-light"), W, H, b)
for name, args, bg in [("avystrix-logo-stacked-dark", (WH, WH, TL), NAVY),
                       ("avystrix-logo-stacked-light", (NAVY, NAVY, TEAL_DK), "#FFFFFF")]:
    W, H, b = lockup_v(name, *args)
    write(name, W, H, b, bg=bg, png_scale=2)

# ------------------------------------------------------------------ 3. LinkedIn page logo (400x400 @2x)
def starfield(seed, w, h, n, avoid=None, rmax=1.5, op=(0.15, 0.75)):
    rnd = random.Random(seed); out = ""
    for _ in range(n):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        if avoid and avoid(x, y): continue
        out += circ((x, y), rnd.uniform(0.4, rmax), WH, f'opacity="{rnd.uniform(*op):.2f}"')
    return out

def page_logo_moon(uid):
    S = 400; c = (200, 200); R = 150
    out = (f'<defs><radialGradient id="pg{uid}" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#0B3550"/>'
           f'<stop offset="1" stop-color="{NAVY}"/></radialGradient>'
           f'<clipPath id="mc{uid}"><circle cx="{c[0]}" cy="{c[1]}" r="{R}"/></clipPath></defs>'
           f'<rect width="{S}" height="{S}" fill="url(#pg{uid})"/>')
    out += starfield(3, S, S, 70, avoid=lambda x, y: dist((x, y), c) < R + 8, rmax=1.3)
    out += circ(c, R + 9, "none", f'stroke="{TL}" stroke-opacity=".22" stroke-width="1.5"')
    out += circ(c, R, WH)
    out += f'<g clip-path="url(#mc{uid})">{circ((c[0] + 150, c[1] - 120), 205, "#E3ECEA")}</g>'
    out += place(mark(uid, body=NAVY), c[0], c[1] + 4, 204)
    out += sparkle((58, 70), 7, WH, 0.16) + sparkle((344, 330), 5, TL, 0.16) + sparkle((352, 74), 4, OR, 0.16)
    return out

def page_logo_plain(uid):
    S = 400
    out = (f'<defs><radialGradient id="pp{uid}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#0B3550"/>'
           f'<stop offset="1" stop-color="{NAVY}"/></radialGradient></defs>'
           f'<rect width="{S}" height="{S}" fill="url(#pp{uid})"/>')
    out += starfield(9, S, S, 60, rmax=1.3)
    out += place(mark(uid), 200, 202, 250)
    return out

write("linkedin-page-logo", 400, 400, page_logo_moon("pl"), png_scale=2)
write("linkedin-page-logo-alt", 400, 400, page_logo_plain("pa"), png_scale=2)

# ------------------------------------------------------------------ 4. LinkedIn cover (1128x191 @2x)
def cover(uid):
    W, H = 1128, 191
    out = (f'<defs><linearGradient id="cg{uid}" x1="0" y1="0" x2="1" y2=".3">'
           f'<stop offset="0" stop-color="{NAVY}"/><stop offset=".55" stop-color="#05233A"/>'
           f'<stop offset="1" stop-color="#0B3A57"/></linearGradient>'
           f'<radialGradient id="gl{uid}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{TL}" stop-opacity=".16"/>'
           f'<stop offset="1" stop-color="{TL}" stop-opacity="0"/></radialGradient>'
           f'<mask id="cm{uid}"><rect width="{W}" height="{H}" fill="#fff"/>{circ((1046, 46), 30, "#000")}</mask></defs>'
           f'<rect width="{W}" height="{H}" fill="url(#cg{uid})"/>')
    # orbits sweeping across
    out += (f'<g fill="none" stroke="{TL}" stroke-linecap="round">'
            f'<ellipse cx="640" cy="300" rx="660" ry="150" transform="rotate(-6 640 300)" stroke-opacity=".20" stroke-width="1.2" stroke-dasharray="1 7"/>'
            f'<ellipse cx="700" cy="345" rx="600" ry="190" transform="rotate(-6 700 345)" stroke-opacity=".12" stroke-width="1.2"/></g>')
    out += circ((1109.6, 147.8), 4, OR)
    out += starfield(21, W, H, 170, avoid=lambda x, y: 300 < x < 1060 and 30 < y < 165, rmax=1.25)
    # constellation / network (tech) on the right
    nodes = [(52, 30), (98, 58), (150, 42), (184, 84), (132, 98), (226, 112), (258, 70)]
    edges = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 1), (3, 5), (5, 6), (6, 3)]
    out += f'<g stroke="{TL}" stroke-opacity=".35" stroke-width="1">'
    out += "".join(f'<line x1="{nodes[a][0]}" y1="{nodes[a][1]}" x2="{nodes[b][0]}" y2="{nodes[b][1]}"/>' for a, b in edges)
    out += "</g>" + "".join(circ(n, 2.2 if i % 3 else 3, WH, 'opacity=".85"') for i, n in enumerate(nodes))
    # crescent moon
    moon_c = circ((1060, 40), 26, WH, 'opacity=".9"')
    out += f'<g mask="url(#cm{uid})">{moon_c}</g>'
    out += sparkle((300, 140), 5, WH, 0.16) + sparkle((262, 160), 4.5, OR, 0.16) + sparkle((990, 30), 4, TL, 0.16)
    # glow + lockup
    out += f'<ellipse cx="560" cy="96" rx="300" ry="95" fill="url(#gl{uid})"/>'
    mh = 122; mw = VIS_W * mh / VIS_H
    mx = 318
    out += place(mark(uid), mx + mw / 2, 96, mh)
    t, tw, _ = text_block(uid, mx + mw + 30, 98, 42, WH, TL)
    out += t
    dx = mx + mw + 30 + tw + 34
    out += f'<line x1="{dx}" y1="62" x2="{dx}" y2="132" stroke="{TL}" stroke-opacity=".45" stroke-width="1"/>'
    a, _ = word("WE BUILD BEYOND", dx + 30, 70, 13, 0.12, 0.30, WH, uid + "t1")
    b, _ = word("THE SURFACE.", dx + 30, 92, 13, 0.12, 0.30, WH, uid + "t2")
    c, _ = word("WEBSITES · APPS · ERP · AI", dx + 30, 120, 9, 0.12, 0.34, OR, uid + "t3")
    return W, H, out + a + b + c

W, H, b = cover("cv")
write("linkedin-cover", W, H, b, png_scale=2)

# ------------------------------------------------------------------ 5. construction diagram
def construction():
    W, H = 1200, 420
    out = f'<rect width="{W}" height="{H}" fill="{NAVY}"/>'
    dim = lambda p: poly(p, TL, 'opacity=".16"')
    base_parts = G["brows"] + G["legs"] + [G["bar"]]
    panels = [("V", "ear tufts · brow", G["brows"]),
              ("A", "body · wings · perch", G["legs"] + [G["bar"]]),
              ("X", "the crossing is the beak", G["brows"] + G["legs"]),
              ("", "", None)]
    for i, (L, cap, hl) in enumerate(panels):
        cx = 150 + i * 300
        if hl is None:
            inner = mark("cfull")
        else:
            inner = "".join(dim(p) for p in base_parts)
            inner += "".join(poly(p, OR) for p in hl)
            inner += "".join(circ(e, R_EYE - 3.5, "none", f'stroke="{TL}" stroke-opacity=".25" stroke-width="7"') for e in G["eyes"])
        out += place(inner, cx, 170, 220)
        if L:
            t, _ = word(L, cx, 318, 34, 0.13, 0, OR, f"cl{i}", anchor="middle")
            s, _ = word(cap.upper(), cx, 368, 11, 0.12, 0.3, TL, f"cs{i}", anchor="middle")
            out += t + s
        else:
            s1, _ = word("OWL", cx, 318, 34, 0.13, 0.2, WH, "cs4a", anchor="middle")
            s2, _ = word("RING EYES · ORBITS · LENSES", cx, 362, 11, 0.12, 0.3, TL, "cs4b", anchor="middle")
            s3, _ = word("NORTH STAR · AI SPARK", cx, 384, 11, 0.12, 0.3, TL, "cs4c", anchor="middle")
            out += s1 + s2 + s3
    for i in range(3):
        x = 300 + i * 300
        op = "+" if i < 2 else "→"
    return W, H, out

W, H, b = construction()
write("avystrix-logo-construction", W, H, b, png_scale=1)
if BUILD: print("built")
