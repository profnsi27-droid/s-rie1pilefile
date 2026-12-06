# Vérification (non demandée) avec les fonctions écrites à la question 4.
# État initial du sujet (les éléments sont empilés de la base vers le sommet) :
p1 = pile_depuis_liste(["ps3", "ps4", "ps5"])   # ps5 au sommet de p1
p2 = pile_depuis_liste(["ps2", "ps1"])          # ps1 au sommet de p2
file = (p1, p2)

enfiler(file, "ps6")
print(defiler(file))
print(defiler(file))
print(defiler(file))
enfiler(file, "ps7")
print(p1)
print(p2)
