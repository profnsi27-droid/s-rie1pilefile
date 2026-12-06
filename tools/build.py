"""Outil de construction :
 1) génère js/data/codes.js à partir des fichiers python/*.py et python/tests_spec.json
    (les codes affichés sur le site sont EXACTEMENT ceux testés avec CPython) ;
 2) produit le fichier autonome  correction-piles-files.html  (CSS, JS et images intégrés),
    utilisable en double-cliquant, sans serveur ni connexion."""
import os, re, json, base64, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p): return open(os.path.join(ROOT, p), encoding="utf-8").read()

def gen_codes():
    codes = {}
    for f in sorted(os.listdir(os.path.join(ROOT, "python"))):
        if f.endswith(".py"):
            codes[f[:-3]] = rd("python/" + f).rstrip("\n")
    spec = json.loads(rd("python/tests_spec.json"))
    js = ("/* FICHIER GÉNÉRÉ par tools/build.py — ne pas modifier à la main.\n"
          "   Source unique : dossier python/ (codes testés avec CPython). */\n"
          "window.NSI = window.NSI || {};\nNSI.CODES = " + json.dumps(codes, ensure_ascii=False, indent=1) +
          ";\nNSI.TESTS = " + json.dumps(spec, ensure_ascii=False) + ";\n")
    open(os.path.join(ROOT, "js/data/codes.js"), "w", encoding="utf-8").write(js)
    print("js/data/codes.js :", len(codes), "codes,", len(spec), "tests")

def bundle():
    html = rd("index.html")
    def css_repl(m): return "<style>\n" + rd(m.group(1)) + "\n</style>"
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css_repl, html)
    imgs = {}
    for f in sorted(os.listdir(os.path.join(ROOT, "assets/pdf"))):
        b = base64.b64encode(open(os.path.join(ROOT, "assets/pdf", f), "rb").read()).decode()
        imgs[f.split(".")[0]] = "data:image/jpeg;base64," + b
    assets_js = "window.NSI = window.NSI || {}; NSI.ASSETS = " + json.dumps(imgs) + ";"
    def js_repl(m):
        src = rd(m.group(1)).replace("</script", "<\\/script")
        return "<script>\n" + src + "\n</script>"
    html = html.replace("<!--ASSETS-->", "<script>" + assets_js + "</script>")
    html = re.sub(r'<script src="([^"]+)"></script>', js_repl, html)
    out = os.path.join(ROOT, "correction-piles-files.html")
    open(out, "w", encoding="utf-8").write(html)
    print("Fichier autonome :", out, round(os.path.getsize(out) / 1024), "Ko")

if __name__ == "__main__":
    gen_codes()
    if "--codes-only" not in sys.argv: bundle()
