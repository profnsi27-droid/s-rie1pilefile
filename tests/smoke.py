"""Test de fumée navigateur : charge le site autonome, visite chaque page,
révèle chaque correction, collecte les erreurs JavaScript, fait des captures.
Usage : python3 tests/smoke.py [--shots]"""
import sys, os, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "file://" + os.path.join(ROOT, "correction-piles-files.html")
SHOTS = "--shots" in sys.argv
OUT = "/tmp/shots"; os.makedirs(OUT, exist_ok=True)

errors = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1400, "height": 900})
    pg.on("pageerror", lambda e: errors.append(("pageerror", pg.url.split("#")[-1], str(e))))
    pg.on("console", lambda m: m.type in ("error","warning") and errors.append(("console", pg.url.split("#")[-1], m.text)))
    pg.goto(URL); pg.wait_for_timeout(400)
    pg.evaluate("localStorage.clear()")
    pg.evaluate("NSI.U.store.set('showAll', true)")
    pg.goto(URL + "#/"); pg.reload(); pg.wait_for_timeout(300)
    if SHOTS: pg.screenshot(path=OUT + "/home.png")
    ids = pg.evaluate("NSI.EXOS.flatMap(e => e.questions.map(q => q.id))")
    exs = pg.evaluate("NSI.EXOS.map(e => e.id)")
    print("questions:", len(ids), ids)
    routes = ["ex/" + e for e in exs] + ["q/" + i for i in ids] + ["simulateurs/pile", "simulateurs/file", "simulateurs/python", "animations", "notes"]
    for r in routes:
        n0 = len(errors)
        pg.evaluate(f"location.hash = '#/{r}'"); pg.wait_for_timeout(250)
        info = pg.evaluate("""() => ({secs: document.querySelectorAll('.sec').length,
            sim: (document.querySelector('[data-sim]')||{}).innerHTML?.length || 0,
            line0: [...document.querySelectorAll('.stp-code .hl, .code-line')].length})""")
        # tenter de faire tourner les steppers jusqu'au bout
        st = pg.evaluate("""() => { const out = [];
            (NSI.active||[]).forEach(c => { if (!c.steps) return;
              const runAll = tag => { const n = c.steps.length; let miss = 0;
                for (let k=0;k<n;k++){ c.go(k); if (c.cfg && c.cfg.code && !c.steps[k].line && k>0) miss++; }
                out.push(tag + ':' + n + (miss? ' (sans ligne:'+miss+')':'')); };
              runAll('p');
              if (c.root) c.root.querySelectorAll('.seg button').forEach(b => { b.click(); runAll(b.parentElement.dataset.key + '=' + b.dataset.v); });
            }); return out.join(' '); }""")
        info['st'] = st
        pg.wait_for_timeout(150)
        status = "OK" if len(errors) == n0 else "ERR"
        print(f"{status:4} {r:22} sections={info['secs']} sim={info['sim']} steps=[{info.get('st','')}]")
        if SHOTS and r.startswith(("q/", "simulateurs", "ex/")):
            pg.screenshot(path=OUT + "/" + r.replace("/", "_") + ".png", full_page=True)
    # tests du PDF dans le navigateur
    res = pg.evaluate("NSI.TESTS.map(t => { const r = NSI.runTest(t); return [t.id, r.ok, r.error ? String(r.error) : '']; })")
    bad = [x for x in res if not x[1]]
    print("tests navigateur:", len(res) - len(bad), "/", len(res), bad)
    b.close()
print("\nERREURS:", len(errors))
for e in errors[:60]: print(" ", e)
