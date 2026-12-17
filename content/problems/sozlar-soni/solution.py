def sozlar_soni(matn):
    soni = 0
    oldingi_bosh = True
    for belgi in matn:
        if belgi != " " and oldingi_bosh:
            soni += 1
        oldingi_bosh = belgi == " "
    return soni
