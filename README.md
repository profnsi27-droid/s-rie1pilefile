# Correction interactive – Piles et Files (NSI)

**Utilisation élève / professeur :** ouvrir `correction-piles-files.html` dans un navigateur (double-clic).
Fichier unique et autonome : aucun serveur, aucune installation, aucune connexion requise
(CSS, scripts et pages du PDF sont intégrés).

## Contenu
- Accueil, 4 exercices, 20 questions dans l'ordre exact du PDF « Série PILE FILE NSI ».
- Chaque question : 11 rubriques (énoncé original → méthode bac), correction verrouillée
  jusqu'au clic sur « Voir la correction », simulation animée pas à pas synchronisée avec le code.
- Simulateurs : A (pile LIFO), B (file FIFO), C (exécution Python pas à pas avec variables,
  piles/files dessinées, erreurs, tests du PDF sur votre propre code).
- Page « Fidélité au PDF et annexe » : points ambigus signalés, page 4 (annexe hors sujet).
- Progression, historique et état des questions mémorisés dans le navigateur (localStorage).

## Développement
| Dossier | Rôle |
|---|---|
| `python/` | les 19 codes corrigés (source unique affichée dans le site) + `tests_spec.json` |
| `js/core/` | `util.js` (outils), `app.js` (routage, navigation, progression) |
| `js/components/` | scène animée, lecteur pas à pas, tri de crêpes, figures, simulateurs |
| `js/python/interpreter.js` | mini-interpréteur Python (sous-ensemble) exécuté dans la page |
| `js/data/` | contenu des exercices ; `codes.js` est généré |
| `tools/build.py` | régénère `js/data/codes.js` puis le fichier autonome |

```
python3 tools/build.py                 # reconstruire correction-piles-files.html
python3 tests/run_tests_cpython.py     # codes corrigés testés avec CPython sur les exemples du PDF
python3 tests/check_primitives.py      # seules les primitives des interfaces sont appelées
node tests/run_tests_interpreter.js    # mêmes tests via l'interpréteur du navigateur
python3 tests/smoke.py                 # test navigateur (nécessite playwright + chromium)
```
