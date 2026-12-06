"""Vérifie toutes les corrections Python (dossier python/) avec le VRAI interpréteur CPython,
sur les exemples du PDF. Les primitives sont implémentées ici conformément aux interfaces du sujet."""
import json, io, contextlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
PY = os.path.join(HERE, "..", "python")

class Pile:
    def __init__(self): self._t = []
    def __repr__(self): return "Pile(" + repr(self._t) + " ← sommet)"
class File:
    def __init__(self): self._t = []   # _t[0] = tête
    def __repr__(self):
        return "File(enfilement → " + " ".join(repr(x) for x in reversed(self._t)) + " → défilement)"

def base_env(mode):
    def empiler(p, e):
        assert isinstance(p, Pile), "empiler attend une Pile"
        p._t.append(e)
    def depiler(p):
        assert isinstance(p, Pile)
        if not p._t: raise IndexError("depiler : la pile est vide")
        return p._t.pop()
    def pile_depuis_liste(l):
        p = Pile()
        for x in l: p._t.append(x)
        return p
    def etat_pile(p): return list(p._t)
    env = {"empiler": empiler, "depiler": depiler, "pile_depuis_liste": pile_depuis_liste, "etat_pile": etat_pile}
    if mode == "ex1":
        env["pile_vide"] = lambda p: len(p._t) == 0          # TEST de vacuité (exercice 1)
    elif mode == "ex3":
        env["pile_vide"] = lambda: Pile()                     # CRÉATION (exercice 3)
        env["est_vide"] = lambda p: len(p._t) == 0
        def multiplication(p):                                # fournie par le sujet
            a = depiler(p); b = depiler(p); empiler(p, b * a)
        env["multiplication"] = multiplication
    else:
        env["creer_pile_vide"] = lambda: Pile()
        def est_vide(s): return len(s._t) == 0                # Pile ou File
        env["est_vide"] = est_vide
        if mode == "ex2":
            env["creer_file_vide"] = lambda: File()
            def enfiler(f, e):
                assert isinstance(f, File); f._t.append(e)
            def defiler(f):
                assert isinstance(f, File)
                if not f._t: raise IndexError("defiler : la file est vide")
                return f._t.pop(0)
            env.update(enfiler=enfiler, defiler=defiler)
            def file_depuis_liste(l):
                f = File()
                for x in l: f._t.append(x)
                return f
            env["file_depuis_liste"] = file_depuis_liste
            env["etat_file"] = lambda f: list(f._t)
    return env

def run():
    spec = json.load(open(os.path.join(PY, "tests_spec.json"), encoding="utf-8"))
    ok = ko = 0
    lines = []
    for t in spec:
        env = base_env(t["mode"])
        def exec_fichier(name, env=env):
            exec(compile(open(os.path.join(PY, name), encoding="utf-8").read(), name, "exec"), env)
        env["exec_fichier"] = exec_fichier
        out = io.StringIO()
        try:
            with contextlib.redirect_stdout(out):
                for f in t["files"]: exec_fichier(f)
                exec(t["setup"], env)
                res = []
                for expr, exp in t["checks"]:
                    got = repr(eval(expr, env))
                    res.append((expr, exp, got, got == exp))
            good = all(r[3] for r in res)
            if "stdout" in t:
                good = good and out.getvalue() == t["stdout"]
                if out.getvalue() != t["stdout"]: res.append(("stdout", t["stdout"], out.getvalue(), False))
        except Exception as e:
            good = False; res = [("exception", "", repr(e), False)]
        ok += good; ko += (not good)
        lines.append(("OK   " if good else "ÉCHEC") + " " + t["id"])
        for r in res:
            lines.append(f"      {r[0]} -> {r[2]}" + ("" if r[3] else f"   (attendu {r[1]})"))
    lines.append(f"\n{ok} test(s) réussis, {ko} échec(s) — CPython {sys.version.split()[0]}")
    print("\n".join(lines))
    return ko == 0

if __name__ == "__main__":
    sys.exit(0 if run() else 1)
