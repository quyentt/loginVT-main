/*----------------------------------------------
--  Lớp học phần giảng dạy bằng tiếng Anh (CMC, 2026-12-03)
--  Màn Quản lý lớp học phần (DKH kehoachdangky/lophocphan): thêm nút "Lớp dạy bằng tiếng Anh (ENG)" cạnh các nút
--  Thiết lập lớp riêng / không tính phí / không tổ chức thi, và nhãn ENG cạnh tên lớp đã đánh dấu.
--  Phụ lục văn bằng (PLVB 2026) ghi "ENG" ở cột Ghi chú cho học phần SV học ở lớp đã đánh dấu.
--  API: SinhVienAPI SV_AICreate_NgonNgu_MH (package AICREATE_NGONNGU, bảng AICREATE_NGONNGU_DAOTAO loại 'LHP').
--  Trường chưa có API (404) thì không hiện gì. Không sửa LopHocPhan.js: chỉ bọc genTable_LopHocPhan.
----------------------------------------------*/
(function () {
    if (typeof jQuery === "undefined") return;
    var $ = jQuery;
    var N = window.LHP_ENG = window.LHP_ENG || {};
    if (N.daCai) return;
    N.daCai = true;
    N.ACT = {
        LAY: ["SV_AICreate_NgonNgu_MH/DSA4BRINLjEJLiIRKSAvHhUoJC8mAC8p", "AICREATE_NGONNGU.LayDSLopHocPhan_TiengAnh"],
        LUU: ["SV_AICreate_NgonNgu_MH/DTQ0Hg0uMQkuIhEpIC8eFSgkLyYALykP", "AICREATE_NGONNGU.Luu_LopHocPhan_TiengAnh"]
    };
    N.LO = 80;          // số Id mỗi lần gọi
    N.coAPI = null;     // null = chưa biết, true/false sau lần gọi đầu
    N.map = {};         // Id lớp -> true (đã đánh dấu ENG)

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
    function thongBao(msg, loai) {
        try { edu.system.alert(msg, loai); } catch (e) { window.alert(msg); }
    }
    function esc(s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
    }
    function trang() { return (window.main_doc && main_doc.LopHocPhan) || null; }

    // Id các lớp đang hiện trong bảng (ô tick checkX<Id>)
    function idsTrongBang() {
        var arr = [], ds = document.querySelectorAll('#tblLopHocPhan tbody input[type="checkbox"][id^="checkX"]');
        for (var i = 0; i < ds.length; i++) arr.push(ds[i].id.substring(6));
        return arr;
    }
    function idsDaTick() {
        var arr = [], ds = document.querySelectorAll('#tblLopHocPhan tbody input[type="checkbox"][id^="checkX"]:checked');
        for (var i = 0; i < ds.length; i++) arr.push(ds[i].id.substring(6));
        return arr;
    }
    function dongTheoId(id) {
        var me = trang(), arr = (me && me.dtLopHocPhan) || [];
        for (var i = 0; i < arr.length; i++) if (arr[i].ID == id) return arr[i];
        return null;
    }

    // Gắn / gỡ nhãn ENG cạnh tên lớp
    N.veNhan = function () {
        $("#tblLopHocPhan tbody .lhp-eng-nhan").remove();
        var ds = document.querySelectorAll('#tblLopHocPhan tbody input[type="checkbox"][id^="checkX"]');
        for (var i = 0; i < ds.length; i++) {
            var id = ds[i].id.substring(6);
            if (!N.map[id]) continue;
            var r = dongTheoId(id), $tr = $(ds[i]).closest("tr"), $o = null;
            if (r && r.TENLOP) {
                $tr.children("td").each(function () {
                    if (!$o && $.trim($(this).text()) === $.trim(r.TENLOP)) $o = $(this);
                });
            }
            if (!$o) $o = $tr.children("td").eq(2);
            $o.append(' <span class="lhp-eng-nhan" title="Lớp giảng dạy bằng tiếng Anh — PLVB ghi ENG ở cột Ghi chú">ENG</span>');
        }
    };

    // Đọc trạng thái ENG của các lớp đang hiện rồi vẽ nhãn
    N.taiTrang = function () {
        if (N.coAPI === false) return Promise.resolve();
        var ids = idsTrongBang();
        if (!ids.length) { N.veNhan(); return Promise.resolve(); }
        return Promise.all(chiaLo(ids, N.LO).map(function (lo) {
            return goi(N.ACT.LAY, { strDangKy_LopHocPhan_Id: lo.join(",") });
        })).then(function (kq) {
            N.coAPI = true;
            ids.forEach(function (id) { delete N.map[id]; });
            kq.forEach(function (rows) { rows.forEach(function (r) { if (r.ID) N.map[r.ID] = true; }); });
            N.hienNut();
            N.veNhan();
        }).catch(function (e) {
            if (e && (e.status === 404 || e.status === 405)) { N.coAPI = false; $("#btnLHP_ENG").hide(); }
            console.warn("[LHP_ENG]", e && e.message);
        });
    };

    N.hienNut = function () {
        if ($("#btnLHP_ENG").length) { $("#btnLHP_ENG").css("display", ""); return; }
        var $moc = $("#btnThietLapKhongToChucThi");
        var html = '<a class="btn btn-soft-info" id="btnLHP_ENG" href="#" title="Đánh dấu / bỏ đánh dấu các lớp đã tick là lớp giảng dạy bằng tiếng Anh. Phụ lục văn bằng ghi ENG ở cột Ghi chú cho học phần sinh viên học ở các lớp này.">'
            + '<i class="fa-solid fa-language"></i>Lớp dạy bằng tiếng Anh (ENG)</a>';
        if ($moc.length) $moc.after(html); else $("#btnExport_LopHocPhan").before(html);
    };

    N.taoHop = function () {
        if ($("#mdLHP_ENG").length) return;
        var html = ''
            + '<div class="modal fade" id="mdLHP_ENG" tabindex="-1" aria-hidden="true">'
            + ' <div class="modal-dialog modal-lg"><div class="modal-content">'
            + '  <div class="modal-header"><h5 class="modal-title"><i class="fa-solid fa-language"></i> Lớp giảng dạy bằng tiếng Anh (ENG)</h5>'
            + '   <button type="button" class="btn-close" data-bs-dismiss="modal" data-dismiss="modal" aria-label="Đóng"></button></div>'
            + '  <div class="modal-body">'
            + '   <div class="lhp-eng-goiy">Học phần sinh viên học ở lớp được đánh dấu sẽ ghi <b>ENG</b> ở cột Ghi chú của Phụ lục văn bằng, kèm dòng chú thích ENG ở cuối.</div>'
            + '   <div class="lhp-eng-chon">'
            + '    <label><input type="radio" name="rdLHP_ENG" value="1" checked> Đánh dấu là lớp dạy bằng tiếng Anh</label>'
            + '    <label><input type="radio" name="rdLHP_ENG" value="0"> Bỏ đánh dấu</label>'
            + '   </div>'
            + '   <div class="lhp-eng-tieude" id="lblLHP_ENG_So"></div>'
            + '   <div class="lhp-eng-ds"><table class="table table-bordered table-sm mb-0"><thead><tr><th style="width:44px">TT</th><th>Mã lớp</th><th>Tên lớp</th><th style="width:110px">Hiện tại</th></tr></thead><tbody id="tbLHP_ENG"></tbody></table></div>'
            + '   <div class="lhp-eng-kq" id="lblLHP_ENG_KQ"></div>'
            + '  </div>'
            + '  <div class="modal-footer">'
            + '   <button type="button" class="btn btn-default" data-bs-dismiss="modal" data-dismiss="modal">Đóng</button>'
            + '   <button type="button" class="btn btn-primary" id="btnLHP_ENG_Luu"><i class="fa-solid fa-floppy-disk"></i> Lưu</button>'
            + '  </div>'
            + ' </div></div></div>';
        $("body").append(html);
        $("#btnLHP_ENG_Luu").on("click", N.luu);
    };

    N.mo = function (e) {
        if (e) e.preventDefault();
        var ids = idsDaTick();
        if (!ids.length) { thongBao("Vui lòng tick chọn lớp học phần ở bảng?"); return; }
        N.taoHop();
        N.idsChon = ids;
        var h = "";
        ids.forEach(function (id, i) {
            var r = dongTheoId(id) || {};
            h += "<tr><td class='text-center'>" + (i + 1) + "</td><td>" + esc(r.MALOP) + "</td><td>" + esc(r.TENLOP) + "</td><td class='text-center'>"
                + (N.map[id] ? '<span class="lhp-eng-nhan">ENG</span>' : '<span style="color:#94a3b8">—</span>') + "</td></tr>";
        });
        $("#tbLHP_ENG").html(h);
        $("#lblLHP_ENG_So").text("Đã chọn " + ids.length + " lớp học phần");
        $("#lblLHP_ENG_KQ").html("");
        $("#btnLHP_ENG_Luu").prop("disabled", false);
        $('input[name="rdLHP_ENG"][value="1"]').prop("checked", true);
        $("#mdLHP_ENG").modal("show");
    };

    N.luu = function () {
        var ids = N.idsChon || [];
        if (!ids.length) return;
        var v = $('input[name="rdLHP_ENG"]:checked').val() || "1";
        var $b = $("#btnLHP_ENG_Luu").prop("disabled", true);
        $("#lblLHP_ENG_KQ").html('<span style="color:#475569"><i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...</span>');
        var loi = [], xong = 0;
        var cacLo = chiaLo(ids, N.LO);
        var chay = cacLo.reduce(function (p, lo) {
            return p.then(function () {
                return goi(N.ACT.LUU, { strDangKy_LopHocPhan_Id: lo.join(","), strTiengAnh: v })
                    .then(function () { xong += lo.length; lo.forEach(function (id) { if (v === "1") N.map[id] = true; else delete N.map[id]; }); })
                    .catch(function (e) { loi.push(e.message); });
            });
        }, Promise.resolve());
        chay.then(function () {
            N.veNhan();
            if (loi.length) {
                $("#lblLHP_ENG_KQ").html('<span style="color:#b91c1c">Đã lưu ' + xong + '/' + ids.length + ' lớp. Lỗi: ' + esc(loi.join("; ")) + '</span>');
                $b.prop("disabled", false);
            } else {
                $("#lblLHP_ENG_KQ").html('<span style="color:#15803d"><i class="fa-solid fa-check"></i> Đã ' + (v === "1" ? "đánh dấu" : "bỏ đánh dấu") + ' ' + xong + ' lớp học phần.</span>');
                $("#tbLHP_ENG tr").each(function (i) {
                    $(this).children("td").eq(3).html(v === "1" ? '<span class="lhp-eng-nhan">ENG</span>' : '<span style="color:#94a3b8">—</span>');
                });
            }
        });
    };

    function themCSS() {
        if (document.getElementById("cssLHP_ENG")) return;
        var css = ''
            + '.lhp-eng-nhan{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.3px;padding:1px 7px;border-radius:10px;color:#1d4ed8;background:#dbeafe;vertical-align:middle}'
            + '#mdLHP_ENG .lhp-eng-goiy{font-size:13px;color:#475569;background:#f1f5f9;border-radius:8px;padding:10px 12px;margin-bottom:12px}'
            + '#mdLHP_ENG .lhp-eng-chon{display:flex;gap:24px;flex-wrap:wrap;margin-bottom:12px}'
            + '#mdLHP_ENG .lhp-eng-chon label{font-weight:500;cursor:pointer;display:flex;align-items:center;gap:6px;margin:0}'
            + '#mdLHP_ENG .lhp-eng-tieude{font-weight:600;color:#1e293b;margin-bottom:6px}'
            + '#mdLHP_ENG .lhp-eng-ds{max-height:340px;overflow:auto;border-radius:6px}'
            + '#mdLHP_ENG .lhp-eng-kq{margin-top:10px;font-size:13px;min-height:18px}';
        var st = document.createElement("style");
        st.id = "cssLHP_ENG";
        st.appendChild(document.createTextNode(css));
        document.head.appendChild(st);
    }

    // Bọc genTable_LopHocPhan: vẽ bảng xong thì đọc ENG của các lớp đang hiện
    function boc() {
        if (typeof LopHocPhan === "undefined" || !LopHocPhan.prototype || !LopHocPhan.prototype.genTable_LopHocPhan) return false;
        var P = LopHocPhan.prototype;
        if (!P.genTable_LopHocPhan.__eng) {
            var goc = P.genTable_LopHocPhan;
            P.genTable_LopHocPhan = function () {
                var kq = goc.apply(this, arguments);
                setTimeout(N.taiTrang, 0);
                return kq;
            };
            P.genTable_LopHocPhan.__eng = true;
        }
        return true;
    }

    function khoiTao() {
        themCSS();
        $(document).off("click.lhpEng").on("click.lhpEng", "#btnLHP_ENG", N.mo);
        // hỏi API 1 lần (Id rỗng = các lớp đã đánh dấu) để biết trường có API chưa
        goi(N.ACT.LAY, { strDangKy_LopHocPhan_Id: "" }).then(function (rows) {
            N.coAPI = true;
            rows.forEach(function (r) { if (r.ID) N.map[r.ID] = true; });
            N.hienNut();
            N.veNhan();
        }).catch(function (e) {
            if (e && (e.status === 404 || e.status === 405)) N.coAPI = false;
            console.warn("[LHP_ENG] chưa có API:", e && e.message);
        });
    }

    var lan = 0;
    (function cho() {
        if (boc()) { khoiTao(); return; }
        if (++lan < 50) setTimeout(cho, 200);
    })();
})();
