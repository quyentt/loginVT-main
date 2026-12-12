"""Thu lai tung khoi (tuan tu, thu lai 2 lan neu ORA-03113 do ket noi chet trong pool). python -X utf8 thu1.py <KH> MANG.KHOI ..."""
import sys,json,os; sys.argv=[sys.argv[0]]+sys.argv[1:]
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
kh=sys.argv[1]; ds=sys.argv[2:]
if ds==['@loi']:
    R=json.load(open(os.path.join(H,'thu_%s.json'%kh),encoding='utf-8')); ds=['%s.%s'%(r[0],r[1]) for r in R if r[2]<0 or r[4]]
import importlib.util
src=open(os.path.join(H,'thu.py'),encoding='utf-8').read(); src=src[:src.index('with ThreadPoolExecutor')]
sys.argv=['thu.py',kh,'__none__']; g={'__file__':os.path.join(H,'thu.py')}; exec(src,g)
for mk in ds:
    m,k=mk.split('.')
    for lan in range(3):
        r=g['chay']((m,k))
        if 'ORA-03113' not in r[4] and 'ORA-03114' not in r[4]: break
    print('LAN%d'%(lan+1),r[0],r[1],'n=',r[2],'t=',r[3],r[4][:150],flush=True)
