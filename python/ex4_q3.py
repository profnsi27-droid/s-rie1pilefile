def retourner(P, j):
    """Inverse l'ordre des j derniers éléments empilés de P (ne renvoie rien).
    Précondition : 0 <= j <= hauteur de P."""
    Q = creer_pile_vide()
    R = creer_pile_vide()
    for k in range(j):            # transfert 1 : j éléments de P vers Q
        empiler(Q, depiler(P))
    while not est_vide(Q):        # transfert 2 : Q vers R
        empiler(R, depiler(Q))
    while not est_vide(R):        # transfert 3 : R vers P
        empiler(P, depiler(R))
