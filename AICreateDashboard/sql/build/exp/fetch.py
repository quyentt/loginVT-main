import sys,re,subprocess
kh=sys.argv[1]
pl="""declare rs sys_refcursor; e varchar2(4000); n number:=0; a1 number; a2 varchar2(4000); a3 varchar2(4000); a4 number; a5 number; a6 number; a7 number;
begin AICREATE_DB_HETHONG.LayKhoi('GIAODICH_SO',null,null,null,null,null,null,null,null,e,rs);
loop fetch rs into a1,a2,a3,a4,a5,a6,a7; exit when rs%notfound; n:=n+1; end loop; close rs;
raise_application_error(-20999,'KQ n='||n||' err='||e); end;"""
p=subprocess.run([sys.executable,'-X','utf8',r'D:/Code/Apis/Education/frontend/Apps/AzzTool/RoseTool/cloud-cli.py','data','--kh',kh,'--json','--text',pl],capture_output=True,text=True,encoding='utf-8',timeout=400)
o=p.stdout+p.stderr; m=re.search(r'KQ n=\d+ err=[^\\"\n]*|ORA-(?!20999|06512)\d+[^\\"\n]*',o); print(m.group(0) if m else o[-300:])
