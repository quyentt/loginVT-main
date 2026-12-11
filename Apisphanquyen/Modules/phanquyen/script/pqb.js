/*----------------------------------------------
--Tiện ích dùng chung cho các màn BẢN NGHIỆP VỤ (bản B, 12/2026) của module Phân quyền dữ liệu.
--Nạp SAU pqcommon.js, TRƯỚC script của từng màn:
--    <script src="modules/phanquyen/script/pqcommon.js?v=..."></script>
--    <script src="modules/phanquyen/script/pqb.js?v=..."></script>
--Hàm backend: PKG_CORE_QUANTRI_05.* (CMS_QuanTri05_MH/<mã>) + AICREATE_PQDL_HIENTHI (tra tên người dùng theo ID).
--Quy ước hiển thị (sheet B0): không hiện mã kỹ thuật; ✓ Cho phép (xanh) / ⊘ Chặn (đỏ) luôn kèm chữ;
--  4 nhãn nguồn: Theo chức vụ / Theo nhóm / Cấp riêng / Tự động; ngày dd/mm/yyyy.
--Giá trị OUT của hàm (ToanTruong, KetQua|DangKhoa|DaBatLoc, MaThaoTac|SoDong, NewId, SoLuong) nằm ở data.Id, nối bằng '|'.
----------------------------------------------*/
var PQB = {
    API: {
        QUYEN_ND: { action: 'CMS_QuanTri05_MH/DSA4BRIQNDgkLw8mNC4oBTQvJgPP', func: 'PKG_CORE_QUANTRI_05.LayDSQuyenNguoiDung' },
        DOITUONG_QT: { action: 'CMS_QuanTri05_MH/DSA4BRIFLigVNC4vJhA0IC8VMygP', func: 'PKG_CORE_QUANTRI_05.LayDSDoiTuongQuanTri' },
        GIAITHICH: { action: 'CMS_QuanTri05_MH/BiggKBUpKCIpEDQ4JC8P', func: 'PKG_CORE_QUANTRI_05.GiaiThichQuyen' },
        NHATKY: { action: 'CMS_QuanTri05_MH/DSA4BRIPKSA1CjgP', func: 'PKG_CORE_QUANTRI_05.LayDSNhatKy' },
        CN_APDUNG: { action: 'CMS_QuanTri05_MH/DSA4BRICKTQiDyAvJgAxBTQvJgPP', func: 'PKG_CORE_QUANTRI_05.LayDSChucNangApDung' },
        MAU_DONGBO: { action: 'CMS_QuanTri05_MH/DSA4BRIMIDQFLi8mAy4P', func: 'PKG_CORE_QUANTRI_05.LayDSMauDongBo' },
        AI_CO_QUYEN: { action: 'CMS_QuanTri05_MH/DSA4BRIAKAIuEDQ4JC8P', func: 'PKG_CORE_QUANTRI_05.LayDSAiCoQuyen' },
        TONGQUAN: { action: 'CMS_QuanTri05_MH/DSA4FS4vJhA0IC8P', func: 'PKG_CORE_QUANTRI_05.LayTongQuan' },
        DIEUHUONG: { action: 'CMS_QuanTri05_MH/DSA4BRIFKCQ0CTQuLyYP', func: 'PKG_CORE_QUANTRI_05.LayDSDieuHuong' },
        NGUOI_QT: { action: 'CMS_QuanTri05_MH/DSA4BRIPJjQuKBA0IC8VMygP', func: 'PKG_CORE_QUANTRI_05.LayDSNguoiQuanTri' },
        DEM_PHU: { action: 'CMS_QuanTri05_MH/BSQsBS4oFTQuLyYRKTQP', func: 'PKG_CORE_QUANTRI_05.DemDoiTuongPhu' },
        LUU: { action: 'CMS_QuanTri05_MH/DTQ0DykoJDQFLi8m', func: 'PKG_CORE_QUANTRI_05.LuuNhieuDong' },
        BATLOC: { action: 'CMS_QuanTri05_MH/AyA1DS4iAik0Ig8gLyYP', func: 'PKG_CORE_QUANTRI_05.BatLocChucNang' },
        KHOA: { action: 'CMS_QuanTri05_MH/CikuIA8mNC4oBTQvJgPP', func: 'PKG_CORE_QUANTRI_05.KhoaNguoiDung' },
        MOKHOA: { action: 'CMS_QuanTri05_MH/DC4KKS4gDyY0LigFNC8m', func: 'PKG_CORE_QUANTRI_05.MoKhoaNguoiDung' },
        GAN_VT: { action: 'CMS_QuanTri05_MH/BiAvFyAoFTMuFSkkLgwgNAPP', func: 'PKG_CORE_QUANTRI_05.GanVaiTroTheoMau' },
        HOANTAC: { action: 'CMS_QuanTri05_MH/CS4gLxUgIhUpIC4VICIP', func: 'PKG_CORE_QUANTRI_04.HoanTacThaoTac' },
        GIAHAN: { action: 'CMS_QuanTri05_MH/BiggCSAvEDQ4JC8P', func: 'PKG_CORE_QUANTRI_04.GiaHanQuyen' },
        KHOITAO_QT: { action: 'CMS_QuanTri05_MH/CikuKBUgLhA0IC8VMygP', func: 'PKG_CORE_QUANTRI_04.KhoiTaoQuanTri' },
        KHAI_QT: { action: 'CMS_QuanTri05_MH/CikgKAIpNCIPIC8mEDQgLxUzKAPP', func: 'PKG_CORE_QUANTRI_05.KhaiChucNangQuanTri' },
        TEN_ND: { action: 'CMS_AICreate_PQDLHienThi_MH/DSA4BRIPJjQuKAU0LyYVKSQuCCUP', func: 'AICREATE_PQDL_HIENTHI.LayDSNguoiDungTheoId' }
    },

    // Gọi 1 hàm, chuẩn hóa lỗi: fnOk(dsDong, data) khi thành công; lỗi → fnErr(câu tiếng Việt) hoặc hộp thông báo
    goi: function (api, params, fnOk, fnErr) {
        var bao = function (s) { if (fnErr) fnErr(s); else edu.system.afterComfirm({ title: "", content: PQ.esc(s), code: "w" }); };
        PQ.call(api, $.extend({ 'strNguoiThucHien_Id': edu.system.userId }, params || {}), function (data) {
            if (data && data.Success) { fnOk(data.Data || [], data); return; }
            bao(PQB.loi(data ? data.Message : ''));
        }, function (er) { bao(PQB.loi(PQ.msgLoi(er))); });
    },
    // Giá trị OUT thứ i (0-based) từ data.Id 'a|b|c'
    out: function (data, i) {
        var a = String((data && data.Id) || '').split('|');
        return a.length > i ? a[i] : '';
    },

    // Mã lỗi CSDL (sheet B4.2) → câu cho người dùng; câu gốc ghi console
    loi: function (msg) {
        var s = String(msg || '');
        if (window.console && s) console.warn('[pqb] lỗi gốc:', s);
        if (!s) return 'Không lưu được, chưa có thay đổi nào. Thử lại hoặc báo bộ phận kỹ thuật.';
        var m = /ORA-(20\d{3}):\s*([^\n]*)/.exec(s), ma = m ? '-' + m[1] : '', noi = m ? m[2] : s;
        noi = noi.replace(/ORA-\d{5}:.*$/, '').trim();
        switch (ma) {
            case '-20121': return 'Phân hệ này chưa được khai "Phân quyền dữ liệu" — cần khai ở màn Phân hệ & quản trị trước.';
            case '-20124': return 'Bạn không được phân quyền trên dữ liệu này — ngoài phạm vi được giao.';
            case '-20125':
            case '-20126': return 'Thao tác này chỉ người phân quyền toàn trường được làm.';
            case '-20128': return PQB.dichDong(noi);
        }
        if (/^Dong \d+/i.test(noi)) return PQB.dichDong(noi);
        return ma ? noi : 'Không thực hiện được: ' + s;
    },
    dichDong: function (s) {
        return String(s).replace(/^Dong (\d+)/i, 'Dòng $1')
            .replace('Ly do la bat buoc (luu vao nhat ky)', 'Vui lòng nhập lý do. Lý do được lưu vào nhật ký để đối chiếu sau này.')
            .replace('ngay sai dinh dang (yyyy-mm-dd)', 'ngày sai định dạng')
            .replace('Khong co dong nao de luu', 'Chưa có thay đổi nào để lưu.');
    },

    // ===== Nhãn hiển thị =====
    HANHDONG: { XEM: 'Xem', THEM: 'Thêm', SUA: 'Sửa', XOA: 'Xóa', THEM_HOPDONG: 'Thêm hợp đồng', CHAMDUT_HOPDONG: 'Chấm dứt hợp đồng', CHUYENPHONG: 'Chuyển phòng', XEPPHONG: 'Xếp phòng' },
    tenHanhDong: function (ma) {
        if (!ma) return 'Xem';
        return PQB.HANHDONG[String(ma).toUpperCase()] || ma;
    },
    hieuLucHtml: function (v) {
        return String(v).toUpperCase() === 'DENY'
            ? '<span class="pqb-hl pqb-deny">⊘ Chặn</span>'
            : '<span class="pqb-hl pqb-allow">✓ Cho phép</span>';
    },
    // nguồn: CANHAN/NGUOIDUNG/UYQUYEN → Cấp riêng; VAITRO → Theo nhóm; CHUCVU → Theo chức vụ; TUDONG/TUSINH/DONGBO → Tự động
    loaiNguon: function (v) {
        var s = String(v || '').toUpperCase();
        if (s === 'CANHAN' || s === 'NGUOIDUNG' || s === 'UYQUYEN') return 'CAPRIENG';
        if (s === 'VAITRO' || s === 'NHOM') return 'NHOM';
        if (s === 'CHUCVU') return 'CHUCVU';
        if (s === 'TUDONG' || s === 'TUSINH' || s === 'DONGBO' || s === 'KENH4') return 'TUDONG';
        return s;
    },
    nguonHtml: function (v, strTenNhom) {
        var k = PQB.loaiNguon(v);
        var t = { CAPRIENG: ['Cấp riêng', 'pqb-n-rieng', 'fa-user'], NHOM: ['Theo nhóm', 'pqb-n-nhom', 'fa-users'], CHUCVU: ['Theo chức vụ', 'pqb-n-cv', 'fa-id-badge'], TUDONG: ['Tự động', 'pqb-n-td', 'fa-refresh'] }[k] || [v || '—', 'pqb-n-td', 'fa-circle-o'];
        return '<span class="pqb-nguon ' + t[1] + '"><i class="fa ' + t[2] + '"></i> ' + PQ.esc(t[0]) + (strTenNhom ? ': ' + PQ.esc(strTenNhom) : '') + '</span>';
    },

    // ===== Tên người dùng theo ID (cache trong phiên) =====
    cacheND: {},
    // ids: mảng ID; fnDone() gọi khi đã có tên trong PQB.cacheND (lỗi thì vẫn gọi, bảng hiện "Người dùng (không rõ tên)")
    napTenND: function (ids, fnDone) {
        var can = [], seen = {};
        $.each(ids || [], function (i, id) {
            id = $.trim(String(id || ''));
            if (id && !seen[id] && !PQB.cacheND[id]) { seen[id] = 1; can.push(id); }
        });
        if (!can.length) { fnDone(); return; }
        var lo = [], i;
        for (i = 0; i < can.length; i += 200) lo.push(can.slice(i, i + 200));
        var con = lo.length;
        $.each(lo, function (j, ds) {
            PQB.goi(PQB.API.TEN_ND, { 'strDsId': ds.join(',') }, function (dt) {
                $.each(dt, function (k, r) {
                    PQB.cacheND[$.trim(PQ.g(r, 'ID'))] = { TEN: PQ.g(r, 'TENDAYDU'), TK: PQ.g(r, 'TAIKHOAN'), EMAIL: PQ.g(r, 'EMAIL') };
                });
                if (--con === 0) fnDone();
            }, function () { if (--con === 0) fnDone(); });
        });
    },
    tenND: function (id) {
        var o = PQB.cacheND[$.trim(String(id || ''))];
        if (!o) return id ? 'Người dùng (không rõ tên)' : '';
        return PQ.nhanNguoiDung(o.TEN, o.TK, id);
    },
    tenNDHtml: function (id) {
        var o = PQB.cacheND[$.trim(String(id || ''))];
        if (!o) return id ? '<span class="pq-sub" title="' + PQ.esc(id) + '">Người dùng (không rõ tên)</span>' : '';
        return PQ.esc(o.TEN || o.TK) + (o.TEN && o.TK ? ' <span class="pq-sub">(' + PQ.esc(o.TK) + ')</span>' : '');
    },

    // ===== Tên đối tượng theo loại + ID (dùng danh sách chuẩn của pqcommon, cache theo loại) =====
    mapLoai: {},          // mã loại → tên loại
    mapDT: {},            // 'LOAI|ID' → tên
    // dsCap: mảng [loại, id]; nạp danh sách của từng loại có trong dsCap (1 lần) rồi gọi fnDone
    napTenDoiTuong: function (dsCap, fnDone) {
        var loai = {};
        $.each(dsCap || [], function (i, c) {
            var k = String(c[0] || '').toUpperCase();
            if (k && PQ.nguonDoiTuong(k) && !PQ.cacheDoiTuong[k]) loai[k] = 1;
        });
        var ds = $.map(loai, function (v, k) { return k; });
        var xong = function () {
            $.each(PQ.cacheDoiTuong, function (k, rows) {
                $.each(rows || [], function (i, r) { PQB.mapDT[k + '|' + r.ID] = r.TEN + (r.MA && r.MA !== r.TEN ? ' (' + r.MA + ')' : ''); });
            });
            fnDone();
        };
        if (!ds.length) { xong(); return; }
        var con = ds.length;
        var hen = setTimeout(function () { con = -1; xong(); }, 45000);   // hàm chuẩn lỗi thì không gọi lại → không chờ mãi
        $.each(ds, function (i, k) {
            try {
                PQ.nguonDoiTuong(k)(function (dt) {
                    PQ.cacheDoiTuong[k] = $.map(dt || [], function (r) { var o = PQ.cotDanhMuc(r); o.s = PQ.boDau(o.MA + ' ' + o.TEN); return [o]; });
                    if (--con === 0) { clearTimeout(hen); xong(); }
                });
            } catch (e) { if (--con === 0) { clearTimeout(hen); xong(); } }
        });
    },
    // "Lớp quản lý: K17-CNTT1"; toàn trường / không giới hạn → "Toàn trường"
    phamViHtml: function (loai, id) {
        var L = String(loai || '').toUpperCase();
        if (!L || L === 'TOANTRUONG') return '<span class="pqb-toan"><i class="fa fa-globe"></i> Toàn trường</span>';
        var tenLoai = PQB.mapLoai[L] || PQB.mapLoai[loai] || L;
        var ten = PQB.mapDT[L + '|' + id];
        return '<span class="pq-sub">' + PQ.esc(tenLoai) + ':</span> '
            + (ten ? PQ.esc(ten) : '<span class="pq-mono" title="Chưa tra được tên">' + PQ.esc(id || '—') + '</span>');
    },
    // Điều kiện bổ sung 'LOAI=ID;LOAI=ID' → "và Hệ: ..., Khóa: ..."
    dieuKienHtml: function (s) {
        if (!s) return '';
        var parts = $.map(String(s).split(/[;\n]/), function (p) {
            p = $.trim(p); if (!p) return null;
            var kv = p.split('=');
            return kv.length === 2 ? PQB.phamViHtml(kv[0], kv[1]) : PQ.esc(p);
        });
        return parts.length ? '<div class="pqb-dk">và ' + parts.join(', ') + '</div>' : '';
    },

    // dd/mm/yyyy → yyyy-mm-dd (dòng LuuNhieuDong); rỗng → ''
    iso: function (dmy) {
        var d = PQ.parseNgay(dmy);
        if (!d) return '';
        var p = function (n) { return (n < 10 ? '0' : '') + n; };
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    },
    soVN: function (n) { return Number(n || 0).toLocaleString('vi-VN'); },

    // Thẻ số liệu (dùng class pq-kpi của bản A)
    kpiHtml: function (strTone, strIco, num, strLbl, strSub) {
        return '<div class="pq-kpi ' + (strTone || '') + '"><div class="pq-kpi-ico"><i class="fa ' + strIco + '"></i></div><div>'
            + '<div class="pq-kpi-num">' + PQB.soVN(num) + '</div><div class="pq-kpi-lbl">' + PQ.esc(strLbl) + '</div>'
            + (strSub ? '<div class="pq-kpi-sub">' + PQ.esc(strSub) + '</div>' : '') + '</div></div>';
    },
    // Trạng thái rỗng / đang tải trong tbody
    dongTrong: function (iCot, strNoiDung) {
        return '<tr><td colspan="' + iCot + '" class="td-center pq-empty">' + strNoiDung + '</td></tr>';
    },
    dangTai: function (iCot) {
        return PQB.dongTrong(iCot, '<i class="fa fa-spinner fa-spin"></i> Đang tải...');
    },

    // Danh mục ứng dụng (phân hệ) → [{ID, TEN}] sắp theo tên
    napPhanHe: function (fnDone) {
        PQ.call(PQ.API.UNGDUNG_LAYDS, { 'strTuKhoa': '', 'pageIndex': 1, 'pageSize': 1000, 'dTrangThai': 1 }, function (data) {
            var dt = (data.Success && data.Data) ? data.Data : [];
            var ds = $.map(dt, function (r) { return { ID: PQ.g(r, 'ID'), TEN: PQ.g(r, 'TENUNGDUNG') || PQ.g(r, 'MAUNGDUNG') }; });
            ds.sort(function (a, b) { return String(a.TEN).localeCompare(String(b.TEN), 'vi'); });
            fnDone(ds);
        }, function () { fnDone([]); });
    },

    // Khai dữ liệu cho nút Xuất Excel (PQ.attachExport) của bảng tự vẽ: arrRender = mỗi cột sau Stt một hàm(row) → HTML/chữ
    // (kể cả cột thao tác, trả '' — cột đó bị bỏ theo tiêu đề trong omit)
    bangXuat: function (strTable, rows, arrRender) {
        PQ.bang[strTable] = { aaData: rows, aoColumns: $.map(arrRender, function (f) { return [{ mRender: function (i, r) { return f(r) || ''; } }]; }) };
    },

    // Vai trò hệ thống → [{ID, TEN}] sắp theo tên (cần ID để lấy người trong vai trò / gán quyền theo vai trò)
    napVaiTro: function (fnDone) {
        PQ.call(PQ.API.VAITRO_LAYDS, { 'strLoaiVaiTro_Id': '', 'strTuKhoa': '', 'pageIndex': 1, 'pageSize': 5000, 'dTrangThai': 1, 'strChung_VaiTro_Cha_Id': '' }, function (data) {
            var dt = (data.Success && data.Data) ? data.Data : [];
            var ds = $.map(dt, function (r) { return { ID: PQ.g(r, 'ID'), TEN: PQ.g(r, 'TENVAITRO') || PQ.g(r, 'MAVAITRO') }; });
            ds.sort(function (a, b) { return String(a.TEN).localeCompare(String(b.TEN), 'vi'); });
            fnDone(ds);
        }, function () { fnDone([]); });
    },
    // 1 dòng nhật ký (LayDSNhatKy) → câu tiếng Việt; cần napTenND / napTenDoiTuong trước
    cauNhatKy: function (r) {
        var thu = String(PQ.g(r, 'LOAI_THAOTAC')).toUpperCase() === 'THUHOI';
        var nhan = String(PQ.g(r, 'LOAI_NGUOINHAN')).toUpperCase() === 'VAITRO'
            ? 'nhóm <b>' + PQ.esc(PQ.g(r, 'NGUOINHAN_ID')) + '</b>' : '<b>' + PQB.tenNDHtml(PQ.g(r, 'NGUOINHAN_ID')) + '</b>';
        var deny = String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY';
        var dong = thu ? (deny ? 'Bỏ chặn' : 'Thu hồi quyền') : (deny ? 'Chặn' : 'Cấp quyền');
        var mau = thu ? '#b91c1c' : (deny ? '#b45309' : '#166534');
        return '<span style="font-weight:700;color:' + mau + '">' + dong + '</span> ' + (PQ.g(r, 'HANHDONG_MA') ? PQ.esc(PQB.tenHanhDong(PQ.g(r, 'HANHDONG_MA'))).toLowerCase() + ' ' : '')
            + '“' + PQ.esc(PQ.g(r, 'TENCHUCNANG') || 'chức năng đã xóa') + '” ' + (thu ? 'của ' : 'cho ') + nhan
            + ' trên ' + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID'))
            + (PQ.isTrue(PQ.g(r, 'DA_HOANTAC')) ? ' <span class="pqb-tag pqb-tag-warn">Đã hoàn tác</span>' : '');
    },
    // Mở màn khác của module bằng cách bấm mục menu tương ứng (như thẻ ở Tổng quan bản A)
    moManHinh: function (strFile) {
        // menu nằm ở #menu_vertical (indexi.aspx) hoặc #sidebar-menu (index.aspx) — tìm mọi mục menu trỏ tới file
        var $a = $('#menu_vertical, #sidebar-menu').find('a[onclick*="/phanquyen/html/' + strFile + '"]').first();
        if (!$a.length) $a = $('a[onclick*="/phanquyen/html/' + strFile + '"]').first();
        if ($a.length) $a[0].click();
        else PQB.baoLoi('Bạn chưa được gán chức năng này (không thấy trong menu).');
    },

    // Ghi chú khi chọn thao tác THÊM (sheet B1.2 / B2.3): THÊM xét ở mức chức năng, không theo đối tượng
    ghiChuThem: function (dsHanhDong, strHieuLuc) {
        if ($.inArray('THEM', dsHanhDong || []) < 0) return '';
        var h = '<div class="pqb-them-note"><i class="fa fa-info-circle"></i> Quyền <b>THÊM mới</b> xét ở mức chức năng: người nhận thêm được bản ghi mới bất kể đối tượng chọn bên dưới, vì bản ghi mới chưa thuộc khoa / lớp nào.</div>';
        if (String(strHieuLuc || '').toUpperCase() === 'DENY')
            h += '<div class="pqb-them-note pqb-them-deny"><i class="fa fa-exclamation-triangle"></i> Chặn trên đối tượng cụ thể <b>không</b> chặn quyền THÊM mới. Muốn không cho thêm, hãy thu hồi chức năng / thao tác Thêm.</div>';
        return h;
    },

    // Mở màn Kiểm tra quyền, điền sẵn người / chức năng / thao tác / dữ liệu rồi kiểm tra ngay (chuyển qua localStorage, chỉ ID)
    KEY_MO_KTQ: 'pqb_ktq_mo',
    moKiemTra: function (p) {
        try { localStorage.setItem(PQB.KEY_MO_KTQ, JSON.stringify(p || {})); } catch (e) { }
        PQB.moManHinh('kiemtraquyen.html');
    },

    // Hộp xác nhận chuẩn của hệ thống; fnCo chạy khi bấm Có
    hoi: function (strHtml, fnCo) {
        edu.system.confirm(strHtml, "q");
        $("#btnYes").off("click.pqb").on("click.pqb", function () { fnCo(); });
    },
    baoOk: function (s) { edu.system.alert(s); },

    // Hoàn tác đúng một lần lưu (mã thao tác của LuuNhieuDong). Dòng đã bị sửa sau đó giữ nguyên.
    hoanTac: function (strMa, fnSau) {
        if (!strMa) return;
        PQB.hoi('Hoàn tác lần lưu này? Các dòng quyền của lần lưu sẽ được gỡ / trả lại như trước; dòng nào đã bị sửa sau đó thì giữ nguyên.', function () {
            PQB.goi(PQB.API.HOANTAC, { 'strMaThaoTac': strMa }, function () {
                $('#pqbToast').remove();
                PQB.baoOk('Đã hoàn tác lần lưu.');
                if (fnSau) fnSau();
            });
        });
    },

    // Thông báo nhỏ góc dưới sau khi lưu, có nút Hoàn tác (tự ẩn sau 20 giây)
    toastHoanTac: function (strMa, strNoiDung, fnSau) {
        $('#pqbToast').remove();
        var $t = $('<div id="pqbToast" style="position:fixed;right:24px;bottom:24px;z-index:2000;max-width:420px;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:12px;background:#0f172a;color:#fff;box-shadow:0 12px 30px -10px rgba(15,23,42,.5);font-size:13.5px">'
            + '<i class="fa fa-check-circle" style="color:#4ade80;font-size:18px"></i><span style="flex:1">' + PQ.esc(strNoiDung) + '</span>'
            + (strMa ? '<a href="javascript:void(0)" class="pqb-toast-undo" style="color:#93c5fd;font-weight:700;white-space:nowrap">Hoàn tác</a>' : '')
            + '<a href="javascript:void(0)" class="pqb-toast-x" style="color:#94a3b8">&times;</a></div>');
        $('body').append($t);
        $t.on('click', '.pqb-toast-undo', function () { PQB.hoanTac(strMa, fnSau); });
        $t.on('click', '.pqb-toast-x', function () { $t.remove(); });
        setTimeout(function () { $t.fadeOut(400, function () { $t.remove(); }); }, 20000);
    },
    baoLoi: function (s) { edu.system.afterComfirm({ title: "", content: PQ.esc(s), code: "w" }); },

    // CSS riêng của bản B (bổ sung cho khối style chung của module)
    css: function () {
        if ($('#pqbCss').length) return;
        $('head').append('<style id="pqbCss">' + [
            '.pqb-hl{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}',
            '.pqb-allow{background:#dcfce7;color:#166534}.pqb-deny{background:#fee2e2;color:#b91c1c}',
            '.pqb-nguon{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:7px;font-size:12px;font-weight:600;white-space:nowrap}',
            '.pqb-n-rieng{background:#e0e7ff;color:#1e3a8a}.pqb-n-nhom{background:#f3e8ff;color:#6b21a8}.pqb-n-cv{background:#fef3c7;color:#92400e}.pqb-n-td{background:#e5e7eb;color:#374151}',
            '.pqb-toan{font-weight:700;color:#b45309}',
            '.pqb-dk{margin-top:3px;font-size:12px;color:#475569}',
            '.pqb-tag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:6px;font-size:11.5px;font-weight:700}',
            '.pqb-tag-new{background:#dcfce7;color:#166534}.pqb-tag-del{background:#fee2e2;color:#b91c1c}.pqb-tag-warn{background:#fde7cc;color:#92400e}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table > tbody > tr.pqb-r-new > td{background:#f0fdf4 !important}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table > tbody > tr.pqb-r-del > td{background:#fef2f2 !important;color:#94a3b8 !important;text-decoration:line-through}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table > tbody > tr.pqb-grp > td{background:#eef2ff !important;font-weight:800;color:#1e3a8a !important;text-align:left !important;padding:9px 14px !important;font-size:13px !important}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table > tbody > tr.pqb-grp > td::before{display:none !important}',
            '.aps-phanquyen table.pq-table td.pqb-left{text-align:left !important}',
            '.pqb-act{display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:center}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table td .pqb-btn{width:auto !important;height:28px !important;padding:0 10px !important;border:1px solid #dfe6f1 !important;border-radius:7px;background:#fff;font-size:12px;font-weight:600;color:#223771;white-space:nowrap}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table td .pqb-btn:hover{background:#eef2ff !important;border-color:#c7d2fe !important}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table td .pqb-btn.pqb-btn-red{color:#b91c1c}',
            '.pqb-bar{position:sticky;bottom:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin-top:14px;padding:12px 16px;border:1px solid #fcd34d;border-radius:12px;background:#fffbeb;box-shadow:0 -6px 20px -12px rgba(15,23,42,.25)}',
            '.pqb-bar .pqb-bar-txt{font-weight:700;color:#92400e}',
            '.pqb-bar input.form-control{flex:1 1 280px;min-width:220px}',
            '.pqb-banner{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px;padding:12px 16px;border-radius:10px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;font-weight:600}',
            '.pqb-banner .btn{margin-left:auto}',
            '.pqb-userhead{display:flex;align-items:center;gap:14px;margin:0 0 14px}',
            '.pqb-avatar{flex:0 0 44px;height:44px;border-radius:50%;background:#e0e7ff;color:#1e3a8a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px}',
            '.pqb-userhead .pqb-uname{font-size:17px;font-weight:800;color:#0f172a}.pqb-userhead .pqb-usub{font-size:12.5px;color:#64748b}',
            '.pqb-result{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:12px;margin:0 0 14px;font-size:16px;font-weight:800}',
            '.pqb-result i{font-size:26px}',
            '.pqb-res-ok{background:#dcfce7;color:#166534;border:1px solid #86efac}.pqb-res-no{background:#fee2e2;color:#991b1b;border:1px solid #fca5a5}',
            '.pqb-steps{margin:0;padding:0;list-style:none}',
            '.pqb-steps li{display:flex;gap:10px;align-items:flex-start;padding:9px 12px;border-bottom:1px solid #edf1f7}',
            '.pqb-steps li:last-child{border-bottom:0}',
            '.pqb-steps .pqb-st-ico{flex:0 0 22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff}',
            '.pqb-st-ok{background:#16a34a}.pqb-st-no{background:#dc2626}.pqb-st-info{background:#64748b}',
            '.pqb-tabs{display:flex;gap:6px;margin:0 0 16px;border-bottom:1px solid #e2e8f0}',
            '.pqb-tabs a{padding:9px 16px;border-bottom:3px solid transparent;font-weight:700;color:#475569;cursor:pointer}',
            '.pqb-tabs a.on{border-bottom-color:#223771;color:#223771}',
            '.pqb-sentence{line-height:1.6}.pqb-sentence b{color:#0f172a}',
            '.pqb-hint{display:block;margin-top:4px;font-size:12px;color:#64748b}',
            '.pqb-warn{display:block;margin-top:4px;font-size:12px;color:#b45309}',
            '.pqb-seg{display:inline-flex;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden}',
            '.pqb-seg label{margin:0;padding:6px 14px;cursor:pointer;font-weight:600;color:#334155;border-right:1px solid #cbd5e1}',
            '.pqb-seg label:last-child{border-right:0}',
            '.pqb-seg input{display:none}',
            '.pqb-seg input:checked+span{color:#fff}',
            '.pqb-seg label.on{background:#223771;color:#fff}',
            '.pqb-dh{margin-top:16px;border:1px dashed #cbd5e1;border-radius:12px;background:#f8fafc;padding:12px 16px}',
            '.pqb-dh-head{display:flex;align-items:center;gap:8px;font-weight:800;color:#475569;margin-bottom:4px}',
            '.pqb-dh-sub{font-size:12.5px;color:#64748b;margin-bottom:8px}',
            '.pqb-dh ul{margin:0;padding:0;list-style:none}',
            '.pqb-dh li{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:7px 0;border-top:1px solid #e2e8f0;color:#64748b}',
            '.pqb-dh li .pqb-dh-cn{min-width:220px;font-weight:600;color:#475569}',
            '.pqb-dh li .pqb-dh-dt{flex:1 1 260px}',
            '.pqb-dh li .pqb-btn-i{border:1px solid #dfe6f1;border-radius:50%;width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;color:#223771;background:#fff;cursor:pointer}',
            '.pqb-dh li .pqb-btn-i:hover{background:#eef2ff}',
            '.pqb-tag-grey{background:#e5e7eb;color:#475569}',
            '.pqb-them-note{margin-top:6px;padding:8px 12px;border-radius:8px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e3a8a;font-size:12.5px;line-height:1.5}',
            '.pqb-them-note.pqb-them-deny{background:#fff7ed;border-color:#fed7aa;color:#9a3412}'
        ].join('') + '</style>');
    }
};
