# Hướng dẫn dùng Claude Code cho dự án LoginVTGit (cho người mới)

> **Xem nhanh ngay trong khung chat:** gõ `/huongdan`. Xem từng phần: `/huongdan db`, `/huongdan giao diện`, `/huongdan api`, `/huongdan phân quyền`, `/huongdan lỗi`.
> (`/help` là trợ giúp chung của Claude Code, không phải hướng dẫn của dự án.)

## Cách dùng nhanh nhất (không cần nhớ câu lệnh)

1. **Chụp ảnh toàn màn hình** đang làm việc (`Win + Shift + S` → chọn cả cửa sổ trình duyệt, thấy được URL), dán vào ô chat (`Ctrl + V`).
2. **Nói bạn muốn sửa / làm gì**, bằng lời bình thường. Ví dụ:
   ```
   màn này lấy dữ liệu từ hàm db nào?
   ```
   ```
   sửa form này cho đẹp, nút to rõ, rồi đẩy lên khách hàng
   ```
   ```
   package KHAOSAT_TAOPHIEU vừa thêm hàm, cập nhật API và up lên CN_GT
   ```
   ```
   chức năng này của vai trò nào? thêm user 01 vào vai trò Quản lý mẫu phôi In bằng
   ```
   ```
   tạo form theo file mô tả D:\...\mota.md, tạo chức năng trên PHENIKAA và phân quyền để chức năng hiện ở chỗ như trong hình
   ```
   (Đính kèm file mô tả form và ảnh chụp menu/vị trí muốn chức năng hiện ra. Claude tạo html + js theo mô tả, đẩy lên trường, tạo chức năng đúng ứng dụng / chức năng cha theo hình, thêm quyền và gán vai trò — các bước ghi DB đều hỏi trước.)
3. **Claude tự chọn kỹ năng phù hợp** trong 4 kỹ năng dưới đây (I, II, III, IV), làm xong thì báo cáo. Chỗ nào chưa rõ (khách hàng nào, API nào…) Claude sẽ hỏi lại.

Bên dưới là chi tiết từng kỹ năng — đọc khi muốn biết Claude làm gì ở mỗi bước:

- **I.** **Tìm các hàm gọi database** của một màn hình, chỉ từ ảnh chụp.
- **II.** **Sửa giao diện rồi đẩy lên khách hàng.** Claude tự test, tự up, tự kiểm tra lại.
- **III.** **Cập nhật API theo tên package Oracle rồi đẩy lên khách hàng.** Claude tìm API đã có controller `_MH` dùng package đó rồi sinh lại code Entity/DAL/BO/Controller (như tab 4 RoseTool), build, publish, nén `bin.zip` và cập nhật lên server khách hàng.
- **IV.** **Phân quyền: vai trò, chức năng, người dùng.** Tra chức năng thuộc vai trò nào, ai có quyền; thêm người dùng vào vai trò; tạo chức năng mới (kể cả clone màn "chỉ xem") và gán quyền. Mọi lệnh ghi dữ liệu Claude đều hỏi trước.

---

## Chuẩn bị (làm 1 lần)

| Việc | Cách kiểm tra |
|---|---|
| Mở Claude Code (Claude desktop app → tab **Code**) với thư mục **`D:\Cloud\Dropbox\LoginVTGit`** | Thanh trên cùng hiện đúng thư mục |
| Có mã nguồn backend tại `D:\Code\Apis\Education` (Controller, BO, DAL) | Mở được thư mục đó |
| Web tải file Dropbox đang chạy (tự chạy khi bật máy, cổng 8899) | Mở `http://localhost:8899/` thấy dòng "Web tải file đang chạy" |
| Domain `https://agenta.api-apis.com` trỏ về web tải file | Mở link thấy "Sai hoặc thiếu token" là đúng |
| CMSAPI trên server khách hàng đã có API `DongBoTuAgenta` | Hỏi người phụ trách deploy CMSAPI |
| Chrome đã cài **Claude in Chrome** và đang **đăng nhập sẵn** trang khách hàng | Biểu tượng Claude trên thanh Chrome |
| (Phần III) Visual Studio 2017 Enterprise (MSBuild, TF.exe) | Mở được solution `D:\Code\Apis\Education` |
| (Phần III) RoseTool đọc được mã nguồn package từ DB (`http://192.168.1.98/RoseTool`) | Tab 4 của `azz.html` gõ tên package + Enter ra mã nguồn |
| (Phần III) `kehoachchuongtrinhapi` trên server khách hàng đã có `KHCT_OraDBTableName/DongBoZipTuAgenta` | Hỏi người phụ trách deploy (bản mới nằm trong `D:\Cloud\Dropbox\KeHoachChuongTrinhAPI\bin.zip`) |

Các file cấu hình Claude đã có sẵn trong dự án. Bạn không cần sửa gì:

- `CLAUDE.md`: ghi chú cấu trúc dự án cho Claude.
- `.claude/agents/db-tracer.md`: agent truy hàm DB.
- `.claude/agents/ui-fixer.md`: agent sửa giao diện theo quy chuẩn.
- `.claude/skills/huongdan/SKILL.md`: lệnh `/huongdan`, hiện hướng dẫn này trong khung chat.
- `C:\Users\<bạn>\.claude\agents\rosetool-api.md`: agent sinh code API từ package Oracle (dùng được ở mọi thư mục).
- `D:\Code\Apis\Education\frontend\Apps\AzzTool\RoseTool\tab4-cli.js`: chạy nguyên code tab 4 RoseTool từ dòng lệnh (agent `rosetool-api` dùng file này).
- `D:\Code\Apis\Education\frontend\Apps\AzzTool\RoseTool\api-tools.py`: `tim <PACKAGE>` tìm controller `_MH` đã dùng package; `mota` chèn `LayMoTaHamDB` vào controller `_MH` còn thiếu.
- `D:\Cloud\Dropbox\khachhang.md`: danh sách khách hàng và domain, để Claude biết ảnh chụp là của trường nào.

> Agent chỉ được nạp khi **mở session mới**. Nếu vừa cập nhật file agent, hãy mở session mới.

---

## I. Tìm các hàm gọi database của một màn hình

### Bước 1. Chụp ảnh toàn màn hình

- Mở màn hình cần tra trên trình duyệt.
- Chụp **cả cửa sổ trình duyệt, thấy được thanh địa chỉ (URL)**. Dùng `Win + Shift + S` → chọn vùng → copy.
- Ảnh cần thấy **URL**: để biết khách hàng nào (`daotao.utt.edu.vn`, `qldt.cmcu.edu.vn`…) và shell nào (`index.aspx` hay `indexi.aspx`).

### Bước 2. Dán ảnh vào chat và gõ yêu cầu

Dán ảnh (`Ctrl + V`) vào ô chat rồi gõ, ví dụ:

```
dùng db-tracer lấy các hàm gọi db của màn hình này
```

Hoặc ngắn gọn hơn:

```
màn này lấy dữ liệu từ hàm db nào?
```

### Bước 3. Claude tự làm

1. **Tìm file HTML/JS** của màn hình: dò theo nhãn trên ảnh trong `Apis*/Modules/*/html/*.html`. Nếu có nhiều file gần giống, Claude loại dần bằng các ô bị ẩn.
2. **Đọc file JS** (`Modules/<module>/script/<trang>.js`), lấy từng lời gọi API:
   - Có **`func`** (ví dụ `func: 'pkg_hosohocvien.LayDanhSachHoSo'`) → đó là hàm DB, lấy luôn.
   - Gọi **`edu.system.getList_*` / `loadToCombo_*`** → tìm định nghĩa trong `Corei/systemroot.js` (shell `indexi.aspx`) hoặc `Core/systemroot.js` (shell `index.aspx`).
   - Chỉ có **`action`** (ví dụ `TC_KhoanThu/LayDanhSach`):
     1. Lấy tiền tố trước dấu `_` (`TC`), tra `Config.js` → ra API `taichinhapi` → project `Apis.TaiChinh.API`.
     2. Mở `TC_KhoanThuController.cs` trong `D:\Code\Apis\Education\frontend\Apps`, đọc comment `//// Origin: pkg_xxx.Yyy` phía trên method.
     3. Không có Origin → đọc comment `//// Package:` trong file BO, cuối cùng là tên proc trong file DAL.
3. **Trả về bảng kết quả**: số dòng JS, action, đi qua đâu, hàm DB, file nguồn. Cuối bảng có danh sách package và các điểm chưa chắc chắn.

### Mẹo

- Muốn tra một file cụ thể thì gõ tên file luôn: `lấy các hàm gọi db trong mucphi.js`.
- Kết quả "chưa chắc chắn" (ví dụ nhiều hàm trùng tên trong DAL): mở file Claude chỉ ra để xác nhận lại.

---

## II. Sửa giao diện và đẩy lên khách hàng (tự test, tự up)

### Bước 1. Chụp ảnh màn hình cần sửa

Chụp giống phần I: thấy URL khách hàng và khu vực cần sửa. Có thể khoanh đỏ vùng cần sửa.

### Bước 2. Gõ yêu cầu

Ví dụ:

```
sửa lại giao diện form này cho đẹp, dễ dùng và đẩy lên khách hàng trên thanh địa chỉ
```

Có thể nói rõ hơn mong muốn: "nút đậm hơn", "chữ to rõ", "chia 2 cột", "bảng có header dính"…

Muốn đẩy lên nhiều khách hàng thì nói rõ: `đẩy lên UTT và CMC`.

### Bước 3. Claude tự làm trọn quy trình

| # | Claude làm | Ghi chú |
|---|---|---|
| 1 | Nhận ra khách hàng từ domain trên ảnh | Theo `khachhang.md` |
| 2 | Tìm file HTML của màn hình | Như phần I |
| 3 | `git pull` **trước khi sửa** | Lấy code mới nhất |
| 4 | Sửa giao diện theo quy chuẩn `ui-fixer` | CSS chỉ áp dụng trong màn đó, **giữ nguyên ID mà JS dùng**, không đụng CSS chung |
| 5 | **Tự test trên máy**: chụp bằng Chrome ở màn rộng và màn hẹp, tự xem ảnh và chỉnh tới khi ổn | |
| 6 | Commit **chỉ file đã sửa**, rồi `git push` lên `main` | File người khác đang sửa dở không bị commit |
| 7 | Tìm thư mục chạy `/qtdh` trên server khách hàng | Qua API `getPathServer`, `GetDirectories`, `GetFiles` của CMSAPI |
| 8 | **Tự up**: gọi `DongBoTuAgenta`. Server khách hàng tải file từ `agenta.api-apis.com` và ghi đè | Kết quả "Đã ghi 1/1 file" |
| 9 | Tải file từ web khách hàng về, so với file trong máy | Phải giống hệt |
| 10 | **Tự test trên trang thật**: mở Chrome (đã đăng nhập) → chọn vai trò → vào màn hình → chụp, bấm thử nút, kiểm tra script trang chạy | Có lỗi thì Claude **sửa → commit → up lại → test lại** |
| 11 | Báo cáo: đã sửa gì, commit nào, đã ghi lên đâu, phần nào chưa test | |

Claude **không tự làm** những việc có thể gây hậu quả thật như gửi email thật, Import dữ liệu thật hay xoá dữ liệu, trừ khi bạn yêu cầu rõ.

### Thư mục đã biết trên server khách hàng

| Khách hàng | Domain | Thư mục gốc | `/qtdh` là |
|---|---|---|---|
| UTT (CN_GT) | daotao.utt.edu.vn | `E:\webapp` | `LoginVT` (đã xác nhận) |
| CMC | qldt.cmcu.edu.vn | `E:\web` | nhiều khả năng `LoginVT` (chưa xác nhận) |
| PHENIKAA | qldtbeta.phenikaa-uni.edu.vn | `C:\phanmem\web` | không có `/qtdh`; `/conggiangvien` = `LoginVT`, `/congthongtin` = `NewLogin` |
| DongA | qldt.eaut.edu.vn | `D:\phanmem` | `LoginVT`; `/congthongtin` = `NewLogin` |
| Home | 192.168.1.98 | `D:\webCMC` | — |

Phenikaa và DongA **không có** `DongBoTuAgenta` trong cmsapi → Claude đẩy file qua `kehoachchuongtrinhapi/api/KHCT_OraDBTableName/DongBoTuAgenta`.

Khách hàng mới: Claude tự dò. Cách dò là so các file chỉ có ở từng thư mục, rồi xem file nào mở được qua `/qtdh/...`.

---

## III. Cập nhật API theo tên package Oracle và đẩy lên khách hàng

Dùng khi DB vừa thêm/sửa procedure trong một package (ví dụ `KHAOSAT_TAOPHIEU`) và cần API mới trên server khách hàng.

### Bước 1. Chỉ cần tên package Oracle (và khách hàng nếu muốn up)

| Thông tin | Ví dụ | Ghi chú |
|---|---|---|
| **Tên package Oracle** | `KHAOSAT_TAOPHIEU` | Bắt buộc |
| **Khách hàng** | `CN_GT`, `PHENIKAA`, `DongA`… | Chỉ cần khi muốn đẩy lên server (theo `khachhang.md`) |

Không cần nói API nào, mã đối tượng nào — Claude tự tìm trong code (Bước 3).

### Bước 2. Gõ yêu cầu

```
dùng rosetool-api cập nhật API theo package KHAOSAT_TAOPHIEU
```

Muốn làm trọn đến khách hàng thì gõ một lần:

```
dùng rosetool-api cập nhật API theo package KHAOSAT_TAOPHIEU, build publish và up lên CN_GT
```

### Bước 3. Claude tự làm

| # | Claude làm | Ghi chú |
|---|---|---|
| 1 | **Tìm trong các API đã có** controller nào đuôi `_MH` đang gọi package này: `python -X utf8 api-tools.py tim <PACKAGE>` (dò `"<PACKAGE>."` trong file DAL của mọi `Apis.*.API`) | Ra project, controller, `--duongdan`, `--obj` |
| 2a | **Có** → sinh lại và **ghi đè lên đúng API đó** (Entity, DAL, BO, Controller) với `--duongdan` / `--obj` vừa tìm được | Package nằm ở nhiều API (vd `KHAOSAT_TAOPHIEU` có ở `quanlytuyensinhapi` và `sinhvienapi`) → Claude liệt kê và cập nhật **tất cả** nơi đó (hoặc chỉ nơi bạn chọn) |
| 2b | **Chưa có** → hỏi bạn API đích (vd `sinhvienapi`) và mã đối tượng (thường `<PACKAGE>_MH`) rồi tạo mới, thêm vào `.csproj` | |
| 3 | Lấy mã nguồn package từ DB qua RoseTool (`getSourceLine`), sinh code bằng `tab4-cli.js` (nguyên code tab 4) — xem trước rồi mới `--ghi` | Ghi đè thay **toàn bộ** file DAL/BO/Controller cũ |
| 4 | Sinh lại controller làm mất `LayMoTaHamDB` → chèn lại: `python -X utf8 api-tools.py mota` | Mô tả package luôn khớp code mới |
| 5 | `tf checkout`; không được (lỗi TF30063) thì **bỏ read-only** rồi sửa, ghi tên file vào `D:\Cloud\Dropbox\TFS-CHUA-CHECKOUT.md` | Bạn checkout / check-in sau trong Visual Studio theo file đó |
| 6 | Build BO (Release), copy `Apis.<X>.Entity/DAL/BO.dll` vào `Apis.API\dll`, **publish** `Apis.<X>.API` ra `D:\Cloud\Dropbox\<X>API`, **nén `bin` thành `bin.zip`** | Kiểm tra số file trong zip = số file trong bin |
| 7 | (Nếu có khách hàng) tìm thư mục API trên server, gọi `DongBoZipTuAgenta` **xem trước** rồi **cập nhật thật**: tải zip → giải nén tạm → **sao lưu 1 bản cũ** → chép đè → **xóa zip + thư mục giải nén** | Không bao giờ ghi đè `Web.config` |
| 8 | Kiểm tra: action mới trả **401** thay vì **404**; action cũ vẫn 401; gọi `LayMoTaHamDB` với Bearer token → 200 và đúng mô tả package | Đưa Claude Bearer token + header (`Accept-Language`, `Referer`, `User-Agent`) nếu muốn đọc nội dung |
| 9 | Báo cáo: API đã cập nhật, file đã sinh, bản publish, đường dẫn bản sao lưu trên server | |

**API cập nhật bằng zip** (đã có trong `kehoachchuongtrinhapi`):

```
GET <link>/kehoachchuongtrinhapi/api/KHCT_OraDBTableName/DongBoZipTuAgenta
    ?path=SinhVienAPI\bin.zip     ← file zip trên agenta (Dropbox)
    &targetPath=SinhVienAPI       ← thư mục API trên server (tính từ gốc: E:\webapp, C:\phanmem\web…)
    &token=...
    [&xemTruoc=1]                 ← chỉ xem trước
    [&saoLuu=0]                   ← tắt sao lưu (mặc định bật)
```

- Bản sao lưu: `<gốc>\KeHoachChuongTrinhAPI\App_Data\dongbo_backup\<targetPath>.zip` — chỉ giữ **1 bản** (lần sau thay lần trước). Muốn quay lại: giải nén file này đè vào thư mục API.
- Ghi đè dll trong `bin` làm API đó tự khởi động lại vài giây. Cập nhật **chính `kehoachchuongtrinhapi`** thì làm **sau cùng**.

**API `LayMoTaHamDB`** — mọi controller `_MH` của sinhvienapi, kehoachchuongtrinhapi, quanlydiemapi, taichinhapi, totnghiepapi, xulyhocvuapi, nhansuapi, quanlytuyensinhapi, dangkyhocapi, cmsapi đều có:

```
GET <link>/<api>/api/<TênController>/LayMoTaHamDB     (cần Bearer token)
```

→ trả `text/plain` mô tả package (danh sách procedure và tham số) mà controller đó gọi, lấy từ khối `/* create or replace package ... */` cuối file DAL.

### Lưu ý

- **DB khách hàng phải có package mới.** Nếu chưa biên dịch package lên DB của trường, API vẫn lên nhưng gọi hàm sẽ báo `PLS-00302: component '...' must be declared` — cần người quản trị DB compile package (spec + body).
- Entity sinh từ CLI "sạch" hơn web RoseTool (web không xóa danh sách trường giữa các lần bấm). DAL/BO/Controller giống hệt web.
- Khi package đổi, sinh lại code thì `LayMoTaHamDB` mới cập nhật theo.

---

## IV. Phân quyền: vai trò, chức năng, người dùng

Các màn **Quản trị hệ thống** (CMS) trên trang khách hàng: *Quản lý vai trò → Định nghĩa vai trò / Vai trò - Chức năng / Vai trò - Người dùng*, *Ứng dụng chức năng → Chức năng*, *Quản lý người dùng → Người dùng*. Claude gọi đúng API mà các màn này dùng, nên kết quả giống hệt bấm trên giao diện.

### Bước 1. Chụp màn hình và lấy Bearer token

1. Chụp màn hình CMS đang mở, thấy URL (để Claude biết trường nào và màn nào).
2. Lấy **Bearer token** của phiên đăng nhập (các API này có `[Authorize]`, thiếu token sẽ báo 401): trên trang khách hàng bấm `F12` → tab **Network** → bấm một chức năng bất kỳ → chọn một request tới `/cmsapi/api/...` → mục **Request Headers** → copy giá trị sau chữ `Authorization: Bearer`.
3. Dán vào chat: `để gọi api hãy thêm Bearer <token>`. Claude chỉ dùng token trong phiên làm việc, **không lưu vào file**.

### Bước 2. Gõ yêu cầu

```
đây là chức năng của vai trò nào
```
```
tìm mã cán bộ và ID của người có tên Bùi Thị Hường
```
```
thêm user 01 vào vai trò Quản lý mẫu phôi In bằng
```
```
clone chức năng này thành chức năng mới có tên xem điện nước (chỉ xem), thêm chức năng, thêm chức năng vào vai trò, phân quyền cho user 01
```

### Bước 3. Claude tự làm

1. **Tra cứu (chỉ đọc)** qua API của màn hình: danh sách vai trò, chức năng của vai trò, người dùng của vai trò, tìm người dùng; khi cần thì SELECT thẳng DB (ví dụ `select * from tbl_stu_user where name='01'` để lấy ID người dùng từ mã cán bộ).
2. **Trước mọi lệnh ghi** (thêm chức năng, thêm quyền, gán vai trò, thêm người dùng vào vai trò...): Claude đưa danh sách lệnh, tham số và trường đích, **chờ bạn gõ đồng ý** rồi mới chạy.
3. Chạy xong, Claude gọi lại API danh sách để kiểm tra kết quả và báo cáo.
4. Clone màn "chỉ xem": Claude copy html/js của màn gốc thành file mới, bỏ Import / Thêm / Sửa / Xóa / Lưu, commit + push, đẩy lên trường (như phần II), rồi tạo chức năng trỏ tới file mới.

### Màn hình → API → hàm DB

| Màn hình | Việc | API (`<link>/cmsapi/api/...`) | Hàm DB |
|---|---|---|---|
| Định nghĩa vai trò | Danh sách vai trò | `CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikXICgVMy4P` | `pkg_chung_quanlynguoidung.LayDanhSachVaiTro` |
| Vai trò - Chức năng | Ứng dụng theo vai trò | `CMS_QuanTri01_MH/DSA4BRIULyYFNC8mFSkkLhcgKBUzLgPP` | `PKG_CORE_QUANTRI_01.LayDSUngDungTheoVaiTro` |
| | Chức năng theo vai trò | `CMS_QuanTri01_MH/DSA4BRICKTQiDyAvJhUpJC4UBRcgKBUzLgPP` | `PKG_CORE_QUANTRI_01.LayDSChucNangTheoUDVaiTro` |
| | Quyền của một chức năng | `CMS_QuanTri02_MH/DSA4BRICLjMkHhA0OCQv` | `PKG_CORE_QUANTRI_02.LayDSCore_Quyen` |
| | **Gán quyền vào vai trò** (ghi) | `CMS_QuanTri02_MH/FSkkLB4CLjMkHhcgKBUzLh4QNDgkLwPP` | `PKG_CORE_QUANTRI_02.Them_Core_VaiTro_Quyen` |
| | Bỏ chức năng khỏi vai trò (ghi) | `CMS_QuanTri02_MH/GS4gHgIuMyQeFyAoFTMuHhA0OCQvcwPP` | `PKG_CORE_QUANTRI_02.Xoa_Core_VaiTro_Quyen2` |
| Vai trò - Người dùng | Người dùng của vai trò | `CMS_QuanTri01_MH/DSA4BRIPJjQuKAU0LyYXICgVMy4P` | `PKG_CORE_QUANTRI_01.LayDSNguoiDungVaiTro` |
| | **Thêm người dùng vào vai trò** (ghi) | `CMS_QuanTri02_MH/FSkkLB4CLjMkHg8pIC8SNB4XICgVMy4P` | `PKG_CORE_QUANTRI_02.Them_Core_NhanSu_VaiTro` |
| | Xóa người dùng khỏi vai trò (ghi) | `CMS_QuanTri02_MH/GS4gHgIuMyQeDykgLxI0HhcgKBUzLnMP` | `PKG_CORE_QUANTRI_02.Xoa_Core_NhanSu_VaiTro2` |
| Người dùng | Danh sách / tìm người dùng | `CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikPJjQuKAU0LyYP` | `pkg_chung_quanlynguoidung.LayDanhSachNguoiDung` |
| Chức năng | Ứng dụng | `CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikULyYFNC8m` | `pkg_chung_quanlynguoidung.LayDanhSachUngDung` |
| | Danh sách chức năng | `CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikCKTQiDyAvJgPP` | `pkg_chung_quanlynguoidung.LayDanhSachChucNang` |
| | **Thêm / Sửa / Xóa chức năng** (ghi) | `CMS_QuanLyNguoiDung/ThemMoiChucNang`, `SuaChucNang`, `XoaChucNang` | `pkg_chung_quanlynguoidung.ThemMoiChucNang / SuaChucNang / XoaChucNang` |
| | **Thêm quyền cho chức năng** (ghi) | `CMS_QuanTri02_MH/FSkkLB4CLjMkHhA0OCQv` | `PKG_CORE_QUANTRI_02.Them_Core_Quyen` |

- Tham số `strPhanLoaiDoiTuong` khi tìm người dùng: `CANBO`, `SINHVIEN`, `CUUSINHVIEN`, `GIADINH`, `DOITAC` (để trống = tất cả).
- ID người dùng (`strCore_NhanSu_Id`) chính là `tbl_stu_user.ID`; mã cán bộ / mã sinh viên là cột `NAME`.

### Quy trình tạo chức năng mới và cấp quyền

1. `ThemMoiChucNang`: mã (vd `KTX.XEMDN`), tên, ứng dụng, link hiển thị (`#xemdiennuoc`), link file (`/modules/diennuoc/html/xemdiennuoc.html`), icon, thứ tự.
2. Lấy ID chức năng mới bằng `LayDanhSachChucNang` (API thêm không trả ID).
3. `Them_Core_Quyen`: tạo quyền cho chức năng theo hành động (`XEM`, `THEM`, `SUA`, `XOA`). Chức năng **chưa có quyền thì không gán được** cho vai trò.
4. `LayDSCore_Quyen` lấy ID quyền → `Them_Core_VaiTro_Quyen` gán vào vai trò.
5. Người dùng thuộc vai trò đó tự có quyền; người chưa thuộc thì thêm bằng `Them_Core_NhanSu_VaiTro`. Người dùng tải lại trang (`Ctrl + F5`) để thấy menu mới.

### Cách gọi API ngoài trình duyệt (để biết Claude làm gì)

- Header: `Authorization: Bearer <token>`, `Accept-Language: 12`, `Referer: .aspx`, `User-Agent: Mozilla`.
- API `_MH`: body là `{"A": XOR(json tham số + "iM", <mã action sau dấu />)}`; kết quả nằm ở `Data.B`, giải XOR bằng `iM`. API thường (vd `ThemMoiChucNang`): gửi JSON thường, hoặc `A` mã XOR bằng chính tên method.
- Script dùng chung: `D:\Code\Apis\Education\frontend\Apps\AzzTool\RoseTool\goi-mh.py` (token truyền qua biến môi trường `BEARER`, không ghi vào file).

### Lưu ý

- `LayDSChucNangTheoUDVaiTro` trả **mọi** chức năng của vai trò, không lọc theo `strUngDung_Id` → muốn lọc theo ứng dụng thì lọc trên kết quả.
- Gán chức năng vào một vai trò là cấp cho **tất cả** người trong vai trò đó — Claude sẽ nêu danh sách người bị ảnh hưởng trước khi chạy.
- Tên người trong `tbl_stu_user` có thể trùng (cán bộ và sinh viên) — xem email `@st.` là sinh viên; hồ sơ cán bộ ở `NHANSU_HOSOCANBO_V2` (cột `MASO`).

---

## V. Lỗi thường gặp

| Hiện tượng | Nguyên nhân / cách xử lý |
|---|---|
| Gọi `DongBoTuAgenta` báo **404 "No HTTP resource"** | Thiếu tham số `token` (Web API báo 404 khi thiếu tham số bắt buộc), **hoặc** CMSAPI khách hàng chưa deploy API này |
| Báo **"Nguồn trả 403 (sai token)"** | Sai TOKEN. TOKEN nằm ở dòng `set TOKEN=` trong `D:\Cloud\Dropbox\fileserver\run-forever.cmd` |
| Không tải được từ `agenta.api-apis.com` | Web tải file chưa chạy (khởi động lại máy hoặc chạy `fileserver\start.bat`), firewall cổng 8899, hoặc nginx |
| Trang thật cứ quay về trang chọn vai trò | Chọn vai trò (ví dụ thẻ **CMS**) rồi bấm menu bên trái, thay vì dán thẳng URL có `#…` |
| Sửa xong mà khách hàng vẫn thấy giao diện cũ | Trình duyệt còn bản cũ trong bộ nhớ đệm → `Ctrl + F5` |
| Nút trong form mới không hoạt động | Script của trang có thể lỗi trên server đó (ví dụ `config_app.js` không nạp ở UTT). Code mới phải viết sao cho chạy độc lập |
| Đẩy file báo **"Access to the path ... is denied"** | App pool của API dùng để đẩy (vd `kehoachchuongtrinhapi`) chưa có quyền **Modify** trên thư mục đích → cấp quyền trên server rồi đẩy lại |
| `tf checkout` báo **TF30063** | TF.exe chạy ngầm không có phiên đăng nhập Azure DevOps. Claude bỏ read-only rồi sửa và ghi vào `TFS-CHUA-CHECKOUT.md`; bạn checkout trong VS sau |
| Publish báo **CS2001 Source file ... could not be found** | File đã đổi tên trong VS nhưng `.csproj` còn tên cũ → sửa dòng `<Compile Include=...>` |
| Gọi hàm DB báo **PLS-00302 ... must be declared** | DB khách hàng chưa có procedure mới trong package → compile package lên DB đó |
| Gọi API báo **401** | Bình thường khi chưa đăng nhập (API có `[Authorize]`); 401 cũng chứng tỏ action đã tồn tại. **404** mới là chưa có |
| Gọi API `_MH` báo **500 "Value cannot be null. Parameter name: s"** | Gửi JSON thường vào API `_MH` → phải bọc thành `{"A": ...}` mã XOR theo mã action (xem phần IV) |
| Thêm chức năng vào vai trò báo **"Chức năng này chưa được tạo quyền"** | Chức năng chưa có quyền → thêm quyền (`Them_Core_Quyen`, hành động XEM...) trước rồi mới gán |
| Đẩy file mà lệnh **treo / báo chưa khớp** | Web tải file (agenta) đang tắt → chạy lại `D:\Cloud\Dropbox\fileserver\run-forever.cmd` rồi đẩy lại |

---

## VI. Bảo mật

- **Không chia sẻ TOKEN** của web tải file. Có TOKEN là ghi đè được file trên server khách hàng qua `DongBoTuAgenta`, và ghi đè cả **`bin` của API** qua `DongBoZipTuAgenta`.
- Bearer token đưa cho Claude để gọi thử API là phiên đăng nhập thật — dùng xong nên đăng xuất / để hết hạn.
- Các API `GetDirectories`, `GetFiles`, `DongBoTuAgenta` của CMSAPI **không yêu cầu đăng nhập**. Không đưa TOKEN vào code JS chạy trên trình duyệt.
- Trong Dropbox có file nhạy cảm (`Web.config`, `vpn.zip`…). Đừng gửi link `agenta` kèm token ra ngoài.

