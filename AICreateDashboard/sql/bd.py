"""Bien dich 1 package AICREATE_* (spec hoac body) len DB khach hang qua cloud-cli data (ExcuteData).
CHI cho phep 'CREATE OR REPLACE PACKAGE [BODY] AICREATE_...' (package chi doc, duoc tu tao theo quy tac).
Dung: python -X utf8 bd.py <file.sql> [--kh DongA]
Sau khi chay in trang thai + loi (user_errors)."""
import sys,re,subprocess,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from q import q
C=r"D:/Code/Apis/Education/frontend/Apps/AzzTool/RoseTool/cloud-cli.py"
a=sys.argv[1:]; kh="DongA"
if "--kh" in a: k=a.index("--kh"); kh=a[k+1]; del a[k:k+2]
f=a[0]; src=open(f,encoding="utf-8").read().strip()
src=re.sub(r"\n\s*/\s*$","",src).rstrip()
m=re.match(r"(?is)^\s*create\s+or\s+replace\s+package\s+(body\s+)?(AICREATE_[A-Z0-9_]+)\b",src)
if not m: raise SystemExit("CHI DUOC BIEN DICH PACKAGE AICREATE_*")
name=m.group(2).upper(); typ="PACKAGE BODY" if m.group(1) else "PACKAGE"
if re.search(r"(?is)\b(insert\s+into|update\s+\w+\s+set|delete\s+from|merge\s+into|truncate\s|drop\s|execute\s+immediate\s+'(?!begin))",src) and "--cho-phep-dong" not in src:
    raise SystemExit("PHAT HIEN LENH GHI/DDL trong package -> khong bien dich (package AICREATE dashboard chi duoc SELECT)")
p=subprocess.run([sys.executable,"-X","utf8",C,"data","--kh",kh,"--json","--file",f],capture_output=True,text=True,encoding="utf-8")
out=p.stdout+p.stderr
ok='"Success": true' in out or '"Success":true' in out
print(("GUI OK" if ok else "GUI LOI: "+out[-400:]), name, typ)
d,_=q(f"select status from user_objects where object_name='{name}' and object_type='{typ}'",kh)
print("TRANG THAI:", d[0]["STATUS"] if d else "KHONG CO")
e,_=q(f"select line, position, text from user_errors where name='{name}' and type='{typ}' order by sequence",kh)
for r in e[:30]: print(f"  dong {int(r['LINE'])}:{int(r['POSITION'])} {r['TEXT'].strip()}")
