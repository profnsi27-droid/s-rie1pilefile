def verifier_contenu(F, nb_rouge, nb_vert, nb_jaune):
    """File, Int, Int, Int -> Bool"""
    return (nb_elements(F, "rouge") <= nb_rouge
            and nb_elements(F, "vert") <= nb_vert
            and nb_elements(F, "jaune") <= nb_jaune)
