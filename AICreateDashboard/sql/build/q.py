"""Chay 1 cau SELECT tren DB Dong A qua cloud-cli (ExcuteData). CHI DOC.
Dung: python -X utf8 q.py "select ..."      (hoac q.py file.sql)
      them --json de in JSON, --kh <KH> de doi truong (mac dinh DongA)
In: cac dong (cot cach nhau ' | '), so dong, thoi gian ms."""
import json,sys,subprocess,time,re
C=__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"cli.py")
def vpdata(sql):
    import os,urllib.parse; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import vp
    D=vp.goi('http://127.0.0.1/kehoachchuongtrinhapi/api/KHCT_OraDBTableName/ExcuteData','POST',urllib.parse.urlencode({'strA':sql,'strB':vp.pin}),'application/x-www-form-urlencoded; charset=UTF-8')
    d=json.loads(D.get('noiDung') or '{}')
    if not d.get('Success'): raise SystemExit("LOI: "+str(d.get('Message')))
    return d.get('Data') or []
def q(sql,kh="DongA"):
    s=sql.strip().rstrip(";")
    if not re.match(r"(?is)^\s*(select|with)\b",s): raise SystemExit("CHI DUOC CHAY SELECT/WITH")
    t0=time.time()
    if kh=="VinhPhuc": return vpdata(s),int((time.time()-t0)*1000)
    p=subprocess.run([sys.executable,"-X","utf8",C,"data","--kh",kh,"--json","--text",s]+(["--api",__import__("os").environ["AIDB_API"]] if __import__("os").environ.get("AIDB_API") else []),capture_output=True,text=True,encoding="utf-8")
    ms=int((time.time()-t0)*1000)
    t=p.stdout; i=t.find("---\n")
    t=t[i+4:] if i>=0 else t[t.find("{"):]
    try: j=json.loads(t)
    except Exception: raise SystemExit("KHONG DOC DUOC KET QUA: "+(p.stdout[-500:]+p.stderr[-500:]))
    if not j.get("Success"): raise SystemExit("LOI: "+str(j.get("Message")))
    return j["Data"],ms
if __name__=="__main__":
    a=[x for x in sys.argv[1:]]
    kh="DongA"
    if "--kh" in a: k=a.index("--kh"); kh=a[k+1]; del a[k:k+2]
    js="--json" in a; a=[x for x in a if x!="--json"]
    sql=open(a[0],encoding="utf-8").read() if a[0].endswith(".sql") else a[0]
    d,ms=q(sql,kh)
    if js: print(json.dumps(d,ensure_ascii=False,indent=1))
    else:
        if d: print(" | ".join(d[0].keys()))
        for r in d[:300]: print(" | ".join("" if v is None else str(v) for v in r.values()))
    print(f"-- {len(d)} dong, {ms} ms")
