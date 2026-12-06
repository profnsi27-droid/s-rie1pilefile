def hauteur_pile(P):
    Q = creer_pile_vide()
    n = 0
    while not(est_vide(P)):
        n = n + 1
        x = depiler(P)
        empiler(Q, x)
    while not(est_vide(Q)):
        x = depiler(Q)
        empiler(P, x)
    return n
