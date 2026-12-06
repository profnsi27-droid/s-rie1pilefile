def former_pile(F):
    """File -> Pile"""
    P_temp = creer_pile_vide()        # pile intermédiaire
    P = creer_pile_vide()             # pile renvoyée
    while not est_vide(F):
        empiler(P_temp, defiler(F))   # 1er sorti de F -> au fond de P_temp
    while not est_vide(P_temp):
        empiler(P, depiler(P_temp))   # on renverse : 1er sorti -> sommet de P
    return P
