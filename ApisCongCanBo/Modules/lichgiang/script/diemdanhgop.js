/*----------------------------------------------
--Discription: [2026-12-02] Điểm danh gộp lý thuyết + thực hành (Đông Á) — màn "Danh sách người học theo lớp" (nguoihoc.html)
--  Ở Đông Á một học phần LT + TH bị tách thành nhiều lớp học phần cùng nhóm: "…-1-1-26(N08)" (LT) và "…(N08.THTT_IN1)" (TH)...
--  Module này ghép các lớp cùng nhóm (cùng phần mã trước "(Nxx" + số nhóm) mà giảng viên được phân công, rồi:
--   - xem 1 bảng: mỗi SV 1 dòng, các buổi LT + TH theo ngày, số buổi / tiết vắng từng phần, tổng và tỷ lệ % vắng chung;
--   - xuất Excel 1 sheet (edu.exporter);
--   - xác nhận hoàn thành điểm danh cho cả nhóm (dùng lại hộp thoại xác nhận có sẵn của màn, lưu từng lớp như cũ).
--  Chỉ ĐỌC dữ liệu: NS_ThongTinCanBo/LayDSLichGiang (buổi), NS_ThongTinCanBo/LayDSDangKyHoc (SV),
--  CC_ThoiGian_ChuyenCan/LayKetQuaTheoKieuChuyenCan (kết quả từng buổi). Không sửa nguoihoc.js (bọc genTable_NguoiHoc).
----------------------------------------------*/
(function () {
    if (typeof window.NguoiHoc !== "function" || !window.jQuery) return;
    var $ = window.jQuery;
    var NS = ".ddgop";
    var G = window.DiemDanhGop = { nhom: null, ketQua: null };

    function esc(v) {
        return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function boDau(s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    }
    function so(v) { var n = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isNaN(n) ? null : n; }
    function pct(a, b) { return b > 0 ? Math.round(a * 1000 / b) / 10 : null; }
    function goiPost(obj) {
        return new Promise(function (resolve, reject) {
            edu.system.makeRequest({
                success: function (data) { if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; } resolve(data.Data); },
                error: function (er) { reject(new Error(er && er.status ? "Lỗi " + er.status : "Không gọi được API")); },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    }
    function goi(obj) {
        return new Promise(function (resolve, reject) {
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data);
                },
                error: function (er) { reject(new Error(er && er.status ? "Lỗi " + er.status : "Không gọi được API")); },
                type: "GET", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    }

    /* Khóa nhóm từ mã lớp: "IT3260-1-1-26(N08)" và "IT3260-1-1-26(N08.THTT_IN1)" -> "IT3260-1-1-26(N08)" */
    G.tachMa = function (strMa) {
        var m = String(strMa || "").match(/^(.*)\((N\d+)([^)]*)\)\s*$/i);
        if (!m) return { khoa: "", hau: "" };
        return { khoa: (m[1] + "(" + m[2] + ")").toUpperCase(), hau: m[3].replace(/^[.\-_ ]+/, "") };
    };
    G.nhanPhan = function (hau) {
        var h = String(hau || "").toUpperCase();
        if (!h) return "Lý thuyết";
        if (/TH|THUC/.test(h)) return "Thực hành";
        if (/ĐAMH|DAMH|BTL|ĐA|DA\b/.test(h)) return "Đồ án / BTL";
        if (/OL|ONLINE/.test(h)) return "Online";
        return h;
    };
    G.lapNhom = function (dtLop) {
        var map = {};
        (dtLop || []).forEach(function (l) {
            var t = G.tachMa(l.MALOP || l.TENLOP);
            if (!t.khoa) return;
            (map[t.khoa] = map[t.khoa] || []).push({ lop: l, hau: t.hau, phan: G.nhanPhan(t.hau) });
        });
        Object.keys(map).forEach(function (k) {
            map[k].sort(function (a, b) { return (a.hau ? 1 : 0) - (b.hau ? 1 : 0) || String(a.hau).localeCompare(String(b.hau)); });
        });
        return map;
    };

    /* ---------- gắn nút vào bảng lớp ---------- */
    G.ganNut = function () {
        var me = main_doc && main_doc.NguoiHoc;
        if (!me) return;
        var nhom = G.lapNhom(me.dtNguoiHoc);
        G.mapNhom = nhom;
        (me.dtNguoiHoc || []).forEach(function (l) {
            var t = G.tachMa(l.MALOP || l.TENLOP);
            var ds = nhom[t.khoa];
            if (!ds || ds.length < 2) return;
            var $o = $("#tblNguoiHoc .btnChuyenCan[id='" + l.ID + "']").closest("td");
            if (!$o.length || $o.find(".btnDDGop").length) return;
            $o.append('<div style="margin-top:4px"><a class="btn btn-outline-primary btn-sm btnDDGop" data-khoa="' + esc(t.khoa) + '" title="Xem / xuất điểm danh gộp các lớp cùng nhóm (LT + TH)">'
                + '<i class="fa-solid fa-layer-group"></i> Gộp LT + TH (' + ds.length + ')</a></div>');
        });
        if (!$("#btnDDGop_ChonLop").length && $("#btnCongBo").length) {
            $("#btnCongBo").after('<div class="btn btn-outline-primary ml-10" id="btnDDGop_ChonLop" style="margin-left:10px" title="Gộp điểm danh các lớp đã tích (hoặc cả nhóm LT + TH của lớp đã tích)">'
                + '<i class="fa-solid fa-layer-group pr5"></i><span>Điểm danh gộp LT + TH</span></div>');
        }
    };

    /* ---------- hộp thoại ---------- */
    G.dungHop = function () {
        if ($("#modalDDGop").length) return;
        var s = '<div class="modal fade" id="modalDDGop" tabindex="-1" aria-hidden="true">'
            + '<div class="modal-dialog modal-xl modal-dialog-scrollable" style="max-width:97vw">'
            + '<div class="modal-content">'
            + '<div class="modal-header"><div style="flex:1;min-width:0">'
            + ' <h4 class="modal-title" style="margin:0"><i class="fa-solid fa-layer-group me-1" style="color:#2563eb"></i> Điểm danh gộp lý thuyết + thực hành</h4>'
            + ' <div id="lblDDGop_Nhom" style="font-size:13px;color:#64748b;margin-top:2px"></div></div>'
            + ' <button type="button" class="btn-close" data-bs-dismiss="modal" data-dismiss="modal" aria-label="Đóng"></button></div>'
            + '<div class="modal-body" style="background:#f6f8fb">'
            + ' <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">'
            + '  <input id="txtDDGop_Tim" class="form-control" style="width:260px" placeholder="Tìm mã SV, họ tên, lớp...">'
            + '  <label style="margin:0;display:flex;gap:6px;align-items:center;font-weight:500"><input type="checkbox" id="chkDDGop_CoVang"> Chỉ SV có vắng</label>'
            + '  <span id="lblDDGop_TongHop" style="font-size:13px;color:#475569"></span>'
            + '  <span style="flex:1"></span>'
            + '  <button type="button" class="btn btn-success" id="btnDDGop_Xuat"><i class="fa-solid fa-file-excel me-1"></i> Xuất Excel (1 sheet)</button>'
            + '  <button type="button" class="btn btn-primary" id="btnDDGop_XacNhan"><i class="fa-solid fa-file-check me-1"></i> Xác nhận hoàn thành điểm danh cả nhóm</button>'
            + ' </div>'
            + ' <div id="lblDDGop_ChuGiai" style="font-size:12px;color:#64748b;margin-bottom:8px"></div>'
            + ' <div style="overflow:auto;max-height:calc(100vh - 290px);border:1px solid #e2e8f0;border-radius:8px;background:#fff">'
            + '  <table id="tblDDGop" class="table table-bordered table-sm" style="margin:0;font-size:12.5px;white-space:nowrap"><thead style="position:sticky;top:0;z-index:2;background:#f1f5f9"></thead><tbody></tbody></table>'
            + ' </div>'
            + '</div>'
            + '<div class="modal-footer"><button type="button" class="btn btn-default" data-bs-dismiss="modal" data-dismiss="modal"><i class="fa fa-times me-1"></i> Đóng</button></div>'
            + '</div></div></div>';
        $("body").append(s);
    };

    G.mo = function (arrLop) {
        if (!arrLop || !arrLop.length) return;
        G.dungHop();
        G.nhom = arrLop;
        G.ketQua = null;
        $("#lblDDGop_Nhom").html(arrLop.map(function (x) {
            return '<span style="display:inline-block;margin:2px 6px 0 0;padding:1px 8px;border-radius:10px;background:' + (x.hau ? "#ecfdf5;color:#047857" : "#eff6ff;color:#1d4ed8") + '">'
                + esc(x.phan) + ': ' + esc(x.lop.MALOP || x.lop.TENLOP) + '</span>';
        }).join(""));
        $("#tblDDGop thead").html("");
        $("#tblDDGop tbody").html('<tr><td style="padding:24px;text-align:center;color:#64748b"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải buổi học và kết quả điểm danh của ' + arrLop.length + ' lớp…</td></tr>');
        $("#lblDDGop_TongHop, #lblDDGop_ChuGiai").html("");
        $("#modalDDGop").modal("show");
        G.napDuLieu(arrLop).then(function (kq) {
            G.ketQua = kq;
            G.ve();
        }, function (e) {
            $("#tblDDGop tbody").html('<tr><td style="padding:24px;text-align:center;color:#dc2626">Không lấy được dữ liệu: ' + esc(e.message) + '</td></tr>');
        });
    };

    function kieuCC() {
        var me = main_doc && main_doc.NguoiHoc;
        var dt = (me && me.dtKieuChuyenCan) || [];
        // Đông Á: "Vắng mặt", "Vắng mặt có phép", "Có mặt" -> V / P / (không hiện). Nơi khác: không phép K, đi muộn M, về sớm S
        return dt.map(function (k) {
            var t = boDau(k.TEN);
            var vang = /vang|nghi/.test(t);
            var coMat = !vang && /co mat/.test(t);
            var muon = !vang && /muon|tre|som/.test(t);
            var ma = vang ? (/co phep/.test(t) ? "P" : (/khong phep/.test(t) ? "K" : "V"))
                : (coMat ? "" : (/muon|tre/.test(t) ? "M" : (/som/.test(t) ? "S" : String(k.TEN || "?").split(/\s+/).map(function (w) { return w.charAt(0); }).join("").toUpperCase().slice(0, 2))));
            return { ID: k.ID, TEN: k.TEN, MA: ma, VANG: vang, COMAT: coMat, MUON: muon };
        });
    }
    function tietBuoi(b) {
        var a = so(b.TIETBATDAU), z = so(b.TIETKETTHUC);
        if (a != null && z != null && z >= a) return z - a + 1;
        return null;
    }
    function ngayTuChuoi(s) {
        var m = String(s || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
    }

    G.napDuLieu = function (arrLop) {
        var homNay = new Date(); homNay.setHours(23, 59, 59, 0);
        return Promise.all(arrLop.map(function (x) {
            var lop = x.lop;
            return goi({
                action: "NS_ThongTinCanBo/LayDSLichGiang", type: "GET",
                strNhanSu_HoSoCanBo_Id: edu.system.userId, strDaoTao_LopHocPhan_Id: lop.ID,
                strNgayBatDau: "", strNgayKetThuc: "", strNgayDangChon: ""
            }).then(function (dt) {
                var map = {};
                var buoi = (dt || []).filter(function (b) { return b.IDLOPHOCPHAN === lop.ID; }).filter(function (b) {
                    var k = b.NGAYHOC + "|" + b.GIOBATDAU + "|" + b.PHUTBATDAU;
                    if (map[k]) return false; map[k] = 1; return true;
                }).map(function (b) {
                    var d = ngayTuChuoi(b.NGAYHOC);
                    return { NGAYHOC: b.NGAYHOC, GIO: b.GIOBATDAU, PHUT: b.PHUTBATDAU, GIOKT: b.GIOKETTHUC, PHUTKT: b.PHUTKETTHUC,
                        TIET: tietBuoi(b), _t: d ? d.getTime() + (so(b.GIOBATDAU) || 0) * 3600000 + (so(b.PHUTBATDAU) || 0) * 60000 : 0,
                        DAHOC: d ? d.getTime() <= homNay.getTime() : true };
                });
                buoi.sort(function (a, b) { return a._t - b._t; });
                if (!buoi.length) return { x: x, buoi: [], sv: [], kq: {} };
                // Danh sách SV: lấy theo buổi đầu (API cần ngày/giờ của 1 buổi)
                var b0 = buoi[0];
                var tsSV = {
                    strTuKhoa: "", strNgayGhiNhan: b0.NGAYHOC, dGio: b0.GIO, dPhut: b0.PHUT, dGiay: 0,
                    strReport_Id: "", strTieuChiSapXep: edu.util.getValById("dropSearch_LoaiSapXep"),
                    strDaoTao_LopHocPhan_Id: lop.ID, strNguoiThucHien_Id: edu.system.userId
                };
                // Đông Á dùng bản GET cũ; nơi đã chuyển sang _MH thì gọi bản mã hóa
                var pSV = goi($.extend({ action: "NS_ThongTinCanBo/LayDSDangKyHoc", type: "GET" }, tsSV)).catch(function () {
                    return goiPost($.extend({ action: "NS_ThongTinCanBo_MH/DSA4BRIFIC8mCjgJLiIP", func: "PKG_CONGTHONGTINCANBO.LayDSDangKyHoc", iM: edu.system.iM }, tsSV));
                }).then(function (d) { return (d && d.rs) || []; });
                var pKQ = Promise.all(buoi.filter(function (b) { return b.DAHOC; }).map(function (b) {
                    return goi({
                        'func': 'PKG_CHUYENCAN_THONGTIN.LayKetQuaTheoKieuChuyenCan',
                        'iM': edu.system.iM,
                        action: "XLHV_CC_ThongTin_MH/DSA4CiQ1EDQgFSkkLgooJDQCKTQ4JC8CIC8P", type: "POST",
                        strKieuChuyenCan_Id: "", strNgayGhiNhan: b.NGAYHOC, strGio: b.GIO, strPhut: b.PHUT, strGiay: 0,
                        strQLSV_NguoiHoc_Id: "", strDaoTao_LopHocPhan_Id: lop.ID
                    }).then(function (rows) { return { b: b, rows: rows || [] }; });
                }));
                return Promise.all([pSV, pKQ]).then(function (r) {
                    var kq = {};   // key buổi -> { QLSV_ID: [{KIEU, SOLUONG}] }
                    r[1].forEach(function (o) {
                        var k = o.b.NGAYHOC + "|" + o.b.GIO + "|" + o.b.PHUT;
                        var m = kq[k] = {};
                        o.rows.forEach(function (row) {
                            if (String(row.GIATRI) !== "1") return;
                            (m[row.QLSV_NGUOIHOC_ID] = m[row.QLSV_NGUOIHOC_ID] || []).push({ KIEU: row.KIEUCHUYENCAN_ID, SOLUONG: so(row.SOLUONG) });
                        });
                    });
                    return { x: x, buoi: buoi, sv: r[0], kq: kq };
                });
            });
        }));
    };

    /* Tổng hợp: mỗi SV 1 dòng */
    G.tinh = function () {
        var kq = G.ketQua, dsKieu = kieuCC(), mapKieu = {};
        dsKieu.forEach(function (k) { mapKieu[k.ID] = k; });
        var sv = {}, thuTu = [];
        kq.forEach(function (p, ip) {
            p.sv.forEach(function (r) {
                var id = r.QLSV_NGUOIHOC_ID;
                if (!sv[id]) {
                    sv[id] = { ID: id, MASO: r.QLSV_NGUOIHOC_MASO, HODEM: r.QLSV_NGUOIHOC_HODEM, TEN: r.QLSV_NGUOIHOC_TEN, LOP: r.DAOTAO_LOPQUANLY_TEN, phan: {}, o: {} };
                    thuTu.push(id);
                }
                sv[id].phan[ip] = true;
            });
        });
        thuTu.forEach(function (id) {
            var s = sv[id];
            s.tong = { buoiHoc: 0, buoiVang: 0, tietHoc: 0, tietVang: 0, tietBiet: true };
            s.p = kq.map(function (p, ip) {
                var t = { buoiHoc: 0, buoiVang: 0, tietHoc: 0, tietVang: 0, muon: 0 };
                if (!s.phan[ip]) return t;
                p.buoi.forEach(function (b, ib) {
                    var key = b.NGAYHOC + "|" + b.GIO + "|" + b.PHUT;
                    var ds = (p.kq[key] || {})[id] || [];
                    var txt = ds.filter(function (d) { return !(mapKieu[d.KIEU] || {}).COMAT; }).map(function (d) { var k = mapKieu[d.KIEU] || { MA: "?" }; return k.MA + (k.VANG && d.SOLUONG && d.SOLUONG !== b.TIET ? d.SOLUONG : ""); }).join(",");
                    s.o[ip + "_" + ib] = { txt: txt, vang: ds.some(function (d) { return (mapKieu[d.KIEU] || {}).VANG; }) };
                    if (!b.DAHOC) return;
                    t.buoiHoc++;
                    if (b.TIET != null) t.tietHoc += b.TIET; else s.tong.tietBiet = false;
                    ds.forEach(function (d) {
                        var k = mapKieu[d.KIEU] || {};
                        if (k.VANG) { t.buoiVang++; t.tietVang += d.SOLUONG || b.TIET || 0; }
                        else if (k.MUON) t.muon++;
                    });
                });
                s.tong.buoiHoc += t.buoiHoc; s.tong.buoiVang += t.buoiVang; s.tong.tietHoc += t.tietHoc; s.tong.tietVang += t.tietVang;
                return t;
            });
            s.tong.pBuoi = pct(s.tong.buoiVang, s.tong.buoiHoc);
            s.tong.pTiet = s.tong.tietBiet ? pct(s.tong.tietVang, s.tong.tietHoc) : null;
            s._tim = boDau([s.MASO, s.HODEM, s.TEN, s.LOP].join(" "));
        });
        return { sv: thuTu.map(function (id) { return sv[id]; }), kieu: dsKieu };
    };

    function oPct(v) {
        if (v == null) return "";
        var mau = v >= 20 ? "#b91c1c;font-weight:700" : (v >= 10 ? "#b45309;font-weight:600" : "#0f172a");
        return '<span style="color:' + mau + '">' + v + '%</span>';
    }
    G.ve = function () {
        if (!G.ketQua) return;
        var kq = G.ketQua, t = G.tinh();
        G._tinh = t;
        var h1 = '<tr><th rowspan="2" style="vertical-align:middle">STT</th><th rowspan="2" style="vertical-align:middle">Mã SV</th><th rowspan="2" style="vertical-align:middle">Họ đệm</th><th rowspan="2" style="vertical-align:middle">Tên</th><th rowspan="2" style="vertical-align:middle">Lớp</th>';
        var h2 = '<tr>';
        kq.forEach(function (p) {
            var mau = p.x.hau ? "#ecfdf5" : "#eff6ff";
            h1 += '<th colspan="' + (p.buoi.length + 2) + '" style="text-align:center;background:' + mau + '">' + esc(p.x.phan) + ' — ' + esc(p.x.lop.MALOP || p.x.lop.TENLOP) + '</th>';
            p.buoi.forEach(function (b) {
                h2 += '<th style="text-align:center;background:' + mau + ';' + (b.DAHOC ? '' : 'color:#94a3b8') + '" title="' + esc(b.NGAYHOC + " " + b.GIO + ":" + ("0" + b.PHUT).slice(-2) + (b.TIET ? " · " + b.TIET + " tiết" : "") + (b.DAHOC ? "" : " · chưa học")) + '">'
                    + esc(String(b.NGAYHOC).slice(0, 5)) + '</th>';
            });
            h2 += '<th style="text-align:center;background:' + mau + '">Vắng<br>(buổi)</th><th style="text-align:center;background:' + mau + '">Vắng<br>(tiết)</th>';
        });
        h1 += '<th colspan="5" style="text-align:center;background:#fff7ed">Tổng LT + TH</th></tr>';
        h2 += '<th style="background:#fff7ed;text-align:center">Buổi vắng /<br>đã học</th><th style="background:#fff7ed;text-align:center">% vắng<br>(buổi)</th><th style="background:#fff7ed;text-align:center">Tiết vắng /<br>đã học</th><th style="background:#fff7ed;text-align:center">% vắng<br>(tiết)</th><th style="background:#fff7ed;text-align:center">Đi muộn /<br>về sớm</th></tr>';
        $("#tblDDGop thead").html(h1 + h2);

        var tu = boDau($.trim($("#txtDDGop_Tim").val() || "")), chiVang = $("#chkDDGop_CoVang").is(":checked");
        var ds = t.sv.filter(function (s) { return (!tu || s._tim.indexOf(tu) >= 0) && (!chiVang || s.tong.buoiVang > 0); });
        var h = [];
        ds.forEach(function (s, i) {
            var r = '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + esc(s.MASO) + '</td><td>' + esc(s.HODEM) + '</td><td>' + esc(s.TEN) + '</td><td>' + esc(s.LOP) + '</td>';
            var muon = 0;
            kq.forEach(function (p, ip) {
                p.buoi.forEach(function (b, ib) {
                    var o = s.o[ip + "_" + ib];
                    if (!s.phan[ip]) { r += '<td style="background:#f8fafc"></td>'; return; }
                    r += '<td style="text-align:center;' + (o && o.vang ? 'background:#fee2e2;color:#b91c1c;font-weight:700' : (o && o.txt ? 'background:#fef9c3' : (b.DAHOC ? '' : 'background:#f8fafc'))) + '">' + esc(o ? o.txt : "") + '</td>';
                });
                var tp = s.p[ip];
                muon += tp.muon;
                r += '<td style="text-align:center;font-weight:600">' + (s.phan[ip] && tp.buoiVang ? tp.buoiVang : "") + '</td><td style="text-align:center">' + (s.phan[ip] && tp.tietVang ? tp.tietVang : "") + '</td>';
            });
            r += '<td style="text-align:center;font-weight:600">' + s.tong.buoiVang + ' / ' + s.tong.buoiHoc + '</td><td style="text-align:center">' + oPct(s.tong.pBuoi) + '</td>'
                + '<td style="text-align:center">' + (s.tong.tietBiet ? s.tong.tietVang + ' / ' + s.tong.tietHoc : '') + '</td><td style="text-align:center">' + oPct(s.tong.pTiet) + '</td>'
                + '<td style="text-align:center">' + (muon || "") + '</td></tr>';
            h.push(r);
        });
        $("#tblDDGop tbody").html(h.join("") || '<tr><td colspan="99" style="padding:20px;text-align:center;color:#64748b">Không có sinh viên khớp bộ lọc.</td></tr>');
        var soVang = t.sv.filter(function (s) { return s.tong.buoiVang > 0; }).length;
        var soCanh = t.sv.filter(function (s) { return (s.tong.pTiet != null ? s.tong.pTiet : s.tong.pBuoi) >= 20; }).length;
        $("#lblDDGop_TongHop").html(t.sv.length + " SV · " + soVang + " SV có vắng" + (soCanh ? ' · <b style="color:#b91c1c">' + soCanh + ' SV vắng ≥ 20%</b>' : "") + (ds.length !== t.sv.length ? " · đang hiện " + ds.length : ""));
        $("#lblDDGop_ChuGiai").html('Ký hiệu: ' + t.kieu.filter(function (k) { return !k.COMAT; }).map(function (k) { return '<b>' + esc(k.MA) + '</b> = ' + esc(k.TEN) + (k.VANG ? "" : " (không tính vắng)"); }).join(" · ") + ' · ô trống = có mặt'
            + ' · số kèm ký hiệu = số tiết ghi nhận (khi khác số tiết của buổi). Cột ngày màu xám = buổi chưa học (không tính). % vắng tô cam khi ≥ 10%, đỏ khi ≥ 20%.');
    };

    G.xuat = function () {
        if (!G.ketQua) return;
        var kq = G.ketQua, t = G._tinh || G.tinh();
        var cols = [
            { header: "Mã SV", field: "MASO" }, { header: "Họ đệm", field: "HODEM" }, { header: "Tên", field: "TEN" }, { header: "Lớp", field: "LOP" }
        ];
        kq.forEach(function (p, ip) {
            var nhom = p.x.phan + " — " + (p.x.lop.MALOP || p.x.lop.TENLOP);
            p.buoi.forEach(function (b, ib) {
                cols.push({ header: String(b.NGAYHOC).slice(0, 5) + (b.DAHOC ? "" : " (chưa học)"), group: nhom, align: "center",
                    render: (function (k) { return function (s) { return s.o[k] ? s.o[k].txt : ""; }; })(ip + "_" + ib) });
            });
            cols.push({ header: "Vắng (buổi)", group: nhom, type: "number", render: (function (i) { return function (s) { return s.phan[i] ? s.p[i].buoiVang : ""; }; })(ip) });
            cols.push({ header: "Vắng (tiết)", group: nhom, type: "number", render: (function (i) { return function (s) { return s.phan[i] ? s.p[i].tietVang : ""; }; })(ip) });
        });
        var TG = "Tổng LT + TH";
        cols.push({ header: "Buổi vắng", group: TG, type: "number", render: function (s) { return s.tong.buoiVang; } });
        cols.push({ header: "Buổi đã học", group: TG, type: "number", render: function (s) { return s.tong.buoiHoc; } });
        cols.push({ header: "% vắng (buổi)", group: TG, type: "number", format: "dec2", render: function (s) { return s.tong.pBuoi; } });
        cols.push({ header: "Tiết vắng", group: TG, type: "number", render: function (s) { return s.tong.tietBiet ? s.tong.tietVang : ""; } });
        cols.push({ header: "Tiết đã học", group: TG, type: "number", render: function (s) { return s.tong.tietBiet ? s.tong.tietHoc : ""; } });
        cols.push({ header: "% vắng (tiết)", group: TG, type: "number", format: "dec2", render: function (s) { return s.tong.pTiet; } });
        var maNhom = kq.map(function (p) { return p.x.lop.MALOP || p.x.lop.TENLOP; });
        var opts = {
            fileName: "DiemDanhGop_LT_TH",
            title: "TỔNG HỢP ĐIỂM DANH GỘP LÝ THUYẾT + THỰC HÀNH",
            subTitles: ["Lớp học phần: " + maNhom.join("; "),
                "Ký hiệu: " + t.kieu.filter(function (k) { return !k.COMAT; }).map(function (k) { return k.MA + " = " + k.TEN; }).join("; ") + "; ô trống = có mặt"],
            columns: cols,
            data: t.sv
        };
        G.napExporter(function (ex) { ex.exportWithConfirm(opts); });
    };
    G.napExporter = function (cb) {
        var ready = function () { return !!(window.edu && edu.exporter && typeof edu.exporter.exportWithConfirm === "function"); };
        var dangKy = function () { if (!ready() && typeof window.exportexcel === "function" && window.exportexcelApi) edu.exporter = new window.exportexcel(); };
        dangKy();
        if (ready()) { cb(edu.exporter); return; }
        if (!window.__ddgNapExporter) {
            window.__ddgNapExporter = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = "Corei/exportexcel.js?v=1.9.4.0";
                s.onload = function () { resolve(); };
                s.onerror = function () { window.__ddgNapExporter = null; reject(new Error("không tải được Corei/exportexcel.js")); };
                document.head.appendChild(s);
            });
        }
        window.__ddgNapExporter.then(function () {
            dangKy();
            if (!ready()) throw new Error("Corei/exportexcel.js không đăng ký được edu.exporter");
            cb(edu.exporter);
        }).then(null, function (ex) { edu.system.alert("Chưa xuất Excel được: " + ex.message, "w"); });
    };

    G.xacNhan = function () {
        if (!G.nhom || !G.nhom.length) return;
        // tích đúng các lớp trong nhóm rồi dùng hộp thoại xác nhận có sẵn của màn (lưu từng lớp như cũ)
        $("#tblNguoiHoc input[id^='checkX']").prop("checked", false);
        G.nhom.forEach(function (x) { $("#tblNguoiHoc #checkX" + x.lop.ID).prop("checked", true); });
        $("#modalDDGop").modal("hide");
        setTimeout(function () { $("#btnCongBo").trigger("click"); }, 350);
    };

    function nhomTuLopTich() {
        var me = main_doc && main_doc.NguoiHoc;
        var arr = edu.util.getArrCheckedIds("tblNguoiHoc", "checkX");
        if (!arr.length) return null;
        var nhom = G.lapNhom(me.dtNguoiHoc), chon = {}, kq = [];
        arr.forEach(function (id) {
            var l = (me.dtNguoiHoc || []).find(function (x) { return x.ID == id; });
            if (!l) return;
            var t = G.tachMa(l.MALOP || l.TENLOP);
            var ds = (t.khoa && nhom[t.khoa]) || [{ lop: l, hau: t.hau, phan: G.nhanPhan(t.hau) }];
            ds.forEach(function (x) { if (!chon[x.lop.ID]) { chon[x.lop.ID] = 1; kq.push(x); } });
        });
        return kq;
    }

    $(document).off(NS)
        .on("click" + NS, ".btnDDGop", function (e) {
            e.preventDefault(); e.stopPropagation();
            var ds = (G.mapNhom || {})[$(this).attr("data-khoa")];
            if (ds) G.mo(ds);
        })
        .on("click" + NS, "#btnDDGop_ChonLop", function () {
            var ds = nhomTuLopTich();
            if (!ds) { edu.system.alert("Hãy tích chọn lớp học phần (tích 1 lớp là đủ, hệ thống tự lấy cả nhóm LT + TH).", "w"); return; }
            G.mo(ds);
        })
        .on("input" + NS, "#txtDDGop_Tim", function () { clearTimeout(G._t); G._t = setTimeout(G.ve, 200); })
        .on("change" + NS, "#chkDDGop_CoVang", function () { G.ve(); })
        .on("click" + NS, "#btnDDGop_Xuat", function () { G.xuat(); })
        .on("click" + NS, "#btnDDGop_XacNhan", function () { G.xacNhan(); });

    var P = window.NguoiHoc.prototype;
    if (!P.__ddgop) {
        P.__ddgop = true;
        var goc = P.genTable_NguoiHoc;
        // DataTables vẽ lại khi đổi trang / sắp xếp -> gắn lại nút
        $(document).on("draw.dt" + NS, "#tblNguoiHoc", function () { setTimeout(G.ganNut, 0); });
        if (typeof goc === "function") P.genTable_NguoiHoc = function () {
            var r = goc.apply(this, arguments);
            try { setTimeout(G.ganNut, 0); } catch (e) { }
            return r;
        };
    }
})();
