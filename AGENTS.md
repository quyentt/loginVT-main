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
