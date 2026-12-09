<!-- Sinh tu dong boi AI-DUNGCHUNG/xuat.py ngay 2026-12-09 tu nguon Claude. Dung sua tay: sua nguon roi chay lai xuat.py. -->
# LoginVTGit — ghi chú cho trợ lý AI (ChatGPT/Codex, Claude)

Trả lời bằng tiếng Việt.

## Cấu trúc frontend

- ASP.NET WebForms + jQuery + Bootstrap 5 + AdminLTE (`skin-blue`). Shell: `index.aspx` (nạp `Core/*.js`) và `indexi.aspx` (nạp `Corei/*.js`). Xem URL trên ảnh chụp để biết shell nào.
- Màn hình = fragment `Apis<Tên>/Modules/<module>/html/<trang>.html` + JS `Modules/<module>/script/<trang>.js` (một số module dùng thư mục `scripts/`).
- Framework JS `edu.*`: `systemroot.js` (gọi API thật: `makeRequest`, `getList_*`, `loadToCombo_DanhMucDuLieu`...), `systemextend.js`, `util.js`.
- `Config.js` (gốc): map tiền tố action → đường dẫn API, ví dụ `TC → /taichinhapi/api`, `CM → /csacmapi/api`, `CMS → /cmsapi/api`, `KHCT → /kehoachchuongtrinhapi/api`.
- CSS toàn cục: `assets/css/styles.css` → `root.css` (biến màu), `App_Themes/Cms/Custom_V1/styles.css` → `styles-content.css` → `style-new.css`.

## Backend

- Controllers: `D:\Code\Apis\Education\frontend\Apps\Apis.<Tên>.API\Controllers\<Prefix>_<Tên>Controller.cs` — comment `//// Origin: pkg.proc` phía trên method.
- BO / DAL: `D:\Code\Apis\Education\backend_core\Backend_core\Apis.<Tên>.BO|DAL\Base\` — comment `//// Package: pkg.proc` trong BO, tên proc thật trong `ExecuteDataSet(CommandType.StoredProcedure, "...")` ở DAL.
- Action `XXX_MH/<mã>` đi kèm `func: 'pkg.proc'` → func chính là hàm DB.

## Khách hàng

Danh sách khách hàng và địa chỉ web: `D:\Cloud\Dropbox\khachhang.md` (ví dụ CMC → qldt.cmcu.edu.vn, DongA → qldt.eaut.edu.vn). Dùng để nhận ra trường từ URL trên ảnh chụp. File đó cũng ghi API duyệt thư mục trên server khách hàng (`/cmsapi/api/CMS_OraDBTableName/getPathServer|GetDirectories|GetFiles`) — chỉ dùng các API đọc này.

## Hướng dẫn cho người mới

`HUONG-DAN-DUNG-CLAUDE.md` — các bước tra hàm DB từ ảnh chụp; sửa giao diện → tự test → đẩy lên khách hàng; cập nhật API theo tên package Oracle → build → publish → `bin.zip` → `DongBoZipTuAgenta` lên khách hàng.

## Kỹ năng (đọc file SKILL.md tương ứng trước khi làm)

- `ui-fixer` (`../AI-DUNGCHUNG/skills/ui-fixer/SKILL.md`) — sửa giao diện màn hình theo quy chuẩn dự án.
- `db-tracer` (`../AI-DUNGCHUNG/skills/db-tracer/SKILL.md`) — truy các hàm DB (package.procedure) mà một màn hình gọi; cũng xác định file từ ảnh chụp màn hình.
- `rosetool-api` (`../AI-DUNGCHUNG/skills/rosetool-api/SKILL.md`) — sinh Entity/DAL/BO/Controller từ package Oracle bằng `D:\Code\Apis\Education\frontend\Apps\AzzTool\RoseTool\tab4-cli.js` (chạy nguyên code tab 4 RoseTool).


Quy tắc chung, bảo mật và trí nhớ: xem `../AGENTS.md` (gốc D:\Cloud\Dropbox).

# Ghi nhớ & Quy ước Dự án

## 1. Bộ hàm chung Hệ / Khóa / CTĐT / Lớp quản lý / Khoa quản lý
- **Mặc định** tất cả màn hình và modal có bộ lọc **Hệ đào tạo, Khóa đào tạo, Chương trình đào tạo (CTĐT), Lớp quản lý, Khoa quản lý** phải dùng bộ hàm chung trong `edu.system` (`Corei/systemroot.js`, `Core/systemroot.js`):
  - **Hệ đào tạo**: `edu.system.getList_HeDaoTao` (`pkg_kehoach_thongtin.LayDSDaoTao_HeDaoTao`)
  - **Khóa đào tạo**: `edu.system.getList_KhoaDaoTao` (`pkg_kehoach_thongtin.LayDSKS_DaoTao_KhoaDaoTao`)
  - **Chương trình đào tạo**: `edu.system.getList_ChuongTrinhDaoTao` (`pkg_kehoach_thongtin.LayDSKS_DaoTao_ToChucCT`) — lưu ý tên key đầu vào là `strDaoTao_HeDaoTao_Id` và `strKhoaDaoTao_Id`.
  - **Lớp quản lý**: `edu.system.getList_LopQuanLy` (`pkg_kehoach_thongtin.LayDSKS_DaoTao_LopQuanLy`)
  - **Khoa quản lý**: `edu.system.getList_KhoaQuanLy`
- **Ngoại lệ**: Chỉ các chức năng đặc thù có tiêu chí riêng (ví dụ chọn **Lớp học phần** đã tổ chức trong học kỳ) mới dùng `DKH_PhanCong_LopHP/LayDSKhoaToChuc` và `DKH_PhanCong_LopHP/LayDSChuongTrinhToChuc`.
- **Tránh lỗi lọc chồng**: Khi người dùng đổi **Hệ đào tạo**, cần reset giá trị ô **Khóa đào tạo** về rỗng trước khi gọi tải lại CTĐT để tránh gửi nhầm ID khóa của hệ cũ.
- **Đã chuẩn hóa**:
  - `ApisTKGG/Modules/kehoach/script/hesoquymo.js` (`Khai theo CTĐT`, `Khai theo CTĐT – học phần`)
  - `ApisTKGG/Modules/kehoach/script/hesophamvi.js` (`Thêm mới cho tổ hợp học phần - CTĐT`, `Thêm mới theo chức danh/học vị cho từng học phần theo CTĐT`)

## 2. Xuất Excel / Báo cáo dùng chung (`Corei/exportexcel.js`)
- Dùng chuẩn `edu.exporter` (`Corei/exportexcel.js`, từ `v=1.9.4.0` trở lên hỗ trợ cả Bootstrap 3 và Bootstrap 5) với `edu.exporter.exportWithConfirm(...)` (có hộp thoại xác nhận và chọn tiêu chí lọc thêm khi xuất).
- **Tương thích vỏ `index.aspx` vs `indexi.aspx`**:
  - `indexi.aspx` (Bootstrap 3) nạp sẵn `Corei/exportexcel.js`.
  - `index.aspx` (Bootstrap 5) **chưa nạp sẵn** → luôn thêm hàm lazy-load `_ensureExporter()` tự nạp `Corei/exportexcel.js?v=1.9.4.0` nếu chưa có `edu.exporter`.
- **Định dạng dữ liệu**: Cột mã (Mã SV, CCCD, Mã HP…) giữ dạng `text` để không mất số `0` đầu; chỉ khai `type: "number"` cho cột số/điểm.
- **Bố cục UI**: Khi thanh công cụ có nhiều nút (đặc biệt trên màn có 2+ dropdown + 4–5 nút như `#zoneDSD` trong `ApisDangKyHoc/Modules/thilai/html/kehoach.html`), tách hàng lọc và hàng nút riêng với `display: flex; flex-wrap: wrap;` (và `.select2-container { width: 100% !important; }`) để không bị cắt nút ở mức zoom 100%.

## 3. Nghiệp vụ DB Oracle CMC — Phụ lục văn bằng tiếng Anh (`ENG`)
- **Package phụ trách**: `AICREATE_VANBANG.LayDSHocPhan_TiengAnh(ParamQLSV_NguoiHoc_Id, ParamNguoiThucHien_Id, ParamErr, rs)` — báo cáo PLVB đọc trực tiếp từ đây (trả về cột `DAOTAO_HOCPHAN_ID`), không cần sửa DLL hay Spec.
- **Cách nhận diện lớp giảng dạy tiếng Anh**: `TKB_HINHTHUCHOC.MAHINHTHUCHOC IN ('LT+TH_TA', 'DA_TA')`:
  - `LT+TH_TA`: Lý thuyết + Thực hành (Tiếng Anh)
  - `DA_TA`: Đồ án chuyên ngành (Tiếng Anh)
- **Đường nối điểm → lớp**: `DIEM_NGUOIHOC_TONGKETMON.DIEM_DANHSACHHOC_ID` → `DIEM_DANHSACHHOC.NGUONDULIEUTINHDIEM_ID` → `TKB_LOPMONHOC.ID` → `TKB_HINHTHUCHOC.ID`.
- **Lưu ý Oracle `NVARCHAR2`**: `TKB_HINHTHUCHOC.MAHINHTHUCHOC` và `CHUNG_DULIEUDANHMUC.MA` là `NVARCHAR2` → luôn bọc `TO_CHAR(...)` khi so sánh/ghép với `VARCHAR2` để tránh lỗi `ORA-12704: character set mismatch`.
- **Quy tắc xác định học phần `ENG` theo điểm chính thức** (`BEST = PKG_DIEM_CHUNG.LayIdDiemCaoNhatTongKetMon(sv, hp, NULL)`):
  1. **Trực tiếp**: Bản ghi `BEST` gắn trực tiếp lớp `TKB_LOPMONHOC` có `MAHINHTHUCHOC IN ('LT+TH_TA', 'DA_TA')`. *(Nếu điểm chính thức lấy từ lớp khác như `LT+TH`, `DA`, `TGAI` thì không tính `ENG`).*
  2. **Thi lại (`LOPHOCPHAN_THILAI`, không gắn trực tiếp lớp)**: Lần về bản ghi điểm có gắn lớp **cùng `LANHOC`** của đúng SV + học phần để kiểm tra có thuộc `LT+TH_TA` / `DA_TA` không.
  3. **Điểm thưởng / Điểm cộng (`CONGNHANDIEMTHUONG`, `CONGNHANDIEMCONG`, không gắn lớp)**: Lần về bản ghi điểm học thực tế cao nhất có gắn lớp (`KEEP (DENSE_RANK LAST ORDER BY NVL(DIEM,-1), NVL(LANHOC,0), NGAYTAO NULLS FIRST, ID)`) để kiểm tra có thuộc `LT+TH_TA` / `DA_TA` không.
- **Lịch sử triển khai**: Đã cập nhật & compile `AICREATE_VANBANG` (body) trên `cmcdb@cmc` ngày 04/12/2026 (thay thế cách đọc bảng tạm `AICREATE_NGONNGU_DAOTAO`).
