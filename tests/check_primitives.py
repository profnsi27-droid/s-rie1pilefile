"""Vérifie par analyse syntaxique (module ast) que chaque correction n'appelle QUE
les primitives autorisées par l'interface de son exercice (+ fonctions de la série)."""
import ast, os, sys
PY = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "python")
ALLOWED = {
 "ex1": {"empiler", "depiler", "pile_vide", "est_vide", "enfiler", "defiler"},
 "ex2": {"creer_pile_vide", "est_vide", "empiler", "depiler", "creer_file_vide", "enfiler", "defiler",
         "taille_file", "former_pile", "nb_elements"},
 "ex3": {"pile_vide", "empiler", "depiler", "est_vide", "top", "addition", "multiplication"},
 "ex4": {"creer_pile_vide", "est_vide", "empiler", "depiler", "hauteur_pile", "max_pile", "retourner", "range"},
}
TEST_TOOLS = {"pile_depuis_liste", "print"}   # outils de vérification (fichiers *_verif.py uniquement)
bad = 0
for f in sorted(os.listdir(PY)):
    if not f.endswith(".py"): continue
    mode = f[:3]
    allowed = set(ALLOWED[mode])
    if f == "ex1_q2.py": allowed = {"append"}             # liste Python imposée par la question 2
    if f.endswith("_verif.py"): allowed |= TEST_TOOLS
    tree = ast.parse(open(os.path.join(PY, f), encoding="utf-8").read())
    calls = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Call):
            calls.add(n.func.id if isinstance(n.func, ast.Name) else n.func.attr)
    extra = calls - allowed
    print(("OK   " if not extra else "INTERDIT"), f, sorted(calls), ("" if not extra else f"-> {sorted(extra)}"))
    bad += bool(extra)
print("Aucun appel interdit." if not bad else f"{bad} fichier(s) avec appels interdits")
sys.exit(1 if bad else 0)
