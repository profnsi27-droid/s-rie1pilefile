def max_pile(P, i):
    """Renvoie la position j (1 = sommet) du plus grand élément parmi
    les i derniers éléments empilés de P. P retrouve son état d'origine.
    Précondition : 1 <= i <= hauteur de P."""
    Q = creer_pile_vide()
    x = depiler(P)            # élément en position 1 (le sommet)
    empiler(Q, x)
    maxi = x                  # plus grande valeur rencontrée
    j = 1                     # position de cette valeur
    for k in range(2, i + 1): # k : position de l'élément dépilé
        x = depiler(P)
        empiler(Q, x)
        if x > maxi:
            maxi = x
            j = k
    while not est_vide(Q):    # restauration de P
        empiler(P, depiler(Q))
    return j
