"""Chay tung khoi dashboard tren DB 1 truong (goi thang AICREATE_DB_<MANG>.LayKhoi, fetch het cursor qua DBMS_SQL, ROLLBACK).
python -X utf8 thu.py <KH> [MANG,...] -> in khoi loi / cham. Chi doc."""
import re,sys,os,glob,time,subprocess,json
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__)); Q=os.path.dirname(H)
sys.path.insert(0,H); import q as QQ
C=__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"cli.py")
kh=sys.argv[1]; chon=sys.argv[2].split(',') if len(sys.argv)>2 else None
viec=[]
for f in sorted(glob.glob(os.path.join(Q,'21_AICREATE_DB_*_body.sql'))):
    mang=re.search(r'AICREATE_DB_([A-Z]+)_body',f).group(1)
    if mang=='CHUNG' or (chon and mang not in chon): continue
    for k in sorted(set(re.findall(r"ParamKhoi\s*=\s*'([A-Z0-9_]+)'",open(f,encoding='utf-8').read()))): viec.append((mang,k))
PL="""declare rs sys_refcursor; e varchar2(4000); c integer; n number:=0; t0 number:=dbms_utility.get_time;
begin AICREATE_DB_%s.LayKhoi('%s',null,null,null,null,null,null,null,null,e,rs);
 if rs%%isopen then c:=dbms_sql.to_cursor_number(rs); while dbms_sql.fetch_rows(c)>0 loop n:=n+1; end loop; dbms_sql.close_cursor(c); end if;
 rollback; raise_application_error(-20999,'KQ n='||n||' t='||round((dbms_utility.get_time-t0)/100,1)||' err='||substr(e,1,300));
end;"""
def chay(mk):
    mang,k=mk; sql=PL%(mang,k); t0=time.time()
    try:
        if kh=='VinhPhuc':
            try: QQ.vpdata(sql); out='?'
            except SystemExit as ex: out=str(ex)
        else:
            p=subprocess.run([sys.executable,"-X","utf8",C,"data","--kh",kh,"--json","--text",sql],capture_output=True,text=True,encoding='utf-8',timeout=400)
            out=p.stdout+p.stderr
    except Exception as ex: out='LOI GOI '+str(ex)
    m=re.search(r'KQ n=(\d+) t=([\d.,]+) err=([^"\\\n]*)',out)
    if m: return mang,k,int(m.group(1)),m.group(2),m.group(3).strip()
    m=re.search(r'(ORA-\d+[^"\n]{0,200})',out)
    return mang,k,-1,'%.0f'%(time.time()-t0),(m.group(1) if m else out[-300:]).strip()
with ThreadPoolExecutor(int(os.environ.get("THU_N","3"))) as ex: R=list(ex.map(chay,viec))
json.dump(R,open(os.path.join(H,'thu_%s.json'%kh),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
loi=[r for r in R if r[2]<0 or r[4]]; cham=[r for r in R if r[2]>=0 and not r[4] and float(str(r[3]).replace(',','.'))>15]
rong=[r for r in R if r[2]==0 and not r[4]]
print(kh,'tong',len(R),'loi',len(loi),'cham>15s',len(cham),'rong',len(rong))
for r in loi: print('  LOI',r[0],r[1],r[3],r[4][:220])
for r in cham: print('  CHAM',r[0],r[1],r[3],'s n=',r[2])
