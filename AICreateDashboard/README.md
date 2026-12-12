# AICreateDashboard — trang tổng quan theo vai trò (cổng cán bộ /qtdh)

Làm 2026-12-11 cho Đông Á (qldt.eaut.edu.vn). Chọn vai trò xong mà chưa mở chức năng nào → vùng chính hiện trang tổng quan
của vai trò (số liệu thật, chỉ đọc). Nút "Danh sách vai trò" quay lại danh sách vai trò cũ.

## Thành phần

| File | Vai trò |
|---|---|
| `aidb-boot.js` | Móc vào cổng: nạp từ cuối `Core/systemextend.js` + `Corei/systemextend.js` (theo tên miền). Bảng `ROLE` = mã vai trò (CHUNG_VAITRO.MAVAITRO) → trang. Tắt 1 máy: `localStorage.aidb_off='1'` hoặc `?aidb=0` |
| `aidb.js` | Bộ vẽ (không thư viện ngoài): ô KPI, cột, thanh ngang, đường/vùng, thanh phân đoạn, tròn, chồng, tiến độ, phễu, bảng; tooltip, xem dạng bảng, tải CSV, in PDF |
| `aidb.css` | Giao diện, gói trong `.aidb` (không ảnh hưởng màn khác) |
| `dashboards/<KEY>.js` | Khai báo 1 trang (`AIDB.register({...})`) |
| `sql/*.sql` | Package chỉ đọc: `AICREATE_DASHBOARD` (điều phối + kiểm quyền), `AICREATE_DB_CHUNG` (học kỳ, bộ lọc), `AICREATE_DB_<MẢNG>` (khối dữ liệu) |

API: `xulyhocvuapi` → `XLHV_AICreate_Dashboard_MH` — `DSA4CikuKAPP` (LayKhoi), `DSA4Ay4NLiIP` (LayBoLoc); body XOR như mọi API `_MH`.
`LayKhoi(ParamKhoi='<MẢNG>.<KHỐI>')` → kiểm quyền (người dùng có vai trò đang xem, hoặc vai trò Dashboard / Quản trị) → gọi động
`AICREATE_DB_<MẢNG>.LayKhoi` (mảng lỗi không làm hỏng mảng khác).

## Khai báo trang

```js
AIDB.register({
  key: 'TAICHINH', title: '...', subtitle: '...',
  filters: ['HOCKY', 'DONVI', 'HE', 'KHOANGNGAY', 'NAMHOC'],   // bộ lọc chung (AICREATE_DB_CHUNG.LayBoLoc)
  // HOCKY mặc định = các kỳ có lớp HP hoặc danh sách điểm (từ 2022); { code: 'HOCKY', thamSo: 'TAICHINH' } = chỉ kỳ có khoản phải nộp,
  //   thamSo: 'TKB' = chỉ kỳ có lớp học phần (dữ liệu đăng ký/TKB cấu trúc mới chỉ có từ 2025_2026)
  // mọi bộ lọc nhận thêm: label, all ('Tất cả…' = giá trị rỗng), defaultIndex (vị trí mặc định trong danh sách), defaultValue ('' = tất cả)
  // bộ lọc riêng của mảng: { code: 'MANG.LOAI', label: 'Đợt tuyển sinh', all: 'Tất cả' } → AICREATE_DB_MANG.LayBoLoc('LOAI')
  //   trả ID, TEN, MACDINH; giá trị chọn gửi vào ParamThamSo dạng 'LOAI=<ID>' (nhiều bộ lọc nối bằng ';')
  filterNote: '...', footer: '...',
  sections: [{ title, note, blocks: [ BLOCK, ... ] }]
});
```

BLOCK chung: `khoi:'MẢNG.KHỐI'`, `viz`, `title`, `subtitle`, `subtitleFn(rows, fmt)`, `span` (1–12, mặc định 6; kpis = 12),
`def` (định nghĩa — nút ⓘ), `nguon`, `note`, `insight(rows, fmt, filters)` → câu nhận xét, `transform(rows)` → rows mới,
`empty` (chữ khi rỗng — cả với kpis), `hideWhenEmpty: true` (rỗng thì ẩn khối; mục hết khối thì ẩn cả mục), `fmt`, `axisFmt`, `limit`, `tipCols:[{col,label,fmt}]` và `tipExtra(row)→[{label,value}]` (dòng phụ trong tooltip, mọi loại biểu đồ), `thamSo` (chuỗi gửi vào ParamThamSo).

`fmt`: `num` · `dec` · `dec1` · `dec2` · `pct` (giá trị đã là %) · `pct0` · `money` (tỷ/tr rút gọn) · `moneyFull` · `compact` · `text`.

| viz | Khai báo riêng |
|---|---|
| `kpis` | `items:[{khoi (tuỳ chọn — lấy ô từ khối khác, vd trang Ban giám hiệu),col,label,icon,fmt,unit,meter:'COT_%',prev:'COT_KY_TRUOC',better:'up'/'down' (không khai = màu trung tính),deltaMode:'pp'/'abs'/'rel' (mặc định: fmt pct → điểm %, dec → tuyệt đối, còn lại → %),prevLabel,sub:'chữ' hoặc fn(row,fmt),def,hero,tone:[nền,chữ]}]`, `hero:false` để không tô ô đầu |
| `bar` | `x`, `y:[{col,label,fmt,color}]` (≤4 chuỗi), `height` |
| `hbar` | `label`, `y` (1 chuỗi) hoặc `value`, `statusOf(row)`→'good'/'warn'/'crit' |
| `line` / `area` | `x`, `y:[...]` |
| `seg` / `donut` | `label`, `value` (cơ cấu; donut >5 phần tự chuyển seg) |
| `stacked` | `label`, `y:[...]`, `pct:true` để chuẩn hoá 100% |
| `progress` | `label`, `value` (%), `thresholds:[đỏ<a, vàng<b]`, `reverse:true` (càng cao càng xấu), `neutral` |
| `funnel` | `label`, `value` (các bước theo thứ tự) |
| `table` | `columns:[{col,label,fmt,bar:true,status:fn(row)→['good'|'warn'|'crit'|'info','chữ'],title:'COT_TOOLTIP'}]`, `rank`, `limit` |

Icon: refresh print grid info table download bulb users user cap book money wallet alert check clock cal class chart award home file login exam star bed flask back.

## Thêm / sửa một mảng

1. Viết SQL khối (bind `:p_hocky :p_namhoc :p_donvi :p_he :p_tungay :p_denngay :p_nguoidung :p_thamso`, NULL = mặc định),
   mỗi khối 1 file `<KHỐI>.sql`.
2. Sinh package: `python gen_pkg.py <MẢNG> <thư mục khối>` → `sql/20_AICREATE_DB_<MẢNG>.sql` + `21_..._body.sql`; biên dịch (chỉ package AICREATE_*).
3. Khai báo `dashboards/<KEY>.js`; thêm mã vai trò vào `ROLE` trong `aidb-boot.js`.
4. Kiểm tra: `node kiemtra.js <KEY>` (gọi thật từng khối, báo cột thiếu / lỗi / rỗng).
5. Tăng `?v=` trong khối nạp ở `systemextend.js` khi đổi `aidb-boot.js`; đổi `V` trong `aidb-boot.js` khi đổi `aidb.js`/`aidb.css`/trang.

Tải dữ liệu: các khối gọi song song tối đa 6 truy vấn (theo thứ tự trên trang); khối trùng tham số (1 khối dùng cho bảng + biểu đồ) chỉ gọi 1 lần.
Tải dần: mục đầu tiên tải ngay, các mục khác chỉ truy vấn khi cuộn tới gần (700px); nút In / PDF nạp nốt rồi mới in. Tắt cho 1 trang: `lazy: false` trong spec.
Khối kpis: `subtitle` / `subtitleFn(rows, fmt)` / `insight(rows, fmt, filters)` → 1 dòng giải thích dưới hàng ô; `empty` khi 0 dòng.
`tone` của ô chỉ số có thể là hàm `(row) → [nền, chữ]` (vd chỉ tô cam khi có cảnh báo). `empty` có thể là hàm `(filters, filterText) → chuỗi` (filterText.HOCKY = tên học kỳ đang chọn).

## Quay lại dashboard (2026-12-12)
Menu trái có mục "Tổng quan" ngay dưới "Trang chủ" (index.aspx: `#sidebar-menu`, theo dõi bằng MutationObserver vì menu dựng lại mỗi lần đổi vai trò; indexi.aspx: `#menu_vertical`, link về index.aspx). Bấm khi đang mở chức năng: ẩn nội dung chức năng (`data-aidb-an`), bỏ hash, hiện dashboard; mở chức năng khác thì `initMain` trả lại. Nút "Danh sách vai trò" khi đã mở chức năng → giống bấm logo (về trang chủ).

## Ô chọn bộ lọc (2026-12-12)
`enhanceSelect(sel)` (AIDB.enhanceSelect) thay giao diện select mặc định: giữ `<select>` gốc ẩn làm nguồn giá trị/`change` (nên `emptyText`, bộ lọc cũ không đổi), vẽ nút + danh sách riêng gắn vào `body`. Nhãn trạng thái lấy từ `(...)` cuối tên (đang học = xanh lá, đăng ký = xanh dương, hè = vàng; dài > 16 ký tự thành dòng phụ); mã học kỳ `2026_2027_1` có dòng phụ "Học kỳ 1 · năm học 2026–2027" và gom nhóm theo năm học khi ≥ 3 mục; > 8 mục có ô tìm nhanh (không dấu); bàn phím ↑ ↓ Enter Esc.

## Bảng và xuất Excel (2026-12-12)
- Bảng (`viz: 'table'` và "Xem dạng bảng"): ô tìm trong bảng (không dấu, ưu tiên khớp cả cụm), bấm tiêu đề cột để sắp xếp (▲▼, `aria-sort`), số dòng/trang (10/20/50/100/Tất cả + `limit` của khối), phân trang đầu/trước/số trang/…/sau/cuối, "Đến trang" khi > 7 trang. Trạng thái giữ trong `b.__tbl` khi vẽ lại cùng dữ liệu. Vừa 1 trang mặc định thì không hiện phân trang.
- Xuất Excel: tự dựng .xlsx (`AIDB.XL`, zip không nén + CRC32, không cần thư viện). Nút tải ở mỗi khối = 1 trang tính; nút "Xuất Excel" trên băng tiêu đề = cả trang (nạp nốt các mục chưa cuộn tới, trang "Tổng quan" gồm mọi ô chỉ số: giá trị, kỳ trước, ghi chú, cách tính; mỗi khối 1 trang tính). Mỗi trang tính: tiêu đề, phạm vi lọc, giờ xuất, dòng tiêu đề nền xanh đậm, định dạng số theo cột (số nguyên, thập phân, %, tiền "(đồng)"), dòng xen màu, cố định dòng tiêu đề, bộ lọc cột, in ngang vừa bề ngang, chân trang số trang. Cột kỹ thuật chưa đặt tên bị bỏ; cột nhóm đặt tên theo "… theo X" của tiêu đề khối.
- Biểu đồ trong Excel (2026-12-12): mỗi trang tính của khối biểu đồ có biểu đồ Excel thật (DrawingML, sửa được trong Excel) đặt bên phải bảng số, tham chiếu chính các ô: bar → cột, hbar/progress/funnel → thanh ngang có nhãn số (progress tô màu trạng thái, funnel màu bậc), stacked → thanh chồng (pct → chồng 100%), line/area → đường/vùng, donut/seg ≤ 8 phần → vòng tròn (lát < 4% ẩn nhãn). Tiền: trục "tr"/"tỷ". Bảng và ô số không có biểu đồ. Lưu ý: biểu đồ vòng tròn KHÔNG được có `dLblPos`/`showLeaderLines` — Excel báo hỏng file. Đã mở thử cả 12 trang bằng Excel 16 (COM).

## Ô chỉ số (2026-12-12)
- Ô KPI 3 phần: đầu (biểu tượng + tên, tối đa 2 dòng), thân `.aidb-kpi-b` (số chính + thanh đo, căn giữa cả ngang lẫn dọc), chân `.aidb-kpi-f` (dải kẻ trên; dòng so với kỳ trước `.aidb-kpi-d` + ghi chú `.aidb-kpi-s` tối đa 3 dòng, đủ chữ ở tooltip). Chân ô luôn có và cao tối thiểu 58px để số các ô cùng hàng thẳng nhau; màn hẹp bỏ chiều cao tối thiểu.

## Hiệu ứng đang tải (2026-12-12)
- Lần đầu: khung chờ có hình giống thật (ô chỉ số: biểu tượng, tên, số, chân ô; biểu đồ cột / thanh ngang / bảng) với ánh sáng quét.
- Đổi bộ lọc / Làm mới: khối đã có số mờ đi + vòng xoay giữa khối; ô chỉ số mờ + ánh sáng quét; chip trên băng tiêu đề đổi thành "Đang tải dữ liệu… x/y mục" có vòng xoay, xong thì về "cập nhật hh:mm"; thanh tiến độ mảnh `.aidb-tai` dính trên cùng khi cuộn; biểu tượng nút Làm mới quay. Đếm mục theo lượt tải (`_tong`/`_xong`, đặt lại ở `loadAll`).

## Đi sâu, mở màn xử lý, việc cần xử lý, nhớ bộ lọc (2026-12-12)
- **Việc cần xử lý** (đầu trang): khai `viec: [...]` trong spec (cùng cấp `key`). Mỗi mục `{ khoi, col | tinh(r) | dem | gop:'sum', label, muc:'do'|'vang'|fn, fmt, sub, an(r), den: khối chi tiết để cuộn tới, link }`; chỉ hiện mục > 0, đỏ trước. Không có mục nào → "Không có việc tồn đọng". Có ở 11 trang (trừ NGUOIHOC).
- **Mở màn xử lý**: `link` = DUONGDANFILE của chức năng (vd `/modules/kehoachdangky/html/donlop.html`) hoặc mảng thay thế; tra trong `edu.system.dtChucNang` (menu của vai trò đang chọn), có thì bấm đúng mục menu `#chucnang<ID>`, không có thì không hiện nút. Dùng được cho ô chỉ số (`item.link`) và khối (`b.link`).
- **Bấm khoa để lọc**: thanh / dòng biểu đồ (bar, hbar, stacked, progress) và dòng bảng (cột đầu) có tên khớp ô "Khoa / đơn vị" → bấm để lọc cả trang, bấm lại để bỏ lọc. `b.drill = false` để tắt, `b.drillCol` đổi cột khớp.
- **Nhớ bộ lọc**: sessionStorage `aidb.f.<KEY>.<vai trò>` (trong phiên trình duyệt; đóng tab thì về mặc định).
- **Lưu tạm kết quả**: sessionStorage `aidb.c.*` 5 phút, khối > 400 KB không lưu; dải trên tiêu đề ghi "Dữ liệu lưu tạm lúc …"; nút Làm mới bỏ qua bản lưu tạm.
- Thời gian truy vấn (đo 12-12, gồm ~0,4 s mạng): chậm nhất CTSV.CC_SV_VANGNHIEU 4,6 s, CTSV.CC_THEOKHOA 4,2 s, HETHONG.GIAODICH_SO 4,1 s, CTSV.CC_KPI 4,0 s, CTSV.CC_LOPHP_CANHBAO 3,8 s, KETQUA.TIENDO_THEO_KHOA 3,5 s; còn lại phần lớn < 2 s.
- **Tối ưu chuyên cần (12-12, đã biên dịch Đông Á):** CC_KPI / CC_LOPHP_CANHBAO / CC_SV_VANGNHIEU / CC_THEOKHOA dùng chung một CTE `b` (gộp điểm danh theo SV + nhóm lớp HP + CTĐT, `result_cache parallel(4)`, học kỳ/ngày truyền qua biến v_nam/v_ky/v_den) → 3,6–4,6 s còn 0,5–1,2 s (lần đầu sau khi bảng điểm danh đổi ~1,5–2,9 s); CC_THEOTUAN chỉ `parallel(4)` (~2,2–2,8 s) vì thử result_cache ở khối này ra thiếu tuần khi đọc lại. Kết quả 5 khối × 3 bộ lọc (toàn trường / Khoa Dược / học kỳ khác) giống hệt bản cũ.
- **Tối ưu HETHONG (12-12, đã biên dịch Đông Á):** GIAODICH_SO mỗi bảng nhật ký đọc 1 lần cho cả kỳ này + kỳ trước (đếm có điều kiện) thay vì 3 câu con, chỉ định chỉ mục GHICHU (nhập điểm) / HANHDONG_ID (xác nhận) vì ngày lấy từ CTE khiến Oracle chọn sai → 4,2 s còn 2,1 s; KPI_SUDUNG / TAIKHOAN_THEOLOAI: chỉ mục NGAYTAO cho đăng ký học + đọc song song nhật ký điểm danh → 3,5 s còn ~2,9 s. Phần còn lại là đọc thật 4 bảng nhật ký 0,3–1,2 triệu dòng; muốn nhanh nữa phải thêm chỉ mục ghép (ngày, người tạo) — DDL trên bảng hệ thống, phải hỏi anh.
- **Tối ưu KETQUA (12-12, đã biên dịch Đông Á):** `PhuDiemKy` (RESULT_CACHE, nhưng bị xóa mỗi khi bảng điểm đổi — mùa nhập điểm gần như liên tục) và CTE `tk` ở TIENDO_NHAPDIEM / TIENDO_THEO_KHOA thêm `materialize` để Oracle không dò chỉ mục lặp 100 nghìn lần → MaKyTienDo 3,9 s còn 1,4 s, 2 khối tiến độ 3,2–4 s còn ~1,5 s. XUHUONG_DAT_HP ~2,5 s (gộp 660 nghìn dòng điểm 6 kỳ, chạy song song không nhanh hơn). So 15 khối KETQUA × 3 bộ lọc và 3 khối HETHONG × 2 bộ lọc với bản cũ: giống hệt.
- **Chỉ mục nhật ký (12-12, anh duyệt, đã tạo trên Đông Á):** 4 chỉ mục `AICREATE_IX_*` (lệnh + hoàn tác: `DeployTam/DongA-20261211-dashboard/chimuc-nhatky-20261212.sql`). Câu SQL HETHONG viết đúng biểu thức chỉ mục: nhập điểm `case when n.ghichu in (...) then n.ngaytao/nguoitao_id end`, đăng nhập `case when l.hoatdong = 'LOGINSUCESS' then l.thoigian/nguoidung_id end`, điểm danh / đăng ký học `nvl2(err, 1, 0) = 0` thay `err is null`. Sửa lại câu thì giữ nguyên biểu thức, không thì Oracle bỏ chỉ mục. KPI_SUDUNG 3,0→1,0 s, TAIKHOAN_THEOLOAI 2,9→1,1, CB_THEODONVI 4,6→1,9, GV_DUNGLOP 2,1→0,8, GIAODICH_SO ~1,2–1,7 s.
