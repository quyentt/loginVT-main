"""Sinh ban package dashboard cho 1 truong tu ma nguon goc (viet cho Dong A, Oracle 19c).
Dung: python -X utf8 gen_truong.py <KH> [--11g]   -> build/<KH>/*.sql
 --11g : doi cu phap 19c -> 11g (to_date/to_number ... default null on conversion error -> AICREATE_DB_CHUNG.TD/TN,
         fetch first N rows only -> rownum, ten dinh danh > 30 ky tu).
 KH khac DongA: bang tam DSSV_DHDA_011 (rieng Dong A) -> bang rong.
Ma nguon goc khong bi sua. 2026-12-12"""
import re,sys,os,glob
H=os.path.dirname(os.path.abspath(__file__))
a=sys.argv[1:]; kh=a[0]; g11='--11g' in a
out=os.path.join(H,'build',kh); os.makedirs(out,exist_ok=True)
TDF_SPEC="""    FUNCTION TD(s IN VARCHAR2, f IN VARCHAR2) RETURN DATE DETERMINISTIC;   -- to_date tra NULL khi sai dinh dang (thay cu phap 19c)
    FUNCTION TN(s IN VARCHAR2) RETURN NUMBER DETERMINISTIC;                 -- to_number tra NULL khi sai
"""
TDF_BODY="""    FUNCTION TD(s IN VARCHAR2, f IN VARCHAR2) RETURN DATE DETERMINISTIC IS
    BEGIN RETURN TO_DATE(s, f); EXCEPTION WHEN OTHERS THEN RETURN NULL; END;
    FUNCTION TN(s IN VARCHAR2) RETURN NUMBER DETERMINISTIC IS
    BEGIN RETURN TO_NUMBER(s); EXCEPTION WHEN OTHERS THEN RETURN NULL; END;

"""
def fetch_first(t):
    while True:
        m=re.search(r'(?i)\n?\s*fetch\s+first\s+(\d+)\s+rows\s+only',t)
        if not m: return t
        p=m.start(); d=0; i=p-1; st=None
        while i>=0:
            c=t[i]
            if c==')': d+=1
            elif c=='(':
                if d==0: st=i+1; break
                d-=1
            if d==0 and re.match(r'(?i)open\s+rs\s+for\b',t[i:i+14]):
                st=i+re.match(r'(?i)open\s+rs\s+for',t[i:]).end(); break
            i-=1
        if st is None: raise SystemExit('khong tim duoc dau cau fetch first')
        inner=t[st:p]
        t=t[:st]+' select * from ('+inner+'\n            ) where rownum <= '+m.group(1)+t[m.end():]
# Kiem tra cau truc DB truong dich (bang/cot rieng Dong A)
sys.path.insert(0,os.path.join(H,'build')); from q import q
def co_cot(tb,col=None):
    w=f"table_name='{tb}'"+(f" and column_name='{col}'" if col else "")
    d,_=q(f"select count(*) n from user_tab_columns where {w}",kh); return int(d[0]['N'])>0
THAY=[]  # (regex, thay the)
if kh.lower()!='donga' and not co_cot('KLGD_PHANLOAI_KQ_XACNHAN'):
    THAY.append((r'(?i)\bklgd_phanloai_kq_xacnhan\b(?=\s+x\b)','(select cast(null as varchar2(100)) dulieuxacnhan, cast(null as varchar2(32)) loaixacnhan_id, cast(null as varchar2(32)) hanhdong_id, cast(null as varchar2(30)) ngaytao_yyyymmddhh24missff3 from dual where 1=0)'))
if not co_cot('KS_DOITUONG_THAMGIA_DUOC_KS','XOA'):
    THAY.append((r'(?i)\s+and\s+nvl\(x\.xoa,\s*0\)\s*=\s*0',''))

# Oracle 11.2.0.1: mot so cau (gop 2 nhanh cung doc 1 CTE) lam rot phien ORA-03113 (bug optimizer). Cac khoi ghi trong
# hint11g.txt (dong 'MANG.KHOI') duoc them /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ vao cau select chinh.
HINT="OPTIMIZER_FEATURES_ENABLE('10.2.0.4')"
def _quet(t,a):
    """tra (vi tri ';' ket thuc cau, [vi tri cac 'select' o do sau 0]) tu a"""
    d=0;i=a;sel=[];n=len(t)
    while i<n:
        c=t[i]
        if c=="'":
            j=t.index("'",i+1)
            while j+1<n and t[j+1]=="'": j=t.index("'",j+2)
            i=j+1; continue
        if t.startswith('--',i): i=t.index('\n',i); continue
        if t.startswith('/*',i) and not t.startswith('/*+',i): i=t.index('*/',i)+2; continue
        if c=='(': d+=1
        elif c==')': d-=1
        elif c==';' and d==0: return i,sel
        elif d==0 and re.match(r'(?i)select\b',t[i:i+7]) and not re.match(r'\w',t[i-1]): sel.append(i)
        i+=1
    raise SystemExit('khong thay ; ket thuc cau')
def them_hint(t,khoi):
    m=re.search(r"ParamKhoi\s*=\s*'%s'"%khoi,t)
    if not m: raise SystemExit('hint11g: khong thay khoi '+khoi)
    o=re.compile(r'(?i)open\s+rs\s+for').search(t,m.end())
    _,sel=_quet(t,o.end())
    if not sel: raise SystemExit('hint11g: khong thay select '+khoi)
    i=sel[-1]+6; h=re.match(r'\s*/\*\+',t[i:])
    if h: return t[:i+h.end()]+' '+HINT+' '+t[i+h.end():]
    return t[:i]+' /*+ '+HINT+' */'+t[i:]

def tat_khoi(t,khoi):
    """tat khoi tren truong nay (ParamErr + cursor rong) — dung khi khoi lam sap phien Oracle ma chua tim duoc cach sua"""
    m=re.search(r"ParamKhoi\s*=\s*'%s'"%khoi,t)
    o=re.compile(r'(?i)open\s+rs\s+for').search(t,m.end()); e,_=_quet(t,o.end())
    return t[:o.start()]+"ParamErr := 'Khoi nay chua ho tro tren may chu cua truong (Oracle 11.2.0.1)';\n            OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0"+t[e:]
def doi_dong(t,khoi):
    """11.2.0.1: mot so khoi chi sap (ORA-03113) khi la SQL tinh trong package, chay cung cau trong khoi an danh thi duoc
    -> doi sang SQL dong: OPEN rs FOR q'#...#' USING <bien theo thu tu xuat hien>."""
    m=re.search(r"ParamKhoi\s*=\s*'%s'"%khoi,t)
    if not m: raise SystemExit('dong11g: khong thay khoi '+khoi)
    o=re.compile(r'(?i)open\s+rs\s+for').search(t,m.end())
    e,_=_quet(t,o.end()); sql=t[o.end():e]
    if "#'" in sql: raise SystemExit('dong11g: cau co #\' '+khoi)
    bien=[]
    def bt(x): bien.append(x.group(1)); return ':b%d'%len(bien)
    sql=re.sub(r'(?i)\b(v_(?:hocky|namhoc|donvi|he|tungay|denngay|nguoidung|thamso))\b',bt,sql)
    return t[:o.end()]+" q'#"+sql+"#'"+(' USING '+', '.join(bien) if bien else '')+t[e:]
DONG=[l.split(':')[1].strip() for l in open(os.path.join(H,'dong11g.txt'),encoding='utf-8') if ':' in l and not l.startswith('#') and l.split(':')[0].strip()==kh] if os.path.exists(os.path.join(H,'dong11g.txt')) else []
HINTS=[l.strip() for l in open(os.path.join(H,'hint11g.txt'),encoding='utf-8') if l.strip() and not l.startswith('#')] if os.path.exists(os.path.join(H,'hint11g.txt')) else []
d_,_=q("select data_type from user_tab_columns where table_name='DAOTAO_TOCHUCCHUONGTRINH' and column_name='THOIGIANDAOTAO'",kh)
if d_ and d_[0]['DATA_TYPE']!='NUMBER':  # SPTN: VARCHAR2 -> CASE lan kieu ORA-00932
    THAY.append((r'(?i)\b([a-z])\.thoigiandaotao\b(?!_)',r'AICREATE_DB_CHUNG.TN(\1.thoigiandaotao)'))

# Ma trang thai nguoi hoc (CHUNG_DULIEUDANHMUC qua CORE_PERSON_STUDY.STUDY_STATUS_ID): Dong A dung ma rieng (DANGHOC, TOTNGHIEP...),
# truong khac dung ma chuan (NORMAL, GRADUATE, DROPOUT...). Doi tung literal theo TEN trang thai cua chinh truong dich.
import unicodedata
def _kd(x): return unicodedata.normalize('NFC',(x or '').strip().lower())
NHOM={'DANGHOC':lambda t:t.startswith('đang học'),'TOTNGHIEP':lambda t:t.startswith('tốt nghiệp'),
      'BUOCTHOIHOC':lambda t:t.startswith('buộc thôi học'),
      'THOIHOC':lambda t:t.startswith('thôi học') or t.startswith('dừng học') or t.startswith('xóa tên') or t.startswith('xoá tên'),
      'NGHIHOCTAMTHOI':lambda t:t.startswith('nghỉ học tạm thời') or t.startswith('bảo lưu') or t.startswith('tạm ngừng') or t.startswith('tạm hoãn'),
      'CHUYENTRUONGDI':lambda t:t.startswith('chuyển trường đi'),'XOATEN':lambda t:t.startswith('xóa tên') or t.startswith('xoá tên')}
MAP_TT={}
MA_CHUAN={'NORMAL':'DANGHOC','GRADUATE':'TOTNGHIEP','FORCEDROPOUT':'BUOCTHOIHOC','DROPOUT':'THOIHOC','RESERVE':'NGHIHOCTAMTHOI'}  # SPTN: NORMAL = 'BINH THUONG'
if kh.lower()!='donga':
    d_,_=q("select distinct dm.ma, dm.ten from chung_dulieudanhmuc dm where dm.id in (select distinct study_status_id from core_person_study)",kh)
    for g,f in NHOM.items():
        ds=sorted({r['MA'] for r in d_ if r['MA'] and (f(_kd(r['TEN'])) or MA_CHUAN.get(r['MA'])==g)})
        MAP_TT[g]=ds or ['__KHONG_CO_'+g]
    print('trang thai:',{k:v for k,v in MAP_TT.items()})
def doi_tt(s):
    if not MAP_TT: return s
    L=lambda g:', '.join("'%s'"%m for m in MAP_TT[g])
    for g in MAP_TT:
        s=re.sub(r"<>\s*'%s'(?!\w)"%g, ' not in (%s)'%L(g), s)
        s=re.sub(r"(?<![<>!])=\s*'%s'(?!\w)"%g, ' in (%s)'%L(g), s)
    for g in MAP_TT: s=re.sub(r"'%s'(?=\s*[,)])"%g, L(g), s)
    return s

# GUID cung trong ma nguon (lay o Dong A, CHUNG_DULIEUDANHMUC): truong dich khong co ID do -> dung ID cung MA trong cung danh muc
# (CHUNG_TENDANHMUC.MADANHMUC). Trang thai 'Dang hoc' (QLSV.TRANGTHAI) -> cac trang thai Dang hoc cua truong (MAP_TT).
MAP_ID={}
if kh.lower()!='donga':
    G=sorted(set(re.findall(r"'([0-9A-F]{32})'",''.join(open(f,encoding='utf-8').read() for f in glob.glob(os.path.join(H,'2*.sql'))))))
    SQ="select d.id, d.ma, c.madanhmuc dm from chung_dulieudanhmuc d left join chung_tendanhmuc c on c.id=d.chung_tendanhmuc_id where d.id in (%s)"
    lst=','.join("'%s'"%g for g in G)
    da,_=q(SQ%lst,'DongA'); DA={r['ID']:r for r in da}
    dd,_=q(SQ%lst,kh); co={r['ID'] for r in dd}
    for g in G:
        if g in co or g not in DA: continue
        r=DA[g]
        if r['DM']=='QLSV.TRANGTHAI' and r['MA']=='DANGHOC':
            MAP_ID[g]=('SUB',"select id from chung_dulieudanhmuc where ma in (%s)"%', '.join("'%s'"%m for m in MAP_TT['DANGHOC'])); continue
        c,_=q("select d.id from chung_dulieudanhmuc d join chung_tendanhmuc c on c.id=d.chung_tendanhmuc_id where d.ma='%s' and c.madanhmuc='%s'"%(r['MA'].replace("'","''"),r['DM']),kh)
        if c: MAP_ID[g]=('ID',[x['ID'] for x in c])
        else: print('  CANH BAO: truong khong co %s (%s) -> giu ID Dong A (khoi lien quan ra 0)'%(r['MA'],r['DM']))
    print('doi ID:',{DA[g]['MA']+'/'+DA[g]['DM']:v[1] for g,v in MAP_ID.items()})
def doi_id(s):
    for g,(kieu,v) in MAP_ID.items():
        L=v if kieu=='SUB' else ', '.join("'%s'"%x for x in v)
        s=re.sub(r"<>\s*'%s'"%g,' not in (%s)'%L,s)
        s=re.sub(r"(?<![<>!])=\s*'%s'"%g,' in (%s)'%L,s)
        if kieu=='SUB' and re.search("'%s'"%g,s): raise SystemExit('ID Dang hoc o dang khong doi duoc')
        s=s.replace("'%s'"%g,L)
    return s
print('thay the rieng truong:',len(THAY))
for f in sorted(glob.glob(os.path.join(H,'*.sql'))):
    n=os.path.basename(f); s=open(f,encoding='utf-8').read()
    if n=='10_AICREATE_DB_CHUNG.sql':
        s=s.replace('    PROCEDURE LayKhoi(',TDF_SPEC+'    PROCEDURE LayKhoi(',1)
    if n=='11_AICREATE_DB_CHUNG_body.sql':
        i=s.rfind('end AICREATE_DB_CHUNG'); s=s[:i]+TDF_BODY+s[i:]
    if kh.lower()!='donga':
        s=re.sub(r'(?i)\bfrom\s+DSSV_DHDA_011\b','from (select cast(null as varchar2(50)) maso, cast(null as varchar2(200)) dantoc, cast(null as varchar2(200)) hk_tinh from dual where 1=0)',s)
    if n.startswith('21_'): s=doi_id(doi_tt(s))
    for r,t in THAY: s=re.sub(r,t if '\\1' in t else t.replace('\\','\\\\'),s)
    if g11:
        s=re.sub(r'(?is)\bto_date\((.*?)\s+default\s+null\s+on\s+conversion\s+error\s*,\s*(\'[^\']*\')\s*\)',r'AICREATE_DB_CHUNG.TD(\1, \2)',s)
        s=re.sub(r'(?is)\bto_number\((.*?)\s+default\s+null\s+on\s+conversion\s+error\s*\)',r'AICREATE_DB_CHUNG.TN(\1)',s)
        if re.search(r'(?i)on\s+conversion\s+error',s): raise SystemExit('con "on conversion error" chua doi: '+n)
        s=fetch_first(s)
        s=s.replace('ty_le_tn_tren_sv_con_theo_hoc_pct','ty_le_tn_tren_sv_theo_hoc_pct')
        mm=re.match(r'21_AICREATE_DB_([A-Z]+)_body',n)
        if mm and HINTS==['*']:
            ks=sorted(set(re.findall(r"ParamKhoi\s*=\s*'([A-Z0-9_]+)'",s)))
            for k in ks: s=them_hint(s,k)
            print('  hint',mm.group(1),len(ks),'khoi')
        for hk in HINTS:
            if mm and hk!='*' and hk.split('.')[0]==mm.group(1): s=them_hint(s,hk.split('.')[1]); print('  hint',hk)
        for dk in DONG:
            if mm and dk.split('.')[0]==mm.group(1):
                kk=dk.split('.')[1]
                if kk.endswith('=TAT'): s=tat_khoi(s,kk[:-4]); print('  tat',dk)
                else: s=doi_dong(s,kk); print('  sql dong',dk)
    open(os.path.join(out,n),'w',encoding='utf-8',newline='\n').write(s)
print('xong',out)
