def tri_crepes(P):
    """Trie la pile P (plus grande crêpe en bas, plus petite en haut)
    par la méthode du tri crêpes. Ne renvoie rien."""
    n = hauteur_pile(P)
    for i in range(n, 1, -1):     # i : nombre de crêpes non encore triées
        j = max_pile(P, i)        # position de la plus grande crêpe non triée
        if j != i:                # si elle n'est pas déjà à sa place :
            retourner(P, j)       #   1) on la fait monter au sommet
            retourner(P, i)       #   2) on la fait descendre sous la partie non triée
