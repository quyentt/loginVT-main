import re,sys,subprocess
kh,khoi=sys.argv[1],sys.argv[2]; f='%s/21_AICREATE_DB_HETHONG_body.sql'%kh
s=open(f,encoding='utf-8').read(); i=s.index("ParamKhoi = '%s'"%khoi); j=s.index('ParamKhoi = ',i+20)
b=s[s.index('with',i):j]; b=b[:b.rindex(';')]
b=b.replace('v_tungay','null').replace('v_denngay','null').replace('v_donvi','null').replace('v_he','null')
b=re.sub(r'--[^\n]*','',b)
# split top-level CTEs
names=re.findall(r'(?m)^\s{12}(?:with\s+)?([a-z0-9_]+)\s+as\s*\(',b)
print(names)
main=b[b.rindex('\n            select'):]
for k in sys.argv[3:]:
    cut=b[:b.index(main)]
    sql=cut+' select /*+ OPTIMIZER_FEATURES_ENABLE(\'10.2.0.4\') */ * from %s'%k
    p=subprocess.run([sys.executable,'-X','utf8',r'D:/Code/Apis/Education/frontend/Apps/AzzTool/RoseTool/cloud-cli.py','data','--kh',kh,'--json','--text',sql],capture_output=True,text=True,encoding='utf-8',timeout=300)
    o=p.stdout+p.stderr; m=re.search(r'ORA-\d+[^\\"\n]*',o); print(k, m.group(0) if m else o[-250:].replace('\n',' '))
