import sys,subprocess
from concurrent.futures import ThreadPoolExecutor
C=r"D:/Code/Apis/Education/frontend/Apps/AzzTool/RoseTool/cloud-cli.py"
import tempfile,os
def ok(L,a,b):
    t="select length(q'~"+"\n".join(L[a:b])+"~') n from dual"
    fd,fn=tempfile.mkstemp(suffix='.sql'); os.write(fd,t.encode('utf-8')); os.close(fd)
    p=subprocess.run([sys.executable,"-X","utf8",C,"data","--kh","SPTN","--json","--file",fn],capture_output=True,text=True,encoding='utf-8')
    os.remove(fn); return 'ConnectionReset' not in p.stdout+p.stderr
def find(L,a,b,res):
    if ok(L,a,b): return
    if b-a==1: res.append(a); return
    m=(a+b)//2; find(L,a,m,res); find(L,m,b,res)
def run(f):
    L=open(f,encoding='utf-8').read().split('\n'); r=[]; find(L,0,len(L),r)
    return f,[(i+1,L[i].strip()[:160]) for i in r]
with ThreadPoolExecutor(4) as ex:
    for f,r in ex.map(run,sys.argv[1:]):
        print('##',f); [print(' ',i,t) for i,t in r]
