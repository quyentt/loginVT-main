/*----------------------------------------------
--Màn hình : Quyền theo vai trò — Kênh 2 (dulieu_vaitro_phamvi)
--Hàm gọi  : PKG_CORE_QUANTRI_04.dulieu_vaitro_PV_LayDS / _LayTT / _Them / _Sua / _Xoa
--            + danh mục cho các ô chọn (qua pqcommon.js): vai trò, chức năng (+ ứng dụng), loại đối tượng
--Phụ thuộc: pqcommon.js (PQ.call, PQ.g, PQ.esc, ...) — nạp trước file này.
--Ghi chú  : - Khóa bản ghi là strid (do BE sinh khi Thêm → Thêm KHÔNG gửi strid; Sửa/Xóa/LayTT gửi strid).
--           - Hàm KHÔNG có tham số "kiểu": Động/Tĩnh suy ra từ trường nào có giá trị —
--               ĐỘNG = có strnguon_truyvan_dongbo (câu truy vấn đồng bộ, đối tượng tự suy ra từ vai trò)
--               TĨNH = có strdoituong_id (gán cứng đúng 1 đối tượng)
--             Ô "Kiểu gán" trên form chỉ để chọn nhóm trường; khi lưu chỉ gửi trường của nhóm đang chọn, trường kia gửi ''.
--           - LayDS chỉ nhận strtukhoa (không phân trang) → ô lọc "Hiệu lực" lọc phía trình duyệt.
--           - Tên cột response (ID, VAITRO_MA, CHUCNANG_ID, LOAIDOITUONG_MA, DOITUONG_ID, NGUON_TRUYVAN_DONGBO,
--             LOAI_HIEULUC) suy ra từ tên tham số — nếu BE trả tên khác, console sẽ cảnh báo.
--           - Việc ẩn/hiện nhóm trường theo "Kiểu gán" do script nhỏ trong quyentheovaitro.html (K2) lo.
--           - Giao diện v3 (2026-12-11): Sửa + Xóa gộp 1 cột "Thao tác" ở cuối dòng (Xóa đứng sau cùng); hiệu lực hiện
--             "Cho phép"/"Chặn"; cột Phạm vi kiểu Tĩnh hiện TÊN đối tượng (tra danh sách chuẩn, xem _napTenDT) thay cho ID.
----------------------------------------------*/
function QuyenTheoVaiTro() { };
QuyenTheoVaiTro.prototype = {
    dtAll: [],          // kết quả LayDS theo từ khóa (chưa lọc ô "Hiệu lực")
    mapVaiTro: {},      // mã vai trò → tên
    mapChucNang: {},    // ID chức năng → {TEN, MA, UD, LABEL}
    mapLoai: {},        // mã loại đối tượng → tên
    strId_Sua: '',      // '' = đang Thêm mới; có giá trị = đang Sửa bản ghi có strid này
    strTuKhoa: '',      // từ khóa của lần LayDS gần nhất
    iTong: undefined,   // tổng số bản ghi khi không lọc (để hiện "x / tổng")
    _mapDT: {},         // mã loại (hoa) → { ds: danh sách chuẩn đã nạp, id: { ID → đối tượng } } — tra tên cột Phạm vi
    _dangNapDT: {},     // mã loại (hoa) → các hàm chờ, khi danh sách loại đó đang nạp dở
    _loiDT: {},         // mã loại (hoa) → 1 khi nạp danh sách loại đó bị lỗi / quá hạn: không tự nạp lại trong phiên (giữ mã như cũ)

    API: {
        LAYDS: { action: 'CMS_QuanTri04_MH/JTQtKCQ0HjcgKDUzLh4RFx4NIDgFEgPP', func: 'PKG_CORE_QUANTRI_04.dulieu_vaitro_PV_LayDS' },
        LAYTT: { action: 'CMS_QuanTri04_MH/JTQtKCQ0HjcgKDUzLh4RFx4NIDgVFQPP', func: 'PKG_CORE_QUANTRI_04.dulieu_vaitro_PV_LayTT' },
        THEM: { action: 'CMS_QuanTri04_MH/JTQtKCQ0HjcgKDUzLh4RFx4VKSQs', func: 'PKG_CORE_QUANTRI_04.dulieu_vaitro_PV_Them' },
        SUA: { action: 'CMS_QuanTri04_MH/JTQtKCQ0HjcgKDUzLh4RFx4SNCAP', func: 'PKG_CORE_QUANTRI_04.dulieu_vaitro_PV_Sua' },
        XOA: { action: 'CMS_QuanTri04_MH/JTQtKCQ0HjcgKDUzLh4RFx4ZLiAP', func: 'PKG_CORE_QUANTRI_04.dulieu_vaitro_PV_Xoa' }
    },

    init: function () {
        var me = this;
        // Xuất Excel bằng chuẩn chung (edu.exporter)
        PQ.attachExport({
            table: 'tblVaiTroK2', title: 'DANH SÁCH QUYỀN THEO VAI TRÒ (KÊNH 2)', fileName: 'QuyenTheoVaiTro',
            subTitles: function () { return me.strTuKhoa ? ['Từ khóa: ' + me.strTuKhoa] : []; },
            filters: [[{ label: 'Hiệu lực', id: 'dropSearch_VT_HieuLuc' }]]
        });
        // Nạp song song 3 danh mục (đổ ô chọn + tra tên hiển thị trong bảng), xong mới tải danh sách.
        // Danh mục nào lỗi thì bảng hiện mã thay cho tên, màn hình vẫn dùng được.
        PQ.whenAll([PQ.loadVaiTro, PQ.loadChucNang, PQ.loadLoaiDoiTuong], function (kq) {
            var dtVt = kq[0], dtCn = kq[1], dtLoai = kq[2];
            me.mapVaiTro = PQ.mapOf(dtVt, 'MA', 'TEN');
            me.mapLoai = PQ.mapOf(dtLoai, 'MA', 'TEN');
            me.mapChucNang = {};
            $.each(dtCn, function (i, r) { me.mapChucNang[r.ID] = r; });

            PQ.loadCombo_MaTen(["dropVT_VaiTro"], dtVt, "-- Chọn vai trò --");
            PQ.loadCombo(["dropVT_ChucNang"],
                $.map(dtCn, function (r) { return { ID: r.ID, TEN: r.LABEL }; }),
                "-- Chọn chức năng --");
            PQ.loadCombo_MaTen(["dropVT_LoaiDoiTuong"], dtLoai, "-- Chọn loại đối tượng --");
            me.getList_VaiTro();
        });

        $("#btnSearch_VaiTro").click(function () {
            me.getList_VaiTro();
        });
        // Enter bị chặn toàn cục ở sự kiện keypress (systemroot.js) nên bắt ở keyup
        $("#txtSearch_VaiTro").on("keyup", function (e) {
            if (e.which === 13) me.getList_VaiTro();
        });
        // Ô lọc này lọc ngay trên danh sách đã tải, không gọi lại BE
        $("#dropSearch_VT_HieuLuc").on("change", function () {
            me.render_VaiTro();
        });
        $("#btnAdd_VaiTro").click(function () {
            me.popup_Them();
        });
        $("#btnSave_VaiTro").click(function () {
            me.save_VaiTro();
        });
        // Chọn loại đối tượng → hiện bảng danh sách đối tượng để chọn (kiểu Tĩnh)
        me.pickDT = PQ.pickerDoiTuong({ drop: 'dropVT_LoaiDoiTuong', txt: 'txtVT_DoiTuong' });
        $("#tblVaiTroK2").delegate(".btnEdit", "click", function () {
            me.popup_Sua($(this).attr("data-id"));
        });
        $("#tblVaiTroK2").delegate(".btnDelete", "click", function () {
            me.confirm_Xoa($(this).attr("data-id"));
        });
    },

    /*------------------------------------------
    --Tiện ích riêng của màn hình
    -------------------------------------------*/
    _findRow: function (strId) {
        var me = this;
        for (var i = 0; i < me.dtAll.length; i++) {
            if (PQ.g(me.dtAll[i], 'ID') == strId) return me.dtAll[i];
        }
        return null;
    },
    // 'DONG' | 'TINH' | '' — suy ra từ trường nào có giá trị (hàm BE không có cột kiểu)
    _kieu: function (row) {
        if ($.trim(PQ.g(row, 'NGUON_TRUYVAN_DONGBO')) !== '') return 'DONG';
        if ($.trim(PQ.g(row, 'DOITUONG_ID')) !== '') return 'TINH';
        return '';
    },
    _hieuLuc: function (row) {
        return String(PQ.g(row, 'LOAI_HIEULUC')).toUpperCase();
    },
    _tenLoai: function (strMa) {
        return (PQ.has(this.mapLoai, strMa) && this.mapLoai[strMa]) ? this.mapLoai[strMa] : strMa;
    },
    _nhanVaiTro: function (strMa) {
        return (PQ.has(this.mapVaiTro, strMa) && this.mapVaiTro[strMa]) ? this.mapVaiTro[strMa] + " (" + strMa + ")" : strMa;
    },
    _tenChucNang: function (strId) {
        return PQ.has(this.mapChucNang, strId) ? this.mapChucNang[strId].TEN : strId;
    },
    _vaiTroHtml: function (strMa) {
        var me = this;
        return (PQ.has(me.mapVaiTro, strMa) && me.mapVaiTro[strMa])
            ? PQ.esc(me.mapVaiTro[strMa]) + ' <span class="pq-mono pq-sub">(' + PQ.esc(strMa) + ')</span>'
            : '<span class="pq-mono">' + PQ.esc(strMa) + '</span>';
    },
    _chucNangHtml: function (strId) {
        return PQ.chucNangHtml(this.mapChucNang, strId);
    },
    // "Hệ đào tạo: Đại học chính quy" (Tĩnh) | "Hệ đào tạo: suy ra theo vai trò" (Động)
    _phamViHtml: function (row) {
        var me = this;
        var strLoai = PQ.g(row, 'LOAIDOITUONG_MA');
        var kieu = me._kieu(row);
        if (kieu === 'TINH') return '<span class="pq-sub">' + PQ.esc(me._tenLoai(strLoai)) + ':</span> ' + me._doiTuongHtml(strLoai, PQ.g(row, 'DOITUONG_ID'));
        if (kieu === 'DONG') return '<span class="pq-sub">' + PQ.esc(me._tenLoai(strLoai)) + ':</span> <span class="pq-sub"><i>suy ra theo vai trò</i></span>';
        return PQ.esc(me._tenLoai(strLoai));
    },
    // Tên đối tượng cho cột Phạm vi: tra trong danh sách CHUẨN của từng loại — đúng danh sách mà ô chọn đối tượng của form
    // (PQ.pickerDoiTuong) nạp, dùng chung bộ nhớ PQ.cacheDoiTuong (mở form sau đó không nạp lại). Chỉ đọc, chỉ để hiển thị.
    // Loại chưa có danh sách chuẩn / không tìm thấy → giữ nguyên mã như cũ. fnDone(true) khi vừa nạp thêm danh sách (vẽ lại bảng).
    // Loại đang được nạp dở (lời gọi trước chưa xong) thì chờ chung, không nạp lần 2.
    // Loại đã lỗi / quá hạn (_loiDT) thì không tự nạp lại trong phiên — vẫn hiện mã; mở ô chọn đối tượng của form vẫn nạp như cũ.
    _napTenDT: function (dt, fnDone) {
        var me = this, can = {};
        $.each(dt || [], function (i, r) {
            var k = String(PQ.g(r, 'LOAIDOITUONG_MA')).toUpperCase();
            if (k && !me._loiDT[k] && $.trim(PQ.g(r, 'DOITUONG_ID')) !== '' && PQ.nguonDoiTuong(k) && !PQ.cacheDoiTuong[k]) can[k] = 1;
        });
        var ds = $.map(can, function (v, k) { return k; });
        if (!ds.length) { fnDone(false); return; }
        var con = ds.length, xong = false, hen = null, hVe = null;
        // Loại nào nạp xong là vẽ lại NGAY (gom các loại về cùng lúc thành 1 lần vẽ) — không chờ cả nhóm: hàm chuẩn lỗi
        // không gọi lại, chờ chung thì loại đã có tên cũng phải đợi tới 45 giây
        var ve = function () { clearTimeout(hVe); hVe = setTimeout(function () { fnDone(true); }, 50); };
        var het = function () {
            if (xong) return;
            xong = true; clearTimeout(hen);
        };
        // Hàm chuẩn lỗi thì tự báo lỗi và KHÔNG gọi lại → hết 45 giây: bỏ hàng chờ của loại chưa xong + đánh dấu lỗi
        // (lần Tìm kiếm sau không treo thêm hàm chờ, không chờ lại 45 giây), rồi kết thúc
        hen = setTimeout(function () {
            $.each(ds, function (i, k) {
                if (!PQ.cacheDoiTuong[k]) { delete me._dangNapDT[k]; me._loiDT[k] = 1; }
            });
            het();
        }, 45000);
        $.each(ds, function (i, k) {
            var mot = function () { if (PQ.cacheDoiTuong[k]) ve(); if (--con === 0) het(); };
            if (me._dangNapDT[k]) { me._dangNapDT[k].push(mot); return; }
            me._dangNapDT[k] = [mot];
            var xongLoai = function () {
                var fns = me._dangNapDT[k] || [];
                delete me._dangNapDT[k];
                $.each(fns, function (j, f) { f(); });
            };
            try {
                PQ.nguonDoiTuong(k)(function (rows) {
                    PQ.cacheDoiTuong[k] = $.map(rows || [], function (r) { var o = PQ.cotDanhMuc(r); o.s = PQ.boDau(o.MA + ' ' + o.TEN); return [o]; });
                    delete me._loiDT[k];
                    xongLoai();
                });
            } catch (e) { me._loiDT[k] = 1; xongLoai(); }
        });
    },
    // {ID, MA, TEN} của đối tượng nếu đã có trong danh sách chuẩn; chưa có → null
    _doiTuong: function (strLoai, strId) {
        var k = String(strLoai || '').toUpperCase(), ds = PQ.cacheDoiTuong[k], id = $.trim(strId);
        if (!ds || !id) return null;
        var m = this._mapDT[k];
        if (!m || m.ds !== ds) {
            m = { ds: ds, id: {} };
            $.each(ds, function (i, r) { m.id[r.ID] = r; });
            this._mapDT[k] = m;
        }
        return PQ.has(m.id, id) ? m.id[id] : null;
    },
    _doiTuongHtml: function (strLoai, strId) {
        var o = this._doiTuong(strLoai, strId);
        if (!o) return '<span class="pq-mono" title="Chưa tra được tên đối tượng">' + PQ.esc(strId) + '</span>';
        return '<span title="Mã: ' + PQ.esc(strId) + '">' + PQ.esc(o.TEN) + '</span>'
            + (o.MA && o.MA !== o.TEN ? ' <span class="pq-mono pq-sub">(' + PQ.esc(o.MA) + ')</span>' : '');
    },

    /*------------------------------------------
    --[1] Danh sách (LayDS)
    -------------------------------------------*/
    getList_VaiTro: function () {
        var me = this;
        var strTuKhoa = $.trim(edu.util.getValById('txtSearch_VaiTro'));
        PQ.call(me.API.LAYDS, { 'strtukhoa': strTuKhoa }, function (data) {
            if (!data.Success) {
                edu.system.alert(data.Message, "w");
                return;
            }
            me.dtAll = data.Data || [];
            me.strTuKhoa = strTuKhoa;
            if (me.dtAll.length > 0 && PQ.g(me.dtAll[0], 'ID') === '' && window.console) {
                console.warn('[quyentheovaitro] Response LayDS không có cột ID — các cột nhận được:', Object.keys(me.dtAll[0]));
            }
            if (!strTuKhoa) me.iTong = me.dtAll.length;
            me.render_VaiTro();
            // Tên đối tượng (cột Phạm vi) nạp xong thì vẽ lại
            me._napTenDT(me.dtAll, function (bMoi) { if (bMoi) me.render_VaiTro(); });
        }, function (er) {
            edu.system.alert(PQ.msgLoi(er), "w");
        });
    },
    // Lọc theo ô "Hiệu lực" (phía trình duyệt) rồi vẽ bảng + nhãn đếm
    render_VaiTro: function () {
        var me = this;
        var strHl = edu.util.getValById('dropSearch_VT_HieuLuc');
        var dt = me.dtAll;
        if (strHl !== '') {
            dt = $.grep(me.dtAll, function (r) { return me._hieuLuc(r) === strHl; });
        }
        var bLoc = !!me.strTuKhoa || strHl !== '';
        $("#lblCount_VaiTro").text((bLoc && me.iTong !== undefined)
            ? dt.length + ' / ' + me.iTong + ' bản ghi'
            : dt.length + ' bản ghi');
        me.genTable_VaiTro(dt);
    },
    genTable_VaiTro: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblVaiTroK2",
            aaData: data,
            // Cột 0 là STT do hệ thống tự thêm: 0 Stt | 1 Vai trò | 2 Chức năng | 3 Phạm vi | 4 Kiểu | 5 Hiệu lực | 6 Thao tác (Sửa, Xóa)
            colPos: {
                center: [0, 4, 5, 6]
            },
            aoColumns: [
                {
                    "mRender": function (nRow, aData) {
                        return me._vaiTroHtml(PQ.g(aData, 'VAITRO_MA'));
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return me._chucNangHtml(PQ.g(aData, 'CHUCNANG_ID'));
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return me._phamViHtml(aData);
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        var k = me._kieu(aData);
                        // Kiểu là phân loại, không phải trạng thái → màu trung tính (tránh trùng màu xanh/đỏ của cột Hiệu lực)
                        if (k === 'DONG') return '<span class="pq-pill pq-pill-blue">Động</span>';
                        if (k === 'TINH') return '<span class="pq-pill pq-pill-grey">Tĩnh</span>';
                        return '<span class="pq-sub">—</span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        var h = me._hieuLuc(aData);
                        if (h === 'ALLOW') return '<span class="pq-pill pq-pill-allow" title="ALLOW">Cho phép</span>';
                        if (h === 'DENY') return '<span class="pq-pill pq-pill-deny" title="DENY">Chặn</span>';
                        return '<span class="pq-pill pq-pill-grey">' + PQ.esc(h) + '</span>';
                    }
                },
                {
                    // Thao tác: Sửa trước, Xóa sau cùng
                    "mRender": function (nRow, aData) {
                        var strId = PQ.esc(PQ.g(aData, 'ID'));
                        return '<span class="pq-acts">'
                            + '<a class="btn btn-default btnEdit" data-id="' + strId + '" title="Sửa"><i class="fa fa-edit color-active"></i></a>'
                            + '<a class="btn btn-default btnDelete" data-id="' + strId + '" title="Xóa"><i class="fa fa-trash color-active"></i></a>'
                            + '</span>';
                    }
                }
            ]
        };
        PQ.veBang(jsonForm);
    },

    /*------------------------------------------
    --[2] Popup Thêm / Sửa
    -------------------------------------------*/
    resetForm: function () {
        var me = this;
        me.strId_Sua = '';
        $("#btnNotifyModal").remove();
        PQ.setDrop("dropVT_VaiTro", "");
        PQ.setDrop("dropVT_ChucNang", "");
        PQ.setDrop("dropVT_LoaiDoiTuong", "");
        PQ.setDrop("dropVT_Kieu", "");           // kích hoạt ẩn cả 2 nhóm trường (script K2 trong html)
        edu.util.viewValById("txtVT_NguonTruyVan", "");
        edu.util.viewValById("txtVT_DoiTuong", "");
        me.pickDT.dong();
        PQ.setDrop("dropVT_HieuLuc", "");
        $("#titleVaiTro").text("");
    },
    popup_Them: function () {
        var me = this;
        me.resetForm();
        $("#titleAction_VaiTro").text("Thêm");
        $("#myModalVaiTro").modal("show");
    },
    // Lấy chi tiết bằng LayTT; lỗi hoặc rỗng thì dùng dòng đã có trong danh sách
    popup_Sua: function (strId) {
        var me = this;
        if (!edu.util.checkValue(strId)) {
            edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"), "w");
            return;
        }
        var rowCache = me._findRow(strId);
        PQ.call(me.API.LAYTT, { 'strid': strId }, function (data) {
            var d = data.Data;
            if ($.isArray(d)) d = d[0];
            if (data.Success && d && PQ.g(d, 'ID') !== '') {
                me.openForm_Sua(d);
            } else {
                if (window.console) console.warn('[quyentheovaitro] LayTT không trả dữ liệu cho strid "' + strId + '" — dùng dòng trong danh sách.', data);
                me.openForm_Sua(rowCache);
            }
        }, function (er) {
            if (window.console) console.warn('[quyentheovaitro] LayTT lỗi — dùng dòng trong danh sách.', er);
            me.openForm_Sua(rowCache);
        });
    },
    openForm_Sua: function (row) {
        var me = this;
        if (!row) {
            edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"), "w");
            return;
        }
        me.resetForm();
        var strId = PQ.g(row, 'ID');
        var strVt = PQ.g(row, 'VAITRO_MA');
        var strCn = PQ.g(row, 'CHUCNANG_ID');
        me.strId_Sua = strId;
        PQ.setDrop("dropVT_VaiTro", strVt);
        PQ.setDrop("dropVT_ChucNang", strCn);
        PQ.setDrop("dropVT_LoaiDoiTuong", PQ.g(row, 'LOAIDOITUONG_MA'));
        PQ.setDrop("dropVT_Kieu", me._kieu(row));  // đổi kiểu → script K2 trong html hiện đúng nhóm trường
        edu.util.viewValById("txtVT_NguonTruyVan", PQ.g(row, 'NGUON_TRUYVAN_DONGBO'));
        edu.util.viewValById("txtVT_DoiTuong", PQ.g(row, 'DOITUONG_ID'));
        PQ.setDrop("dropVT_HieuLuc", me._hieuLuc(row));
        $("#titleAction_VaiTro").text("Sửa");
        $("#titleVaiTro").text(me._nhanVaiTro(strVt) + " × " + me._tenChucNang(strCn));
        me.pickDT.dongBo();   // loại + mã đã điền bằng code: thu gọn bảng, chỉ hiện "Đã chọn: ..."
        $("#myModalVaiTro").modal("show");
    },

    /*------------------------------------------
    --[3] Lưu (Them / Sua)
    -------------------------------------------*/
    save_VaiTro: function () {
        var me = this;
        var bSua = !!me.strId_Sua;
        var strVt = edu.util.getValById("dropVT_VaiTro");
        var strCn = edu.util.getValById("dropVT_ChucNang");
        var strLoai = edu.util.getValById("dropVT_LoaiDoiTuong");
        var strKieu = edu.util.getValById("dropVT_Kieu");
        var strSql = $.trim(edu.util.getValById("txtVT_NguonTruyVan"));
        var strDoiTuong = $.trim(edu.util.getValById("txtVT_DoiTuong"));
        var strHl = edu.util.getValById("dropVT_HieuLuc");

        var strThieu = [];
        if (!strVt) strThieu.push("Vai trò");
        if (!strCn) strThieu.push("Chức năng");
        if (!strLoai) strThieu.push("Loại đối tượng");
        if (!strKieu) strThieu.push("Kiểu gán");
        if (strKieu === 'DONG' && !strSql) strThieu.push("Nguồn truy vấn đồng bộ");
        if (strKieu === 'TINH' && !strDoiTuong) strThieu.push("Mã đối tượng");
        if (!strHl) strThieu.push("Hiệu lực");
        if (strThieu.length > 0) {
            edu.system.alertOnModal({ type: "w", content: "Vui lòng nhập/chọn: " + strThieu.join(", ") + "." });
            return;
        }

        var params = {
            'strvaitro_ma': strVt,
            'strchucnang_id': strCn,
            'strloaidoituong_ma': strLoai,
            // Chỉ gửi trường của nhóm đang chọn; trường còn lại để rỗng (BE dựa vào đây để phân Động/Tĩnh)
            'strdoituong_id': strKieu === 'TINH' ? strDoiTuong : '',
            'strnguon_truyvan_dongbo': strKieu === 'DONG' ? strSql : '',
            'strloai_hieuluc': strHl
        };
        if (bSua) params.strid = me.strId_Sua;   // Thêm: BE tự sinh strid nên không gửi

        PQ.call(bSua ? me.API.SUA : me.API.THEM, params, function (data) {
            if (PQ.ghiOk(data, params)) {   // BE có thể trả Success=false + Message = khóa/ID vừa ghi dù đã ghi thành công
                PQ.alertSauKhiDongModal("myModalVaiTro", bSua ? "Cập nhật thành công!" : "Thêm mới thành công!");
                me.getList_VaiTro();
            } else {
                edu.system.alertOnModal({ type: "w", content: data.Message });
            }
        }, function (er) {
            edu.system.alertOnModal({ type: "w", content: PQ.msgLoi(er) });
        });
    },

    /*------------------------------------------
    --[4] Xóa
    -------------------------------------------*/
    confirm_Xoa: function (strId) {
        var me = this;
        if (!edu.util.checkValue(strId)) {
            edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"), "w");
            return;
        }
        var row = me._findRow(strId);
        var strMoTa = row
            ? "vai trò <b>" + PQ.esc(me._nhanVaiTro(PQ.g(row, 'VAITRO_MA'))) + "</b> trên chức năng <b>" + PQ.esc(me._tenChucNang(PQ.g(row, 'CHUCNANG_ID'))) + "</b>"
            : "<b>" + PQ.esc(strId) + "</b>";
        edu.system.confirm("Bạn có chắc chắn muốn xóa quyền của " + strMoTa + " không?");
        $("#btnYes").off("click.pqxoa").on("click.pqxoa", function () {
            me.delete_VaiTro(strId);
        });
    },
    delete_VaiTro: function (strId) {
        var me = this;
        PQ.call(me.API.XOA, { 'strid': strId }, function (data) {
            if (PQ.ghiOk(data, [strId])) {
                edu.system.afterComfirm({ title: "", content: "Xóa dữ liệu thành công!", code: "" });
                me.getList_VaiTro();
            } else {
                edu.system.afterComfirm({ title: "", content: data.Message, code: "w" });
            }
        }, function (er) {
            edu.system.afterComfirm({ title: "", content: PQ.msgLoi(er), code: "w" });
        });
    }
};
