"""Tiny geometric skeleton typeface (caps only), drawn as stroked centre-lines.
Cap height H = 100. Diagonals are extended past the cap/base lines and clipped flat."""
import math

def _ext(a, b, e=40):
    dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy)
    ux, uy = dx / l, dy / l
    return (a[0] - ux * e, a[1] - uy * e), (b[0] + ux * e, b[1] + uy * e)

def _L(a, b, ext=False):
    if ext: a, b = _ext(a, b)
    return f"M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}"

def _hw(s, run, rise=100):
    """horizontal half-width of a diagonal stroke of weight s"""
    return (s / 2) * math.hypot(run, rise) / rise

def glyph(ch, s):
    h = s / 2
    o = 1.5  # overshoot for points & rounds
    if ch in "AV":
        W = 90; hw = _hw(s, W / 2, 100 + o)
        # centre-line vertex so the mitred outer tip lands exactly on the overshoot line
        yv = (100 + o) * (W / 2 - hw) / (W / 2)
        if ch == "V":
            a = (hw, 0); c = (W / 2, yv); b = (W - hw, 0)
            a = _ext(c, a)[1]; b = _ext(c, b)[1]
            return W, f"M{a[0]:.2f} {a[1]:.2f}L{c[0]:.2f} {c[1]:.2f}L{b[0]:.2f} {b[1]:.2f}"
        a = (hw, 100); c = (W / 2, 100 - yv); b = (W - hw, 100)
        a = _ext(c, a)[1]; b = _ext(c, b)[1]
        y = 66
        t = (y - (100 - yv)) / yv
        xl = W / 2 - (W / 2 - hw) * t; xr = W - xl
        return W, (f"M{a[0]:.2f} {a[1]:.2f}L{c[0]:.2f} {c[1]:.2f}L{b[0]:.2f} {b[1]:.2f}"
                   f"M{xl:.2f} {y}H{xr:.2f}")
    if ch == "X":
        W = 84; hw = _hw(s, W - s)
        return W, _L((hw, 0), (W - hw, 100), True) + _L((W - hw, 0), (hw, 100), True)
    if ch == "Y":
        W = 86; j = 54; hw = _hw(s, W / 2, j)
        c = (W / 2, j)
        a = _ext(c, (hw, 0))[1]; b = _ext(c, (W - hw, 0))[1]
        return W, (f"M{a[0]:.2f} {a[1]:.2f}L{c[0]:.2f} {c[1]:.2f}L{b[0]:.2f} {b[1]:.2f}"
                   f"M{W/2} {j - 6}V100")
    if ch == "T":
        W = 80
        return W, f"M0 {h}H{W}M{W/2} {h}V100"
    if ch == "I":
        return s, f"M{h} 0V100"
    if ch == "L":
        W = 58
        return W, f"M{h} 0V{100 - h}H{W}"
    if ch == "E":
        W = 62
        return W, f"M{W} {h}H{h}V{100 - h}H{W}M{h} 50H{W - 6}"
    if ch == "K":
        W = 70; j = 60
        a = (W - _hw(s, W - s, j), 0); c = (s * 0.9, j)
        a2 = _ext(c, a)[1]
        b0 = (s + 12, j - 14); b1 = (W - _hw(s, 40, 54), 100)
        return W, (f"M{h} 0V100M{c[0]:.2f} {c[1]:.2f}L{a2[0]:.2f} {a2[1]:.2f}"
                   + _L(b0, _ext(b0, b1)[1]))
    if ch == "F":
        W = 58
        return W, f"M{W} {h}H{h}V100M{h} 50H{W - 6}"
    if ch == "H":
        W = 78
        return W, f"M{h} 0V100M{W - h} 0V100M{h} 50H{W - h}"
    if ch == "N":
        W = 80; hw = _hw(s, W - s)
        return W, f"M{h} 140V0L{W - h} 100V-40"
    if ch == "R":
        W = 70; rb = (56 - s / 2 - h) / 2; bx = W - h - rb - 4
        d = (f"M{h} 100V{h}H{bx}A{rb} {rb} 0 0 1 {bx} {h + 2 * rb}H{h}")
        p0 = (bx - 2, h + 2 * rb); p1 = (W - _hw(s, 30, 44), 100)
        d += _L(p0, _ext(p0, p1)[1])
        return W, d
    if ch == "O":
        r = 50 - h + o / 2; W = 2 * r + s
        cx = W / 2
        return W, f"M{cx - r} 50A{r} {r} 0 1 0 {cx + r} 50A{r} {r} 0 1 0 {cx - r} 50"
    if ch in "CG":
        r = 50 - h + o / 2; W = 2 * r + s - (6 if ch == "C" else 0); cx = r + h
        a0 = math.radians(-42)
        p0 = (cx + r * math.cos(a0), 50 + r * math.sin(a0))
        if ch == "C":
            p1 = (cx + r * math.cos(-a0), 50 + r * math.sin(-a0))
            return W, f"M{p0[0]:.2f} {p0[1]:.2f}A{r} {r} 0 1 0 {p1[0]:.2f} {p1[1]:.2f}"
        p1 = (cx + r, 50)
        return W, (f"M{p0[0]:.2f} {p0[1]:.2f}A{r} {r} 0 1 0 {p1[0]:.2f} {p1[1]:.2f}"
                   f"M{cx + r + h} {52}H{cx + 2}")
    if ch == "S":
        sumr = (100 - s) / 2
        rt, rb = sumr * 0.475, sumr * 0.525
        cxb = rb + h; cyb = 100 - h - rb
        cxt = cxb; cyt = rt + h
        W = 2 * rb + s
        at, ab = math.radians(-34), math.radians(146)
        p0 = (cxt + rt * math.cos(at), cyt + rt * math.sin(at))
        pm = (cxt, cyt + rt)
        p1 = (cxb + rb * math.cos(ab), cyb + rb * math.sin(ab))
        return W, (f"M{p0[0]:.2f} {p0[1]:.2f}A{rt} {rt} 0 1 0 {pm[0]:.2f} {pm[1]:.2f}"
                   f"A{rb} {rb} 0 1 1 {p1[0]:.2f} {p1[1]:.2f}")
    if ch == "W":
        W = 128; hw = _hw(s, W / 4, 100)
        a = _ext((W * 0.25, 80), (hw, 0))[1]; b = _ext((W * 0.75, 80), (W - hw, 0))[1]
        return W, (f"M{a[0]:.2f} {a[1]:.2f}L{W*0.25 + 1:.2f} {78.5}L{W/2:.2f} -6"
                   f"L{W*0.75 - 1:.2f} {78.5}L{b[0]:.2f} {b[1]:.2f}")
    if ch == "M":
        W = 100
        return W, f"M{h} 140V0L{W/2} 74L{W - h} 0V140"
    if ch == "B":
        ym = 47; r1 = (ym - h) / 2 - 0.0; r2 = (100 - h - ym) / 2
        W = 66; x2 = W - h - r2; x1 = x2 - 5
        return W, (f"M{h} 100V{h}H{x1}A{r1 - h/2 + h/2} {(ym - h)/2} 0 0 1 {x1} {ym}H{h}"
                   f"M{h} {ym}H{x2}A{r2} {r2} 0 0 1 {x2} {100 - h}H{h}V{h}")
    if ch == "P":
        W = 66; rb = (56 - s / 2 - h) / 2; bx = W - h - rb
        return W, f"M{h} 100V{h}H{bx}A{rb} {rb} 0 0 1 {bx} {h + 2 * rb}H{h}"
    if ch == "D":
        W = 82; r = (100 - s) / 2; x1 = W - h - r
        return W, f"M{h} 100V{h}H{x1}A{r} {r} 0 0 1 {x1} {100 - h}H{h}"
    if ch == "U":
        W = 78; r = (W - s) / 2
        return W, f"M{h} 0V{100 - h - r}A{r} {r} 0 0 0 {W - h} {100 - h - r}V0"
    if ch == ".":
        return s, f"M0 {100 - h}H{s}"
    if ch == "·":
        return s, f"M0 52H{s}"
    if ch == " ":
        return 40, ""
    raise KeyError(ch)

def width_units(text, s_rel):
    return sum(glyph(c, s_rel * 100)[0] for c in text)

def fit_track(text, size, s_rel, target_px):
    """tracking (relative to cap) so that text spans target_px"""
    n = len(text) - 1
    return (target_px * 100 / size - width_units(text, s_rel)) / (100 * n)

def word(text, x, y, size, s_rel, track_rel, color, uid, anchor="start"):
    """Return (svg, width). size = cap height in px. s_rel = stroke / cap. track_rel = tracking / cap."""
    s = s_rel * 100
    parts, cx = [], 0.0
    for i, ch in enumerate(text):
        w, d = glyph(ch, s)
        parts.append((cx, w, d))
        cx += w + (track_rel * 100 if i < len(text) - 1 else 0)
    total = cx * size / 100
    if anchor == "middle": x -= total / 2
    k = size / 100
    body = (f'<clipPath id="cl{uid}"><rect x="-60" y="0" width="{cx + 120:.1f}" height="100"/></clipPath>'
            f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.5f})" clip-path="url(#cl{uid})" '
            f'fill="none" stroke="{color}" stroke-width="{s:.2f}" stroke-linejoin="miter" stroke-miterlimit="8" stroke-linecap="butt">')
    for gx, w, d in parts:
        if d: body += f'<path transform="translate({gx:.2f} 0)" d="{d}"/>'
    body += "</g>"
    return body, total
