import re,sys,subprocess
kh,khoi,mang=sys.argv[1],sys.argv[2],sys.argv[3]; f='%s/21_AICREATE_DB_%s_body.sql'%(kh,mang)
s=open(f,encoding='utf-8').read(); i=s.index("ParamKhoi = '%s'"%khoi); j=s.index('ParamKhoi = ',i+20)
b=s[s.index('with',i):j]; b=b[:b.rindex(';')]
for v in ('v_tungay','v_denngay','v_donvi','v_he','v_hocky','v_namhoc','v_thamso'): b=b.replace(v,'null')
b=re.sub(r'--[^\n]*','',b)
if len(sys.argv)>4: b=b.replace("OPTIMIZER_FEATURES_ENABLE('10.2.0.4')",sys.argv[4])
p=subprocess.run([sys.executable,'-X','utf8',r'D:/Code/Apis/Education/frontend/Apps/AzzTool/RoseTool/cloud-cli.py','data','--kh',kh,'--json','--text',b],capture_output=True,text=True,encoding='utf-8',timeout=400)
o=p.stdout+p.stderr; m=re.search(r'ORA-\d+[^\\"\n]*',o); print(khoi, m.group(0) if m else ('OK' if '"Success": true' in o else o[-300:]))
