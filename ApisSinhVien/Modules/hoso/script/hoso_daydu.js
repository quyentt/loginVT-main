/*----------------------------------------------
--Author: Claude
--Date of created: 01/12/2026
--Discription: Màn "Quản lý đa ngành / nhiều QHHT" (DaQHHT) - modal "Hồ sơ sinh viên":
--  thêm mục "Thông tin đầy đủ" (chỉ xem) gồm đủ các trường như file THÔNG TIN SINH VIÊN:
--  cá nhân, CCCD, hộ khẩu, xét tuyển, bố, mẹ, trúng tuyển, lớp hiện tại.
--  API: SV_AICreate_XuatHoSo_MH = AICREATE_XUAT_HOSOSV.LayTT_HoSoDayDu (chỉ đọc).
--  Ưu tiên dữ liệu đã sửa ở form "Chỉnh sửa - Hồ sơ đề xuất" > định danh mới > QLSV > file đã nạp.
--  Không sửa DaQHHT.js; API không có (trường khác) thì ẩn mục, không báo lỗi.
----------------------------------------------*/
(function () {
    if (window.HoSoDayDu) return;
    var ACTION = 'SV_AICreate_XuatHoSo_MH/DSA4FRUeCS4SLgUgOAU0';
    var FUNC = 'AICREATE_XUAT_HOSOSV.LayTT_HoSoDayDu';

    var NHOM = [
        ['Thông tin cá nhân', 'fa-user', [['HODEM', 'Họ đệm'], ['TEN', 'Tên'], ['MASO', 'Mã sinh viên'], ['NGAYSINH', 'Ngày sinh'], ['GIOITINH', 'Giới tính'],
            ['DANTOC', 'Dân tộc'], ['TONGIAO', 'Tôn giáo'], ['QUOCTICH', 'Quốc tịch'], ['DIENTHOAI', 'Điện thoại'], ['EMAIL', 'Email'], ['NOISINH', 'Nơi sinh']]],
        ['Số CCCD / Hộ chiếu', 'fa-id-card', [['CCCD', 'Số CCCD/Hộ chiếu'], ['CCCD_NGAYCAP', 'Ngày cấp'], ['CCCD_NOICAP', 'Nơi cấp']]],
        ['Hộ khẩu thường trú', 'fa-house', [['HK_TINH', 'Tỉnh/thành phố'], ['HK_XA', 'Xã/Phường'], ['HK_CHITIET', 'Số nhà/Thôn/Xóm']]],
        ['Thông tin xét tuyển', 'fa-graduation-cap', [['PT_XETTUYEN', 'Phương thức xét tuyển'], ['DOITUONG_TUYENSINH', 'Đối tượng tuyển sinh'],
            ['DOITUONG_UUTIEN', 'Đối tượng ưu tiên'], ['KHUVUC_UUTIEN', 'Khu vực ưu tiên'], ['MATINH_LOP12', 'Mã tỉnh lớp 12'], ['MATRUONG_LOP12', 'Mã trường lớp 12'],
            ['TENTRUONG_LOP12', 'Tên trường lớp 12'], ['HOCLUC_LOP12', 'Học lực lớp 12'], ['HANHKIEM_LOP12', 'Hạnh kiểm lớp 12'], ['NAM_TOTNGHIEP', 'Năm tốt nghiệp'],
            ['TOHOP_TRUNGTUYEN', 'Tổ hợp môn trúng tuyển'], ['DIEM_MON1', 'Điểm môn 1', 1], ['DIEM_MON2', 'Điểm môn 2', 1], ['DIEM_MON3', 'Điểm môn 3', 1],
            ['DIEM_UT_KHUVUC', 'Điểm ưu tiên khu vực', 1], ['DIEM_UT_DOITUONG', 'Điểm ưu tiên đối tượng', 1], ['TONG_DIEM_XT', 'Tổng điểm xét tuyển', 1]]],
        ['Thông tin về Bố', 'fa-person', [['BO_HOTEN', 'Họ và tên'], ['BO_NAMSINH', 'Năm sinh'], ['BO_DIENTHOAI', 'Số điện thoại'], ['BO_NOIO', 'Nơi ở hiện nay']]],
        ['Thông tin về Mẹ', 'fa-person-dress', [['ME_HOTEN', 'Họ và tên'], ['ME_NAMSINH', 'Năm sinh'], ['ME_DIENTHOAI', 'Số điện thoại'], ['ME_NOIO', 'Nơi ở hiện nay']]],
        ['Thông tin trúng tuyển & lớp', 'fa-file-certificate', [['SOQD_TRUNGTUYEN', 'Số quyết định trúng tuyển'], ['NGAY_QD_TRUNGTUYEN', 'Ngày ban hành QĐ'],
            ['LOP_QUANLY', 'Lớp hiện tại'], ['KHOA_DAOTAO', 'Khóa đào tạo'], ['HE_DAOTAO', 'Hệ đào tạo']]]
    ];

    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function so(v) { var s = String(v == null ? '' : v).trim(); return /^-?\./.test(s) ? s.replace('.', '0.') : s; }

    var Z = {
        strPerson_Id: '',
        css: function () {
            if (document.getElementById('hsdd_css')) return;
            var s = document.createElement('style');
            s.id = 'hsdd_css';
            s.textContent = ''
                + '#zoneHoSoDayDu .hsdd-note{margin:0 0 12px;padding:9px 12px;border-radius:8px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:13px}'
                + '#zoneHoSoDayDu .hsdd-note.is-err{background:#fef2f2;border-color:#fecaca;color:#991b1b}'
                + '#zoneHoSoDayDu .hsdd-group{margin-bottom:14px}'
                + '#zoneHoSoDayDu .hsdd-gtitle{font-weight:600;color:#1e3a8a;font-size:14px;margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:8px}'
                + '#zoneHoSoDayDu .hsdd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px 18px}'
                + '#zoneHoSoDayDu .hsdd-item{min-width:0}'
                + '#zoneHoSoDayDu .hsdd-lbl{font-size:12px;color:#64748b;margin-bottom:2px}'
                + '#zoneHoSoDayDu .hsdd-val{font-size:14px;color:#0f172a;font-weight:500;word-break:break-word;min-height:20px}'
                + '#zoneHoSoDayDu .hsdd-val.is-empty{color:#cbd5e1;font-weight:400}'
                + '#zoneHoSoDayDu .hsdd-loading{color:#64748b;padding:18px 0;text-align:center}';
            document.head.appendChild(s);
        },
        // Chèn khung ngay sau cột "Danh sách QHHT" (chiếm hết chiều ngang)
        ganKhung: function () {
            if (document.getElementById('zoneHoSoDayDu')) return true;
            var anchor = document.getElementById('zoneListQHHT');
            if (!anchor) return false;
            var col = $(anchor).closest('.col-12');
            if (!col.length) return false;
            Z.css();
            col.after(
                '<div class="col-12 mb-15" id="colHoSoDayDu"><div class="box box-solid box-shadow pd0">'
                + '<div class="box-header with-border"><h3 class="box-title color-blue"><i class="fa-light fa-rectangle-list mr-5"></i> Thông tin đầy đủ của sinh viên</h3></div>'
                + '<div class="pd20" id="zoneHoSoDayDu"></div></div></div>');
            return true;
        },
        layPersonId: function () {
            var dq = window.main_doc && window.main_doc.DaQHHT;
            var a = dq && dq.aSinhVien;
            var id = a ? (a.CORE_PERSON_ID || a.PERSON_ID || '') : '';
            return /^[A-Za-z0-9]{32}$/.test(id) ? id : '';
        },
        nap: function () {
            if (!Z.ganKhung()) return;
            var pid = Z.layPersonId();
            var $z = $('#zoneHoSoDayDu');
            if (!pid) { $('#colHoSoDayDu').hide(); return; }
            $('#colHoSoDayDu').show();
            Z.strPerson_Id = pid;
            $z.html('<div class="hsdd-loading"><i class="fa fa-spinner fa-spin"></i> Đang tải thông tin...</div>');
            edu.system.makeRequest({
                success: function (data) {
                    if (pid !== Z.strPerson_Id) return;
                    if (!data.Success) { $z.html('<div class="hsdd-note is-err">Không lấy được thông tin: ' + esc(data.Message) + '</div>'); return; }
                    Z.hienThi((data.Data && data.Data[0]) || {});
                },
                error: function (er) {
                    // Trường chưa cập nhật API này -> ẩn mục, không làm phiền người dùng
                    if (er && (er.status === 404 || er.status === 405)) { $('#colHoSoDayDu').hide(); return; }
                    $z.html('<div class="hsdd-note is-err">Không lấy được thông tin (lỗi kết nối).</div>');
                },
                type: 'POST',
                action: ACTION,
                contentType: true,
                data: { 'action': ACTION, 'func': FUNC, 'iM': edu.system.iM, 'strPerson_Id': pid, 'strNguoiThucHien_Id': edu.system.userId },
                fakedb: []
            }, false, false, false, null);
        },
        hienThi: function (r) {
            var h = '';
            if (r.CO_DULIEU_FILE == 1)
                h += '<div class="hsdd-note">Một số trường chưa có trong hồ sơ được lấy từ <b>file danh sách sinh viên đã nạp</b>. Sửa ở form <b>Chỉnh sửa - Hồ sơ đề xuất</b> (tab Xét tuyển &amp; Gia đình) để ghi vào hồ sơ.</div>';
            NHOM.forEach(function (g) {
                h += '<div class="hsdd-group"><div class="hsdd-gtitle"><i class="fa-light ' + g[1] + '"></i> ' + esc(g[0]) + '</div><div class="hsdd-grid">';
                g[2].forEach(function (f) {
                    var v = r[f[0]];
                    if (f[2]) v = so(v);
                    var trong = v == null || String(v).trim() === '';
                    h += '<div class="hsdd-item"><div class="hsdd-lbl">' + esc(f[1]) + '</div><div class="hsdd-val' + (trong ? ' is-empty' : '') + '">' + (trong ? '—' : esc(v)) + '</div></div>';
                });
                h += '</div></div>';
            });
            $('#zoneHoSoDayDu').html(h);
        }
    };

    // Mở modal "Hồ sơ sinh viên" -> nạp lại theo sinh viên vừa chọn
    // (Bootstrap 5 có thể phát sự kiện 2 lần khi trang có jQuery -> bỏ lần trùng trong 800ms)
    var lanCuoi = 0;
    function khiMo() {
        if (Date.now() - lanCuoi < 800) return;
        lanCuoi = Date.now();
        Z.nap();
    }
    document.addEventListener('shown.bs.modal', function (e) {
        if (e.target && e.target.id === 'modal_HoSoSinhVien') khiMo();
    }, true);
    $(document).on('shown.bs.modal', '#modal_HoSoSinhVien', khiMo);

    window.HoSoDayDu = Z;
})();
