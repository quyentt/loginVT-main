/*----------------------------------------------
--Discription: [2026-12-02] Nhập điểm gộp lý thuyết + thực hành (Đông Á) — màn "Nhập điểm giảng viên" (nhapdiem.html)
--  Ở Đông Á một học phần LT + TH bị tách thành nhiều danh sách điểm cùng nhóm: "…-1-1-26(N08)" (LT) và "…(N08.THTT_IN1)" (TH)...
--  Module này ghép các danh sách cùng nhóm (cùng phần mã trước "(Nxx" + số nhóm + cùng thời gian) mà giảng viên được phân công,
--  hiện 1 bảng: mỗi SV 1 dòng, các cột điểm thành phần của từng danh sách (nhóm cột theo danh sách).
--  Lưu: mỗi ô sửa gọi D_Hoc_NguoiHoc_Diem/Nhan_Diem_NguoiHoc_ThanhPhan với ĐÚNG danh sách gốc của ô (data-ds) — giống nút Lưu
--  của màn, rồi Tinh_Diem_NguoiHoc_ThanhPhan cho các SV có sửa. Khóa ô do server quyết định (CHIXEM), lưu bị khóa thì server báo lỗi.
--  Xác nhận / Công bố vẫn làm ở từng danh sách (nút "Mở" trên tiêu đề cột). Không sửa nhapdiem.js (bọc genTable_Hoc).
----------------------------------------------*/
(function () {
    if (typeof window.NhapDiem !== "function" || !window.jQuery) return;
    var $ = window.jQuery;
    var NS = ".ndgop";
    var N = window.NhapDiemGop = { cacheDS: {}, mapNhom: {}, nhom: null, ds: [] };

    function esc(v) {
        return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function boDau(s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    }
    function goi(obj, type) {
        return new Promise(function (resolve, reject) {
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data);
                },
                error: function (er) { reject(new Error(er && er.status ? "Lỗi " + er.status : "Không gọi được API")); },
                type: type || "GET", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    }
    // chạy lần lượt theo lô (tránh dồn quá nhiều request)
    function chayLo(arr, n, fn) {
        var i = 0, kq = [];
        function mot() {
            if (i >= arr.length) return Promise.resolve();
            var j = i++;
            return Promise.resolve(fn(arr[j], j)).then(function (r) { kq[j] = r; }, function (e) { kq[j] = { loi: e }; }).then(mot);
        }
        var luong = [];
        for (var k = 0; k < Math.min(n, arr.length); k++) luong.push(mot());
        return Promise.all(luong).then(function () { return kq; });
    }

    N.tachMa = function (strMa) {
        var m = String(strMa || "").match(/^(.*)\((N\d+)([^)]*)\)\s*$/i);
        if (!m) return { khoa: "", hau: "" };
        return { khoa: (m[1] + "(" + m[2] + ")").toUpperCase(), hau: m[3].replace(/^[.\-_ ]+/, "") };
    };
    N.nhanPhan = function (hau) {
        var h = String(hau || "").toUpperCase();
        if (!h) return "Lý thuyết";
        if (/TH|THUC/.test(h)) return "Thực hành";
        if (/ĐAMH|DAMH|BTL|ĐA|DA\b/.test(h)) return "Đồ án / BTL";
        if (/OL|ONLINE/.test(h)) return "Online";
        return h;
    };
    function khoaNhom(d) {
        var t = N.tachMa(d.MA || d.TEN);
        return t.khoa ? t.khoa + "|" + (d.DAOTAO_THOIGIANDAOTAO_ID || "") : "";
    }

    /* ---------- danh sách điểm của GV (mọi trang) -> nhóm ---------- */
    N.layTatCaDS = function () {
        var key = [edu.util.getValById('dropSearch_ThoiGian'), edu.util.getValById('dropSearch_HocPhan'), edu.util.getValById('dropSearch_LoaiDanhSach'), edu.util.getValById('dropSearch_LopQuanLy')].join("|");
        if (N.cacheDS[key]) return Promise.resolve(N.cacheDS[key]);
        return goi({
            action: 'D_Hoc/LayDanhSach', strTuKhoa: '', strDaoTao_LopQuanLy_Id: edu.util.getValById('dropSearch_LopQuanLy'),
            strChucNang_Id: edu.system.strChucNang_Id, strDaoTao_ThoiGianDaoTao_Id: edu.util.getValById('dropSearch_ThoiGian'),
            strDaoTao_HocPhan_Id: edu.util.getValById('dropSearch_HocPhan'), strTrangThai_Id: '', strDangKy_KeHoachDangKy_Id: '',
            strLoaiDanhSach_Id: edu.util.getValById('dropSearch_LoaiDanhSach'), strNguoiDung_Id: edu.system.userId, strNguoiTao_Id: '',
            strNguoiThucHien_Id: edu.system.userId, pageIndex: 1, pageSize: 100000
        }).then(function (dt) { N.cacheDS[key] = dt || []; return N.cacheDS[key]; });
    };
    N.ganNut = function (dtTrang) {
        N.layTatCaDS().then(function (dtAll) {
            var map = {};
            dtAll.forEach(function (d) {
                var k = khoaNhom(d);
                if (k) (map[k] = map[k] || []).push(d);
            });
            Object.keys(map).forEach(function (k) {
                map[k].sort(function (a, b) {
                    var ha = N.tachMa(a.MA || a.TEN).hau, hb = N.tachMa(b.MA || b.TEN).hau;
                    return (ha ? 1 : 0) - (hb ? 1 : 0) || String(ha).localeCompare(String(hb));
                });
            });
            N.mapNhom = map;
            (dtTrang || []).forEach(function (d) {
                var k = khoaNhom(d), ds = map[k];
                if (!ds || ds.length < 2) return;
                var $o = $("#tblDSDiem .btnChonDanhSach[id='" + d.ID + "']").closest("td");
                if (!$o.length || $o.find(".btnNDGop").length) return;
                $o.append('<div style="margin-top:4px"><a class="btn btn-outline-primary btn-sm btnNDGop" data-khoa="' + esc(k) + '" title="Nhập điểm trên 1 bảng cho các danh sách cùng nhóm (LT + TH)">'
                    + '<i class="fa-solid fa-layer-group"></i> Nhập gộp LT + TH (' + ds.length + ')</a></div>');
            });
        }).catch(function (e) { if (window.console) console.warn("[nhapdiemgop] " + e.message); });
    };

    /* ---------- hộp thoại ---------- */
    N.dungHop = function () {
        if ($("#modalNDGop").length) return;
        var s = '<div class="modal fade" id="modalNDGop" tabindex="-1" aria-hidden="true" data-bs-backdrop="static">'
            + '<div class="modal-dialog modal-xl modal-dialog-scrollable" style="max-width:98vw">'
            + '<div class="modal-content">'
            + '<div class="modal-header"><div style="flex:1;min-width:0">'
            + ' <h4 class="modal-title" style="margin:0"><i class="fa-solid fa-layer-group me-1" style="color:#2563eb"></i> Nhập điểm gộp lý thuyết + thực hành</h4>'
            + ' <div id="lblNDGop_Nhom" style="font-size:13px;color:#64748b;margin-top:2px"></div></div>'
            + ' <button type="button" class="btn-close" data-bs-dismiss="modal" data-dismiss="modal" aria-label="Đóng"></button></div>'
            + '<div class="modal-body" style="background:#f6f8fb">'
            + ' <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">'
            + '  <input id="txtNDGop_Tim" class="form-control" style="width:260px" placeholder="Tìm mã SV, họ tên...">'
            + '  <label style="margin:0;display:flex;gap:6px;align-items:center;font-weight:500" title="Gõ điểm ở một danh sách thì tự chép sang cột cùng mã của các danh sách còn lại (ô được chép cũng tô vàng, bấm Lưu mới ghi)"><input type="checkbox" id="chkNDGop_DongBo"> Nhập 1 lần cho LT + TH</label>'
            + '  <label style="margin:0;display:flex;gap:6px;align-items:center;font-weight:500" title="Mặc định chỉ hiện cột điểm thành phần, TKHP, điểm chữ, đánh giá"><input type="checkbox" id="chkNDGop_DuCot"> Hiện đủ cột</label>'
            + '  <span id="lblNDGop_TongHop" style="font-size:13px;color:#475569"></span>'
            + '  <span id="lblNDGop_DongBo" style="font-size:12px;color:#047857"></span>'
            + '  <span style="flex:1"></span>'
            + '  <button type="button" class="btn btn-outline-success" id="btnNDGop_Xuat"><i class="fa-solid fa-file-excel me-1"></i> Tải bảng điểm gộp</button>'
            + '  <button type="button" class="btn btn-outline-primary" id="btnNDGop_Tinh"><i class="fa-solid fa-calculator me-1"></i> Tính lại</button>'
            + '  <button type="button" class="btn btn-primary" id="btnNDGop_Luu"><i class="fa-solid fa-floppy-disk me-1"></i> <span id="lblNDGop_Luu">Lưu</span></button>'
            + ' </div>'
            + ' <div style="font-size:12px;color:#64748b;margin-bottom:8px"><i class="fa-solid fa-circle-info"></i> Mỗi cột điểm thuộc danh sách ghi trên tiêu đề; lưu là lưu vào đúng danh sách đó. Ô xám là ô chỉ xem (công thức / đã khóa). '
            + 'Enter / ↑ ↓ chuyển ô theo cột. Xác nhận / Công bố điểm vẫn làm ở từng danh sách (nút <b>Mở</b> trên tiêu đề).</div>'
            + ' <div id="zoneNDGop_Bang" style="overflow:auto;max-height:calc(100vh - 290px);border:1px solid #e2e8f0;border-radius:8px;background:#fff">'
            + '  <table id="tblNDGop" class="table table-bordered table-sm" style="margin:0;font-size:12.5px;white-space:nowrap"><thead style="position:sticky;top:0;z-index:2;background:#f1f5f9"></thead><tbody></tbody></table>'
            + ' </div>'
            + '</div>'
            + '<div class="modal-footer"><button type="button" class="btn btn-default" data-bs-dismiss="modal" data-dismiss="modal"><i class="fa fa-times me-1"></i> Đóng</button></div>'
            + '</div></div></div>'
            + '<style>#tblNDGop input.nhg-o{width:54px;height:28px;padding:2px 4px;text-align:center;border:1px solid #cbd5e1;border-radius:4px}'
            + '#tblNDGop input.nhg-o.doi{background:#fef9c3;border-color:#eab308}#tblNDGop td.nhg-xem{background:#f8fafc;color:#475569;text-align:center}'
            + '#tblNDGop td.nhg-c{text-align:center;padding:2px 4px}#tblNDGop th{vertical-align:middle;text-align:center}</style>';
        $("body").append(s);
    };

    N.mo = function (arrDS) {
        if (!arrDS || !arrDS.length) return;
        N.dungHop();
        N.nhom = arrDS;
        N.ds = [];
        N.duCot = $("#chkNDGop_DuCot").is(":checked");
        N.daChonDongBo = false;
        $("#lblNDGop_DongBo").text("");
        $("#lblNDGop_Nhom").html(esc((arrDS[0].DAOTAO_HOCPHAN_MA || "") + " - " + (arrDS[0].DAOTAO_HOCPHAN_TEN || "")) + " · " + arrDS.map(function (d) {
            var h = N.tachMa(d.MA || d.TEN).hau;
            return '<span style="display:inline-block;margin:2px 6px 0 0;padding:1px 8px;border-radius:10px;background:' + (h ? "#ecfdf5;color:#047857" : "#eff6ff;color:#1d4ed8") + '">' + esc(N.nhanPhan(h)) + ': ' + esc(d.MA || d.TEN) + '</span>';
        }).join(""));
        $("#tblNDGop thead").html("");
        $("#tblNDGop tbody").html('<tr><td style="padding:24px;text-align:center;color:#64748b"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải ' + arrDS.length + ' danh sách điểm…</td></tr>');
        $("#lblNDGop_TongHop").html("");
        N.capNhatSoDoi();
        $("#modalNDGop").modal("show");
        N.napDuLieu().then(N.ve, function (e) {
            $("#tblNDGop tbody").html('<tr><td style="padding:24px;text-align:center;color:#dc2626">Không lấy được dữ liệu: ' + esc(e.message) + '</td></tr>');
        });
    };

    function laCotLa(dtCot) {
        var cha = {};
        dtCot.forEach(function (c) { if (c.MACOT_CHA) cha[c.MACOT_CHA] = 1; });
        // thứ tự duyệt sâu như insertHeaderTable của màn
        var con = {};
        dtCot.forEach(function (c) { var k = c.MACOT_CHA || ""; (con[k] = con[k] || []).push(c); });
        var kq = [], goc = [], daQua = {};
        (con[""] || []).forEach(function (r) { goc.push(r); });
        function duyet(c) {
            if (daQua[c.MACOT]) return; daQua[c.MACOT] = 1;
            if (!cha[c.MACOT]) { kq.push(c); return; }
            (con[c.MACOT] || []).forEach(duyet);
        }
        goc.forEach(duyet);
        if (!kq.length) dtCot.forEach(function (c) { if (!cha[c.MACOT]) kq.push(c); });
        return { la: kq, goc: goc };
    }

    N.napDuLieu = function () {
        return Promise.all(N.nhom.map(function (d) {
            var o = { d: d, hau: N.tachMa(d.MA || d.TEN).hau };
            o.phan = N.nhanPhan(o.hau);
            return goi({
                action: 'D_CongThuc/LayChiTiet', strChucNang_Id: edu.system.strChucNang_Id, strNguoiThucHien_Id: edu.system.userId,
                strDaoTao_HocPhan_Id: '', strDiem_DanhSachHoc_Id: d.ID
            }).then(function (data) {
                var dtCot = (data && data.rsDSCotThongTinDiem) || [];
                o.cotNguoiHoc = (data && data.rsDSCotThongTinNguoiHoc) || [];
                var t = laCotLa(dtCot);
                o.la = t.la;
                // chế độ gọn (mặc định): cột điểm thành phần (con của cột công thức) + TKHP, điểm chữ, đánh giá
                var setGoc = {};
                t.goc.forEach(function (g) { if (dtCot.some(function (c) { return c.MACOT_CHA === g.MACOT; })) setGoc[g.MACOT] = 1; });
                o.laGon = t.la.filter(function (c) { return (c.MACOT_CHA && setGoc[c.MACOT_CHA]) || ["TKHP", "DIEMCHUHE4", "DANHGIAHETHOCPHAN"].indexOf(String(c.MACOT).toUpperCase()) >= 0; });
                if (!o.laGon.length) o.laGon = t.la;
                // tiêu đề = cột gốc có cột con (chuỗi công thức - tên lớp), như dòng tiêu đề của màn gốc
                var gocCoCon = t.goc.filter(function (g) { return dtCot.some(function (c) { return c.MACOT_CHA === g.MACOT; }); });
                o.tieuDe = (gocCoCon[0] || t.goc[0] || {}).TENCOT || d.TEN || d.MA;
                return goi({ action: 'D_Hoc_NguoiHoc/LayDanhSach', strDiem_DanhSachHoc_Id: d.ID, strTieuChiSapXep: edu.util.getValById('dropSearch_LoaiSapXep'), strNguoiThucHien_Id: edu.system.userId });
            }).then(function (rows) {
                o.rows = rows || [];
                o.mapSV = {};
                o.rows.forEach(function (r) { if (!o.mapSV[r.QLSV_NGUOIHOC_ID]) o.mapSV[r.QLSV_NGUOIHOC_ID] = r; });
                o.gt = {};   // MACOT -> { QLSV_ID: {v, xem} }
                return N.napCot(o, N.duCot ? o.la : o.laGon).then(function () { return o; });
            });
        })).then(function (arr) { N.ds = arr; });
    };

    // nạp giá trị các cột chưa có (bỏ cột đã nạp)
    N.napCot = function (o, dsCot) {
        if (!o.rows || !o.rows.length) return Promise.resolve();
        var r0 = o.rows[0];
        var can = (dsCot || []).filter(function (c) { return !o.gt[c.MACOT]; });
        return chayLo(can, 4, function (c) {
            return goi({
                action: 'D_Hoc_NguoiHoc_Diem/LayGiaTriDiemTheoDanhSach', strChucNang_Id: edu.system.strChucNang_Id, strNguoiThucHien_Id: edu.system.userId,
                strDaoTao_HocPhan_Id: r0.DAOTAO_HOCPHAN_ID, strDiem_DanhSachHoc_Id: r0.DIEM_DANHSACHHOC_ID, strKyHieuCotDuLieu: c.MACOT
            }).then(function (dt) {
                var m = o.gt[c.MACOT] = {};
                (dt || []).forEach(function (x) { m[x.QLSV_NGUOIHOC_ID] = { v: edu.util.returnEmpty(x.GIATRICOTDULIEU), xem: x.CHIXEM == 1 }; });
            });
        });
    };
    function cotHien(o) { return N.duCot ? o.la : o.laGon; }

    N.ve = function () {
        var ds = N.ds;
        if (!ds.length) return;
        var giu = {};   // ô đã sửa chưa lưu -> giữ lại khi vẽ lại (đổi chế độ cột)
        N.oDoi().each(function () { giu[$(this).attr("data-io") + "|" + $(this).attr("data-sv") + "|" + $(this).attr("data-cot")] = this.value; });
        // cột thông tin SV: lấy theo danh sách đầu (như màn gốc), bỏ cột trùng
        var cotTT = [], daCo = {};
        (ds[0].cotNguoiHoc || []).forEach(function (c) { if (c.MACOT && String(c.MACOT).toUpperCase() !== "STT" && !daCo[c.MACOT]) { daCo[c.MACOT] = 1; cotTT.push(c); } });
        if (!cotTT.length) cotTT = [{ MACOT: "MASONGUOIHOC", TENCOT: "Mã SV" }, { MACOT: "HODEMNGUOIHOC", TENCOT: "Họ đệm" }, { MACOT: "TENNGUOIHOC", TENCOT: "Tên" }];
        N.cotTT = cotTT;
        // dòng SV: thứ tự danh sách đầu, thêm SV chỉ có ở danh sách sau
        var sv = [], co = {};
        ds.forEach(function (o) { o.rows.forEach(function (r) { if (!co[r.QLSV_NGUOIHOC_ID]) { co[r.QLSV_NGUOIHOC_ID] = 1; sv.push(r); } }); });
        N.sv = sv;

        var h1 = '<tr><th rowspan="2">STT</th>', h2 = '<tr>';
        cotTT.forEach(function (c) { h1 += '<th rowspan="2">' + esc(c.TENCOT) + '</th>'; });
        ds.forEach(function (o, i) {
            var mau = o.hau ? "#ecfdf5" : "#eff6ff";
            var la = cotHien(o);
            h1 += '<th colspan="' + Math.max(1, la.length) + '" style="background:' + mau + ';white-space:normal;min-width:120px">'
                + '<div style="font-weight:700">' + esc(o.phan) + ' — ' + esc(o.d.MA || o.d.TEN) + '</div>'
                + '<div style="font-weight:400;font-size:11px;color:#475569">' + esc(o.tieuDe) + '</div>'
                + '<a class="btn btn-sm btn-outline-secondary btnNDGop_Mo" data-id="' + esc(o.d.ID) + '" style="padding:0 6px;margin-top:2px;font-size:11px" title="Mở danh sách này ở màn nhập điểm (xác nhận / công bố)">Mở</a></th>';
            if (!la.length) h2 += '<th style="background:' + mau + '">(không có cột)</th>';
            la.forEach(function (c) { h2 += '<th style="background:' + mau + '" title="' + esc(c.MACOT) + '">' + esc(c.TENCOT || c.MACOT) + '</th>'; });
        });
        $("#tblNDGop thead").html(h1 + '</tr>' + h2 + '</tr>');

        var b = [];
        sv.forEach(function (r, i) {
            var id = r.QLSV_NGUOIHOC_ID;
            var tim = [];
            var row = '<tr data-sv="' + esc(id) + '"><td style="text-align:center">' + (i + 1) + '</td>';
            cotTT.forEach(function (c) { var v = edu.util.returnEmpty(r[c.MACOT]); tim.push(v); row += '<td>' + esc(v) + '</td>'; });
            ds.forEach(function (o, io) {
                var la = cotHien(o);
                if (!la.length) { row += '<td></td>'; return; }
                var coSV = !!o.mapSV[id];
                la.forEach(function (c) {
                    var g = (o.gt[c.MACOT] || {})[id];
                    if (!coSV) { row += '<td class="nhg-xem" title="SV không có trong danh sách này">—</td>'; return; }
                    if (!g || g.xem || c.CHIXEM == 1) { row += '<td class="nhg-xem">' + esc(g ? g.v : "") + '</td>'; return; }
                    row += '<td class="nhg-c"><input class="nhg-o" data-io="' + io + '" data-ds="' + esc(o.d.ID) + '" data-sv="' + esc(id) + '" data-cot="' + esc(c.MACOT) + '" data-thang="' + esc(c.THANGDIEM || "") + '" data-goc="' + esc(g.v) + '" value="' + esc(g.v) + '"></td>';
                });
            });
            row += '</tr>';
            r._tim = boDau(tim.join(" "));
            b.push(row);
        });
        $("#tblNDGop tbody").html(b.join("") || '<tr><td colspan="99" style="padding:20px;text-align:center">Danh sách chưa có sinh viên.</td></tr>');
        $("#lblNDGop_TongHop").text(sv.length + " sinh viên · " + ds.length + " danh sách");
        if (!N.daChonDongBo) { N.daChonDongBo = true; N.tuChonDongBo(); }
        Object.keys(giu).forEach(function (k) {
            var a = k.split("|");
            $("#tblNDGop input.nhg-o[data-io='" + a[0] + "'][data-sv='" + a[1] + "'][data-cot='" + a[2] + "']").val(giu[k]).addClass("doi");
        });
        N.loc();
        N.capNhatSoDoi();
    };

    // Bật sẵn "Nhập 1 lần" khi mọi danh sách có cùng cột nhập và điểm đang giống hệt nhau (như LT/TH ở Đông Á)
    N.tuChonDongBo = function () {
        var ds = N.ds, bat = false;
        if (ds.length > 1) {
            var chung = cotHien(ds[0]).filter(function (c) { return c.CHIXEM != 1 && ds.every(function (o) { return cotHien(o).some(function (x) { return x.MACOT === c.MACOT; }); }); });
            var soSanh = 0, khac = 0;
            chung.forEach(function (c) {
                Object.keys(ds[0].mapSV).forEach(function (sv) {
                    var v0 = ((ds[0].gt[c.MACOT] || {})[sv] || {}).v;
                    ds.slice(1).forEach(function (o) {
                        if (!o.mapSV[sv]) return;
                        var v = ((o.gt[c.MACOT] || {})[sv] || {}).v;
                        if (v0 === undefined && v === undefined) return;
                        if (String(v0 || "") !== "" || String(v || "") !== "") { soSanh++; if (String(v0 || "") !== String(v || "")) khac++; }
                    });
                });
            });
            bat = chung.length > 0 && soSanh > 0 && khac === 0;
            N.cotChung = chung.map(function (c) { return c.MACOT; });
        }
        $("#chkNDGop_DongBo").prop("checked", bat);
        $("#lblNDGop_DongBo").text(bat ? "Đang bật \"Nhập 1 lần\" vì điểm các danh sách đang giống nhau." : "");
    };
    N.dongBoO = function (el) {
        if (!$("#chkNDGop_DongBo").is(":checked")) return;
        var $e = $(el), sv = $e.attr("data-sv"), cot = $e.attr("data-cot"), io = $e.attr("data-io"), v = el.value;
        $("#tblNDGop input.nhg-o[data-sv='" + sv + "'][data-cot='" + cot + "']").each(function () {
            if ($(this).attr("data-io") === io) return;
            this.value = v;
            $(this).toggleClass("doi", String(this.value) !== String($(this).attr("data-goc")));
        });
    };

    N.loc = function () {
        var tu = boDau($.trim($("#txtNDGop_Tim").val() || ""));
        var map = {};
        (N.sv || []).forEach(function (r) { map[r.QLSV_NGUOIHOC_ID] = r._tim; });
        $("#tblNDGop tbody tr[data-sv]").each(function () {
            $(this).toggle(!tu || (map[$(this).attr("data-sv")] || "").indexOf(tu) >= 0);
        });
    };
    N.oDoi = function () {
        return $("#tblNDGop input.nhg-o").filter(function () { return String(this.value) !== String($(this).attr("data-goc")); });
    };
    N.capNhatSoDoi = function () {
        var n = N.oDoi().length;
        $("#lblNDGop_Luu").text(n ? "Lưu " + n + " ô đã sửa" : "Lưu");
        $("#btnNDGop_Luu").prop("disabled", !n);
    };

    function hangDS(io, sv) { var o = N.ds[io]; return o && o.mapSV[sv]; }
    function thamSo(r) {
        return {
            strChucNang_Id: edu.system.strChucNang_Id, strUngDung_Id: edu.system.appId,
            strDaoTao_ThoiGianDaoTao_Id: r.DAOTAO_THOIGIANDAOTAO_ID, strDiem_DanhSach_NguoiHoc_Id: r.ID,
            strDiem_DanhSachHoc_Id: r.DIEM_DANHSACHHOC_ID, strQLSV_NguoiHoc_Id: r.QLSV_NGUOIHOC_ID,
            strDaoTao_ChuongTrinh_Id: r.CHUONGTRINH_ID, strDaoTao_HocPhan_Id: r.DAOTAO_HOCPHAN_ID,
            strLanHoc: r.LANHOC, strLanThi: r.LANTHI, strGhiChu: '', strNguoiThucHien_Id: edu.system.userId
        };
    }
    function tenSV(r) { return edu.util.returnEmpty(r.HODEMNGUOIHOC) + " " + edu.util.returnEmpty(r.TENNGUOIHOC) + (r.MASONGUOIHOC ? " (" + r.MASONGUOIHOC + ")" : ""); }

    N.luu = function () {
        var $doi = N.oDoi();
        if (!$doi.length) return;
        var viec = [], loi = [], tinh = {};
        $doi.each(function () {
            var io = +$(this).attr("data-io"), sv = $(this).attr("data-sv"), r = hangDS(io, sv);
            if (!r) return;
            viec.push({ el: this, io: io, r: r, cot: $(this).attr("data-cot"), v: $.trim(this.value) });
        });
        $("#btnNDGop_Luu, #btnNDGop_Tinh").prop("disabled", true);
        $("#lblNDGop_Luu").text("Đang lưu 0/" + viec.length + "…");
        var xong = 0;
        chayLo(viec, 3, function (x) {
            var p = $.extend(thamSo(x.r), { action: 'D_Hoc_NguoiHoc_Diem/Nhan_Diem_NguoiHoc_ThanhPhan', strDiem_ThanhPhanDiem_Id: x.cot, strDiem: x.v });
            return goi(p, "POST").then(function () {
                $(x.el).attr("data-goc", x.v).removeClass("doi");
                tinh[x.io + "|" + x.r.QLSV_NGUOIHOC_ID] = x;
            }, function (e) {
                loi.push(tenSV(x.r) + " — " + N.ds[x.io].phan + " " + x.cot + " = " + x.v + ": " + e.message);
            }).then(function () { xong++; $("#lblNDGop_Luu").text("Đang lưu " + xong + "/" + viec.length + "…"); });
        }).then(function () {
            // tính lại điểm các SV có sửa (giống nút Lưu của màn: lưu xong tự Tính lại)
            var arr = Object.keys(tinh).map(function (k) { return tinh[k]; });
            $("#lblNDGop_Luu").text("Đang tính lại…");
            return chayLo(arr, 3, function (x) {
                return goi($.extend(thamSo(x.r), { action: 'D_Hoc_NguoiHoc_Diem/Tinh_Diem_NguoiHoc_ThanhPhan', strDiem_ThanhPhanDiem_Id: "" }), "POST").catch(function () { });
            });
        }).then(function () {
            var nOk = viec.length - loi.length;
            edu.system.alert("Đã lưu " + nOk + "/" + viec.length + " ô điểm" + (loi.length ? ".<br/>Không lưu được:<br/>" + loi.slice(0, 15).map(esc).join("<br/>") + (loi.length > 15 ? "<br/>…" : "") : "."), loi.length ? "w" : "s");
            $("#btnNDGop_Tinh").prop("disabled", false);
            return N.taiLai();
        });
    };
    N.taiLai = function () {
        $("#tblNDGop tbody").css("opacity", .5);
        return N.napDuLieu().then(function () { $("#tblNDGop tbody").css("opacity", 1); N.ve(); }, function (e) {
            $("#tblNDGop tbody").css("opacity", 1); edu.system.alert("Tải lại lỗi: " + e.message, "w");
        });
    };
    N.tinhLai = function () {
        if (N.oDoi().length && !window.confirm("Có ô đã sửa chưa lưu. Tính lại sẽ tải lại bảng và bỏ các thay đổi chưa lưu. Tiếp tục?")) return;
        var arr = [];
        N.ds.forEach(function (o, io) { o.rows.forEach(function (r) { arr.push(r); }); });
        $("#btnNDGop_Tinh, #btnNDGop_Luu").prop("disabled", true);
        chayLo(arr, 3, function (r) {
            return goi($.extend(thamSo(r), { action: 'D_Hoc_NguoiHoc_Diem/Tinh_Diem_NguoiHoc_ThanhPhan', strDiem_ThanhPhanDiem_Id: "" }), "POST").catch(function () { });
        }).then(function () {
            $("#btnNDGop_Tinh").prop("disabled", false);
            edu.system.alert("Đã tính lại " + arr.length + " lượt SV - danh sách.", "s");
            return N.taiLai();
        });
    };

    N.xuat = function () {
        if (!N.ds.length) return;
        var cols = (N.cotTT || []).map(function (c) { return { header: c.TENCOT, render: function (r) { return edu.util.returnEmpty(r[c.MACOT]); } }; });
        N.ds.forEach(function (o, io) {
            var nhom = o.phan + " — " + (o.d.MA || o.d.TEN);
            cotHien(o).forEach(function (c) {
                cols.push({ header: c.TENCOT || c.MACOT, group: nhom, align: "center", render: function (r) {
                    var id = r.QLSV_NGUOIHOC_ID;
                    if (!o.mapSV[id]) return "";
                    var $i = $("#tblNDGop input.nhg-o[data-io='" + io + "'][data-sv='" + id + "'][data-cot='" + c.MACOT + "']");
                    if ($i.length) return $i.val();
                    var g = (o.gt[c.MACOT] || {})[id];
                    return g ? g.v : "";
                } });
            });
        });
        var opts = {
            fileName: "BangDiemGop_LT_TH",
            title: "BẢNG ĐIỂM GỘP LÝ THUYẾT + THỰC HÀNH",
            subTitles: [(N.ds[0].d.DAOTAO_HOCPHAN_MA || "") + " - " + (N.ds[0].d.DAOTAO_HOCPHAN_TEN || ""), "Danh sách: " + N.ds.map(function (o) { return o.d.MA || o.d.TEN; }).join("; ")],
            columns: cols,
            data: N.sv || []
        };
        N.napExporter(function (ex) { ex.exportWithConfirm(opts); });
    };
    N.napExporter = function (cb) {
        var ready = function () { return !!(window.edu && edu.exporter && typeof edu.exporter.exportWithConfirm === "function"); };
        var dangKy = function () { if (!ready() && typeof window.exportexcel === "function" && window.exportexcelApi) edu.exporter = new window.exportexcel(); };
        dangKy();
        if (ready()) { cb(edu.exporter); return; }
        if (!window.__ndgNapExporter) {
            window.__ndgNapExporter = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = "Corei/exportexcel.js?v=1.9.4.0";
                s.onload = function () { resolve(); };
                s.onerror = function () { window.__ndgNapExporter = null; reject(new Error("không tải được Corei/exportexcel.js")); };
                document.head.appendChild(s);
            });
        }
        window.__ndgNapExporter.then(function () {
            dangKy();
            if (!ready()) throw new Error("Corei/exportexcel.js không đăng ký được edu.exporter");
            cb(edu.exporter);
        }).then(null, function (ex) { edu.system.alert("Chưa xuất Excel được: " + ex.message, "w"); });
    };

    function diChuyen(el, buoc) {
        var $tr = $(el).closest("tr"), cot = $(el).attr("data-io") + "|" + $(el).attr("data-cot");
        var $rows = $("#tblNDGop tbody tr:visible"), i = $rows.index($tr);
        for (var j = i + buoc; j >= 0 && j < $rows.length; j += buoc) {
            var $n = $rows.eq(j).find("input.nhg-o").filter(function () { return $(this).attr("data-io") + "|" + $(this).attr("data-cot") === cot; });
            if ($n.length) { $n.focus().select(); return; }
        }
    }

    $(document).off(NS)
        .on("click" + NS, ".btnNDGop", function (e) {
            e.preventDefault(); e.stopPropagation();
            var ds = N.mapNhom[$(this).attr("data-khoa")];
            if (ds) N.mo(ds);
        })
        .on("input" + NS, "#txtNDGop_Tim", function () { clearTimeout(N._t); N._t = setTimeout(N.loc, 200); })
        .on("change" + NS, "#tblNDGop input.nhg-o", function () {
            var v = $.trim(this.value).replace(",", ".");
            var n = parseFloat(v);
            if ($(this).attr("data-thang") === "10" && !isNaN(n) && n > 10 && n <= 100 && /^\d+$/.test(v)) v = String(n / 10);   // 85 -> 8.5 như màn gốc
            this.value = v;
            $(this).toggleClass("doi", String(this.value) !== String($(this).attr("data-goc")));
            N.dongBoO(this);
            N.capNhatSoDoi();
        })
        .on("input" + NS, "#tblNDGop input.nhg-o", function () {
            $(this).toggleClass("doi", String(this.value) !== String($(this).attr("data-goc")));
            N.dongBoO(this);
            N.capNhatSoDoi();
        })
        .on("change" + NS, "#chkNDGop_DongBo", function () { $("#lblNDGop_DongBo").text(""); })
        .on("keydown" + NS, "#tblNDGop input.nhg-o", function (e) {
            if (e.keyCode === 13 || e.keyCode === 40) { e.preventDefault(); $(this).trigger("change"); diChuyen(this, 1); }
            else if (e.keyCode === 38) { e.preventDefault(); $(this).trigger("change"); diChuyen(this, -1); }
        })
        .on("change" + NS, "#chkNDGop_DuCot", function () {
            N.duCot = this.checked;
            $("#tblNDGop tbody").css("opacity", .5);
            Promise.all(N.ds.map(function (o) { return N.napCot(o, cotHien(o)); })).then(function () { $("#tblNDGop tbody").css("opacity", 1); N.ve(); }, function (e) {
                $("#tblNDGop tbody").css("opacity", 1); edu.system.alert("Không tải được cột: " + e.message, "w");
            });
        })
        .on("click" + NS, "#btnNDGop_Luu", function () { N.luu(); })
        .on("click" + NS, "#btnNDGop_Tinh", function () { N.tinhLai(); })
        .on("click" + NS, "#btnNDGop_Xuat", function () { N.xuat(); })
        .on("click" + NS, ".btnNDGop_Mo", function (e) {
            e.preventDefault();
            var id = $(this).attr("data-id");
            if (N.oDoi().length && !window.confirm("Có ô đã sửa chưa lưu. Mở danh sách khác sẽ bỏ các thay đổi chưa lưu. Tiếp tục?")) return;
            N.boQuaHoi = true;
            $("#modalNDGop").modal("hide");
            var me = main_doc && main_doc.NhapDiem;
            if (!me) return;
            // giống bấm "Chọn" ở danh sách: mở màn nhập điểm của 1 danh sách
            if (!(me.dtDSDiem || []).some(function (x) { return x.ID == id; })) {
                var d = (N.nhom || []).find(function (x) { return x.ID == id; });
                if (d) me.dtDSDiem = (me.dtDSDiem || []).concat([d]);
            }
            setTimeout(function () {
                me.strDSDiem_Id = id;
                me.toggle_detail(id);
                if (typeof me.getList_DauDiem === "function") me.getList_DauDiem(id);
            }, 350);
        })
        .on("hide.bs.modal" + NS, "#modalNDGop", function (e) {
            if (N.boQuaHoi) { N.boQuaHoi = false; return; }
            var n = N.oDoi().length;
            if (n && !window.confirm("Còn " + n + " ô đã sửa chưa lưu. Đóng và bỏ thay đổi?")) e.preventDefault();
        });

    var P = window.NhapDiem.prototype;
    if (!P.__ndgop) {
        P.__ndgop = true;
        var goc = P.genTable_Hoc;
        if (typeof goc === "function") P.genTable_Hoc = function (data) {
            var r = goc.apply(this, arguments);
            try { var d = data; setTimeout(function () { N.ganNut(d); }, 0); } catch (e) { }
            return r;
        };
        // tìm lại (đổi bộ lọc) -> lấy lại danh sách của GV
        $(document).on("click" + NS, "#btnSearch", function () { N.cacheDS = {}; });
    }
})();
