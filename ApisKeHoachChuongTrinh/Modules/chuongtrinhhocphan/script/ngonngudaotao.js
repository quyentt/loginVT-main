/*----------------------------------------------
--Discription: [2026-12-02] Ngôn ngữ đào tạo — màn Chương trình - học phần (KHCT.CTHP), yêu cầu của CMC
--  Khai ngôn ngữ đào tạo cho từng chương trình và khai riêng cho từng sinh viên. Danh mục ngôn ngữ do trường tự khai
--  (nút "Danh mục ngôn ngữ" trong hộp thoại; bảng AICREATE_NGONNGU_DM - mặc định có Tiếng Việt / Tiếng Anh / Song ngữ Việt - Anh).
--  Phụ lục văn bằng (ô "Ngôn ngữ đào tạo") lấy theo thứ tự: khai riêng SV > khai cho chương trình > mặc định Tiếng Việt.
--  API: SV_AICreate_NgonNgu_MH (SinhVienAPI) -> package AICREATE_NGONNGU, bảng AICREATE_NGONNGU_DAOTAO (+ _LICHSU).
--  Chỗ mở: dòng "Ngôn ngữ ĐT" trên thẻ chương trình, nút "Ngôn ngữ ĐT" ở dạng cây và ở tiêu đề màn Cập nhật CTĐT;
--  nút "Danh mục ngôn ngữ ĐT" cạnh Dạng thẻ / Dạng cây mở thẳng danh mục.
--  Trường chưa có API (404) thì không hiện gì. Gắn vào cthp.js bằng cách bọc genBox_ChuongTrinh / genTree_ChuongTrinh /
--  viewEdit_ChuongTrinh của ChuongTrinhHocPhan.prototype (không sửa cthp.js).
----------------------------------------------*/
(function () {
    if (typeof window.ChuongTrinhHocPhan !== "function" || !window.jQuery) return;
    var $ = window.jQuery;
    var NS = ".nndt";
    var A = "SV_AICreate_NgonNgu_MH/";
    var N = window.NgonNguDaoTao = {
        ACT: {
            DS: [A + "DSA4BRIPJi4vDyY0", "AICREATE_NGONNGU.LayDSNgonNgu"],
            CTDT: [A + "DSA4BRIPJi4vDyY0HgIVBRUP", "AICREATE_NGONNGU.LayDSNgonNgu_CTDT"],
            SV: [A + "DSA4BRISKC8pFygkLx4PJi4vDyY0", "AICREATE_NGONNGU.LayDSSinhVien_NgonNgu"],
            LUU_CTDT: [A + "DTQ0Hg8mLi8PJjQeAhUFFQPP", "AICREATE_NGONNGU.Luu_NgonNgu_CTDT"],
            LUU_SV: [A + "DTQ0Hg8mLi8PJjQeEigvKRcoJC8P", "AICREATE_NGONNGU.Luu_NgonNgu_SinhVien"],
            DM_LUU: [A + "DTQ0HgUMDyYuLw8mNAPP", "AICREATE_NGONNGU.Luu_DMNgonNgu"],
            DM_XOA: [A + "GS4gHgUMDyYuLw8mNAPP", "AICREATE_NGONNGU.Xoa_DMNgonNgu"]
        },
        LO: 100,          // số Id mỗi lần gửi (tham số API tối đa 4000 ký tự)
        coAPI: null,      // null: chưa biết; false: trường chưa có API -> ẩn
        dsNgonNgu: [],
        map: {},          // Id CTĐT -> dòng LayDSNgonNgu_CTDT
        ct: null,         // CTĐT đang mở { ID, TEN, MA }
        sv: [],
        chon: {}
    };
    var MAU_NGUON = {
        SV: { ten: "Khai riêng", mau: "#7c3aed", nen: "#f3efff" },
        CTDT: { ten: "Theo chương trình", mau: "#0f766e", nen: "#e8f7f4" },
        MACDINH: { ten: "Mặc định", mau: "#6b7280", nen: "#f1f3f6" }
    };

    function esc(v) {
        return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function boDau(s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    }
    function hienThi(ten, tenTA) {
        ten = $.trim(ten || ""); tenTA = $.trim(tenTA || "");
        if (!ten) return tenTA;
        if (!tenTA) return ten;
        return ten + " (" + tenTA + ")";
    }
    function nhanNguon(nguon) {
        var m = MAU_NGUON[nguon] || MAU_NGUON.MACDINH;
        return '<span style="display:inline-block;font-size:11px;font-weight:600;padding:1px 7px;border-radius:10px;color:' + m.mau + ';background:' + m.nen + '">' + m.ten + '</span>';
    }
    function thongBao(msg, loai) {
        try { edu.system.alert(msg, loai); } catch (e) { window.alert(msg); }
    }

    function goi(act, thamSo) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({ action: act[0], func: act[1], iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data || []);
                },
                error: function (er) {
                    var e = new Error(er && er.status ? ("Lỗi " + er.status + (er.statusText ? " " + er.statusText : "")) : "Không gọi được API");
                    e.status = er && er.status;
                    reject(e);
                },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    }
    function chiaLo(arr, n) {
        var kq = [];
        for (var i = 0; i < arr.length; i += n) kq.push(arr.slice(i, i + n));
        return kq;
    }
    function danhDauAPI(err) {
        if (err && (err.status === 404 || err.status === 405)) N.coAPI = false;
    }

    // Lấy ngôn ngữ của nhiều CTĐT (chia lô), ghi vào N.map
    N.layCTDT = function (ids) {
        if (N.coAPI === false) return Promise.reject(new Error("Chưa có API"));
        ids = ids.filter(function (x, i) { return x && ids.indexOf(x) === i; });
        if (!ids.length) return Promise.resolve();
        return Promise.all(chiaLo(ids, N.LO).map(function (lo) {
            return goi(N.ACT.CTDT, { strDaoTao_ChuongTrinh_Id: lo.join(",") });
        })).then(function (kq) {
            N.coAPI = true;
            kq.forEach(function (dt) { (dt || []).forEach(function (r) { N.map[r.DAOTAO_TOCHUCCHUONGTRINH_ID] = r; }); });
        }, function (err) { danhDauAPI(err); throw err; });
    };
    N.layDSNgonNgu = function (bTaiLai) {
        if (N.dsNgonNgu.length && !bTaiLai) return Promise.resolve(N.dsNgonNgu);
        return goi(N.ACT.DS, {}).then(function (dt) { N.dsNgonNgu = dt || []; return N.dsNgonNgu; });
    };

    /* ---------- gắn vào thẻ / cây / tiêu đề màn cập nhật ---------- */
    function dongThe(id) {
        var r = N.map[id];
        var ten = r ? (r.TEN_HIENTHI || hienThi(r.TEN_NGONNGU, r.TENTA_NGONNGU)) : "Tiếng Việt (Vietnamese)";
        var phu = !r || r.NGUON === "MACDINH" ? " · mặc định" : "";
        var rieng = r && Number(r.SO_SV_RIENG) > 0 ? " · " + r.SO_SV_RIENG + " SV riêng" : "";
        return '<p class="nndt-the" style="margin-top:4px">'
            + '<a class="nndt-mo poiter" data-id="' + esc(id) + '" title="Khai ngôn ngữ đào tạo (dùng cho phụ lục văn bằng)" style="color:#0f766e;font-weight:600;text-decoration:none">'
            + '<i class="fa-solid fa-language"></i> Ngôn ngữ ĐT: ' + esc(ten) + '<span style="color:#7a869a;font-weight:400">' + esc(phu + rieng) + '</span>'
            + ' <i class="fa-solid fa-pen-to-square" style="font-size:11px"></i></a></p>';
    }
    N.ganThe = function (data) {
        var ids = (data || []).map(function (r) { return r.ID; });
        N.layCTDT(ids).then(function () {
            ids.forEach(function (id) {
                var $the = $("#view_" + id);
                if (!$the.length) return;
                $the.find(".nndt-the").remove();
                $the.find(".inner").append(dongThe(id));
            });
            $("#zoneBox_ChuongTrinh .nndt-mo").off("click" + NS).on("click" + NS, function (e) {
                e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
                N.mo($(this).attr("data-id"));
            });
        }).catch(function () { });
    };
    N.ganCay = function () {
        var $nut = $(".btnTreeOpen[data-id]");
        if (!$nut.length) return;
        var ids = $nut.map(function () { return $(this).attr("data-id"); }).get();
        N.layCTDT(ids).then(function () {
            $nut.each(function () {
                var id = $(this).attr("data-id");
                var $act = $(this).closest(".cthp-actions");
                $act.find(".nndt-cay").remove();
                var r = N.map[id];
                var tieuDe = "Ngôn ngữ đào tạo: " + (r ? (r.TEN_HIENTHI || hienThi(r.TEN_NGONNGU, r.TENTA_NGONNGU)) : "Tiếng Việt (Vietnamese)");
                $act.append('<a class="btn btn-default btn-soft-info poiter nndt-cay" data-id="' + esc(id) + '" title="' + esc(tieuDe) + '"><i class="fa-solid fa-language"></i>Ngôn ngữ ĐT</a>');
            });
            $(".nndt-cay").off("click" + NS).on("click" + NS, function (e) {
                e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
                N.mo($(this).attr("data-id"));
            });
        }).catch(function () { });
    };
    N.ganTieuDe = function (id) {
        $("#btnNNDT_TieuDe").remove();
        N.idTieuDe = id;
        if (!id || N.coAPI === false) return;
        N.layCTDT([id]).then(function () {
            $("#btnNNDT_TieuDe").remove();
            var r = N.map[id];
            var ten = r ? (r.TEN_HIENTHI || hienThi(r.TEN_NGONNGU, r.TENTA_NGONNGU)) : "Tiếng Việt (Vietnamese)";
            var $b = $('<a id="btnNNDT_TieuDe" class="poiter" title="Khai ngôn ngữ đào tạo" style="display:inline-block;margin-left:10px;font-size:13px;font-weight:600;color:#fff;border:1px solid rgba(255,255,255,.7);border-radius:14px;padding:2px 10px;vertical-align:middle;text-decoration:none">'
                + '<i class="fa-solid fa-language"></i> Ngôn ngữ ĐT: ' + esc(ten) + '</a>');
            $b.on("click" + NS, function (e) { e.preventDefault(); e.stopPropagation(); N.mo(id); });
            $("#lblNoiDungChuongTrinh").after($b);
        }).catch(function () { });
    };
    N.lamMoiChoGan = function (id) {
        // cập nhật lại dòng trên thẻ / nút cây / tiêu đề sau khi lưu
        N.layCTDT([id]).then(function () {
            var $the = $("#view_" + id);
            if ($the.length) { $the.find(".nndt-the").remove(); $the.find(".inner").append(dongThe(id)); }
            $("#zoneBox_ChuongTrinh .nndt-mo").off("click" + NS).on("click" + NS, function (e) {
                e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
                N.mo($(this).attr("data-id"));
            });
            if ($("#btnNNDT_TieuDe").length) N.ganTieuDe(id);
        }).catch(function () { });
    };

    /* ---------- hộp thoại ---------- */
    N.dungHop = function () {
        $("#modalNNDT").remove();
        var oSel = 'class="form-control form-select" style="appearance:auto;-webkit-appearance:menulist"';
        var oSelHep = function (w) { return 'class="form-control form-select" style="width:auto;min-width:' + w + 'px;appearance:auto;-webkit-appearance:menulist"'; };
        var s = '<div class="modal fade" id="modalNNDT" tabindex="-1" role="dialog" aria-hidden="true">'
            + '<div class="modal-dialog modal-lg modal-xl" style="max-width:1100px;width:96vw">'
            + '<div class="modal-content">'
            + '<div class="modal-header" style="display:flex;align-items:center">'
            + ' <h4 class="modal-title" style="flex:1;min-width:0;margin:0"><i class="fa-solid fa-language" style="color:#0f766e"></i> Ngôn ngữ đào tạo'
            + '  <div id="lblNNDT_CT" style="font-size:13px;font-weight:400;color:#6b7280;margin-top:2px"></div></h4>'
            + ' <button type="button" class="close btn-close" data-bs-dismiss="modal" data-dismiss="modal" aria-label="Đóng"><span aria-hidden="true" class="nndt-x">&times;</span></button>'
            + '</div>'
            + '<div class="modal-body" style="background:#f7f9fc">'
            + ' <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;color:#4b5563;background:#eef6ff;border:1px solid #d6e6fb;border-radius:8px;padding:8px 12px;margin-bottom:12px">'
            + '  <div style="flex:1;min-width:260px"><i class="fa-solid fa-circle-info" style="color:#2563eb"></i> Dùng cho ô <b>Ngôn ngữ đào tạo</b> trên <b>Phụ lục văn bằng</b>. Thứ tự áp dụng: '
            + '  <b>khai riêng sinh viên</b> → <b>khai cho chương trình</b> → mặc định <b id="lblNNDT_MacDinh">Tiếng Việt (Vietnamese)</b>.</div>'
            + '  <button type="button" id="btnNNDT_DMToggle" class="btn btn-default btn-sm" style="background:#fff;border:1px solid #6366f1;color:#4338ca;font-weight:600" title="Khai báo danh mục ngôn ngữ đào tạo (thêm / sửa / đặt mặc định / ngừng dùng)"><i class="fa-solid fa-list-check"></i> Danh mục ngôn ngữ</button>'
            + ' </div>'
            // Danh muc ngon ngu (an, mo bang nut "Danh muc ngon ngu")
            + ' <div id="zoneNNDT_DM" style="display:none;background:#fff;border:1px solid #c7d2fe;border-radius:10px;padding:14px 16px;margin-bottom:12px">'
            + '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">'
            + '   <div style="font-weight:600;font-size:14px;color:#1f2d3d"><i class="fa-solid fa-list-check" style="color:#4f46e5"></i> Danh mục ngôn ngữ đào tạo</div>'
            + '   <span style="font-size:12px;color:#6b7280">Thêm ngôn ngữ mới, sửa tên in, đặt mặc định hoặc ngừng dùng. Ngôn ngữ đã khai cho chương trình / SV thì không xóa được, chỉ ngừng dùng.</span>'
            + '  </div>'
            + '  <div class="row" style="margin:0 -6px">'
            + '   <div class="col-sm-2" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Mã <span style="color:#dc2626">*</span></label><input id="txtNNDT_DM_Ma" type="text" class="form-control" maxlength="20" placeholder="VD: JA"></div>'
            + '   <div class="col-sm-3" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Tên in (tiếng Việt) <span style="color:#dc2626">*</span></label><input id="txtNNDT_DM_Ten" type="text" class="form-control" maxlength="500" placeholder="VD: Tiếng Nhật"></div>'
            + '   <div class="col-sm-3" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Tên in (tiếng Anh)</label><input id="txtNNDT_DM_TenTA" type="text" class="form-control" maxlength="500" placeholder="VD: Japanese"></div>'
            + '   <div class="col-sm-1" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Thứ tự</label><input id="txtNNDT_DM_ThuTu" type="text" class="form-control" maxlength="5"></div>'
            + '   <div class="col-sm-3" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">&nbsp;</label>'
            + '    <label style="font-weight:500;margin:6px 14px 0 0"><input type="checkbox" id="chkNNDT_DM_HieuLuc" checked> Đang dùng</label>'
            + '    <label style="font-weight:500;margin:6px 0 0 0" title="Áp dụng khi chương trình / SV chưa khai"><input type="checkbox" id="chkNNDT_DM_MacDinh"> Mặc định</label></div>'
            + '  </div>'
            + '  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">'
            + '   <input id="txtNNDT_DM_GhiChu" type="text" class="form-control" maxlength="2000" placeholder="Ghi chú" style="flex:1;min-width:200px">'
            + '   <button type="button" id="btnNNDT_DM_Moi" class="btn btn-default"><i class="fa-solid fa-plus"></i> Nhập mới</button>'
            + '   <button type="button" id="btnNNDT_DM_Luu" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Lưu danh mục</button>'
            + '  </div>'
            + '  <div style="overflow:auto;max-height:240px;border:1px solid #e3e8ef;border-radius:8px">'
            + '   <table id="tblNNDT_DM" class="table table-bordered table-sm table-condensed" style="margin:0;font-size:12.5px"><thead style="position:sticky;top:0;background:#f3f6fb"><tr>'
            + '    <th style="width:90px">Mã</th><th>Tên in (tiếng Việt)</th><th>Tên in (tiếng Anh)</th><th style="width:60px;text-align:center">Thứ tự</th>'
            + '    <th style="width:150px;text-align:center">Trạng thái</th><th style="width:140px;text-align:center">Đang khai cho</th><th style="width:130px;text-align:center">Thao tác</th></tr></thead><tbody></tbody></table>'
            + '  </div>'
            + ' </div>'
            // Khối 1: chương trình
            + ' <div id="zoneNNDT_KhoiCT" style="background:#fff;border:1px solid #e3e8ef;border-radius:10px;padding:14px 16px;margin-bottom:12px">'
            + '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">'
            + '   <div style="font-weight:600;font-size:14px;color:#1f2d3d"><i class="fa-solid fa-graduation-cap" style="color:#3380db"></i> Ngôn ngữ chung của chương trình</div>'
            + '   <div id="lblNNDT_HienTai" style="font-size:12.5px;color:#4b5563"></div>'
            + '  </div>'
            + '  <div class="row" style="margin:0 -6px">'
            + '   <div class="col-sm-3 col-md-3" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Ngôn ngữ <span style="color:#dc2626">*</span></label><select id="selNNDT_CT" ' + oSel + '></select></div>'
            + '   <div class="col-sm-3 col-md-3" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Tên in (tiếng Việt)</label><input id="txtNNDT_Ten" type="text" class="form-control" maxlength="500"></div>'
            + '   <div class="col-sm-3 col-md-3" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Tên in (tiếng Anh)</label><input id="txtNNDT_TenTA" type="text" class="form-control" maxlength="500"></div>'
            + '   <div class="col-sm-3 col-md-3" style="padding:0 6px;margin-bottom:8px"><label style="font-size:12px;color:#6b7280;margin-bottom:3px;display:block">Ghi chú</label><input id="txtNNDT_GhiChu" type="text" class="form-control" maxlength="2000"></div>'
            + '  </div>'
            + '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">'
            + '   <span style="font-size:12.5px;color:#6b7280">Phụ lục sẽ in: <b id="lblNNDT_XemTruoc" style="color:#1f2d3d"></b></span>'
            + '   <span style="flex:1"></span>'
            + '   <button type="button" id="btnNNDT_BoCT" class="btn btn-default"><i class="fa-solid fa-rotate-left"></i> Bỏ khai báo (về mặc định)</button>'
            + '   <button type="button" id="btnNNDT_LuuCT" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Lưu cho chương trình</button>'
            + '  </div>'
            + ' </div>'
            // Khối 2: sinh viên
            + ' <div id="zoneNNDT_KhoiSV" style="background:#fff;border:1px solid #e3e8ef;border-radius:10px;padding:14px 16px">'
            + '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">'
            + '   <div style="font-weight:600;font-size:14px;color:#1f2d3d"><i class="fa-solid fa-user-graduate" style="color:#7c3aed"></i> Khai riêng cho sinh viên</div>'
            + '   <div id="lblNNDT_TongSV" style="font-size:12.5px;color:#6b7280"></div>'
            + '   <span style="flex:1"></span>'
            + '   <select id="selNNDT_Loc" ' + oSelHep(170) + '><option value="">Tất cả sinh viên</option><option value="SV">Đã khai riêng</option><option value="KHAC">Chưa khai riêng</option></select>'
            + '   <input id="txtNNDT_Tim" type="text" class="form-control" placeholder="Tìm mã SV, họ tên, lớp..." style="width:240px;max-width:100%">'
            + '  </div>'
            + '  <div style="overflow:auto;max-height:calc(100vh - 520px);min-height:160px;border:1px solid #e3e8ef;border-radius:8px">'
            + '   <table id="tblNNDT_SV" class="table table-bordered table-hover table-sm table-condensed" style="margin:0;font-size:12.5px">'
            + '    <thead style="position:sticky;top:0;z-index:2;background:#f3f6fb"><tr>'
            + '     <th style="width:34px;text-align:center"><input type="checkbox" id="chkNNDT_TatCa" title="Chọn tất cả (theo bộ lọc)"></th>'
            + '     <th style="width:46px;text-align:center">STT</th><th style="width:120px">Mã SV</th><th>Họ tên</th><th style="width:130px">Lớp</th>'
            + '     <th style="width:290px">Ngôn ngữ áp dụng</th></tr></thead><tbody></tbody></table>'
            + '  </div>'
            + '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px">'
            + '   <span id="lblNNDT_DaChon" style="font-size:12.5px;color:#4b5563">Chưa chọn sinh viên nào</span>'
            + '   <span style="flex:1"></span>'
            + '   <select id="selNNDT_SV" ' + oSelHep(230) + '></select>'
            + '   <button type="button" id="btnNNDT_LuuSV" class="btn btn-primary"><i class="fa-solid fa-user-pen"></i> Gán cho SV đã chọn</button>'
            + '   <button type="button" id="btnNNDT_BoSV" class="btn btn-default"><i class="fa-solid fa-rotate-left"></i> Bỏ khai riêng</button>'
            + '  </div>'
            + ' </div>'
            + '</div>'
            + '<div class="modal-footer"><button type="button" class="btn btn-default" data-bs-dismiss="modal" data-dismiss="modal"><i class="fa fa-times"></i> Đóng</button></div>'
            + '</div></div></div>';
        $("body").append(s);
        // Bootstrap 5 có .btn-close tự vẽ dấu x -> ẩn ký tự &times; để khỏi trùng
        if ($.fn.modal && $.fn.modal.Constructor && /^5/.test($.fn.modal.Constructor.VERSION || "")) $("#modalNNDT .nndt-x").hide();
    };

    function napChon($sel, chon) {
        $sel.html(N.dsNgonNgu.filter(function (r) { return String(r.HIEULUC) !== "0" || r.MA === chon; }).map(function (r) {
            return '<option value="' + esc(r.MA) + '">' + esc(r.TEN_HIENTHI || hienThi(r.TEN, r.TENTA)) + (String(r.HIEULUC) === "0" ? " (ngừng dùng)" : "") + '</option>';
        }).join(""));
        if (chon) $sel.val(chon);
    }
    function ngonNguMacDinh() {
        for (var i = 0; i < N.dsNgonNgu.length; i++) if (String(N.dsNgonNgu[i].MACDINH) === "1") return N.dsNgonNgu[i];
        return N.dsNgonNgu[0] || null;
    }
    function maSVMacDinh() {
        var md = ngonNguMacDinh(), en = timNgonNgu("EN");
        if (en && String(en.HIEULUC) !== "0") return "EN";
        var khac = N.dsNgonNgu.filter(function (r) { return String(r.HIEULUC) !== "0" && (!md || r.MA !== md.MA); })[0];
        return khac ? khac.MA : (md ? md.MA : "");
    }
    function capNhatNhanMacDinh() {
        var md = ngonNguMacDinh();
        if (md) $("#lblNNDT_MacDinh").text(md.TEN_HIENTHI || hienThi(md.TEN, md.TENTA));
    }
    function timNgonNgu(ma) {
        for (var i = 0; i < N.dsNgonNgu.length; i++) if (N.dsNgonNgu[i].MA === ma) return N.dsNgonNgu[i];
        return null;
    }
    function xemTruoc() {
        $("#lblNNDT_XemTruoc").text(hienThi($("#txtNNDT_Ten").val(), $("#txtNNDT_TenTA").val()) || "(trống)");
    }

    N.mo = function (id) {
        if (!id) return;
        var me = main_doc && main_doc.ChuongTrinhHocPhan;
        var r = (me && (edu.util.objGetDataInData(id, me.dtChuongTrinh || [], "ID")[0] || edu.util.objGetDataInData(id, me.dtChuongTrinhCay || [], "ID")[0])) || {};
        var info = N.map[id] || {};
        N.ct = { ID: id, TEN: r.TENCHUONGTRINH || info.TENCHUONGTRINH || "", MA: r.MACHUONGTRINH || info.MACHUONGTRINH || "", KHOA: r.DAOTAO_KHOADAOTAO_TEN || "" };
        N.sv = []; N.chon = {};
        if (!$("#modalNNDT").length) N.dungHop();
        $("#zoneNNDT_KhoiCT, #zoneNNDT_KhoiSV, #btnNNDT_DMToggle").show();
        $("#zoneNNDT_DM").hide();
        $("#lblNNDT_CT").html(esc(N.ct.TEN) + (N.ct.MA ? ' <span style="color:#9aa3af">·</span> Mã: ' + esc(N.ct.MA) : "") + (N.ct.KHOA ? ' <span style="color:#9aa3af">·</span> Khóa: ' + esc(N.ct.KHOA) : ""));
        $("#txtNNDT_Tim").val(""); $("#selNNDT_Loc").val("");
        $("#tblNNDT_SV tbody").html('<tr><td colspan="6" style="text-align:center;color:#6b7280;padding:18px"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        $("#modalNNDT").modal("show");
        N.layDSNgonNgu().then(function () {
            napChon($("#selNNDT_CT")); napChon($("#selNNDT_SV"), maSVMacDinh()); capNhatNhanMacDinh();
            if ($("#zoneNNDT_DM").is(":visible")) N.veDM();
            return N.napCT();
        }).then(function () { return N.napSV(); }).catch(function (e) {
            thongBao("Không lấy được dữ liệu ngôn ngữ đào tạo: " + e.message, "w");
        });
    };
    /* ---------- danh mục ngôn ngữ ---------- */
    N.veDM = function () {
        var h = N.dsNgonNgu.map(function (r) {
            var dung = (Number(r.SO_CTDT) || 0) + (Number(r.SO_SV) || 0);
            var tt = (String(r.MACDINH) === "1" ? '<span style="display:inline-block;padding:1px 7px;border-radius:10px;background:#e0e7ff;color:#3730a3;font-weight:600;font-size:11px;margin:1px">Mặc định</span>' : "")
                + (String(r.HIEULUC) === "0" ? '<span style="display:inline-block;padding:1px 7px;border-radius:10px;background:#f1f3f6;color:#6b7280;font-weight:600;font-size:11px;margin:1px">Ngừng dùng</span>'
                    : '<span style="display:inline-block;padding:1px 7px;border-radius:10px;background:#e8f7f4;color:#0f766e;font-weight:600;font-size:11px;margin:1px">Đang dùng</span>');
            var xoaDuoc = !dung && String(r.MACDINH) !== "1";
            return '<tr' + (String(r.HIEULUC) === "0" ? ' style="color:#9aa3af"' : "") + '><td><b>' + esc(r.MA) + '</b></td><td>' + esc(r.TEN) + '</td><td>' + esc(r.TENTA) + '</td>'
                + '<td style="text-align:center">' + esc(r.THUTU) + '</td><td style="text-align:center">' + tt + '</td>'
                + '<td style="text-align:center">' + (dung ? esc((Number(r.SO_CTDT) || 0) + " CTĐT · " + (Number(r.SO_SV) || 0) + " SV") : '<span style="color:#9aa3af">—</span>') + '</td>'
                + '<td style="text-align:center;white-space:nowrap"><button type="button" class="btn btn-default btn-sm btnNNDT_DM_Sua" data-ma="' + esc(r.MA) + '" title="Sửa"><i class="fa-solid fa-pen"></i> Sửa</button> '
                + '<button type="button" class="btn btn-default btn-sm btnNNDT_DM_Xoa" data-ma="' + esc(r.MA) + '"' + (xoaDuoc ? "" : ' disabled title="' + (String(r.MACDINH) === "1" ? "Không xóa ngôn ngữ mặc định" : "Đang được khai - chỉ ngừng dùng được") + '"') + '><i class="fa-solid fa-trash"></i></button></td></tr>';
        });
        $("#tblNNDT_DM tbody").html(h.join("") || '<tr><td colspan="7" style="text-align:center;color:#6b7280;padding:12px">Chưa có ngôn ngữ nào.</td></tr>');
    };
    N.moiDM = function () {
        $("#txtNNDT_DM_Ma").val("").prop("readonly", false);
        $("#txtNNDT_DM_Ten, #txtNNDT_DM_TenTA, #txtNNDT_DM_GhiChu").val("");
        $("#txtNNDT_DM_ThuTu").val(N.dsNgonNgu.length + 1);
        $("#chkNNDT_DM_HieuLuc").prop("checked", true);
        $("#chkNNDT_DM_MacDinh").prop("checked", false);
    };
    N.suaDM = function (ma) {
        var r = timNgonNgu(ma);
        if (!r) return;
        $("#txtNNDT_DM_Ma").val(r.MA).prop("readonly", true);
        $("#txtNNDT_DM_Ten").val(r.TEN || ""); $("#txtNNDT_DM_TenTA").val(r.TENTA || "");
        $("#txtNNDT_DM_ThuTu").val(r.THUTU == null ? "" : r.THUTU); $("#txtNNDT_DM_GhiChu").val(r.GHICHU || "");
        $("#chkNNDT_DM_HieuLuc").prop("checked", String(r.HIEULUC) !== "0");
        $("#chkNNDT_DM_MacDinh").prop("checked", String(r.MACDINH) === "1");
        $("#txtNNDT_DM_Ten").focus();
    };
    N.taiLaiDM = function () {
        var giuCT = $("#selNNDT_CT").val(), giuSV = $("#selNNDT_SV").val();
        return N.layDSNgonNgu(true).then(function () {
            N.veDM();
            napChon($("#selNNDT_CT"), giuCT); napChon($("#selNNDT_SV"), giuSV || maSVMacDinh());
            capNhatNhanMacDinh();
            if (N.ct) { delete N.map[N.ct.ID]; return N.napCT().then(function () { return N.napSV(); }).then(function () { N.lamMoiTatCa(); }); }
            N.lamMoiTatCa();
        });
    };
    N.luuDM = function () {
        var ma = $.trim($("#txtNNDT_DM_Ma").val()).toUpperCase(), ten = $.trim($("#txtNNDT_DM_Ten").val());
        if (!ma || !/^[A-Z0-9_]{1,20}$/.test(ma)) { thongBao("Mã ngôn ngữ chỉ gồm chữ không dấu, số, dấu gạch dưới (tối đa 20 ký tự). VD: JA, VI_JA.", "w"); return; }
        if (!ten) { thongBao("Hãy nhập tên in tiếng Việt của ngôn ngữ.", "w"); return; }
        var cu = timNgonNgu(ma);
        if (cu && !$("#txtNNDT_DM_Ma").prop("readonly") && !window.confirm("Mã " + ma + " đã có trong danh mục (" + cu.TEN + "). Ghi đè thông tin ngôn ngữ này?")) return;
        $("#btnNNDT_DM_Luu").prop("disabled", true);
        goi(N.ACT.DM_LUU, {
            strMa_NgonNgu: ma, strTen_NgonNgu: ten, strTenTA_NgonNgu: $.trim($("#txtNNDT_DM_TenTA").val()),
            strThuTu: $.trim($("#txtNNDT_DM_ThuTu").val()), strHieuLuc: $("#chkNNDT_DM_HieuLuc").is(":checked") ? "1" : "0",
            strMacDinh: $("#chkNNDT_DM_MacDinh").is(":checked") ? "1" : "0", strGhiChu: $.trim($("#txtNNDT_DM_GhiChu").val())
        }).then(function () {
            thongBao("Đã lưu ngôn ngữ " + ma + " vào danh mục.", "s");
            N.moiDM();
            return N.taiLaiDM();
        }).catch(function (e) { thongBao("Lưu danh mục không được: " + e.message, "w"); })
            .then(function () { $("#btnNNDT_DM_Luu").prop("disabled", false); });
    };
    N.xoaDM = function (ma) {
        var r = timNgonNgu(ma);
        if (!r || !window.confirm("Xóa ngôn ngữ " + ma + " - " + r.TEN + " khỏi danh mục?")) return;
        goi(N.ACT.DM_XOA, { strMa_NgonNgu: ma }).then(function () {
            thongBao("Đã xóa ngôn ngữ " + ma + ".", "s");
            return N.taiLaiDM();
        }).catch(function (e) { thongBao("Xóa không được: " + e.message, "w"); });
    };

    // [2026-12-02] Mở thẳng danh mục từ màn danh sách chương trình (nút "Danh mục ngôn ngữ ĐT" cạnh Dạng thẻ / Dạng cây)
    N.moDanhMuc = function () {
        if (!$("#modalNNDT").length) N.dungHop();
        N.ct = null; N.sv = []; N.chon = {};
        $("#lblNNDT_CT").text("Danh mục dùng chung cho mọi chương trình đào tạo");
        $("#zoneNNDT_KhoiCT, #zoneNNDT_KhoiSV, #btnNNDT_DMToggle").hide();
        $("#tblNNDT_DM tbody").html('<tr><td colspan="7" style="text-align:center;color:#6b7280;padding:12px"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải danh mục...</td></tr>');
        $("#zoneNNDT_DM").show();
        $("#modalNNDT").modal("show");
        N.layDSNgonNgu(true).then(function () { N.veDM(); N.moiDM(); capNhatNhanMacDinh(); }, function (e) {
            thongBao("Không tải được danh mục ngôn ngữ: " + e.message, "w");
        });
    };
    // làm mới dòng "Ngôn ngữ ĐT" trên mọi thẻ / nút cây đang hiện (sau khi sửa danh mục)
    N.lamMoiTatCa = function () {
        N.map = {};
        var me = main_doc && main_doc.ChuongTrinhHocPhan;
        if (me && me.dtChuongTrinh && me.dtChuongTrinh.length) N.ganThe(me.dtChuongTrinh);
        N.ganCay();
        if ($("#btnNNDT_TieuDe").length && N.idTieuDe) N.ganTieuDe(N.idTieuDe);
    };
    N.ganNutDanhMuc = function () {
        if (N.coAPI === false || $("#btnNNDT_DanhMucDS").length || !$("#cthpViewTabs").length) return;
        $("#cthpViewTabs").after('<a id="btnNNDT_DanhMucDS" href="#" class="poiter" title="Khai báo danh mục ngôn ngữ đào tạo dùng cho phụ lục văn bằng (thêm / sửa / đặt mặc định / ngừng dùng)" '
            + 'style="display:inline-flex;align-items:center;gap:6px;margin-left:10px;background:#eef2ff;border:1px solid #a5b4fc;color:#3730a3;font-size:13px;font-weight:600;line-height:19px;border-radius:8px;padding:6px 14px;text-decoration:none;white-space:nowrap">'
            + '<i class="fa-solid fa-language"></i> Danh mục ngôn ngữ ĐT</a>');
    };

    N.napCT = function () {
        var id = N.ct.ID;
        return N.layCTDT([id]).then(function () {
            var r = N.map[id] || { MA_NGONNGU: "VI", NGUON: "MACDINH" };
            $("#selNNDT_CT").val(r.MA_NGONNGU || "VI");
            var mac = timNgonNgu(r.MA_NGONNGU || "VI") || {};
            $("#txtNNDT_Ten").val(r.NGUON === "CTDT" ? (r.TEN_NGONNGU || "") : (mac.TEN || ""));
            $("#txtNNDT_TenTA").val(r.NGUON === "CTDT" ? (r.TENTA_NGONNGU || "") : (mac.TENTA || ""));
            $("#txtNNDT_GhiChu").val(r.GHICHU || "");
            var s = "Đang áp dụng: <b>" + esc(r.TEN_HIENTHI || hienThi(r.TEN_NGONNGU, r.TENTA_NGONNGU)) + "</b> " + nhanNguon(r.NGUON);
            if (r.NGUON === "CTDT" && (r.NGAYCAPNHAT || r.NGUOICAPNHAT)) s += ' <span style="color:#9aa3af">· cập nhật ' + esc(r.NGAYCAPNHAT || "") + (r.NGUOICAPNHAT ? " bởi " + esc(r.NGUOICAPNHAT) : "") + "</span>";
            $("#lblNNDT_HienTai").html(s);
            $("#btnNNDT_BoCT").toggle(r.NGUON === "CTDT");
            xemTruoc();
        });
    };
    N.napSV = function () {
        $("#tblNNDT_SV tbody").html('<tr><td colspan="6" style="text-align:center;color:#6b7280;padding:18px"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải danh sách sinh viên...</td></tr>');
        return goi(N.ACT.SV, { strDaoTao_ChuongTrinh_Id: N.ct.ID, strTuKhoa: "" }).then(function (dt) {
            N.sv = (dt || []).map(function (r) {
                r._tim = boDau([r.MA_NGUOIHOC, r.HOTEN, r.LOP_MA, r.LOP_TEN].join(" "));
                return r;
            });
            var giu = {};
            N.sv.forEach(function (r) { if (N.chon[r.QLSV_NGUOIHOC_ID]) giu[r.QLSV_NGUOIHOC_ID] = true; });
            N.chon = giu;
            N.ve();
        }, function (e) {
            $("#tblNNDT_SV tbody").html('<tr><td colspan="6" style="text-align:center;color:#dc2626;padding:18px">' + esc(e.message) + '</td></tr>');
        });
    };
    N.loc = function () {
        var tu = boDau($.trim($("#txtNNDT_Tim").val() || ""));
        var loc = $("#selNNDT_Loc").val();
        return N.sv.filter(function (r) {
            if (loc === "SV" && r.NGUON !== "SV") return false;
            if (loc === "KHAC" && r.NGUON === "SV") return false;
            return !tu || r._tim.indexOf(tu) >= 0;
        });
    };
    N.ve = function () {
        var ds = N.loc();
        var soRieng = N.sv.filter(function (r) { return r.NGUON === "SV"; }).length;
        $("#lblNNDT_TongSV").text(N.sv.length + " sinh viên" + (soRieng ? " · " + soRieng + " khai riêng" : "") + (ds.length !== N.sv.length ? " · đang hiện " + ds.length : ""));
        if (!ds.length) {
            $("#tblNNDT_SV tbody").html('<tr><td colspan="6" style="text-align:center;color:#6b7280;padding:18px">' + (N.sv.length ? "Không có sinh viên khớp bộ lọc." : "Chương trình chưa có sinh viên đang học.") + '</td></tr>');
        } else {
            var h = [];
            ds.forEach(function (r, i) {
                var id = esc(r.QLSV_NGUOIHOC_ID);
                var ngung = String(r.DANGHOC) === "0" ? ' <span style="font-size:11px;color:#b45309">(không còn học CTĐT này)</span>' : "";
                h.push('<tr' + (r.NGUON === "SV" ? ' style="background:#faf7ff"' : "") + '>'
                    + '<td style="text-align:center"><input type="checkbox" class="chkNNDT_SV" data-id="' + id + '"' + (N.chon[r.QLSV_NGUOIHOC_ID] ? " checked" : "") + '></td>'
                    + '<td style="text-align:center">' + (i + 1) + '</td>'
                    + '<td>' + esc(r.MA_NGUOIHOC) + '</td>'
                    + '<td>' + esc(r.HOTEN) + ngung + '</td>'
                    + '<td>' + esc(r.LOP_TEN || r.LOP_MA) + '</td>'
                    + '<td>' + esc(hienThi(r.TEN_NGONNGU, r.TENTA_NGONNGU)) + ' ' + nhanNguon(r.NGUON) + '</td></tr>');
            });
            $("#tblNNDT_SV tbody").html(h.join(""));
        }
        N.capNhatChon();
    };
    N.capNhatChon = function () {
        var n = Object.keys(N.chon).length;
        $("#lblNNDT_DaChon").html(n ? "Đã chọn <b>" + n + "</b> sinh viên" : "Chưa chọn sinh viên nào");
        var ds = N.loc();
        var tatCa = ds.length > 0 && ds.every(function (r) { return N.chon[r.QLSV_NGUOIHOC_ID]; });
        $("#chkNNDT_TatCa").prop("checked", tatCa);
        $("#btnNNDT_LuuSV, #btnNNDT_BoSV").prop("disabled", n === 0);
    };

    function khoaNut(dangChay) {
        $("#btnNNDT_LuuCT, #btnNNDT_BoCT, #btnNNDT_LuuSV, #btnNNDT_BoSV").prop("disabled", dangChay);
        if (!dangChay) N.capNhatChon();
    }
    N.luuCT = function (bo) {
        var ma = bo ? "" : $("#selNNDT_CT").val();
        if (!bo && !ma) { thongBao("Hãy chọn ngôn ngữ.", "w"); return; }
        if (bo && !window.confirm("Bỏ khai báo ngôn ngữ của chương trình này? Sinh viên chưa khai riêng sẽ về mặc định Tiếng Việt.")) return;
        khoaNut(true);
        goi(N.ACT.LUU_CTDT, {
            strDaoTao_ChuongTrinh_Id: N.ct.ID,
            strMa_NgonNgu: ma,
            strTen_NgonNgu: bo ? "" : $.trim($("#txtNNDT_Ten").val()),
            strTenTA_NgonNgu: bo ? "" : $.trim($("#txtNNDT_TenTA").val()),
            strGhiChu: bo ? "" : $.trim($("#txtNNDT_GhiChu").val())
        }).then(function () {
            thongBao(bo ? "Đã bỏ khai báo, chương trình về mặc định Tiếng Việt." : "Đã lưu ngôn ngữ đào tạo cho chương trình.", "s");
            delete N.map[N.ct.ID];
            return N.napCT().then(function () { return N.napSV(); });
        }).catch(function (e) {
            thongBao("Lưu không được: " + e.message, "w");
        }).then(function () { khoaNut(false); N.lamMoiChoGan(N.ct.ID); });
    };
    N.luuSV = function (bo) {
        var ids = Object.keys(N.chon);
        if (!ids.length) { thongBao("Hãy chọn sinh viên.", "w"); return; }
        var ma = bo ? "" : $("#selNNDT_SV").val();
        if (!bo && !ma) { thongBao("Hãy chọn ngôn ngữ.", "w"); return; }
        if (bo && !window.confirm("Bỏ khai riêng cho " + ids.length + " sinh viên đã chọn? Các sinh viên này sẽ theo ngôn ngữ của chương trình.")) return;
        khoaNut(true);
        var lo = chiaLo(ids, N.LO), i = 0;
        var chay = function () {
            if (i >= lo.length) return Promise.resolve();
            var p = goi(N.ACT.LUU_SV, { strQLSV_NguoiHoc_Id: lo[i].join(","), strDaoTao_ChuongTrinh_Id: N.ct.ID, strMa_NgonNgu: ma, strTen_NgonNgu: "", strTenTA_NgonNgu: "", strGhiChu: "" });
            i++;
            return p.then(chay);
        };
        chay().then(function () {
            thongBao((bo ? "Đã bỏ khai riêng cho " : "Đã gán ngôn ngữ cho ") + ids.length + " sinh viên.", "s");
            N.chon = {};
            delete N.map[N.ct.ID];
            return N.napSV().then(function () { return N.napCT(); });
        }).catch(function (e) {
            thongBao("Lưu không được: " + e.message + (i > 1 ? " (đã lưu xong " + ((i - 1) * N.LO) + " SV đầu)" : ""), "w");
            return N.napSV();
        }).then(function () { khoaNut(false); N.lamMoiChoGan(N.ct.ID); });
    };

    $(document).off(NS)
        .on("click" + NS, "#btnNNDT_DanhMucDS", function (e) { e.preventDefault(); N.moDanhMuc(); })
        .on("click" + NS, "#btnNNDT_DMToggle", function () {
            var $z = $("#zoneNNDT_DM");
            if ($z.is(":visible")) { $z.slideUp(150); return; }
            N.layDSNgonNgu(true).then(function () { N.veDM(); N.moiDM(); $z.slideDown(150); }, function (e) { thongBao("Không tải được danh mục: " + e.message, "w"); });
        })
        .on("click" + NS, ".btnNNDT_DM_Sua", function () { N.suaDM($(this).attr("data-ma")); })
        .on("click" + NS, ".btnNNDT_DM_Xoa", function () { N.xoaDM($(this).attr("data-ma")); })
        .on("click" + NS, "#btnNNDT_DM_Moi", function () { N.moiDM(); })
        .on("click" + NS, "#btnNNDT_DM_Luu", function () { N.luuDM(); })
        .on("input" + NS, "#txtNNDT_DM_Ma", function () { var p = this.selectionStart; this.value = this.value.toUpperCase(); try { this.setSelectionRange(p, p); } catch (e) { } })
        .on("change" + NS, "#selNNDT_CT", function () {
            var r = timNgonNgu($(this).val()) || {};
            $("#txtNNDT_Ten").val(r.TEN || ""); $("#txtNNDT_TenTA").val(r.TENTA || ""); xemTruoc();
        })
        .on("input" + NS, "#txtNNDT_Ten, #txtNNDT_TenTA", xemTruoc)
        .on("click" + NS, "#btnNNDT_LuuCT", function () { N.luuCT(false); })
        .on("click" + NS, "#btnNNDT_BoCT", function () { N.luuCT(true); })
        .on("click" + NS, "#btnNNDT_LuuSV", function () { N.luuSV(false); })
        .on("click" + NS, "#btnNNDT_BoSV", function () { N.luuSV(true); })
        .on("input" + NS, "#txtNNDT_Tim", function () {
            clearTimeout(N._t); N._t = setTimeout(N.ve, 200);
        })
        .on("change" + NS, "#selNNDT_Loc", function () { N.ve(); })
        .on("change" + NS, ".chkNNDT_SV", function () {
            var id = $(this).attr("data-id");
            if (this.checked) N.chon[id] = true; else delete N.chon[id];
            N.capNhatChon();
        })
        .on("change" + NS, "#chkNNDT_TatCa", function () {
            var on = this.checked;
            N.loc().forEach(function (r) { if (on) N.chon[r.QLSV_NGUOIHOC_ID] = true; else delete N.chon[r.QLSV_NGUOIHOC_ID]; });
            $("#tblNNDT_SV .chkNNDT_SV").prop("checked", on);
            N.capNhatChon();
        });

    setTimeout(function () {
        N.layDSNgonNgu(true).then(function () { N.coAPI = true; N.ganNutDanhMuc(); }, function (err) { danhDauAPI(err); });
    }, 0);

    /* ---------- bọc các hàm vẽ của cthp.js ---------- */
    var P = window.ChuongTrinhHocPhan.prototype;
    if (!P.__nndt) {
        P.__nndt = true;
        var gocThe = P.genBox_ChuongTrinh, gocCay = P.genTree_ChuongTrinh, gocSua = P.viewEdit_ChuongTrinh;
        if (typeof gocThe === "function") P.genBox_ChuongTrinh = function (data) {
            var kq = gocThe.apply(this, arguments);
            try { N.ganThe(data); if (N.coAPI) N.ganNutDanhMuc(); } catch (e) { }
            return kq;
        };
        if (typeof gocCay === "function") P.genTree_ChuongTrinh = function () {
            var kq = gocCay.apply(this, arguments);
            try { N.ganCay(); } catch (e) { }
            return kq;
        };
        if (typeof gocSua === "function") P.viewEdit_ChuongTrinh = function (data) {
            var kq = gocSua.apply(this, arguments);
            try { N.ganTieuDe(data && data[0] && data[0].ID); } catch (e) { }
            return kq;
        };
    }
})();
