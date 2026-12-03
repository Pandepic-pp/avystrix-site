import math, subprocess, os

NAVY = "#031A29"; NAVY2 = "#0A2E45"; OR = "#FF6B35"; WH = "#F3F8F5"; TL = "#9CC9C5"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

def add(a, b): return (a[0] + b[0], a[1] + b[1])
def sub(a, b): return (a[0] - b[0], a[1] - b[1])
def mul(a, s): return (a[0] * s, a[1] * s)
def norm(a):
    l = math.hypot(*a); return (a[0] / l, a[1] / l)
def perp(a): return (-a[1], a[0])
def lerp(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
def dist(a, b): return math.hypot(a[0] - b[0], a[1] - b[1])

def inter(p1, d1, p2, d2):
    det = d1[0] * (-d2[1]) - d1[1] * (-d2[0])
    t = ((p2[0] - p1[0]) * (-d2[1]) - (p2[1] - p1[1]) * (-d2[0])) / det
    return add(p1, mul(d1, t))

def at_y(a, b, y):
    t = (y - a[1]) / (b[1] - a[1]); return (a[0] + (b[0] - a[0]) * t, y)

def line_dist(p, a, b):
    d = norm(sub(b, a)); v = sub(p, a)
    return abs(v[0] * d[1] - v[1] * d[0])

def P(pts): return " ".join(f"{x:.2f},{y:.2f}" for x, y in pts)
def poly(pts, fill, extra=""): return f'<polygon points="{P(pts)}" fill="{fill}" {extra}/>'
def circ(c, r, fill, extra=""): return f'<circle cx="{c[0]:.2f}" cy="{c[1]:.2f}" r="{r:.2f}" fill="{fill}" {extra}/>'

def sparkle(c, r, fill, k=0.18):
    x, y = c; q = r * k
    return (f'<path d="M{x:.2f} {y - r:.2f} Q{x + q:.2f} {y - q:.2f} {x + r:.2f} {y:.2f} '
            f'Q{x + q:.2f} {y + q:.2f} {x:.2f} {y + r:.2f} Q{x - q:.2f} {y + q:.2f} {x - r:.2f} {y:.2f} '
            f'Q{x - q:.2f} {y - q:.2f} {x:.2f} {y - r:.2f}Z" fill="{fill}"/>')

def band(a, b, w):
    """quad polygon of width w centred on segment a-b"""
    n = mul(perp(norm(sub(b, a))), w / 2)
    return [add(a, n), add(b, n), sub(b, n), sub(a, n)]

def svg(w, h, body, vb=None, bg=None):
    vb = vb or f"0 0 {w} {h}"
    r = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{r}{body}</svg>'

def shoot(svg_path, png_path, w, h, scale=1):
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--default-background-color=00000000", f"--force-device-scale-factor={scale}",
                    f"--window-size={w},{h}", f"--screenshot={png_path}", "file://" + os.path.abspath(svg_path)],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
