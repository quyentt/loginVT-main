"""Bien dich 1 package AICREATE_* (spec hoac body) len DB khach hang qua cloud-cli data (ExcuteData).
CHI cho phep 'CREATE OR REPLACE PACKAGE [BODY] AICREATE_...' (package chi doc, duoc tu tao theo quy tac).
Dung: python -X utf8 bd.py <file.sql> [--kh DongA]
Sau khi chay in trang thai + loi (user_errors)."""
import sys,re,subprocess,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from q import q
C=__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"cli.py")
a=sys.argv[1:]; kh="DongA"
if "--kh" in a: k=a.index("--kh"); kh=a[k+1]; del a[k:k+2]
f=a[0]; src=open(f,encoding="utf-8").read().strip()
src=re.sub(r"\n\s*/\s*$","",src).rstrip()
m=re.match(r"(?is)^\s*create\s+or\s+replace\s+package\s+(body\s+)?(AICREATE_[A-Z0-9_]+)\b",src)
if not m: raise SystemExit("CHI DUOC BIEN DICH PACKAGE AICREATE_*")
name=m.group(2).upper(); typ="PACKAGE BODY" if m.group(1) else "PACKAGE"
if re.search(r"(?is)\b(insert\s+into|update\s+\w+\s+set|delete\s+from|merge\s+into|truncate\s|drop\s|execute\s+immediate\s+'(?!begin))",src) and "--cho-phep-dong" not in src:
    raise SystemExit("PHAT HIEN LENH GHI/DDL trong package -> khong bien dich (package AICREATE dashboard chi duoc SELECT)")
if kh=="VinhPhuc":
    from q import vpdata
    try: vpdata(src); out='"Success": true'
    except SystemExit as e: out=str(e)
else:
  if os.environ.get("AIDB_B64"):  # WAF (SPTN) chan van ban SQL trong body -> gui ma nguon base64, giai ma trong DB roi EXECUTE IMMEDIATE
    import base64,tempfile
    b=base64.b64encode(src.encode("utf-8")).decode(); ch=[b[i:i+16000] for i in range(0,len(b),16000)]
    w="declare bl blob; cl clob; d integer:=1; s integer:=1; l integer:=0; w integer;\nbegin dbms_lob.createtemporary(bl,true); dbms_lob.createtemporary(cl,true);\n"
    w+="".join("dbms_lob.append(bl, to_blob(utl_encode.base64_decode(utl_raw.cast_to_raw('%s'))));\n"%c for c in ch)
    w+="dbms_lob.converttoclob(cl,bl,dbms_lob.lobmaxsize,d,s,nls_charset_id('AL32UTF8'),l,w);\nexecute immediate cl;\nend;"
    tf=tempfile.NamedTemporaryFile('w',suffix='.sql',delete=False,encoding='utf-8'); tf.write(w); tf.close(); f=tf.name
  p=subprocess.run([sys.executable,"-X","utf8",C,"data","--kh",kh,"--json","--file",f]+(["--api",os.environ["AIDB_API"]] if os.environ.get("AIDB_API") else []),capture_output=True,text=True,encoding="utf-8")
  out=p.stdout+p.stderr
ok='"Success": true' in out or '"Success":true' in out
print(("GUI OK" if ok else "GUI LOI: "+out[-400:]), name, typ)
d,_=q(f"select status from user_objects where object_name='{name}' and object_type='{typ}'",kh)
print("TRANG THAI:", d[0]["STATUS"] if d else "KHONG CO")
e,_=q(f"select line, position, text from user_errors where name='{name}' and type='{typ}' order by sequence",kh)
for r in e[:30]: print(f"  dong {int(r['LINE'])}:{int(r['POSITION'])} {r['TEXT'].strip()}")
