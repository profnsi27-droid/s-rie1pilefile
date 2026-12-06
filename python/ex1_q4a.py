def est_vide(f):
    """f est un couple de piles (p1, p2).
    La file est vide si et seulement si les deux piles sont vides."""
    return pile_vide(f[0]) and pile_vide(f[1])
