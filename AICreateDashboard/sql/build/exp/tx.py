import sys; sys.path.insert(0,'.'); import q
s=open('exp/xh.sql',encoding='utf-8').read(); B=s[:s.rindex('select ds.ten ky')].rstrip().rstrip(',')
for t in sys.argv[2:]:
    try: d,ms=q.q(B+'\n'+t,sys.argv[1]); print('OK',len(d),ms,'|',t)
    except SystemExit as e: print('LOI',str(e)[:70],'|',t)
