def taille_file(F):
    """File -> Int"""
    F_temp = creer_file_vide()        # file auxiliaire (sauvegarde)
    n = 0                             # compteur d'éléments
    while not est_vide(F):
        enfiler(F_temp, defiler(F))   # on déplace un élément de F vers F_temp
        n = n + 1                     # ... et on le compte
    while not est_vide(F_temp):
        enfiler(F, defiler(F_temp))   # on remet les éléments dans F (même ordre)
    return n
