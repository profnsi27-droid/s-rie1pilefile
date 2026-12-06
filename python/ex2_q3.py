def nb_elements(F, elt):
    """File, Élément -> Int"""
    F_temp = creer_file_vide()        # file auxiliaire
    n = 0                             # nombre d'occurrences de elt
    while not est_vide(F):
        x = defiler(F)
        if x == elt:
            n = n + 1
        enfiler(F_temp, x)            # on conserve x, dans le même ordre
    while not est_vide(F_temp):
        enfiler(F, defiler(F_temp))   # restauration de F
    return n
