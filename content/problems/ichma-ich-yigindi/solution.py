def ichma_ich_yigindi(royxat):
    jami = 0
    for element in royxat:
        if isinstance(element, list):
            jami += ichma_ich_yigindi(element)
        else:
            jami += element
    return jami
