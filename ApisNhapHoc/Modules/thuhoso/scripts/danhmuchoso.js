/*----------------------------------------------
--Discription: [2026-12-01] Tổng hợp danh mục hồ sơ đầu vào — màn Thu hồ sơ nhập học (Đông Á)
--  Nút "Danh mục hồ sơ đầu vào" -> hộp xem toàn bộ SV của kế hoạch nhập học đang chọn: lọc Khóa / Ngành / Lớp / tình trạng hồ sơ,
--  tìm nhanh, xem từng trang, Xuất Excel 1 sheet theo mẫu "Tổng hợp danh mục hồ sơ đầu vào".
--  API (chỉ đọc): SV_AICreate_XuatHoSo_MH -> AICREATE_XUAT_HOSOSV.LayDSLoaiHoSo_KeHoach (cột giấy tờ của kế hoạch)
--                                         + AICREATE_XUAT_HOSOSV.LayDSDanhMucHoSoDauVao (mỗi SV 1 dòng, DS_HOSO = "loaihoso_id:soluong,...").
--  Ô giấy tờ: đã nộp (số lượng > 0) = "x"; chưa nộp: hồ sơ Bắt buộc = "K", Tự chọn = để trống.
--  Màn nạp bằng AJAX (SPA): sự kiện gắn kiểu ủy quyền trên document (namespace .dmhs), hộp thoại dựng lại mỗi lần nạp file.
----------------------------------------------*/
(function () {
    var NS = ".dmhs";
    var D = window.DMHoSoDauVao = {
        ACTION_LOAI: "SV_AICreate_XuatHoSo_MH/DSA4BRINLiAoCS4SLh4KJAkuICIp",
        FUNC_LOAI: "AICREATE_XUAT_HOSOSV.LayDSLoaiHoSo_KeHoach",
        ACTION_DS: "SV_AICreate_XuatHoSo_MH/DSA4BRIFIC8pDDQiCS4SLgUgNBcgLgPP",
        FUNC_DS: "AICREATE_XUAT_HOSOSV.LayDSDanhMucHoSoDauVao",
        SO_DONG_TRANG: 100,
        loai: [],      // cột giấy tờ: { ID, TEN, TENNGAN, BATBUOC }
        rows: [],      // toàn bộ SV của kế hoạch (đã chuẩn hóa)
        loc: [],       // sau khi lọc
        trang: 1,
        keHoach: { id: "", ten: "" },
        cache: {}      // key kế hoạch|điều kiện -> { loai, rows }
    };

    function esc(v) {
        return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function boDau(s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    }
    // Tên cột ngắn theo mẫu của trường; không khớp thì cắt trước "(" / ":"
    function tenNgan(ten) {
        var t = String(ten || ""), b = boDau(t);
        var MAU = [
            [/tot nghiep tam thoi/, "Giấy chứng nhận tốt nghiệp tạm thời"],
            [/ket qua thi/, "Giấy chứng nhận kết quả thi"],
            [/hoc ba/, "Học bạ THPT công chứng"],
            [/bang tot nghiep/, "Bằng tốt nghiệp THPT công chứng"],
            [/so yeu ly lich|ly lich hoc sinh/, "Sơ yếu lý lịch"],
            [/khai sinh/, "Giấy khai sinh bản sao/trích lục"],
            [/can cuoc/, "Căn cước/CCCD công chứng"],
            [/giay bao nhap hoc/, "Giấy báo nhập học"],
            [/ngoai ngu/, "Chứng chỉ ngoại ngữ"],
            [/uu tien/, "Giấy xác nhận khu vực/đối tượng ưu tiên"]
        ];
        for (var i = 0; i < MAU.length; i++) if (MAU[i][0].test(b)) return MAU[i][1];
        t = t.split(/[(:]/)[0].replace(/\s+/g, " ").trim();
        return t.length > 45 ? t.substring(0, 42) + "..." : t;
    }
    function ngay(s) {
        var m = String(s || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (!m) return String(s || "");
        return (m[1].length < 2 ? "0" : "") + m[1] + "/" + (m[2].length < 2 ? "0" : "") + m[2] + "/" + m[3];
    }
    function soKhoa(r) {
        var m = String(r.KHOA_MA || "").match(/(\d+)\s*$/) || String(r.KHOA_TEN || "").match(/(\d+)\s*$/);
        return m ? m[1] : (r.KHOA_TEN || "");
    }

    function goi(action, func, thamSo) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({ action: action, func: func, iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data.Success) { reject(new Error(data.Message || "API trả lỗi")); return; }
                    resolve(data.Data || []);
                },
                error: function (er) { reject(new Error(er && er.statusText ? er.statusText : JSON.stringify(er))); },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    }

    // Chuẩn hóa 1 dòng: tách DS_HOSO thành map loại -> số lượng, tính ô x/K/trống và tình trạng đủ/thiếu hồ sơ bắt buộc
    function chuanHoa(dt, loai) {
        dt.forEach(function (r) {
            var map = {};
            String(r.DS_HOSO || "").split(",").forEach(function (p) {
                var i = p.lastIndexOf(":");
                if (i > 0) map[p.substring(0, i)] = parseFloat(p.substring(i + 1)) || 0;
            });
            r._hs = {};
            r._thieu = 0;
            loai.forEach(function (l) {
                var daNop = (map[l.ID] || 0) > 0;
                r._hs[l.ID] = daNop ? "x" : (l.BATBUOC ? "K" : "");
                if (!daNop && l.BATBUOC) r._thieu++;
            });
            r._ngaySinh = ngay(r.NGAYSINH);
            r._lop = r.LOP_TEN || (r.LOP_DUKIEN ? r.LOP_DUKIEN + " (dự kiến)" : "");
            r._khoa = soKhoa(r);
            r._tim = boDau([r.MASO, r.HOTEN, r.CCCD, r._lop].join(" "));
        });
        return dt;
    }

    D.cot = function () {
        var TT = "THÔNG TIN SINH VIÊN", HS = "DANH MỤC HỒ SƠ ĐẦU VÀO (x: đã nộp, K: chưa nộp)";
        var c = [
            { header: "Mã sinh viên", field: "MASO", group: TT },
            { header: "Họ và tên", field: "HOTEN", group: TT },
            { header: "Ngày sinh", field: "_ngaySinh", align: "center", group: TT },
            { header: "Lớp", field: "_lop", group: TT },
            { header: "Nơi sinh", field: "NOISINH", group: TT },
            { header: "Giới tính", field: "GIOITINH", align: "center", group: TT },
            { header: "Dân tộc", field: "DANTOC", group: TT },
            { header: "Quốc tịch", field: "QUOCTICH", group: TT },
            { header: "Khóa", field: "_khoa", align: "center", group: TT },
            { header: "Ngành đào tạo", field: "NGANH_TEN", group: TT },
            { header: "Căn cước công dân", field: "CCCD", group: TT }
        ];
        D.loai.forEach(function (l) {
            c.push({ header: l.TENNGAN, align: "center", group: HS, _loai: l, render: function (r) { return r._hs[l.ID]; } });
        });
        return c;
    };

    /*------------------------------------------
    --Discription: Hộp thoại
    -------------------------------------------*/
    D.dungHop = function () {
        $("#modalDMHS").remove();
        var s = '<div class="modal fade" id="modalDMHS" tabindex="-1" role="dialog" aria-hidden="true">'
            + '<div class="modal-dialog modal-xl modal-dialog-scrollable" style="max-width:96vw">'
            + '<div class="modal-content">'
            + '<div class="modal-header"><h4 class="modal-title modal-name"><a><i class="fa-solid fa-table-list me-1"></i> Tổng hợp danh mục hồ sơ đầu vào</a>'
            + ' <span id="lblDMHS_KeHoach" class="fz14 color-888 ms-2"></span></h4>'
            + '<button type="button" class="btn-close" data-bs-dismiss="modal" data-dismiss="modal" aria-label="Đóng"></button></div>'
            + '<div class="modal-body">'
            + '<div class="row g-2 mb-2 align-items-end">'
            + ' <div class="col-6 col-md-2"><label class="form-label mb-1 fz13 color-888">Điều kiện</label>'
            + '  <select id="dropDMHS_DieuKien" class="form-select form-select-sm"><option value="1">Đã nhập học (đã phân lớp)</option><option value="0">Chưa nhập học</option><option value="-1">Toàn bộ</option></select></div>'
            + ' <div class="col-6 col-md-2"><label class="form-label mb-1 fz13 color-888">Khóa</label><select id="dropDMHS_Khoa" class="form-select form-select-sm"></select></div>'
            + ' <div class="col-6 col-md-2"><label class="form-label mb-1 fz13 color-888">Ngành</label><select id="dropDMHS_Nganh" class="form-select form-select-sm"></select></div>'
            + ' <div class="col-6 col-md-2"><label class="form-label mb-1 fz13 color-888">Lớp</label><select id="dropDMHS_Lop" class="form-select form-select-sm"></select></div>'
            + ' <div class="col-6 col-md-2"><label class="form-label mb-1 fz13 color-888">Tình trạng hồ sơ</label>'
            + '  <select id="dropDMHS_TinhTrang" class="form-select form-select-sm"><option value="">Tất cả</option><option value="thieu">Còn thiếu hồ sơ bắt buộc</option><option value="du">Đủ hồ sơ bắt buộc</option></select></div>'
            + ' <div class="col-6 col-md-2"><label class="form-label mb-1 fz13 color-888">Tìm nhanh</label><input id="txtDMHS_Tim" type="text" class="form-control form-control-sm" placeholder="Mã SV, họ tên, CCCD, lớp..."></div>'
            + '</div>'
            + '<div id="lblDMHS_TongHop" class="mb-2 fz13"></div>'
            + '<div style="overflow:auto;max-height:calc(100vh - 330px);border:1px solid #e3e8ef;border-radius:8px">'
            + ' <table id="tblDMHS" class="table table-bordered table-hover table-sm mb-0" style="font-size:12.5px;white-space:nowrap"><thead style="position:sticky;top:0;z-index:2;background:#f3f6fb"></thead><tbody></tbody></table>'
            + '</div>'
            + '<div class="d-flex justify-content-between align-items-center mt-2 flex-wrap gap-2">'
            + ' <div class="fz13 color-888">x: đã nộp &nbsp;·&nbsp; K: chưa nộp (hồ sơ bắt buộc) &nbsp;·&nbsp; để trống: hồ sơ tự chọn chưa nộp</div>'
            + ' <div id="zoneDMHS_Trang" class="d-flex gap-1 align-items-center"></div>'
            + '</div>'
            + '</div>'
            + '<div class="modal-footer">'
            + ' <button type="button" id="btnDMHS_XuatExcel" class="btn btn-success"><i class="fa-solid fa-file-excel me-1"></i> Xuất Excel</button>'
            + ' <button type="button" class="btn btn-default" data-bs-dismiss="modal" data-dismiss="modal"><i class="fa fa-times me-1"></i> Đóng</button>'
            + '</div></div></div></div>';
        $("body").append(s);
    };

    D.mo = function () {
        var strId = edu.util.getValById("dropKeHoachNhapHoc_ThuHoSo");
        if (!strId || strId === "xxx") { edu.system.alert("Hãy chọn kế hoạch nhập học trước.", "w"); return; }
        D.keHoach = { id: strId, ten: $.trim($("#dropKeHoachNhapHoc_ThuHoSo option:selected").text()) };
        D.cache = {};   // mỗi lần mở lấy dữ liệu mới; đổi Điều kiện trong hộp thì dùng lại
        if (!$("#modalDMHS").length) D.dungHop();
        $("#lblDMHS_KeHoach").text("Kế hoạch: " + D.keHoach.ten);
        var dk = $('input[name="rdThuHoSo"]:checked').val();
        $("#dropDMHS_DieuKien").val(dk === "0" || dk === "-1" ? dk : "1");
        $("#modalDMHS").modal("show");
        D.nap();
    };

    D.nap = function () {
        var dk = $("#dropDMHS_DieuKien").val();
        var key = D.keHoach.id + "|" + dk;
        $("#tblDMHS thead").html("");
        $("#tblDMHS tbody").html('<tr><td class="text-center color-888 p-4">Đang tải dữ liệu...</td></tr>');
        $("#lblDMHS_TongHop").html("");
        var p = D.cache[key] ? Promise.resolve(D.cache[key]) : Promise.all([
            goi(D.ACTION_LOAI, D.FUNC_LOAI, { strKeHoach_Id: D.keHoach.id }),
            goi(D.ACTION_DS, D.FUNC_DS, { strKeHoach_Id: D.keHoach.id, dDaNhapHoc: dk })
        ]).then(function (kq) {
            var loai = (kq[0] || []).map(function (l) {
                return { ID: l.ID, TEN: l.TEN, TENNGAN: tenNgan(l.TEN), BATBUOC: String(l.BATBUOC) === "1" };
            });
            var c = { loai: loai, rows: chuanHoa(kq[1] || [], loai) };
            D.cache[key] = c;
            return c;
        });
        p.then(function (c) {
            D.loai = c.loai;
            D.rows = c.rows;
            D.dungLoc();
            D.locLai();
        }).then(null, function (ex) {
            $("#tblDMHS tbody").html('<tr><td class="text-center text-danger p-4">Không tải được dữ liệu: ' + esc(ex.message) + '</td></tr>');
        });
    };

    // Ô lọc Khóa / Ngành / Lớp dựng từ dữ liệu; Lớp phụ thuộc Khóa + Ngành đang chọn
    function dsChon(rows, khoa, ten) {
        var m = {};
        rows.forEach(function (r) { var k = r[khoa]; if (k) m[k] = r[ten] || k; });
        return Object.keys(m).map(function (k) { return { id: k, ten: m[k] }; })
            .sort(function (a, b) { return String(a.ten).localeCompare(String(b.ten), "vi"); });
    }
    function doSelect(id, arr, tatCa, giu) {
        var h = '<option value="">' + tatCa + '</option>';
        arr.forEach(function (o) { h += '<option value="' + esc(o.id) + '">' + esc(o.ten) + '</option>'; });
        $("#" + id).html(h);
        if (giu && arr.some(function (o) { return o.id === giu; })) $("#" + id).val(giu);
    }
    D.dungLoc = function () {
        doSelect("dropDMHS_Khoa", dsChon(D.rows, "DAOTAO_KHOADAOTAO_ID", "KHOA_TEN"), "Tất cả khóa", $("#dropDMHS_Khoa").val());
        doSelect("dropDMHS_Nganh", dsChon(D.rows, "NGANH_ID", "NGANH_TEN"), "Tất cả ngành", $("#dropDMHS_Nganh").val());
        D.dungLop();
    };
    D.dungLop = function () {
        var k = $("#dropDMHS_Khoa").val(), n = $("#dropDMHS_Nganh").val();
        var r = D.rows.filter(function (x) { return (!k || x.DAOTAO_KHOADAOTAO_ID === k) && (!n || x.NGANH_ID === n); });
        r.forEach(function (x) { x._lopKey = x.DAOTAO_LOPQUANLY_ID || (x.LOP_DUKIEN ? "DK:" + x.LOP_DUKIEN : ""); });
        doSelect("dropDMHS_Lop", dsChon(r, "_lopKey", "_lop"), "Tất cả lớp", $("#dropDMHS_Lop").val());
    };

    D.locLai = function () {
        var k = $("#dropDMHS_Khoa").val(), n = $("#dropDMHS_Nganh").val(), l = $("#dropDMHS_Lop").val();
        var tt = $("#dropDMHS_TinhTrang").val(), tim = boDau($.trim($("#txtDMHS_Tim").val() || ""));
        D.loc = D.rows.filter(function (x) {
            if (k && x.DAOTAO_KHOADAOTAO_ID !== k) return false;
            if (n && x.NGANH_ID !== n) return false;
            if (l && (x.DAOTAO_LOPQUANLY_ID || (x.LOP_DUKIEN ? "DK:" + x.LOP_DUKIEN : "")) !== l) return false;
            if (tt === "thieu" && !x._thieu) return false;
            if (tt === "du" && x._thieu) return false;
            if (tim && x._tim.indexOf(tim) < 0) return false;
            return true;
        });
        var iThieu = D.loc.filter(function (x) { return x._thieu; }).length;
        $("#lblDMHS_TongHop").html('Hiển thị <b>' + D.loc.length.toLocaleString("vi-VN") + '</b> / ' + D.rows.length.toLocaleString("vi-VN")
            + ' sinh viên &nbsp;·&nbsp; Đủ hồ sơ bắt buộc: <b class="text-success">' + (D.loc.length - iThieu).toLocaleString("vi-VN")
            + '</b> &nbsp;·&nbsp; Còn thiếu: <b class="text-danger">' + iThieu.toLocaleString("vi-VN") + '</b>');
        D.trang = 1;
        D.ve();
    };

    D.ve = function () {
        var cols = D.cot();
        var h1 = '<tr><th rowspan="2" class="text-center align-middle">TT</th><th colspan="11" class="text-center">THÔNG TIN SINH VIÊN</th>';
        if (D.loai.length) h1 += '<th colspan="' + D.loai.length + '" class="text-center">DANH MỤC HỒ SƠ ĐẦU VÀO</th>';
        h1 += '</tr><tr>';
        cols.forEach(function (c) {
            var t = c._loai ? ' title="' + esc(c._loai.TEN + (c._loai.BATBUOC ? " — Bắt buộc" : " — Tự chọn")) + '" style="white-space:normal;min-width:90px;max-width:130px"' : '';
            h1 += '<th class="text-center align-middle"' + t + '>' + esc(c.header) + (c._loai && c._loai.BATBUOC ? ' <span class="text-danger">*</span>' : '') + '</th>';
        });
        $("#tblDMHS thead").html(h1 + '</tr>');
        var iSo = Math.max(1, Math.ceil(D.loc.length / D.SO_DONG_TRANG));
        if (D.trang > iSo) D.trang = iSo;
        var bd = (D.trang - 1) * D.SO_DONG_TRANG, arr = D.loc.slice(bd, bd + D.SO_DONG_TRANG);
        var b = "";
        arr.forEach(function (r, i) {
            b += '<tr><td class="text-center">' + (bd + i + 1) + '</td>';
            cols.forEach(function (c) {
                var v = c.render ? c.render(r) : r[c.field];
                var cls = c._loai ? (v === "x" ? ' class="text-center text-success fw-bold"' : (v === "K" ? ' class="text-center text-danger fw-bold"' : ' class="text-center"')) : (c.align === "center" ? ' class="text-center"' : '');
                b += '<td' + cls + '>' + esc(v) + '</td>';
            });
            b += '</tr>';
        });
        $("#tblDMHS tbody").html(b || '<tr><td colspan="' + (cols.length + 1) + '" class="text-center color-888 p-4">Không có sinh viên nào theo điều kiện đã chọn.</td></tr>');
        var p = '';
        if (iSo > 1) {
            p += '<button type="button" class="btn btn-sm btn-default btnDMHS_Trang" data-trang="' + (D.trang - 1) + '"' + (D.trang <= 1 ? ' disabled' : '') + '>&laquo;</button>';
            p += '<span class="fz13 mx-1">Trang ' + D.trang + ' / ' + iSo + '</span>';
            p += '<button type="button" class="btn btn-sm btn-default btnDMHS_Trang" data-trang="' + (D.trang + 1) + '"' + (D.trang >= iSo ? ' disabled' : '') + '>&raquo;</button>';
        }
        $("#zoneDMHS_Trang").html(p);
    };

    /*------------------------------------------
    --Discription: Xuất Excel (Corei/exportexcel.js — index.aspx chưa nạp sẵn thì tự nạp)
    -------------------------------------------*/
    D.canExporter = function (cb) {
        var ready = function () { return !!(window.edu && edu.exporter && typeof edu.exporter.exportWithConfirm === "function"); };
        var dangKy = function () { if (!ready() && typeof window.exportexcel === "function" && window.exportexcelApi) edu.exporter = new window.exportexcel(); };
        dangKy();
        if (ready()) { cb(edu.exporter); return; }
        if (!window.__dmhsNapExporter) {
            window.__dmhsNapExporter = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = "Corei/exportexcel.js?v=1.9.4.0";
                s.onload = function () { resolve(); };
                s.onerror = function () { window.__dmhsNapExporter = null; reject(new Error("không tải được Corei/exportexcel.js")); };
                document.head.appendChild(s);
            });
        }
        window.__dmhsNapExporter.then(function () {
            dangKy();
            if (!ready()) throw new Error("Corei/exportexcel.js không đăng ký được edu.exporter");
            cb(edu.exporter);
        }).then(null, function (ex) {
            edu.system.alert("Chưa dùng được chức năng Xuất Excel: " + ex.message, "w");
        });
    };
    D.xuat = function () {
        if (!D.loc.length) { edu.system.alert("Không có sinh viên nào để xuất.", "w"); return; }
        var sub = ["Kế hoạch nhập học: " + D.keHoach.ten + " — " + $("#dropDMHS_DieuKien option:selected").text()];
        [["dropDMHS_Khoa", "Khóa"], ["dropDMHS_Nganh", "Ngành"], ["dropDMHS_Lop", "Lớp"], ["dropDMHS_TinhTrang", "Tình trạng hồ sơ"]].forEach(function (o) {
            if ($("#" + o[0]).val()) sub.push(o[1] + ": " + $.trim($("#" + o[0] + " option:selected").text()));
        });
        if ($.trim($("#txtDMHS_Tim").val() || "")) sub.push("Tìm: " + $.trim($("#txtDMHS_Tim").val()));
        sub.push("Ghi chú: Đã nộp: x | Chưa nộp: K | để trống ở các cột hồ sơ tự chọn nếu không có.");
        D.canExporter(function (exp) {
            exp.exportWithConfirm({
                fileName: "TongHop_DanhMucHoSoDauVao",
                title: "TỔNG HỢP DANH MỤC HỒ SƠ ĐẦU VÀO",
                subTitles: sub,
                sttHeader: "TT",
                columns: D.cot(),
                data: D.loc
            });
        });
    };

    /*------------------------------------------
    --Discription: Gắn sự kiện (ủy quyền, gỡ trước khi gắn lại khi màn nạp lại)
    -------------------------------------------*/
    $(document).off(NS)
        .on("click" + NS, "#btnDMHS_Mo", function (e) { e.preventDefault(); D.mo(); })
        .on("change" + NS, "#dropDMHS_DieuKien", function () { D.nap(); })
        .on("change" + NS, "#dropDMHS_Khoa, #dropDMHS_Nganh", function () { D.dungLop(); D.locLai(); })
        .on("change" + NS, "#dropDMHS_Lop, #dropDMHS_TinhTrang", function () { D.locLai(); })
        .on("input" + NS, "#txtDMHS_Tim", function () {
            clearTimeout(D._hTim);
            D._hTim = setTimeout(D.locLai, 250);
        })
        .on("click" + NS, ".btnDMHS_Trang", function () { D.trang = parseInt($(this).attr("data-trang"), 10) || 1; D.ve(); })
        .on("click" + NS, "#btnDMHS_XuatExcel", function () { D.xuat(); });
    D.dungHop();
})();
