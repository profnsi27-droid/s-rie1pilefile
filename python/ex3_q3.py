def addition(p):
    """Remplace les deux nombres du sommet de la pile p par leur somme.
    Précondition : p contient au moins deux éléments. Ne renvoie rien."""
    a = depiler(p)       # a : nombre au sommet
    b = depiler(p)       # b : nombre situé juste en dessous
    empiler(p, b + a)    # on empile leur somme
