"""Exports the Avystrix logo into the website.

Run:  python3 brand/source/web.py
Writes:
  public/img/logo-horizontal.svg       header logo (owl + Avystrix)
  public/img/logo-full.svg             footer logo (owl + Avystrix + tagline)
  public/img/logo.png                  square logo for search engines (512x512)
  public/img/social-preview-logo.jpg   link preview image with the logo (1200x630)
  app/icon.svg                         browser tab icon
  app/apple-icon.png                   iOS home-screen icon (180x180)
"""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import logo as L

SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
TMP = os.path.join(HERE, ".tmp"); os.makedirs(TMP, exist_ok=True)
def out(*p): return os.path.join(SITE, *p)

if __name__ == "__main__":
    open(out("public/img/logo-horizontal.svg"), "w").write(L.lockup("dark"))
    open(out("public/img/logo-full.svg"), "w").write(L.full("dark"))
    open(out("app/icon.svg"), "w").write(L.tile(size=64))

    # square PNGs
    for name, svg, size, dest in (("logo", L.tile(size=512, radius=0), 512, out("public/img/logo.png")),
                                  ("apple", L.tile(size=180, radius=0, owl_w=0.74), 180, out("app/apple-icon.png"))):
        p = os.path.join(TMP, name + ".svg"); open(p, "w").write(svg)
        L.shoot(p, dest, size, size)

    # link preview: wave photo + full logo on the dark left
    full = os.path.join(TMP, "full.svg"); open(full, "w").write(L.full("dark"))
    photo = out("public/img/social-preview.jpg").replace(" ", "%20")
    h = os.path.join(TMP, "og.html")
    open(h, "w").write(f'''<!doctype html><body style="margin:0"><div style="position:relative;width:1200px;height:630px;background:url('file://{photo}') center/cover">
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,26,41,.9) 0%,rgba(3,26,41,.65) 42%,rgba(3,26,41,0) 66%)"></div>
<img src="file://{full.replace(" ", "%20")}" style="position:absolute;left:84px;top:96px;width:500px">
</div></body>''')
    png = os.path.join(TMP, "og.png")
    subprocess.run([L.CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                    "--window-size=1200,630", f"--screenshot={png}", "file://" + h], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    subprocess.run(["magick", png, "-strip", "-quality", "86", out("public/img/social-preview-logo.jpg")], check=True)
    print("web assets written")
