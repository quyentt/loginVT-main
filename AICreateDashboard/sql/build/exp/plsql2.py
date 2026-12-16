import re,sys,subprocess
kh,khoi,mang=sys.argv[1],sys.argv[2],sys.argv[3]; f='%s/21_AICREATE_DB_%s_body.sql'%(kh,mang)
s=open(f,encoding='utf-8').read(); i=s.index("ParamKhoi = '%s'"%khoi); j=s.index('ParamKhoi = ',i+20)
b=s[s.index('with',i):j]; b=b[:b.rindex(';')]; b=b.split("#'")[0]; b=re.sub(r':b\d+','v_tungay',b) if 0 else b
u=re.search(r"#' USING ([^;]*)",s[i:j]); 
if u:
    vs=[x.strip() for x in u.group(1).split(',')]; b=re.sub(r':b(\d+)',lambda m: vs[int(m.group(1))-1],b)
b=b.replace("q'#",'').lstrip()
b=re.sub(r'--[^\n]*','',b)
if len(sys.argv)>4: b=b.replace("OPTIMIZER_FEATURES_ENABLE('10.2.0.4')",sys.argv[4])
pl="""declare v_tungay varchar2(100); v_denngay varchar2(100); v_donvi varchar2(100); v_he varchar2(100); v_hocky varchar2(100); v_namhoc varchar2(100); v_thamso varchar2(4000);
rs sys_refcursor; c integer; n number:=0; procedure mo(r out sys_refcursor) is begin open r for %s; end; begin mo(rs);
c:=dbms_sql.to_cursor_number(rs); while dbms_sql.fetch_rows(c)>0 loop n:=n+1; end loop; dbms_sql.close_cursor(c);
raise_application_error(-20999,'KQ n='||n); end;"""%b
p=subprocess.run([sys.executable,'-X','utf8',r'D:/Code/Apis/Education/frontend/Apps/AzzTool/RoseTool/cloud-cli.py','data','--kh',kh,'--json','--text',pl],capture_output=True,text=True,encoding='utf-8',timeout=400)
o=p.stdout+p.stderr; m=re.search(r'KQ n=\d+|ORA-(?!20999|06512)\d+[^\\"\n]*',o); print(khoi, sys.argv[4:] , m.group(0) if m else o[-300:])
