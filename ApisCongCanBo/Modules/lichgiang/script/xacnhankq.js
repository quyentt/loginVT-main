/*----------------------------------------------
--Xác nhận KẾT QUẢ khối lượng giảng dạy (Đông Á 07/12/2026)
--  - ĐÀO TẠO xác nhận "quá trình tổng hợp" (loại DAOTAO) cho từng dữ liệu lớp:  khóa = KLGD_DULIEU.ID || KLGD_KEHOACHCHITIET_ID
--  - Giảng viên xác nhận kết quả (loại GV) cho từng dòng khối lượng cá nhân:     khóa = KLGD_DULIEU_ID || KLGD_KEHOACHCHITIET_ID || Id dòng chi tiết
--    GV chỉ xác nhận được khi ĐÀO TẠO đã xác nhận.
--Ghi: PKG_KLGV_V2_XACNHAN.Them_KLGD_PhanLoai_KQ_XacNhan (NS_KLGD_XacNhan_MH)
--Đọc khóa + tình trạng cho khối lượng cá nhân: AICREATE_KLGD_XACNHANKQ.LayKhoaXacNhanKLCaNhan (NS_AICreate_KLGD_XacNhanKQ_MH)
--File dùng chung: ApisTKGG/Modules/kehoach/script/xacnhankq.js = ApisCongCanBo/Modules/lichgiang/script/xacnhankq.js (giữ 2 bản giống nhau)
----------------------------------------------*/
var XacNhanKQ_KLGD = window.XacNhanKQ_KLGD || {
    MA_DANHMUC_LOAI: 'KLGD.PHANLOAIXACNHAN.KETQUA',
    act: {
        them: ['NS_KLGD_XacNhan_MH/FSkkLB4KDQYFHhEpIC8NLiAoHgoQHhkgIg8pIC8P', 'PKG_KLGV_V2_XACNHAN.Them_KLGD_PhanLoai_KQ_XacNhan'],
        hanhDong: ['NS_KLGD_XacNhan_MH/DSA4CSAvKQUuLyYZICIPKSAvDyY0LigFNC8mChAP', 'PKG_KLGV_V2_XACNHAN.LayHanhDongXacNhanNguoiDungKQ'],
        lichSu: ['NS_KLGD_XacNhan_MH/DSA4BRIKDQYFHhEpIC8NLiAoHgoQHhkgIg8pIC8P', 'PKG_KLGV_V2_XACNHAN.LayDSKLGD_PhanLoai_KQ_XacNhan'],
        khoaKLCN: ['NS_AICreate_KLGD_XacNhanKQ_MH/DSA4CikuIBkgIg8pIC8KDQIgDykgLwPP', 'AICREATE_KLGD_XACNHANKQ.LayKhoaXacNhanKLCaNhan']
    },
    dtLoai: null,
    opts: null,

    esc: function (s) {
        return $('<div/>').text(s == null ? '' : String(s)).html();
    },
    goi: function (act, params, onOk, onErr) {
        var obj = $.extend({ 'action': act[0], 'func': act[1], 'iM': edu.system.iM }, params);
        edu.system.makeRequest({
            success: function (data) {
                if (data && data.Success) { if (onOk) onOk(data.Data || [], data); }
                else if (onErr) onErr((data && data.Message) || 'Lỗi không rõ');
            },
            error: function (er) { if (onErr) onErr(JSON.stringify(er)); },
            type: 'POST',
            action: obj.action,
            contentType: true,
            data: obj,
            fakedb: []
        }, false, false, false, null);
    },
    // Hành động mang nghĩa "không đồng ý / hủy" thì không coi là đã xác nhận
    laDaXacNhan: function (strTen, strMa) {
        if (!strTen && !strMa) return false;
        var s = ((strMa || '') + ' ' + (strTen || '')).toUpperCase();
        return !/KDONGY|KHONGDONGY|KHÔNG|HUY|HỦY|TUCHOI|TỪ CHỐI/.test(s);
    },

    /* Khóa + tình trạng của các dòng khối lượng cá nhân. cb(map) với map['LOAI|ID'] = {khoa:[], gv:'', gvMa:'', dt:'', dtMa:''} */
    layKhoaKLCN: function (arrKeHoach_Id, strNguoiDung_Id, cb) {
        var me = this, map = {}, con = 0;
        arrKeHoach_Id = (arrKeHoach_Id || []).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
        if (!arrKeHoach_Id.length || !strNguoiDung_Id) { cb(map); return; }
        var xong = function () { if (--con === 0) cb(map); };
        arrKeHoach_Id.forEach(function (kh) {
            con++;
            me.goi(me.act.khoaKLCN, {
                'strKLGD_KeHoachChiTiet_Id': kh,
                'strNguoiDung_Id': strNguoiDung_Id,
                'strNguoiThucHien_Id': edu.system.userId
            }, function (rows) {
                rows.forEach(function (r) {
                    var k = r.LOAI + '|' + r.ID;
                    var o = map[k] || (map[k] = { khoa: [], gvTen: [], gvMa: [], dt: '', dtMa: '' });
                    if (o.khoa.indexOf(r.KHOA_GV) < 0) o.khoa.push(r.KHOA_GV);
                    var gv = r.GV_XACNHAN_TEN || '';
                    if (o.gvTen.indexOf(gv) < 0) o.gvTen.push(gv);
                    o.gvMa.push(r.GV_XACNHAN_MA || '');
                    if (r.DAOTAO_XACNHAN_TEN) { o.dt = r.DAOTAO_XACNHAN_TEN; o.dtMa = r.DAOTAO_XACNHAN_MA; }
                });
                xong();
            }, function (msg) {
                if (window.console) console.warn('LayKhoaXacNhanKLCaNhan: ' + msg);
                xong();
            });
        });
    },
    // Chuỗi hiển thị trạng thái GV của 1 dòng (lịch giảng gồm nhiều buổi: buổi chưa xác nhận -> "Chưa xác nhận")
    tenGV: function (o) {
        if (!o) return '';
        var arr = o.gvTen.map(function (t) { return t || 'Chưa xác nhận'; });
        if (arr.length === 1 && arr[0] === 'Chưa xác nhận') return '';
        return arr.join('; ');
    },
    nhanTrangThai: function (strTen, bTot) {
        if (!strTen) return '<span class="xnkq-badge xnkq-chua">Chưa xác nhận</span>';
        return '<span class="xnkq-badge ' + (bTot ? 'xnkq-ok' : 'xnkq-ko') + '">' + this.esc(strTen) + '</span>';
    },

    /* ---------- Hộp xác nhận ---------- */
    taoModal: function () {
        var me = this;
        if ($('#modal_XacNhanKQ').length) return;
        var html = ''
            + '<style>'
            + '#modal_XacNhanKQ .modal-dialog{max-width:760px;width:96%}'
            + '#modal_XacNhanKQ .modal-header{background:#1e3a8a;color:#fff;padding:12px 18px;display:flex;align-items:center;justify-content:space-between}'
            + '#modal_XacNhanKQ .modal-header h4{margin:0;font-size:16px;font-weight:600;color:#fff}'
            + '#modal_XacNhanKQ .xnkq-dong{background:none;border:0;color:#fff;font-size:22px;line-height:1;opacity:.85;cursor:pointer}'
            + '#modal_XacNhanKQ .xnkq-nhom{margin-bottom:16px}'
            + '#modal_XacNhanKQ .xnkq-nhan{font-weight:600;font-size:14px;margin-bottom:6px;display:block}'
            + '#modal_XacNhanKQ .xnkq-tom{background:#f1f5f9;border-radius:6px;padding:8px 12px;font-size:13px;color:#334155;margin-bottom:14px}'
            + '#modal_XacNhanKQ #zoneBtnXacNhanKQ{display:flex;flex-wrap:wrap;gap:10px}'
            + '#modal_XacNhanKQ .btnxacnhankq{min-width:130px;padding:10px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;cursor:pointer;text-align:center;font-weight:600;color:#1e3a8a;transition:background .15s,border-color .15s}'
            + '#modal_XacNhanKQ .btnxacnhankq:hover{background:#eff6ff;border-color:#2563eb}'
            + '#modal_XacNhanKQ .btnxacnhankq i{display:block;font-size:22px;margin-bottom:4px}'
            + '#modal_XacNhanKQ table th{background:#f8fafc;font-weight:600;font-size:13px}'
            + '#modal_XacNhanKQ table td{font-size:13px}'
            + '.xnkq-badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:12px;font-weight:600;white-space:nowrap}'
            + '.xnkq-ok{background:#dcfce7;color:#166534}.xnkq-ko{background:#fee2e2;color:#991b1b}.xnkq-chua{background:#f1f5f9;color:#64748b;font-weight:500}'
            + '</style>'
            + '<div class="modal fade" id="modal_XacNhanKQ" tabindex="-1" role="dialog" aria-hidden="true">'
            + ' <div class="modal-dialog modal-dialog-centered"><div class="modal-content">'
            + '  <div class="modal-header"><h4><i class="fa-solid fa-check-to-slot me-2"></i> <span id="lblXacNhanKQ_TieuDe">Xác nhận</span></h4>'
            + '   <button type="button" class="xnkq-dong btnDongXacNhanKQ" aria-label="Đóng">&times;</button></div>'
            + '  <div class="modal-body" style="padding:18px">'
            + '   <div class="xnkq-tom" id="lblXacNhanKQ_TomTat"></div>'
            + '   <div class="xnkq-nhom"><label class="xnkq-nhan" style="color:#2563eb" for="txtNoiDungXacNhanKQ">Nội dung</label>'
            + '    <input id="txtNoiDungXacNhanKQ" class="form-control" placeholder="Ghi chú kèm xác nhận (không bắt buộc)" /></div>'
            + '   <div class="xnkq-nhom"><label class="xnkq-nhan" style="color:#15803d" for="dropLoaiXacNhanKQ">Loại xác nhận</label>'
            + '    <select id="dropLoaiXacNhanKQ" class="form-select form-control" disabled></select></div>'
            + '   <div class="xnkq-nhom"><span class="xnkq-nhan" style="color:#dc2626">Hành động xác nhận</span>'
            + '    <div id="zoneBtnXacNhanKQ"></div></div>'
            + '   <div class="xnkq-nhom" id="zoneLichSuXacNhanKQ"><span class="xnkq-nhan" style="color:#db2777">Lịch sử xác nhận</span>'
            + '    <div class="table-responsive"><table class="table table-bordered mb-0" id="tblLichSuXacNhanKQ"><thead><tr>'
            + '     <th class="text-center" style="width:50px">Stt</th><th>Hành động</th><th>Nội dung</th><th>Người xác nhận</th><th class="text-center" style="width:150px">Ngày</th>'
            + '    </tr></thead><tbody></tbody></table></div></div>'
            + '  </div>'
            + '  <div class="modal-footer"><button type="button" class="btn btn-default btn-outline-secondary btnDongXacNhanKQ"><i class="fa fa-times-circle me-1"></i> Đóng</button></div>'
            + ' </div></div></div>';
        $('body').append(html);
        $('#modal_XacNhanKQ').on('click', '.btnDongXacNhanKQ', function () { $('#modal_XacNhanKQ').modal('hide'); });
        $('#modal_XacNhanKQ').on('click', '.btnxacnhankq', function () {
            me.luu(this.id.replace(/^hdkq_/, ''), $(this).attr('data-ten'));
        });
    },
    /* opts: { loaiMa: 'GV'|'DAOTAO', tieuDe, tomTat (html), dsKhoa: [khóa], soDong: số dòng đã chọn (tùy chọn), khoaLichSu: khóa | null, onXong: fn } */
    moHop: function (opts) {
        var me = this;
        me.taoModal();
        me.opts = opts;
        $('#lblXacNhanKQ_TieuDe').text(opts.tieuDe || 'Xác nhận');
        $('#lblXacNhanKQ_TomTat').html(opts.tomTat || '');
        $('#txtNoiDungXacNhanKQ').val('');
        $('#zoneBtnXacNhanKQ').html('<span class="text-muted">Đang tải…</span>');
        $('#tblLichSuXacNhanKQ tbody').html('');
        $('#zoneLichSuXacNhanKQ').toggle(!!opts.khoaLichSu);
        $('#modal_XacNhanKQ').modal('show');
        me.napLoai(function (loai) {
            if (!loai) {
                $('#zoneBtnXacNhanKQ').html('<span class="text-danger">Không tìm thấy loại xác nhận "' + me.esc(opts.loaiMa) + '" trong danh mục ' + me.MA_DANHMUC_LOAI + '.</span>');
                return;
            }
            opts.loai_Id = loai.ID;
            me.napHanhDong(loai.ID);
            if (opts.khoaLichSu) me.napLichSu(loai.ID, opts.khoaLichSu);
        });
    },
    napLoai: function (cb) {
        var me = this;
        var chon = function () {
            var loai = (me.dtLoai || []).find(function (e) { return $.trim(e.MA) === me.opts.loaiMa; });
            var html = (me.dtLoai || []).map(function (e) {
                return '<option value="' + me.esc(e.ID) + '"' + (loai && e.ID === loai.ID ? ' selected' : '') + '>' + me.esc(e.TEN) + '</option>';
            }).join('');
            $('#dropLoaiXacNhanKQ').html(html).trigger('change');
            cb(loai);
        };
        if (me.dtLoai) { chon(); return; }
        edu.system.loadToCombo_DanhMucDuLieu(me.MA_DANHMUC_LOAI, 'dropLoaiXacNhanKQ', '', function (data) {
            me.dtLoai = data || [];
            chon();
        });
    },
    napHanhDong: function (strLoai_Id) {
        var me = this;
        me.goi(me.act.hanhDong, { 'strNguoiThucHien_Id': edu.system.userId, 'strLoaiXacNhan_Id': strLoai_Id }, function (rows) {
            if (!rows.length) {
                $('#zoneBtnXacNhanKQ').html('<span class="text-danger">Chưa khai báo hành động cho loại xác nhận này (hoặc tài khoản chưa được phân quyền hành động).</span>');
                return;
            }
            $('#zoneBtnXacNhanKQ').html(rows.map(function (e) {
                var icon = e.THONGTIN1 || 'fa-solid fa-paper-plane';
                return '<div class="btnxacnhankq" id="hdkq_' + me.esc(e.ID) + '" data-ten="' + me.esc(e.TEN) + '" role="button" tabindex="0">'
                    + '<i class="' + me.esc(icon) + '" style="' + me.esc(e.THONGTIN2 || '') + '"></i>' + me.esc(e.TEN) + '</div>';
            }).join(''));
        }, function (msg) {
            $('#zoneBtnXacNhanKQ').html('<span class="text-danger">' + me.esc(msg) + '</span>');
        });
    },
    napLichSu: function (strLoai_Id, strKhoa) {
        var me = this;
        me.goi(me.act.lichSu, {
            'strTuKhoa': '', 'strDuLieuXacNhan': strKhoa, 'strLoaiXacNhan_Id': strLoai_Id,
            'strNguoiXacNhan_Id': '', 'strHanhDong_Id': '', 'pageIndex': 1, 'pageSize': 100
        }, function (rows) {
            if (!rows.length) { $('#tblLichSuXacNhanKQ tbody').html('<tr><td colspan="5" class="text-center text-muted">Chưa có lịch sử</td></tr>'); return; }
            $('#tblLichSuXacNhanKQ tbody').html(rows.map(function (e, i) {
                return '<tr><td class="text-center">' + (i + 1) + '</td><td>' + me.esc(e.HANHDONG_TEN) + '</td><td>' + me.esc(e.THONGTINXACNHAN)
                    + '</td><td>' + me.esc(e.NGUOITAO_TENDAYDU) + '</td><td class="text-center">' + me.esc(e.NGAYTAO_DD_MM_YYYY_HHMMSS) + '</td></tr>';
            }).join(''));
        }, function () { });
    },
    luu: function (strHanhDong_Id, strTen) {
        var me = this, o = me.opts;
        if (!o || !o.loai_Id || !o.dsKhoa || !o.dsKhoa.length) return;
        var strNoiDung = $('#txtNoiDungXacNhanKQ').val();
        var tong = o.dsKhoa.length, xong = 0, loi = [];
        $('#zoneBtnXacNhanKQ .btnxacnhankq').css({ 'pointer-events': 'none', opacity: .6 });
        $('#lblXacNhanKQ_TomTat').html('Đang ghi "' + me.esc(strTen) + '": <b id="lblXacNhanKQ_Dem">0</b>/' + tong + '…');
        var het = function () {
            $('#modal_XacNhanKQ').modal('hide');
            $('#zoneBtnXacNhanKQ .btnxacnhankq').css({ 'pointer-events': '', opacity: '' });
            // GV: 1 dòng lịch giảng = nhiều buổi học, mỗi buổi 1 bản ghi xác nhận -> báo theo số dòng đã chọn
            var chiTiet = (o.soDong && o.soDong !== tong) ? ' (' + tong + ' buổi/bản ghi chi tiết)' : '';
            var soDong = o.soDong || tong;
            if (loi.length) edu.system.alert('Đã ghi ' + (tong - loi.length) + '/' + tong + ' bản ghi chi tiết của ' + soDong + ' dòng đã chọn. Lỗi: ' + me.esc(loi.slice(0, 5).join('; ')), 'w');
            else edu.system.alert('Xác nhận "' + me.esc(strTen) + '" thành công cho ' + soDong + ' dòng đã chọn' + chiTiet + '.', 's');
            if (typeof o.onXong === 'function') o.onXong();
        };
        // Ghi lần lượt từng gói 5 bản ghi để không dồn quá nhiều request cùng lúc
        var i = 0, chay = function () {
            if (i >= tong) return;
            var khoa = o.dsKhoa[i++];
            me.goi(me.act.them, {
                'strLoaiXacNhan_Id': o.loai_Id,
                'strHanhDong_Id': strHanhDong_Id,
                'strNguoiXacNhan_Id': edu.system.userId,
                'strThongTinXacNhan': strNoiDung,
                'strDuLieuXacNhan': khoa,
                'strNguoiThucHien_Id': edu.system.userId
            }, function () { buoc(); }, function (msg) { loi.push(msg); buoc(); });
        };
        var buoc = function () {
            xong++;
            $('#lblXacNhanKQ_Dem').text(xong);
            if (xong === tong) het(); else chay();
        };
        for (var k = 0; k < Math.min(5, tong); k++) chay();
    }
};
window.XacNhanKQ_KLGD = XacNhanKQ_KLGD;
