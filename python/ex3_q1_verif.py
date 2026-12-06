# Vérification (non demandée) : évaluation de « 12 4 5 × + » avec les primitives.
p = pile_vide()
empiler(p, 12)          # on lit 12
empiler(p, 4)           # on lit 4
empiler(p, 5)           # on lit 5
b = depiler(p)          # on lit × : b = 5 (sommet)
a = depiler(p)          #            a = 4
empiler(p, a * b)       #            on empile 4 × 5 = 20
b = depiler(p)          # on lit + : b = 20
a = depiler(p)          #            a = 12
empiler(p, a + b)       #            on empile 12 + 20 = 32
print(depiler(p))       # valeur au sommet à la fin de la lecture : 32
