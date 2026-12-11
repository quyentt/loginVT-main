"""Sinh package chi doc AICREATE_DB_<MANG> tu cac file SQL khoi (co bind :p_*).
Dung: python -X utf8 gen_pkg.py <MANG> <thu muc blocks> [--prefix TC_] [--out D:/.../sql] [--only A,B]
Moi file <PREFIX><KHOI>.sql -> nhanh IF ParamKhoi='<KHOI>' THEN OPEN rs FOR <sql>.
Bind :p_hocky :p_namhoc :p_donvi :p_he :p_tungay :p_denngay :p_nguoidung :p_thamso -> bien PL/SQL v_*."""
import sys, os, re, glob
a = sys.argv[1:]
def opt(n, d=None):
    if n in a:
        i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
prefix = opt("--prefix", ""); out = opt("--out", r"D:/Cloud/Dropbox/LoginVTGit/AICreateDashboard/sql"); only = opt("--only")
mang, bdir = a[0].upper(), a[1]
files = sorted(glob.glob(os.path.join(bdir, "*.sql")))
blocks = []
for f in files:
    n = os.path.splitext(os.path.basename(f))[0]
    if prefix and not n.upper().startswith(prefix.upper()): continue
    k = n[len(prefix):].upper()
    if only and k not in only.upper().split(","): continue
    sql = open(f, encoding="utf-8").read().strip()
    sql = re.sub(r";\s*$", "", sql).rstrip()
    sql = re.sub(r"\n\s*/\s*$", "", sql)
    if re.search(r"(?is)\b(insert\s+into|update\s+\w+\s+set|delete\s+from|merge\s+into)\b", sql):
        raise SystemExit("KHOI %s CO LENH GHI" % k)
    sql = re.sub(r":p_([a-z_]+)", lambda m: "v_" + m.group(1).lower(), sql, flags=re.I)
    bad = set(re.findall(r"\bv_[a-z_]+\b", sql)) - {"v_hocky", "v_namhoc", "v_donvi", "v_he", "v_tungay", "v_denngay", "v_nguoidung", "v_thamso"}
    if bad: raise SystemExit("KHOI %s co bien la: %s" % (k, bad))
    blocks.append((k, sql))
if not blocks: raise SystemExit("khong co khoi")
pk = "AICREATE_DB_" + mang
spec = f"""create or replace package {pk} is
    -- [2026-12-11] Dashboard tong quan - mang {mang}. CHI DOC (SELECT). Goi qua AICREATE_DASHBOARD.LayKhoi('{mang}.<KHOI>').
    -- Khoi: {", ".join(k for k, _ in blocks)}
    PROCEDURE LayKhoi(ParamKhoi IN VARCHAR2, ParamHocKy_Id IN VARCHAR2, ParamNamHoc IN VARCHAR2, ParamDonVi_Id IN VARCHAR2,
        ParamHe_Id IN VARCHAR2, ParamTuNgay IN VARCHAR2, ParamDenNgay IN VARCHAR2, ParamThamSo IN VARCHAR2,
        ParamNguoiThucHien_Id IN VARCHAR2, ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR);
    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR);
end {pk};
"""
def ind(s, n=12): return "\n".join((" " * n + l) if l.strip() else "" for l in s.splitlines())
br = []
for i, (k, sql) in enumerate(blocks):
    kw = "IF" if i == 0 else "ELSIF"
    br.append(f"        {kw} ParamKhoi = '{k}' THEN\n            OPEN rs FOR\n{ind(sql)};")
body = f"""create or replace package body {pk} is

    PROCEDURE LayKhoi(ParamKhoi IN VARCHAR2, ParamHocKy_Id IN VARCHAR2, ParamNamHoc IN VARCHAR2, ParamDonVi_Id IN VARCHAR2,
        ParamHe_Id IN VARCHAR2, ParamTuNgay IN VARCHAR2, ParamDenNgay IN VARCHAR2, ParamThamSo IN VARCHAR2,
        ParamNguoiThucHien_Id IN VARCHAR2, ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
        v_hocky     VARCHAR2(100) := ParamHocKy_Id;
        v_namhoc    VARCHAR2(100) := ParamNamHoc;
        v_donvi     VARCHAR2(100) := ParamDonVi_Id;
        v_he        VARCHAR2(100) := ParamHe_Id;
        v_tungay    VARCHAR2(100) := ParamTuNgay;
        v_denngay   VARCHAR2(100) := ParamDenNgay;
        v_nguoidung VARCHAR2(100) := ParamNguoiThucHien_Id;
        v_thamso    VARCHAR2(4000) := ParamThamSo;
    BEGIN
        ParamErr := NULL;
{chr(10).join(br)}
        ELSE
            ParamErr := 'Khong co khoi {mang}.' || ParamKhoi;
            OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
    BEGIN
        ParamErr := 'Khong co bo loc {mang}.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end {pk};
"""
os.makedirs(out, exist_ok=True)
fs = os.path.join(out, f"20_{pk}.sql"); fb = os.path.join(out, f"21_{pk}_body.sql")
open(fs, "w", encoding="utf-8").write(spec); open(fb, "w", encoding="utf-8").write(body)
print(fs, fb, len(blocks), "khoi:", ", ".join(k for k, _ in blocks))
