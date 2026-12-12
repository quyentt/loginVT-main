import sys; sys.path.insert(0,'.'); from q import q
G=open('guid.txt').read().strip()
SQL="select d.id, d.ma, d.ten, c.madanhmuc dm from chung_dulieudanhmuc d left join chung_tendanhmuc c on c.id=d.chung_tendanhmuc_id where d.id in (%s)"
da,_=q(SQL%G,'DongA'); DA={r['ID']:r for r in da}
for g in G.replace("'","").split(','):
    r=DA.get(g); print(g, (r['MA'],r['DM']) if r else 'KHONG CO O DONG A')
for k in sys.argv[1:]:
    d,_=q(SQL%G,k); co={r['ID'] for r in d}
    thieu=[g for g in DA if g not in co]
    out=[]
    for g in thieu:
        r=DA[g]
        c,_=q("select d.id from chung_dulieudanhmuc d join chung_tendanhmuc c on c.id=d.chung_tendanhmuc_id where d.ma='%s' and c.madanhmuc='%s'"%(r['MA'].replace("'","''"),r['DM']),k)
        out.append('%s(%s)->%s'%(r['MA'],r['DM'],','.join(x['ID'] for x in c) or 'KHONG'))
    print('==',k,'co',len(co),'/',len(DA),'|',' ; '.join(out))
