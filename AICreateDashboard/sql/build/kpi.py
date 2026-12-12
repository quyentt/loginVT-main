import sys,re; sys.path.insert(0,'.'); from q import q
B="""declare rs sys_refcursor; e varchar2(4000); c integer; n number; v varchar2(4000); s varchar2(32000); cols dbms_sql.desc_tab; nc integer;
begin AICREATE_DB_NGUOIHOC.LayKhoi('KPI_QUYMO',null,null,null,null,null,null,null,null,e,rs);
c:=dbms_sql.to_cursor_number(rs); dbms_sql.describe_columns(c,nc,cols); for i in 1..nc loop dbms_sql.define_column(c,i,v,4000); end loop;
if dbms_sql.fetch_rows(c)>0 then for i in 1..least(nc,8) loop dbms_sql.column_value(c,i,v); s:=s||cols(i).col_name||'='||v||' '; end loop; end if;
dbms_sql.close_cursor(c); raise_application_error(-20999,'KQ '||s||' err='||e); end;"""
for k in sys.argv[1:]:
    import subprocess
    if k=='VinhPhuc':
        import q as QQ
        try: QQ.vpdata(B); out=''
        except SystemExit as x: out=str(x)
    else:
        p=subprocess.run([sys.executable,'-X','utf8',__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'cli.py'),'data','--kh',k,'--json','--text',B],capture_output=True,text=True,encoding='utf-8',timeout=400); out=p.stdout+p.stderr
    m=re.search(r'KQ ([A-Z_]+=.*?)(\\n|\n|ORA-06512)',out); print(k, m.group(1) if m else out[-300:])
