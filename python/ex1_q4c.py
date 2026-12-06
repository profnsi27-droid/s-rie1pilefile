def defiler(f):
    """Renvoie l'élément en tête de la file f = (p1, p2) en le retirant.
    Précondition : la file n'est pas vide."""
    p1 = f[0]
    p2 = f[1]
    if pile_vide(p2):
        # p2 est vide : on transvase tous les éléments de p1 dans p2
        while not pile_vide(p1):
            empiler(p2, depiler(p1))
    # la tête de la file est maintenant au sommet de p2
    return depiler(p2)
