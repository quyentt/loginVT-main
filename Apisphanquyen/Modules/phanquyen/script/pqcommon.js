/*----------------------------------------------
--Tiện ích dùng chung cho các màn của module Phân quyền dữ liệu.
--Nạp TRƯỚC script của từng màn:
--    <script src="modules/phanquyen/script/pqcommon.js?v=..."></script>
--Hàm backend: PKG_CORE_QUANTRI_04.* (endpoint CMS_QuanTri04_MH/<mã>, mã = base64(XOR(tên method,'A')))
----------------------------------------------*/
var PQ = {
    // Hàm dùng chéo giữa các màn (danh mục cho ô chọn)
    API: {
        LOAIDOITUONG_LAYDS: { action: 'CMS_QuanTri04_MH/JSweLS4gKCUuKDU0Li8mHg0gOAUS', func: 'PKG_CORE_QUANTRI_04.dm_loaidoituong_LayDS' },
        QUANHE_LAYDS: { action: 'CMS_QuanTri04_MH/JSweMDQgLykkHjEpIC8iIDEeDSA4BRIP', func: 'PKG_CORE_QUANTRI_04.dm_quanhe_phancap_LayDS' },
        // Danh mục chức năng / ứng dụng của hệ thống (hàm chuẩn của module quản lý chức năng ở ApisCMS)
        CHUCNANG_LAYDS: { action: 'CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikCKTQiDyAvJgPP', func: 'pkg_chung_quanlynguoidung.LayDanhSachChucNang' },
        UNGDUNG_LAYDS: { action: 'CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikULyYFNC8m', func: 'pkg_chung_quanlynguoidung.LayDanhSachUngDung' },
        VAITRO_LAYDS: { action: 'CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikXICgVMy4P', func: 'pkg_chung_quanlynguoidung.LayDanhSachVaiTro' },
        NGUOIDUNG_LAYDS: { action: 'CMS_QuanLyNguoiDung_MH/DSA4BSAvKRIgIikPJjQuKAU0LyYP', func: 'pkg_chung_quanlynguoidung.LayDanhSachNguoiDung' },
        // Tên/tài khoản theo danh sách ID (dùng khi hàm LayDS của màn hình chỉ trả NGUOIDUNG_ID)
        TEN_ND: { action: 'CMS_AICreate_PQDLHienThi_MH/DSA4BRIPJjQuKAU0LyYVKSQuCCUP', func: 'AICREATE_PQDL_HIENTHI.LayDSNguoiDungTheoId' }
    },

    // Gọi 1 hàm BE đã mã hoá (func + iM): makeRequest tự mã hoá request, giải mã data.Data, bật/tắt overlay
    call: function (api, params, fnOk, fnErr) {
        var op = PQ.reqParams(api, params);
        op.success = function (data) { fnOk(data); };
        op.error = function (er) { if (fnErr) fnErr(er); };
        edu.system.makeRequest(op, false, false, false, null);
    },

    // Tham số của edu.system.makeRequest cho 1 hàm BE đã mã hoá. Dùng chung cho PQ.call và form tiến trình chuẩn
    // (edu.process: request() trả đúng cấu trúc này) để mọi chỗ gửi giống hệt nhau, kể cả bản vá strChucNang_Id bên dưới.
    reqParams: function (api, params) {
        var obj = $.extend({ 'action': api.action, 'func': api.func, 'iM': edu.system.iM }, params);
        // makeRequest (Corei/systemroot.js:563) tự thêm vào CUỐI payload strChucNang_Id = chức năng ĐANG LÀM VIỆC (màn hình hiện tại)
        // nếu payload chưa có. BE (Json.NET) khớp tên KHÔNG phân biệt hoa/thường, khóa sau đè khóa trước →
        // strChucNang_Id đè lên strchucnang_id (chức năng người dùng CHỌN trong danh sách) → BE lưu/tra/xóa nhầm theo chức năng
        // đang làm việc (ca 06/11/2026: chọn QLDN.NQHHT nhưng lưu ra PQ.UQCN). Gán trước cùng giá trị để makeRequest không ghi đè.
        if (obj.strchucnang_id !== undefined && obj.strchucnang_id !== null && String(obj.strchucnang_id) !== '' && !obj.strChucNang_Id) {
            obj.strChucNang_Id = obj.strchucnang_id;
        }
        return { type: "POST", action: obj.action, contentType: true, data: obj, fakedb: [] };
    },

    // Các bảng danh sách đang vẽ: id bảng → jsonForm (aaData + aoColumns). Mọi màn vẽ bảng bằng PQ.veBang (thay cho gọi thẳng
    // edu.system.loadToTable_data) để nút "Xuất Excel" dùng ĐÚNG cột và dữ liệu đang hiển thị, không khai báo cột 2 lần.
    bang: {},
    veBang: function (jsonForm) {
        PQ.bang[jsonForm.strTable_Id] = jsonForm;
        edu.system.loadToTable_data(jsonForm);
    },

    // Gắn nút "Xuất Excel" CHUẨN của hệ thống (edu.exporter.attachTable, Corei/exportexcel.js) cho 1 bảng danh sách: hỏi trước khi xuất,
    // file có tiêu đề + dòng điều kiện + dòng tổng + ngày xuất. Cột xuất = cột của bảng (tiêu đề lấy từ <th>), bỏ cột thao tác (Sửa/Xóa/Xem).
    //   cfg: table (id bảng), title, fileName,
    //        rows()      (tùy chọn) toàn bộ dòng cần xuất — mặc định đúng các dòng bảng đang vẽ; màn nào CẮT số dòng vẽ (closure, hiệu lực,
    //                    nhật ký) phải khai để xuất ĐỦ, không chỉ phần đang hiện
    //        subTitles() (tùy chọn) các dòng điều kiện, VD ["Từ khóa: ..."]; filters [[{label,id}]] = các ô chọn trên màn hình
    //        colOptions  (tùy chọn) ghi đè cột theo chỉ số trong aoColumns (0 = cột đầu sau STT), VD { 2: { render: function (row) {...} } }
    // Máy khách chưa có exportexcel.js thì không gắn nút (trang vẫn chạy bình thường).
    //        barTitle    (tùy chọn) chữ bên trái thanh trên bảng, mặc định "Danh sách"
    // Nút nằm bên phải THANH TRÊN BẢNG (PQ.thanhBang), cùng hàng với số bản ghi — không còn đứng riêng 1 dòng.
    attachExport: function (cfg) {
        var $bar = PQ.thanhBang(cfg.table, cfg.barTitle);
        if (!(window.edu && edu.exporter && typeof edu.exporter.attachTable === 'function' && typeof edu.exporter.columnsFromTable === 'function')) return;
        // Cột thao tác không xuất: mặc định + cột riêng của màn (cfg.omit) + cột nút gộp "Thao tác" (th.pq-col-act, v3).
        // Chỉ bỏ "Thao tác" khi đó là cột NÚT: bảng Xem / sửa quyền của một người (tblNDQ) có cột DỮ LIỆU "Thao tác" (Xem/Thêm/Sửa/Xóa) phải giữ.
        var omit = ['Sửa', 'Xóa', 'Xem'].concat(cfg.omit || []);
        if ($('#' + cfg.table + ' > thead th.pq-col-act').length) omit.push('Thao tác');
        var o = {
            table: cfg.table, fileName: cfg.fileName, title: cfg.title, subTitles: cfg.subTitles, filters: cfg.filters,
            // Dữ liệu đã nạp sẵn trong trình duyệt (kết quả LayDS gần nhất) nên không gọi lại máy chủ
            fetchAll: function () {
                var f = PQ.bang[cfg.table];
                return Promise.resolve((typeof cfg.rows === 'function' ? cfg.rows() : (f && f.aaData)) || []);
            }
        };
        // Cột lấy lúc bấm nút (bảng có thể vừa được vẽ lại)
        Object.defineProperty(o, 'columns', {
            enumerable: true,
            get: function () {
                var f = PQ.bang[cfg.table];
                if (!f) return [];
                return $.grep(edu.exporter.columnsFromTable(cfg.table, f.aoColumns, cfg.colOptions), function (d) { return $.inArray(d.header, omit) < 0; });
            }
        });
        if ($bar) o.append = '#' + $bar.attr('id') + ' > .pq-tablebar-r';
        else { o.before = '.scroll-table-x:has(#' + cfg.table + ')'; o.block = true; }   // bảng không nằm trong .scroll-table-x: như bản cũ
        edu.exporter.attachTable(o);
        // Xuất Excel đứng ĐẦU nhóm nút bên phải; nút chính của bảng (Thêm, Giao…) viết sẵn trong html đứng sau cùng, sát mép phải
        if ($bar) $bar.children('.pq-tablebar-r').prepend($('#btnEduExp_' + cfg.table.replace(/[^A-Za-z0-9_]/g, '_')));
    },

    // Thanh trên bảng .pq-tablebar (css/pq-ui.css mục D): trái = tiêu đề + số bản ghi (.pq-count), phải = các nút của bảng.
    // Html của màn có sẵn .pq-tablebar ngay trước khung bảng thì dùng luôn; chưa có thì tạo, rồi chuyển ô đếm .pq-count
    // nằm trước khung bảng (đứng riêng hoặc ở cuối thanh lọc .pq-filter) vào — chỉ xét các phần tử từ bảng ngược lên tới bảng trước đó.
    // Trả về jQuery thanh (có id pqBar_<id bảng>) hoặc null nếu bảng không nằm trong .scroll-table-x.
    thanhBang: function (strTable, strTitle) {
        var $wrap = $('#' + strTable).closest('.scroll-table-x');
        if (!$wrap.length) return null;
        // edu.tableView.auto (Đông Á) có thể chèn thanh cỡ chữ (.tv-auto-host) / thanh cuộn trên (.scroll-table-top-x) sát trước khung bảng
        // TRƯỚC khi init chạy → lùi qua chúng mới tìm thanh viết sẵn, tạo mới cũng chèn trước chúng (không ra 2 thanh)
        var $neo = $wrap;
        while ($neo.prev().is('.tv-auto-host, .scroll-table-top-x')) $neo = $neo.prev();
        var $bar = $neo.prev('.pq-tablebar');
        if (!$bar.length) {
            $bar = $('<div class="pq-tablebar"><div class="pq-tablebar-l"><span class="pq-tablebar-title"><i class="fa fa-list-ul"></i> '
                + PQ.esc(strTitle || 'Danh sách') + '</span></div><div class="pq-tablebar-r"></div></div>').insertBefore($neo);
            var $cnt = $();
            $bar.prevAll().each(function () {
                var $e = $(this);
                if ($e.is('.scroll-table-x, .pq-tablebar') || $e.find('table').length) return false;   // tới bảng khác: dừng
                if ($e.is('.pq-count')) { $cnt = $e; return false; }
                if ($e.is('.pq-filter') && $e.children('.pq-count').length) { $cnt = $e.children('.pq-count').first(); return false; }
            });
            if ($cnt.length) $bar.children('.pq-tablebar-l').append($cnt);
        }
        if (!$bar.attr('id')) $bar.attr('id', 'pqBar_' + strTable);
        return $bar;
    },

    // Chạy 1 lệnh BE cho cả hệ thống (job tạo/đồng bộ dữ liệu) bằng FORM TIẾN TRÌNH CHUẨN của hệ thống (edu.process.runJob,
    // Corei/processrun.js): Bước 1 xác nhận, RUN, kết quả + thời gian + ghi chú, xuất Excel kết quả (qua edu.exporter) — không tự viết lẻ.
    //   cfg: title, what (dòng nội dung xử lý), api (PQ.API-kiểu {action, func}), params (đối tượng hoặc hàm), okMessage,
    //        notes (mảng lưu ý ở Bước 1), fileName, subTitles, refresh (hàm: chạy khi đóng form nếu thành công), onSuccess
    // Máy khách chưa có edu.process (chưa copy Corei/processrun.js + indexi.aspx mới) → dự phòng: hộp xác nhận + 1 lời gọi như bản cũ.
    chayJob: function (cfg) {
        var params = function () { return typeof cfg.params === 'function' ? cfg.params() : (cfg.params || {}); };
        if (window.edu && edu.process && typeof edu.process.runJob === 'function') {
            edu.process.runJob({
                title: cfg.title, what: cfg.what || cfg.title, unit: cfg.unit,
                request: function () { return PQ.reqParams(cfg.api, params()); },
                okMessage: cfg.okMessage, notes: cfg.notes, fileName: cfg.fileName, subTitles: cfg.subTitles,
                refresh: cfg.refresh, onSuccess: cfg.onSuccess
            });
            return;
        }
        edu.system.confirm("<b>" + PQ.esc(cfg.title) + "</b>?" + $.map(cfg.notes || [], function (n) { return "<br/>" + PQ.esc(n); }).join(''), "q");
        $("#btnYes").off("click.pqjob").on("click.pqjob", function () {
            // Hộp xác nhận của hệ thống xóa sạch nội dung khi bấm Có → không để màn trống/đứng đờ trong lúc job chạy
            $("#alert_content").html('<p class="text-center"><i class="fa fa-spinner fa-spin"></i> Đang thực hiện, vui lòng chờ...</p>');
            PQ.call(cfg.api, params(), function (data) {
                if (data.Success) {
                    edu.system.afterComfirm({ title: "", content: cfg.okMessage || "Đã thực hiện", code: "" });
                    if (typeof cfg.onSuccess === 'function') cfg.onSuccess();
                    if (typeof cfg.refresh === 'function') cfg.refresh();
                } else {
                    edu.system.afterComfirm({ title: "", content: data.Message || "Không thành công.", code: "w" });
                }
            }, function (er) {
                edu.system.afterComfirm({ title: "", content: PQ.msgLoi(er), code: "w" });
            });
        });
    },

    // Thông báo lỗi từ response lỗi HTTP (BE trả Message trong body kể cả khi 500)
    msgLoi: function (er) {
        var m = er && er.responseJSON && er.responseJSON.Message;
        if (m) return m;
        return (er && er.statusText) ? er.statusText : "Không kết nối được máy chủ";
    },

    // Đọc 1 cột của dòng dữ liệu (chịu được tên cột viết hoa/thường); null → ''
    g: function (row, key) {
        if (!row) return '';
        var v = row[key];
        if (v === undefined) v = row[key.toLowerCase()];
        return (v === null || v === undefined) ? '' : v;
    },

    // Chống chèn HTML khi ghép chuỗi vào innerHTML
    esc: function (s) {
        return String(s === null || s === undefined ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    // Cờ 0/1 của Oracle (có thể về dạng số, chuỗi hoặc boolean)
    isTrue: function (v) {
        return v === true || v === 1 || v === '1' || String(v).toLowerCase() === 'true';
    },

    // Chọn giá trị cho ô chọn; nếu giá trị chưa có trong danh sách (vd danh mục đã bị xóa) thì thêm tạm
    // để không làm mất giá trị khi người dùng bấm Lưu.
    setDrop: function (id, val) {
        if (val !== '' && $("#" + id + " option").filter(function () { return this.value === String(val); }).length === 0) {
            $("#" + id).append($('<option>').val(val).text(val));
        }
        edu.util.viewValById(id, val);
    },

    // Báo thành công SAU KHI modal đã đóng hẳn — không chồng 2 modal (BS3 sẽ kẹt khóa cuộn trang)
    alertSauKhiDongModal: function (strModalId, strNoiDung) {
        $("#" + strModalId).one("hidden.bs.modal", function () {
            edu.system.alert(strNoiDung);
        });
        $("#" + strModalId).modal("hide");
    },

    // Kết quả ghi (Them/Sua/Xoa) của BE có ghi thành công hay không.
    // Đo thật 06/11/2026: dm_loaidoituong_Them trả {Success:false, Message:"lop", Data:null, Id:null} và dm_quanhe_phancap_Them
    // trả Message="qh_sv" nhưng bản ghi ĐÃ vào DB (BE đưa khóa vừa ghi vào Message nên cờ Success sai).
    // Coi là THÀNH CÔNG khi:
    //   (1) Success=true; hoặc
    //   (2) Message (cắt khoảng trắng, không phân biệt hoa/thường) trùng đúng 1 giá trị chuỗi đã gửi lên (arrKhoa: mảng khóa,
    //       hoặc cả đối tượng params — chỉ xét giá trị chuỗi dài >= 2, bỏ cờ số 0/1); hoặc
    //   (3) Message chỉ là 1 ID 32 ký tự hex (định dạng ID do BE tự sinh của hệ thống) — SUY ĐOÁN cho hàm BE tự sinh ID (K2/K3/điều kiện),
    //       chưa có log thật; câu lỗi thật không bao giờ là 1 chuỗi hex trần.
    // Câu lỗi thật (kể cả khi có chứa khóa) và Message rỗng vẫn là lỗi. Có console.warn mỗi lần rơi vào (2)/(3) để dễ lần ra.
    // CẦN BÁO BE: trả Success=true và đưa khóa/ID vào trường Id; khi BE sửa xong thì hàm này vẫn đúng, không cần gỡ.
    ghiOk: function (data, arrKhoa) {
        if (!data) return false;
        if (data.Success) return true;
        var m = $.trim(String(data.Message === null || data.Message === undefined ? '' : data.Message)).toLowerCase();
        if (!m) return false;
        var dsKhoa = $.isArray(arrKhoa) ? arrKhoa : $.map(arrKhoa || {}, function (v) { return v; });
        for (var i = 0; i < dsKhoa.length; i++) {
            if (typeof dsKhoa[i] === 'number') continue;
            var k = $.trim(String(dsKhoa[i] === null || dsKhoa[i] === undefined ? '' : dsKhoa[i])).toLowerCase();
            if (k.length >= 2 && m === k) {
                if (window.console) console.warn('[pq] BE trả Success=false nhưng Message = giá trị vừa gửi ("' + data.Message + '") → coi là đã ghi thành công.', data);
                return true;
            }
        }
        if (/^[0-9a-f]{32}$/.test(m)) {
            if (window.console) console.warn('[pq] BE trả Success=false nhưng Message là 1 ID 32 hex ("' + data.Message + '") → coi là đã ghi thành công.', data);
            return true;
        }
        return false;
    },

    // Danh mục loại đối tượng (dm_loaidoituong_LayDS) → [{MA, TEN}]; lỗi thì trả [] (màn vẫn chạy, chỉ hiện mã)
    loadLoaiDoiTuong: function (fnDone) {
        PQ.call(PQ.API.LOAIDOITUONG_LAYDS, { 'strtukhoa': '' }, function (data) {
            var dt = (data.Success && data.Data) ? data.Data : [];
            if (dt.length > 0 && PQ.g(dt[0], 'MA') === '' && window.console) {
                console.warn('[pq] dm_loaidoituong_LayDS không có cột MA — các cột nhận được:', Object.keys(dt[0]));
            }
            fnDone($.map(dt, function (r) { return { MA: PQ.g(r, 'MA'), TEN: PQ.g(r, 'TEN') }; }));
        }, function () {
            if (window.console) console.warn('[pq] Không nạp được danh mục loại đối tượng.');
            fnDone([]);
        });
    },

    // Chạy song song nhiều bước nạp danh mục; mỗi bước là function(fnXong) gọi fnXong(kết quả).
    // Khi tất cả xong gọi fnDone([kết quả bước 1, kết quả bước 2, ...]) đúng thứ tự khai báo.
    whenAll: function (arrFn, fnDone) {
        var n = arrFn.length, kq = new Array(n), dem = 0;
        $.each(arrFn, function (i, fn) {
            fn(function (res) {
                kq[i] = res;
                dem++;
                if (dem === n) fnDone(kq);
            });
        });
    },

    // Mảng → bảng tra { khóa: giá trị }
    mapOf: function (dt, strKey, strVal) {
        var m = {};
        $.each(dt, function (i, r) { m[r[strKey]] = r[strVal]; });
        return m;
    },
    has: function (obj, key) {
        return Object.prototype.hasOwnProperty.call(obj, key);
    },

    // Danh mục quan hệ phân cấp (dm_quanhe_phancap_LayDS) → [{ID, LOAI_CON_MA, LOAI_CHA_MA}]; lỗi thì []
    loadQuanHe: function (fnDone) {
        PQ.call(PQ.API.QUANHE_LAYDS, { 'strtukhoa': '' }, function (data) {
            var dt = (data.Success && data.Data) ? data.Data : [];
            if (dt.length > 0 && PQ.g(dt[0], 'ID') === '' && window.console) {
                console.warn('[pq] dm_quanhe_phancap_LayDS không có cột ID — các cột nhận được:', Object.keys(dt[0]));
            }
            fnDone($.map(dt, function (r) {
                return { ID: PQ.g(r, 'ID'), LOAI_CON_MA: PQ.g(r, 'LOAI_CON_MA'), LOAI_CHA_MA: PQ.g(r, 'LOAI_CHA_MA') };
            }));
        }, function () {
            if (window.console) console.warn('[pq] Không nạp được danh mục quan hệ phân cấp.');
            fnDone([]);
        });
    },
    // Nhãn thuần chữ của 1 quan hệ: "qh_sv_lop — Sinh viên → Lớp" (mapLoai: mã loại → tên)
    nhanQuanHe: function (qh, mapLoai) {
        var ten = function (ma) { return (mapLoai && PQ.has(mapLoai, ma) && mapLoai[ma]) ? mapLoai[ma] : ma; };
        if (!qh) return '';
        if (!qh.LOAI_CON_MA && !qh.LOAI_CHA_MA) return qh.ID;
        return qh.ID + ' — ' + ten(qh.LOAI_CON_MA) + ' → ' + ten(qh.LOAI_CHA_MA);
    },

    // Tìm người dùng (tài khoản) theo từ khóa — KHÔNG nạp cả danh sách vì có thể hàng nghìn tài khoản.
    // Hàm chuẩn của module người dùng ở ApisCMS (tìm phía máy chủ theo tên / tài khoản / email).
    // fnDone(items, strLoi): items = [{ID, TEN, TAIKHOAN, EMAIL, LABEL}] (tối đa iToiDa); lỗi thì items = [] và strLoi có chữ.
    timNguoiDung: function (strTuKhoa, iToiDa, fnDone) {
        PQ.call(PQ.API.NGUOIDUNG_LAYDS, {
            'strTuKhoa': strTuKhoa, 'pageIndex': 1, 'pageSize': iToiDa, 'dTrangThai': 1,
            'strChung_DonVi_Id': '', 'strVaiTro_Id': '', 'strPhanLoaiDoiTuong': '', 'strCapXuLy_Id': '', 'strTinhThanh_Id': ''
        }, function (data) {
            if (!data.Success) { fnDone([], data.Message || 'Không tìm được người dùng.'); return; }
            var dt = data.Data || [];
            if (dt.length > 0 && PQ.g(dt[0], 'ID') === '' && window.console) {
                console.warn('[pq] LayDanhSachNguoiDung không có cột ID — các cột nhận được:', Object.keys(dt[0]));
            }
            fnDone($.map(dt, function (r) {
                var ten = PQ.g(r, 'TENDAYDU'), tk = PQ.g(r, 'TAIKHOAN'), id = PQ.g(r, 'ID');
                return { ID: id, TEN: ten, TAIKHOAN: tk, EMAIL: PQ.g(r, 'EMAIL'), LABEL: PQ.nhanNguoiDung(ten, tk, id) };
            }), '');
        }, function (er) {
            fnDone([], PQ.msgLoi(er));
        });
    },
    // Nhãn người dùng: "Tên (tài khoản)"; thiếu cái nào dùng cái còn lại; không có gì thì dùng ID
    nhanNguoiDung: function (strTen, strTaiKhoan, strId) {
        if (strTen) return strTen + (strTaiKhoan ? ' (' + strTaiKhoan + ')' : '');
        return strTaiKhoan || strId || '';
    },
    // Lấy tên/tài khoản người dùng NẾU response của hàm phân quyền có kèm (tên cột chưa chốt nên thử vài tên thường gặp).
    // Trả {ID, TEN, TK, CO}; CO=false nghĩa là response chỉ có ID — màn hình phải hiện ID và báo cần bổ sung cột.
    nguoiDungCuaDong: function (row, strIdKey) {
        var first = function (arrKey) {
            for (var i = 0; i < arrKey.length; i++) {
                var v = PQ.g(row, arrKey[i]);
                if (v !== '') return v;
            }
            return '';
        };
        var ten = first(['TENDAYDU', 'NGUOIDUNG_TEN', 'TENNGUOIDUNG', 'HOTEN']);
        var tk = first(['TAIKHOAN', 'NGUOIDUNG_TAIKHOAN', 'MASO', 'NGUOIDUNG_MA']);
        if (ten === '' && tk === '') {
            var c = PQ.cacheTenND[$.trim(PQ.g(row, strIdKey))];
            if (c) { ten = c.TEN; tk = c.TK; }
        }
        return { ID: PQ.g(row, strIdKey), TEN: ten, TK: tk, CO: (ten !== '' || tk !== '') };
    },

    // Ngày: backend có thể trả 'dd/MM/yyyy[ hh:mm:ss]', ISO 'yyyy-MM-dd[Thh:mm:ss]' hoặc '/Date(ms)/'. → Date (0h giờ máy) hoặc null.
    // Ô nhập của hệ thống dùng 'dd/mm/yyyy' (class input-datepicker + edu.util.dateValid).
    parseNgay: function (v) {
        if (v === null || v === undefined || v === '') return null;
        var s = String(v), m;
        var mk = function (y, mo, d) {
            var dt = new Date(+y, +mo - 1, +d);
            return (dt.getFullYear() === +y && dt.getMonth() === +mo - 1 && dt.getDate() === +d) ? dt : null;
        };
        if ((m = /^\/Date\((-?\d+)/.exec(s))) {
            var d0 = new Date(parseInt(m[1], 10));
            return new Date(d0.getFullYear(), d0.getMonth(), d0.getDate());
        }
        if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) return mk(m[1], m[2], m[3]);
        if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s))) return mk(m[3], m[2], m[1]);
        return null;
    },
    // Ngày hiển thị 'dd/mm/yyyy'; không đọc được thì trả nguyên chuỗi gốc (không làm mất dữ liệu), rỗng thì ''
    dmy: function (v) {
        var dt = PQ.parseNgay(v);
        if (!dt) return (v === null || v === undefined) ? '' : String(v);
        var p = function (n) { return (n < 10 ? '0' : '') + n; };
        return p(dt.getDate()) + '/' + p(dt.getMonth() + 1) + '/' + dt.getFullYear();
    },
    homNay: function () {
        var n = new Date();
        return new Date(n.getFullYear(), n.getMonth(), n.getDate());
    },
    // Date → 'dd/mm/yyyy'
    dmyDate: function (dt) {
        var p = function (n) { return (n < 10 ? '0' : '') + n; };
        return p(dt.getDate()) + '/' + p(dt.getMonth() + 1) + '/' + dt.getFullYear();
    },
    // Ngày + GIỜ: 'dd/MM/yyyy[ hh:mm[:ss]]', ISO 'yyyy-MM-dd[Thh:mm[:ss]]' hoặc '/Date(ms)/' → Date (có giờ) hoặc null
    parseNgayGio: function (v) {
        if (v === null || v === undefined || v === '') return null;
        var s = String(v), m;
        var mk = function (y, mo, d, h, mi, se) {
            var dt = new Date(+y, +mo - 1, +d, +(h || 0), +(mi || 0), +(se || 0));
            return (dt.getFullYear() === +y && dt.getMonth() === +mo - 1 && dt.getDate() === +d) ? dt : null;
        };
        if ((m = /^\/Date\((-?\d+)/.exec(s))) return new Date(parseInt(m[1], 10));
        if ((m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s))) return mk(m[1], m[2], m[3], m[4], m[5], m[6]);
        if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(s))) return mk(m[3], m[2], m[1], m[4], m[5], m[6]);
        return null;
    },
    // 'dd/mm/yyyy hh:mm:ss'; không đọc được thì trả nguyên chuỗi gốc, rỗng thì ''
    dmyHms: function (v) {
        var dt = PQ.parseNgayGio(v);
        if (!dt) return (v === null || v === undefined) ? '' : String(v);
        var p = function (n) { return (n < 10 ? '0' : '') + n; };
        return PQ.dmyDate(dt) + ' ' + p(dt.getHours()) + ':' + p(dt.getMinutes()) + ':' + p(dt.getSeconds());
    },

    hetHan: function (den) {
        var d = PQ.parseNgay(den);
        return !!d && d.getTime() < PQ.homNay().getTime();
    },
    // Ô "Khoảng ngày": "dd/mm/yyyy → dd/mm/yyyy" | "từ ..." | "đến ..." | "Không giới hạn"; đã quá hạn thì mờ + "(hết hạn)"
    khoangNgayHtml: function (tu, den) {
        var t = PQ.dmy(tu), d = PQ.dmy(den), s;
        if (!t && !d) s = 'Không giới hạn';
        else if (t && d) s = PQ.esc(t) + ' <i class="fa fa-long-arrow-right"></i> ' + PQ.esc(d);
        else if (t) s = 'từ ' + PQ.esc(t);
        else s = 'đến ' + PQ.esc(d);
        return PQ.hetHan(den) ? '<span class="pq-sub">' + s + ' (hết hạn)</span>' : s;
    },

    // Ô bảng "Chức năng": "Ứng dụng › Tên (mã)"; không có trong danh mục thì hiện ID thô (mapChucNang: ID → {TEN, MA, UD})
    chucNangHtml: function (mapChucNang, strId) {
        if (!PQ.has(mapChucNang, strId)) return '<span class="pq-mono">' + PQ.esc(strId) + '</span>';
        var c = mapChucNang[strId];
        return (c.UD ? '<span class="pq-sub">' + PQ.esc(c.UD) + ' › </span>' : '')
            + PQ.esc(c.TEN)
            + (c.MA ? ' <span class="pq-mono pq-sub">(' + PQ.esc(c.MA) + ')</span>' : '');
    },
    // Cache tên người dùng theo ID (trong phiên). napTenND(dt, 'NGUOIDUNG_ID', fn): tra tên các ID chưa có tên trong dt;
    // fn(true) nếu vừa nạp thêm tên (màn hình vẽ lại bảng), fn(false) nếu không cần / lỗi (bảng giữ nguyên ID).
    cacheTenND: {},
    napTenND: function (dt, strIdKey, fnDone) {
        var can = [], seen = {};
        $.each(dt || [], function (i, r) {
            var id = $.trim(PQ.g(r, strIdKey));
            if (id && !seen[id] && !PQ.cacheTenND[id] && !PQ.nguoiDungCuaDong(r, strIdKey).CO) { seen[id] = 1; can.push(id); }
        });
        if (!can.length) { fnDone(false); return; }
        var lo = [], i, con, co = false;
        for (i = 0; i < can.length; i += 200) lo.push(can.slice(i, i + 200));
        con = lo.length;
        var xong = function () { if (--con === 0) fnDone(co); };
        $.each(lo, function (j, ds) {
            PQ.call(PQ.API.TEN_ND, { 'strNguoiThucHien_Id': edu.system.userId, 'strDsId': ds.join(',') }, function (data) {
                if (data && data.Success) {
                    $.each(data.Data || [], function (k, r) {
                        var id = $.trim(PQ.g(r, 'ID'));
                        if (id) { PQ.cacheTenND[id] = { TEN: PQ.g(r, 'TENDAYDU'), TK: PQ.g(r, 'TAIKHOAN') }; co = true; }
                    });
                }
                xong();
            }, xong);
        });
    },
    // Ô bảng "Người dùng": "Tên (tài khoản)" nếu response có kèm; không thì hiện ID + báo console (1 lần mỗi màn hình)
    _daCanhBaoTenND: {},
    nguoiDungHtml: function (row, strIdKey, strManHinh) {
        var o = PQ.nguoiDungCuaDong(row, strIdKey);
        if (!o.CO) {
            if (!PQ._daCanhBaoTenND[strManHinh] && window.console) {
                PQ._daCanhBaoTenND[strManHinh] = true;
                console.warn('[' + strManHinh + '] Response chỉ có ' + strIdKey + ', không kèm tên/tài khoản người dùng — bảng đang hiện ID. Cần bổ sung cột tên/tài khoản vào hàm LayDS. Các cột nhận được:', Object.keys(row));
            }
            return '<span class="pq-mono">' + PQ.esc(o.ID) + '</span>';
        }
        return (o.TEN ? PQ.esc(o.TEN) : '')
            + (o.TK ? (o.TEN ? ' <span class="pq-mono pq-sub">(' + PQ.esc(o.TK) + ')</span>' : '<span class="pq-mono">' + PQ.esc(o.TK) + '</span>') : '');
    },

    /*------------------------------------------
    --Chọn ĐỐI TƯỢNG từ bảng danh sách (thay cho việc gõ "Mã đối tượng" là chuỗi ID mà người dùng không thể biết)
    -------------------------------------------*/
    // Nguồn danh sách theo MÃ LOẠI đối tượng (dm_loaidoituong.MA, không phân biệt hoa/thường) — ĐÚNG action/func của các hàm chuẩn
    // edu.system.getList_CoSoDaoTao / _ChuongTrinhDaoTao / _HeDaoTao / _KhoaDaoTao / _LopQuanLy / _CoCauToChuc (Corei/systemroot.js),
    // nhưng gọi thẳng makeRequest để tự xử lý lỗi: hàm chuẩn lỗi thì bật hộp cảnh báo và KHÔNG gọi lại (màn chỉ tra tên để hiển thị
    // thì không nên bật hộp lỗi, cũng không phải chờ quá hạn). Nạp 1 lần cho mỗi loại, tìm + phân trang ngay trên trình duyệt.
    // Loại chưa khai ở đây (chưa có hàm chuẩn) → không hiện bảng, người dùng nhập mã tay như cũ.
    NGUON_DOITUONG: {
        CSDT: { ten: 'Cơ sở đào tạo', action: 'KHCT_ThongTin_MH/DSA4BRIFIC4VIC4eAi4SLgUgLhUgLgPP', func: 'pkg_kehoach_thongtin.LayDSDaoTao_CoSoDaoTao',
            p: { strNguoiThucHien_Id: '', strTuKhoa: '', pageIndex: 1, pageSize: 100000 } },
        CTDT: { ten: 'Chương trình học', action: 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eFS4CKTQiAhUP', func: 'pkg_kehoach_thongtin.LayDSKS_DaoTao_ToChucCT',
            p: { strDaoTao_HeDaoTao_Id: '', strDaoTao_KhoaDaoTao_Id: '', strDaoTao_N_CN_Id: '', strDaoTao_KhoaQuanLy_Id: '', strDaoTao_ToChucCT_Cha_Id: '', strNguoiThucHien_Id: '', strTuKhoa: '', pageIndex: 1, pageSize: 100000 } },
        DAOTAO_HEDAOTAO: { ten: 'Hệ đào tạo', action: 'KHCT_ThongTin_MH/DSA4BRIFIC4VIC4eCSQFIC4VIC4P', func: 'pkg_kehoach_thongtin.LayDSDaoTao_HeDaoTao',
            p: { strDAOTAO_HinhThucDaoTao_Id: '', strDaoTao_BacDaoTao_Id: '', strNguoiThucHien_Id: '', strTuKhoa: '', pageIndex: 1, pageSize: 100000 } },
        DAOTAO_KHOADAOTAO: { ten: 'Khóa đào tạo', action: 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eCikuIAUgLhUgLgPP', func: 'pkg_kehoach_thongtin.LayDSKS_DaoTao_KhoaDaoTao',
            p: { strDAOTAO_HeDaoTao_Id: '', strDaoTao_CoSoDaoTao_Id: '', strNguoiThucHien_Id: '', strTuKhoa: '', pageIndex: 1, pageSize: 100000 } },
        DAOTAO_LOPQUANLY: { ten: 'Lớp quản lý', action: 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eDS4xEDQgLw04', func: 'pkg_kehoach_thongtin.LayDSKS_DaoTao_LopQuanLy',
            p: { strDaoTao_CoSoDaoTao_Id: '', strDaoTao_HeDaoTao_Id: '', strDaoTao_KhoaDaoTao_Id: '', strDaoTao_KhoaQuanLy_Id: '', strDaoTao_Nganh_Id: '', strDaoTao_LoaiLop_Id: '', strDaoTao_ToChucCT_Id: '', strNguoiThucHien_Id: '', strTuKhoa: '', pageIndex: 1, pageSize: 100000 } },
        DONVI: { ten: 'Đơn vị', action: 'NS_HoSo_V2_MH/DSA4BSAvKRIgIikVLiAvAy4P', func: 'pkg_nhansu_hoso_v2.LayDanhSachToanBo',
            p: { dTrangThai: 1, strLoaiCoCauToChuc_Id: '', strCoCauToChucCha_Id: '' } }
    },
    // Gọi 1 nguồn: done(mảng dòng) khi được; fail(chuỗi lỗi) khi API báo lỗi / lỗi kết nối — không bật hộp cảnh báo
    _goiNguon: function (d, done, fail) {
        var data = $.extend({ action: d.action, func: d.func, iM: edu.system.iM }, d.p);
        var loi = function (s) { if (typeof fail === 'function') fail(s); };
        edu.system.makeRequest({
            success: function (r) {
                if (r && r.Success) done($.isArray(r.Data) ? r.Data : []);
                else loi((r && r.Message) || 'API báo lỗi');
            },
            error: function () { loi('Lỗi kết nối'); },
            type: 'POST', action: d.action, contentType: true, data: data, fakedb: []
        }, false, false, false, null);
    },
    // Mỗi hàm chuẩn của hệ thống đặt tên cột mã/tên khác nhau (MA/TEN, MAKHOA/TENKHOA, MACHUONGTRINH/TENCHUONGTRINH, TENHEDAOTAO, TENLOP...)
    // nên không đọc cứng MA/TEN: lấy theo thứ tự cột đúng chuẩn → cột bắt đầu bằng MA/TEN → cột kết thúc bằng _MA/_TEN (bỏ cột *ID).
    // Không có mã thì chỉ có tên; không có tên thì dùng mã/ID. Trả { ID, MA, TEN }.
    cotDanhMuc: function (r) {
        var keys = [], k, i, j;
        for (k in r) if (Object.prototype.hasOwnProperty.call(r, k)) keys.push(k);
        var val = function (key) { var v = r[key]; return (v === null || v === undefined) ? '' : String(v); };
        var tim = function (arrExact, arrRe) {
            for (i = 0; i < arrExact.length; i++) {
                for (j = 0; j < keys.length; j++) if (keys[j].toUpperCase() === arrExact[i] && val(keys[j]) !== '') return val(keys[j]);
            }
            for (i = 0; i < arrRe.length; i++) {
                for (j = 0; j < keys.length; j++) {
                    var K = keys[j].toUpperCase();
                    if (arrRe[i].test(K) && !/ID$/.test(K) && val(keys[j]) !== '') return val(keys[j]);
                }
            }
            return '';
        };
        var id = tim(['ID'], []), ma = tim(['MA'], [/^MA[A-Z0-9_]*$/, /_MA$/]), ten = tim(['TEN'], [/^TEN[A-Z0-9_]*$/, /_TEN$/]);
        return { ID: id, MA: ma, TEN: ten || ma || id };
    },
    cacheDoiTuong: {},   // mã loại (hoa) → danh sách đã chuẩn hóa, giữ trong phiên làm việc (nút "tải lại" để nạp mới)
    // Hàm nạp danh sách của loại: f(done, fail); loại chưa có nguồn → null
    nguonDoiTuong: function (strMaLoai) {
        var k = String(strMaLoai === null || strMaLoai === undefined ? '' : strMaLoai).toUpperCase();
        if (!Object.prototype.hasOwnProperty.call(PQ.NGUON_DOITUONG, k)) return null;
        var d = PQ.NGUON_DOITUONG[k];
        return function (done, fail) { PQ._goiNguon(d, done, fail); };
    },
    chuanDanhMuc: function (dt) {
        return $.map(dt || [], function (r) { var o = PQ.cotDanhMuc(r); o.s = PQ.boDau(o.MA + ' ' + o.TEN); return [o]; });
    },

    // ===== Tên đối tượng theo loại + ID — DÙNG CHUNG mọi màn (cột Phạm vi, nhật ký, giải thích...) =====
    // Cùng bộ nhớ PQ.cacheDoiTuong với ô chọn đối tượng (nạp ở màn này thì màn khác / form không nạp lại).
    _dangNapDT: {},   // loại (hoa) → các hàm chờ khi đang nạp dở (không nạp 2 lần)
    _loiDT: {},       // loại (hoa) → chuỗi lỗi: nạp lỗi trong phiên → không tự nạp lại (ô chọn của form vẫn nạp khi mở)
    _idxDT: {},       // loại (hoa) → { ds, id: {ID → đối tượng} }
    tenLoaiDT: function (strLoai) {
        var k = String(strLoai || '').toUpperCase();
        return PQ.has(PQ.NGUON_DOITUONG, k) ? PQ.NGUON_DOITUONG[k].ten : k;
    },
    // Nạp danh sách 1 loại; fn(bOk) — gọi ngay nếu đã có / đã lỗi / không có nguồn
    napLoaiDT: function (strLoai, fn) {
        var k = String(strLoai || '').toUpperCase(), src = PQ.nguonDoiTuong(k);
        fn = fn || function () { };
        if (PQ.cacheDoiTuong[k]) { fn(true); return; }
        if (!src || PQ._loiDT[k]) { fn(false); return; }
        if (PQ._dangNapDT[k]) { PQ._dangNapDT[k].fns.push(fn); return; }
        var st = PQ._dangNapDT[k] = { fns: [fn] };
        var ket = function (bOk, strLoi) {
            if (PQ._dangNapDT[k] !== st) return;
            clearTimeout(st.hen);
            delete PQ._dangNapDT[k];
            if (bOk) delete PQ._loiDT[k]; else PQ._loiDT[k] = strLoi || 'Không tải được';
            $.each(st.fns, function (i, f) { try { f(bOk); } catch (e) { if (window.console) console.error(e); } });
        };
        // Phòng API treo (không về cả success lẫn error): 60 giây thì coi là lỗi; về muộn vẫn nhận danh sách cho lần vẽ sau
        st.hen = setTimeout(function () { ket(false, 'Quá thời gian chờ'); }, 60000);
        try {
            src(function (dt) { PQ.cacheDoiTuong[k] = PQ.chuanDanhMuc(dt); delete PQ._loiDT[k]; ket(true); },
                function (s) { ket(false, s); });
        } catch (e) { ket(false, e.message); }
    },
    // Nạp các loại có trong dsCap ([[loại, id], ...]). fnVe(): gọi mỗi khi có thêm tên (gom 50ms thành 1 lần vẽ) — loại nào về là vẽ ngay.
    // fnXong(mảng mã loại lỗi): gọi 1 lần khi mọi loại đã về (được hoặc lỗi). Trả về số loại phải nạp (0 = không cần vẽ lại).
    napTenDT: function (dsCap, fnVe, fnXong) {
        var can = {}, loi = [];
        $.each(dsCap || [], function (i, c) {
            var k = String(c && c[0] || '').toUpperCase();
            if (!k || $.trim(c[1] || '') === '' || PQ.cacheDoiTuong[k] || !PQ.nguonDoiTuong(k)) return;
            if (PQ._loiDT[k]) { if ($.inArray(k, loi) < 0) loi.push(k); return; }
            can[k] = 1;
        });
        var ds = $.map(can, function (v, k) { return k; }), con = ds.length, hVe = null;
        if (!con) { if (fnXong) fnXong(loi); return 0; }
        $.each(ds, function (i, k) {
            PQ.napLoaiDT(k, function (bOk) {
                if (bOk) { if (fnVe) { clearTimeout(hVe); hVe = setTimeout(fnVe, 50); } }
                else if ($.inArray(k, loi) < 0) loi.push(k);
                if (--con === 0 && fnXong) fnXong(loi);
            });
        });
        return ds.length;
    },
    // {ID, MA, TEN} nếu đã có trong danh sách chuẩn; chưa có → null
    doiTuong: function (strLoai, strId) {
        var k = String(strLoai || '').toUpperCase(), ds = PQ.cacheDoiTuong[k], id = $.trim(strId === null || strId === undefined ? '' : strId);
        if (!ds || !id) return null;
        var m = PQ._idxDT[k];
        if (!m || m.ds !== ds) {
            m = PQ._idxDT[k] = { ds: ds, id: {} };
            $.each(ds, function (i, r) { m.id[r.ID] = r; });
        }
        return PQ.has(m.id, id) ? m.id[id] : null;
    },
    // "Tên (MÃ)" dạng chữ; chưa có → ''
    tenDT: function (strLoai, strId) {
        var o = PQ.doiTuong(strLoai, strId);
        return o ? o.TEN + (o.MA && o.MA !== o.TEN ? ' (' + o.MA + ')' : '') : '';
    },
    // Mã dài (GUID) → 8 ký tự đầu + "…"
    maNgan: function (s) { s = String(s === null || s === undefined ? '' : s); return s.length > 14 ? s.substring(0, 8) + '…' : s; },
    // Html tên đối tượng: có tên → Tên (MÃ), rê chuột thấy ID; danh sách đã nạp mà không có → "Không tìm thấy" + mã rút gọn;
    // chưa tra được (loại chưa có nguồn / nạp lỗi / đang nạp) → mã rút gọn, đủ mã ở tooltip
    tenDTHtml: function (strLoai, strId) {
        var id = String(strId === null || strId === undefined ? '' : strId), o = PQ.doiTuong(strLoai, id);
        if (o) return '<span title="Mã: ' + PQ.esc(id) + '">' + PQ.esc(o.TEN) + '</span>'
            + (o.MA && o.MA !== o.TEN ? ' <span class="pq-mono pq-sub">(' + PQ.esc(o.MA) + ')</span>' : '');
        if (!id) return '<span class="pq-sub">—</span>';
        var k = String(strLoai || '').toUpperCase();
        if (PQ.cacheDoiTuong[k]) return '<span class="pq-dt-miss" title="Không có trong danh sách hiện tại (có thể đã xóa) — mã: ' + PQ.esc(id) + '">'
            + '<i class="fa fa-question-circle"></i> Không tìm thấy <span class="pq-mono">' + PQ.esc(PQ.maNgan(id)) + '</span></span>';
        return '<span class="pq-mono" title="Chưa tra được tên — mã: ' + PQ.esc(id) + '">' + PQ.esc(PQ.maNgan(id)) + '</span>';
    },
    // Dòng báo nhẹ trên thanh bảng khi có loại không tra được tên (thay hộp lỗi); mảng rỗng → gỡ dòng báo
    baoLoiTenDT: function (strTable, arrLoai) {
        var $bar = PQ.thanhBang(strTable);
        if (!$bar) return;
        var $w = $bar.find('.pq-tb-warn');
        if (!arrLoai || !arrLoai.length) { $w.remove(); return; }
        var ten = $.map(arrLoai, function (k) { return PQ.tenLoaiDT(k); }).join(', ');
        var strTip = $.map(arrLoai, function (k) { return PQ.tenLoaiDT(k) + ': ' + (PQ._loiDT[k] || 'không tải được'); }).join('\n');
        if (!$w.length) $w = $('<span class="pq-tb-warn"></span>').appendTo($bar.children('.pq-tablebar-l'));
        $w.attr('title', strTip + '\nCột Phạm vi tạm hiện mã. Tải lại trang để thử lại.')
            .html('<i class="fa fa-exclamation-triangle"></i> Chưa tra được tên: ' + PQ.esc(ten));
    },
    // Chữ thường, bỏ dấu — để tìm "lop" ra "Lớp", "dao tao" ra "Đào tạo"
    boDau: function (s) {
        s = String(s === null || s === undefined ? '' : s).toLowerCase();
        try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { }
        return s.replace(/đ/g, 'd');
    },
    _cssPick: function () {
        if ($('#pqPickCss').length) return;
        $('head').append('<style id="pqPickCss">' + [
            '.pq-pick{margin-top:8px;border:1px solid #dfe6f1;border-radius:10px;background:#fff;overflow:hidden}',
            '.pq-pick .pq-pick-head{display:flex;align-items:center;gap:10px;padding:8px 10px;background:#f8fafc;border-bottom:1px solid #edf1f7}',
            '.pq-pick .pq-pick-search{position:relative;flex:1 1 auto;min-width:0}',
            'html body .pq-pick .pq-pick-search input.form-control{height:34px !important}',
            '.pq-pick .pq-pick-count{font-size:12px;color:#64748b;white-space:nowrap}',
            '.pq-pick .pq-pick-reload{cursor:pointer;color:#475569;padding:4px 6px}.pq-pick .pq-pick-reload:hover{color:#223771}',
            '.pq-pick .pq-pick-tbl{width:100%;margin:0;border-collapse:collapse}',
            '.pq-pick .pq-pick-tbl>thead>tr>th{padding:7px 10px;background:#f3f6fc;border-bottom:1px solid #dfe6f1;font-size:11.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#334155;text-align:left}',
            '.pq-pick .pq-pick-tbl>tbody>tr>td{padding:7px 10px;border-top:1px solid #edf1f7;font-size:13px;color:#0f172a;vertical-align:middle;text-align:left}',
            '.pq-pick .pq-pick-tbl>tbody>tr.pq-pick-r{cursor:pointer}',
            '.pq-pick .pq-pick-tbl>tbody>tr.pq-pick-r:hover>td{background:#f1f5fb}',
            '.pq-pick .pq-pick-tbl>tbody>tr.pq-pick-on>td{background:#e7efff;font-weight:600}',
            '.pq-pick .pq-pick-tbl td.pq-pick-act{text-align:right;white-space:nowrap}',
            '.pq-pick .pq-pick-do{display:inline-block;padding:3px 12px;border:1px solid #223771;border-radius:6px;font-size:12px;font-weight:700;color:#223771;cursor:pointer}',
            '.pq-pick .pq-pick-r:hover .pq-pick-do{background:#223771;color:#fff}',
            '.pq-pick .pq-pick-tbl td.pq-pick-empty{padding:18px 10px;text-align:center;color:#64748b}',
            '.pq-pick .pq-pick-foot{display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:6px 10px;border-top:1px solid #edf1f7;background:#fcfdff;font-size:12.5px;color:#475569}',
            '.pq-pick .pq-pg{display:inline-block;min-width:28px;padding:3px 8px;border:1px solid #dfe6f1;border-radius:6px;background:#fff;color:#223771;text-align:center;cursor:pointer;user-select:none}',
            '.pq-pick .pq-pg:hover{background:#eef3ff}.pq-pick .pq-pg.off{opacity:.4;pointer-events:none}',
            '.pq-pick-sel{margin-top:8px;padding:7px 12px;border:1px solid #abefc6;border-radius:8px;background:#ecfdf3;color:#067647;font-size:13px}',
            '.pq-pick-sel .pq-pick-again{margin-left:10px;color:#223771;font-weight:600;cursor:pointer}',
            'html body.skin-blue #main-content-wrapper .aps-phanquyen input.form-control.pq-pick-known{color:#94a3b8 !important;font-family:Consolas,"Courier New",monospace;font-size:12px !important}',
            '.pq-pick-note{margin-top:6px;font-size:12px;color:#b45309}',
            '.pq-pick .pq-pick-ck,.pq-pick .pq-pick-n{display:none}',
            '.pq-pick.pq-pick-multi .pq-pick-act{display:none}',
            '.pq-pick.pq-pick-multi .pq-pick-ck{display:table-cell;width:38px;text-align:center !important;padding-left:12px !important;padding-right:4px !important}',
            '.pq-pick.pq-pick-multi .pq-pick-n{display:inline-block}',
            '.pq-pick .pq-pick-ck input{width:16px;height:16px;margin:0;vertical-align:middle;cursor:pointer;accent-color:#223771}',
            '.pq-pick .pq-pick-dem{color:#334155}.pq-pick .pq-pick-dem b{color:#067647}',
            '.pq-pick .pq-pick-bo{margin-left:8px;color:#b42318;cursor:pointer;font-weight:600}',
            '.pq-pick .pq-pick-gian{flex:1 1 auto}',
            '.pq-pick .pq-pick-xong{margin-left:8px;padding:4px 14px;border-radius:6px;background:#223771;color:#fff !important;font-weight:700;cursor:pointer}',
            '.pq-pick .pq-pick-xong:hover{background:#1a2b5c}'
        ].join('') + '</style>');
    },
    // Bảng chọn đối tượng đặt ngay dưới ô "Mã đối tượng": chọn LOẠI đối tượng → hiện bảng (ô tìm theo mã/tên + phân trang) → bấm dòng
    // để điền giá trị khóa (ID) vào ô. Đổi loại thì xóa mã cũ (mã của loại khác không còn đúng). Vẫn nhập tay được.
    //   cfg: drop (id ô chọn loại), txt (id ô mã đối tượng), pageSize (mặc định 8),
    //        multi (true = tick chọn NHIỀU dòng, có ô chọn tất cả; ô mã giữ các ID cách nhau dấu phẩy — đọc bằng layDs()),
    //        noi (phần tử/selector: đặt bảng ngay SAU phần tử này để bảng rộng hết khung; mặc định sau ô mã,
    //             hoặc sau khung .pq-picker nếu ô mã nằm chung hàng với nút)
    //   Bấm vào ô mã khi bảng đang đóng → mở lại bảng của loại đang chọn (chọn tiếp sau khi đã Thêm).
    // Trả về { dong() — đưa về trạng thái trống khi mở form mới, dongBo() — gọi sau khi form Sửa đã điền loại + mã bằng code:
    //          thu gọn bảng, chỉ hiện dòng "Đã chọn: ...", layDs() — mảng ID đang chọn (bỏ trùng, bỏ rỗng),
    //          datNhieu(b) — bật/tắt chọn nhiều (vd form Sửa chỉ cho một dòng), laNhieu(),
    //          chonTiep() — bỏ các mục đã chọn, giữ loại, mở lại bảng để chọn đợt tiếp }
    pickerDoiTuong: function (cfg) {
        PQ._cssPick();
        var $drop = $('#' + cfg.drop), $txt = $('#' + cfg.txt), SZ = cfg.pageSize || 8, NHIEU = !!cfg.multi;
        var st = { loai: '', rows: [], list: [], byId: {}, page: 1, token: 0, open: false, timer: null };
        var $sel = $('<div class="pq-pick-sel" style="display:none"></div>');
        var $note = $('<div class="pq-pick-note" style="display:none"><i class="fa fa-info-circle"></i> Loại này chưa có danh sách để chọn — nhập mã (giá trị khóa) của đối tượng vào ô trên<span class="pq-pick-note-n"> (nhiều mã cách nhau dấu phẩy)</span>.</div>');
        var $panel = $('<div class="pq-pick" style="display:none">'
            + '<div class="pq-pick-head"><div class="pq-pick-search">'
            + '<input type="text" class="form-control pq-pick-q" placeholder="Tìm theo mã hoặc tên..." autocomplete="off" /></div>'
            + '<span class="pq-pick-count"></span><a class="pq-pick-reload" title="Tải lại danh sách"><i class="fa fa-refresh"></i></a></div>'
            + '<div class="pq-pick-box"><table class="pq-pick-tbl"><thead><tr>'
            + '<th class="pq-pick-ck"><input type="checkbox" class="pq-pick-all" title="Chọn / bỏ chọn tất cả kết quả đang lọc (mọi trang)" /></th>'
            + '<th style="width:30%">Mã</th><th>Tên</th><th class="pq-pick-act" style="width:80px"></th></tr></thead><tbody></tbody></table></div>'
            + '<div class="pq-pick-foot">'
            + '<span class="pq-pick-n pq-pick-dem"></span><a class="pq-pick-n pq-pick-bo">Bỏ chọn hết</a><span class="pq-pick-n pq-pick-gian"></span>'
            + '<a class="pq-pg" data-p="first" title="Trang đầu"><i class="fa fa-angle-double-left"></i></a>'
            + '<a class="pq-pg" data-p="prev" title="Trang trước"><i class="fa fa-angle-left"></i></a><span class="pq-pick-pg"></span>'
            + '<a class="pq-pg" data-p="next" title="Trang sau"><i class="fa fa-angle-right"></i></a>'
            + '<a class="pq-pg" data-p="last" title="Trang cuối"><i class="fa fa-angle-double-right"></i></a>'
            + '<a class="pq-pick-n pq-pick-xong">Xong</a></div></div>');
        var $moc = cfg.noi ? $(cfg.noi).first() : ($txt.parent().hasClass('pq-picker') ? $txt.parent() : $txt);
        if (!$moc.length) $moc = $txt;
        $moc.after($note); $moc.after($panel); $moc.after($sel);   // thứ tự: ô nhập (hoặc mốc), dòng "đã chọn", bảng, ghi chú

        var so = function (n) { return Number(n).toLocaleString('vi-VN'); };
        var chuan = function (dt) {
            return $.map(dt || [], function (r) {
                var o = PQ.cotDanhMuc(r);
                o.s = PQ.boDau(o.MA + ' ' + o.TEN);
                return [o];
            });
        };
        // Các ID đang chọn: một mã, hoặc (chọn nhiều) nhiều mã cách nhau dấu phẩy
        var layDs = function () {
            var v = $.trim($txt.val()), kq = [], co = {};
            if (v === '') return kq;
            $.each(NHIEU ? v.split(',') : [v], function (i, x) {
                x = $.trim(x);
                if (x !== '' && !co[x]) { co[x] = 1; kq.push(x); }
            });
            return kq;
        };
        var datDs = function (ds) { $txt.val(ds.join(',')).trigger('change'); };
        var tenCua = function (id) { return Object.prototype.hasOwnProperty.call(st.byId, id) ? st.byId[id] : null; };
        var tomTat = function () {
            var ds = layDs(), mo = $panel.is(':visible');
            // Mã (ID) đã khớp tên trong danh sách → làm mờ mã trong ô, để dòng "Đã chọn: <tên>" là chỗ người dùng nhìn
            $txt.toggleClass('pq-pick-known', ds.length > 0 && !!tenCua(ds[0]));
            if (!NHIEU) {
                var r = ds.length ? tenCua(ds[0]) : null;
                if (!r) { $sel.hide().empty(); return; }
                $sel.html('<i class="fa fa-check-circle"></i> Đã chọn: <b>' + PQ.esc(r.TEN) + '</b> <span class="pq-mono">' + PQ.esc(r.MA)
                    + '</span> <a class="pq-pick-again">Chọn lại</a>').show();
                return;
            }
            if (!ds.length) { $sel.hide().empty(); return; }
            var ten = $.map(ds.slice(0, 5), function (x) { var r = tenCua(x); return '<b>' + PQ.esc(r ? r.TEN : x) + '</b>'; }).join(', ');
            $sel.html('<i class="fa fa-check-circle"></i> Đã chọn <b>' + so(ds.length) + '</b> mục: ' + ten
                + (ds.length > 5 ? ' và ' + so(ds.length - 5) + ' mục khác' : '')
                + (mo ? '' : ' <a class="pq-pick-again">Chọn thêm / bớt</a>')).show();
        };
        var ve = function () {
            var tong = st.list.length, soTrang = Math.max(1, Math.ceil(tong / SZ)), h = '', i, ds = layDs(), on = {};
            $.each(ds, function (j, x) { on[x] = 1; });
            if (st.page > soTrang) st.page = soTrang;
            if (st.page < 1) st.page = 1;
            for (i = (st.page - 1) * SZ; i < Math.min(tong, st.page * SZ); i++) {
                var r = st.list[i], bat = !!on[r.ID];
                h += '<tr class="pq-pick-r' + (bat ? ' pq-pick-on' : '') + '" data-id="' + PQ.esc(r.ID) + '">'
                    + '<td class="pq-pick-ck"><input type="checkbox" tabindex="-1"' + (bat ? ' checked' : '') + ' /></td>'
                    + '<td>' + (r.MA !== '' ? '<span class="pq-mono">' + PQ.esc(r.MA) + '</span>' : '<span class="pq-sub">—</span>') + '</td><td>' + PQ.esc(r.TEN) + '</td>'
                    + '<td class="pq-pick-act"><a class="pq-pick-do">Chọn</a></td></tr>';
            }
            if (!h) h = '<tr><td colspan="4" class="pq-pick-empty">' + (st.rows.length ? 'Không tìm thấy đối tượng phù hợp.' : 'Loại này chưa có đối tượng nào.') + '</td></tr>';
            $panel.find('tbody').html(h);
            $panel.find('.pq-pick-count').text(tong === st.rows.length ? so(tong) + ' đối tượng' : so(tong) + ' / ' + so(st.rows.length) + ' đối tượng');
            $panel.find('.pq-pick-pg').text('Trang ' + so(st.page) + ' / ' + so(soTrang));
            $panel.find('[data-p="first"],[data-p="prev"]').toggleClass('off', st.page <= 1);
            $panel.find('[data-p="next"],[data-p="last"]').toggleClass('off', st.page >= soTrang);
            var nLoc = $.grep(st.list, function (x) { return !!on[x.ID]; }).length;
            $panel.find('.pq-pick-all').prop('checked', tong > 0 && nLoc === tong).prop('indeterminate', nLoc > 0 && nLoc < tong);
            $panel.find('.pq-pick-dem').html(ds.length ? 'Đã chọn <b>' + so(ds.length) + '</b>' : 'Tick để chọn nhiều');
            $panel.find('.pq-pick-bo').css('visibility', ds.length ? '' : 'hidden');
        };
        var loc = function () {
            var q = PQ.boDau($.trim($panel.find('.pq-pick-q').val()));
            st.list = q === '' ? st.rows : $.grep(st.rows, function (r) { return r.s.indexOf(q) >= 0; });
            st.page = 1;
        };
        var dat = function (rows) {
            st.rows = rows;
            st.byId = {};
            $.each(rows, function (i, r) { st.byId[r.ID] = r; });
            loc();
            ve();
            $panel.toggle(st.open);
            tomTat();
        };
        var bao = function (strLoi) {
            st.rows = []; st.list = []; st.byId = {};
            $panel.find('tbody').html('<tr><td colspan="4" class="pq-pick-empty">' + PQ.esc(strLoi) + '</td></tr>');
            $panel.find('.pq-pick-count').text(''); $panel.find('.pq-pick-pg').text('');
            $panel.toggle(st.open);
        };
        var nap = function (bEp) {
            var key = st.loai.toUpperCase(), src = PQ.nguonDoiTuong(st.loai), tok = ++st.token;
            st.rows = []; st.list = []; st.byId = {};
            $panel.find('.pq-pick-q').val('');
            if (!bEp && PQ.cacheDoiTuong[key]) { dat(PQ.cacheDoiTuong[key]); return; }
            $panel.find('tbody').html('<tr><td colspan="4" class="pq-pick-empty"><i class="fa fa-spinner fa-spin"></i> Đang tải danh sách...</td></tr>');
            $panel.find('.pq-pick-count').text(''); $panel.find('.pq-pick-pg').text('');
            $panel.toggle(st.open);
            clearTimeout(st.timer);
            // Phòng API treo: có hạn chờ để bảng không quay mãi
            st.timer = setTimeout(function () { if (tok === st.token) bao('Không tải được danh sách — kiểm tra kết nối hoặc nhập mã tay ở ô trên.'); }, 60000);
            var fail = function (s) {
                if (tok !== st.token) return;
                clearTimeout(st.timer);
                bao('Không tải được danh sách (' + s + ') — bấm tải lại hoặc nhập mã tay ở ô trên.');
            };
            try {
                src(function (dt) {
                    if (tok !== st.token) return;   // đã đổi sang loại khác
                    clearTimeout(st.timer);
                    if (window.console && dt && dt.length > 0) {
                        var f0 = PQ.cotDanhMuc(dt[0]);
                        if (f0.ID === '' || f0.TEN === '' || f0.TEN === f0.ID) console.warn('[pq] Danh sách đối tượng "' + st.loai + '": không nhận ra cột ID/tên — các cột nhận được:', Object.keys(dt[0]));
                    }
                    PQ.cacheDoiTuong[key] = chuan(dt);
                    delete PQ._loiDT[key];
                    dat(PQ.cacheDoiTuong[key]);
                }, fail);
            } catch (e) { clearTimeout(st.timer); bao('Không tải được danh sách: ' + e.message); }
        };
        var dongBang = function () { st.open = false; $panel.hide(); tomTat(); };
        var chon = function (id) {
            if (NHIEU) {   // tick / bỏ tick; bảng vẫn mở để chọn tiếp
                var ds = layDs(), i = $.inArray(id, ds);
                if (i >= 0) ds.splice(i, 1); else ds.push(id);
                datDs(ds);
                return;
            }
            $txt.val(id).trigger('change');
            dongBang();
        };
        var datNhieu = function (b) {
            NHIEU = !!b;
            $panel.toggleClass('pq-pick-multi', NHIEU);
            $note.find('.pq-pick-note-n').toggle(NHIEU);
            if (!NHIEU) { var ds = layDs(); if (ds.length > 1) $txt.val(ds[0]); }
            if ($panel.is(':visible')) ve();
            tomTat();
        };
        datNhieu(NHIEU);

        // select2 4.0.3 gắn khóa cuộn (scroll.select2) lên các khung cha; chọn loại làm bảng hiện ra/nội dung đổi độ cao nên lúc đóng không gỡ
        // được khóa → modal "kéo xuống không được". Gỡ ngay khi đóng danh sách (xem reference-select2-scroll-lock).
        $drop.closest('.modal').off('select2:close.pqpick').on('select2:close.pqpick', 'select', function () {
            $(this).parents().off('scroll.select2');
        });
        $drop.on('change.pqpick', function () {
            var ma = $.trim($drop.val());
            if (ma === st.loai) return;   // select2 có thể bắn change nhiều lần
            st.loai = ma;
            st.token++;
            $txt.val('');                 // mã của loại cũ không thuộc loại mới
            $sel.hide().empty();
            st.open = true;
            if (ma === '') { $panel.hide(); $note.hide(); return; }
            if (!PQ.nguonDoiTuong(ma)) { $panel.hide(); $note.show(); return; }
            $note.hide();
            nap(false);
        });
        $txt.on('input.pqpick change.pqpick', function () { if (st.open && $panel.is(':visible')) ve(); tomTat(); });
        // Mở lại bảng (vd sau khi đã Thêm, ô loại vẫn giữ nguyên): bấm vào ô mã
        var moLai = function () {
            if ($txt.prop('disabled')) return;
            var ma = $.trim($drop.val());
            if (ma === '' || !PQ.nguonDoiTuong(ma)) return;
            st.open = true;
            if (ma !== st.loai || !st.rows.length) { st.loai = ma; nap(false); }
            else { loc(); $panel.show(); ve(); }
            tomTat();
        };
        $txt.on('focus.pqpick click.pqpick', function () { if (!$panel.is(':visible')) moLai(); });
        var tre = null;
        $panel.on('input keyup', '.pq-pick-q', function () {
            clearTimeout(tre);
            tre = setTimeout(function () { loc(); ve(); }, 120);
        });
        $panel.on('click', '.pq-pick-r', function () { chon($(this).attr('data-id')); });
        $panel.on('click', '.pq-pick-reload', function () { if (st.loai !== '') nap(true); });
        $panel.on('click', '.pq-pg', function () {
            var soTrang = Math.max(1, Math.ceil(st.list.length / SZ)), k = $(this).attr('data-p');
            if (k === 'first') st.page = 1;
            else if (k === 'prev') st.page = Math.max(1, st.page - 1);
            else if (k === 'next') st.page = Math.min(soTrang, st.page + 1);
            else st.page = soTrang;
            ve();
        });
        // Ô tiêu đề: chọn / bỏ chọn TẤT CẢ kết quả đang lọc (mọi trang); các mục đã chọn nằm ngoài kết quả lọc được giữ nguyên
        $panel.on('click', '.pq-pick-all', function () {
            var ds = layDs(), co = {}, bat = $(this).is(':checked');
            if (bat) {
                $.each(ds, function (i, x) { co[x] = 1; });
                $.each(st.list, function (i, r) { if (!co[r.ID]) { co[r.ID] = 1; ds.push(r.ID); } });
            } else {
                $.each(st.list, function (i, r) { co[r.ID] = 1; });
                ds = $.grep(ds, function (x) { return !co[x]; });
            }
            datDs(ds);
        });
        $panel.on('click', '.pq-pick-bo', function () { datDs([]); });
        $panel.on('click', '.pq-pick-xong', dongBang);
        $sel.on('click', '.pq-pick-again', function () {
            st.open = true;
            $panel.show();
            ve();
            tomTat();
            $panel.find('.pq-pick-q').trigger('focus');
        });

        return {
            dong: function () {
                st.loai = ''; st.token++; st.open = false; st.rows = []; st.list = []; st.byId = {};
                clearTimeout(st.timer);
                $panel.hide(); $note.hide(); $sel.hide().empty(); $panel.find('.pq-pick-q').val('');
            },
            dongBo: function () {
                st.open = false;
                $panel.hide();
                tomTat();
                var ma = $.trim($drop.val());
                if (ma !== '' && !PQ.nguonDoiTuong(ma)) $note.show();
            },
            layDs: layDs,
            datNhieu: datNhieu,
            chonTiep: function () { $txt.val('').trigger('change'); $panel.find('.pq-pick-q').val(''); moLai(); },
            laNhieu: function () { return NHIEU; }
        };
    },

    // Ô chọn người dùng trong modal: gõ từ khóa + Tìm (hoặc Enter) → đổ kết quả vào ô chọn.
    // cfg: {txt, btn, drop, hint, max (mặc định 50), notify (id vùng thông báo của modal, nếu không phải #notify)}
    // Trả về {reset(), datNguoi(id, nhan), layId(), tim()}.
    pickerNguoiDung: function (cfg) {
        var iToiDa = cfg.max || 50;
        var strHintMacDinh = 'Nhập ít nhất 2 ký tự để tìm; kết quả tối đa ' + iToiDa + ' người — thu hẹp từ khóa nếu chưa thấy.';
        var datHint = function (s) { $('#' + cfg.hint).text(s); };
        var canhBao = function (s) {
            var o = { type: 'w', content: s };
            if (cfg.notify) o.prePos = '#' + cfg.notify;
            edu.system.alertOnModal(o);
        };
        var self = {
            // Ô chọn chỉ giữ dòng tiêu đề + (nếu có) người đang chọn
            datNguoi: function (strId, strNhan) {
                var $d = $('#' + cfg.drop);
                $d.html('<option value="">-- Chọn người dùng --</option>');
                if (strId) $d.append($('<option>').val(strId).text(strNhan || strId));
                edu.util.viewValById(cfg.drop, strId || '');
            },
            reset: function () {
                edu.util.viewValById(cfg.txt, '');
                self.datNguoi('', '');
                datHint(strHintMacDinh);
            },
            layId: function () {
                return edu.util.getValById(cfg.drop);
            },
            tim: function () {
                var strTuKhoa = $.trim(edu.util.getValById(cfg.txt));
                if (strTuKhoa.length < 2) {
                    canhBao('Nhập ít nhất 2 ký tự để tìm người dùng.');
                    return;
                }
                var strDangChon = self.layId();
                var strNhanDangChon = $('#' + cfg.drop + ' option:selected').text();
                // [2026-12-15] Gõ đúng tài khoản (vd "01") thì người đó lên đầu và được chọn luôn; nếu không nằm trong trang đầu thì tìm thêm
                var khop = function (r) { return String(r.TAIKHOAN || '').toLowerCase() === strTuKhoa.toLowerCase(); };
                PQ.timNguoiDung(strTuKhoa, iToiDa, function (items, strLoi) {
                    if (strLoi) {
                        canhBao(strLoi);
                        return;
                    }
                    var dung = $.grep(items, khop)[0];
                    if (!dung && items.length >= iToiDa) {
                        PQ.timNguoiDung(strTuKhoa, 5000, function (all) {
                            var x = $.grep(all || [], khop)[0];
                            if (x) { items = $.grep(items, function (r) { return r.ID !== x.ID; }); items.unshift(x); }
                            ve(items, x);
                        });
                        return;
                    }
                    if (dung) { items = $.grep(items, function (r) { return r.ID !== dung.ID; }); items.unshift(dung); }
                    ve(items, dung);
                });
                var ve = function (items, dung) {
                    var ds = $.map(items, function (r) { return { ID: r.ID, TEN: r.LABEL }; });
                    // Người đang chọn (nếu không nằm trong kết quả mới) vẫn được giữ lại ở đầu danh sách
                    if (strDangChon && !$.grep(ds, function (r) { return r.ID === strDangChon; }).length) {
                        ds.unshift({ ID: strDangChon, TEN: strNhanDangChon });
                    }
                    PQ.loadCombo([cfg.drop], ds, '-- Chọn người dùng (' + items.length + ' kết quả) --');
                    if (dung && dung.ID !== strDangChon) { edu.util.viewValById(cfg.drop, dung.ID); $('#' + cfg.drop).trigger('change'); }
                    else if (strDangChon) edu.util.viewValById(cfg.drop, strDangChon);
                    else if (items.length === 1) edu.util.viewValById(cfg.drop, items[0].ID);
                    if (items.length === 0) datHint('Không tìm thấy người dùng nào khớp "' + strTuKhoa + '".');
                    else if (dung) datHint('Đã chọn đúng tài khoản "' + dung.TAIKHOAN + '"' + (items.length > 1 ? ' · còn ' + (items.length - 1) + ' người khác chứa "' + strTuKhoa + '" trong danh sách.' : '.'));
                    else if (items.length >= iToiDa) datHint('Hiển thị ' + items.length + ' người đầu tiên — có thể còn thêm, hãy thu hẹp từ khóa.');
                    else datHint('Tìm thấy ' + items.length + ' người dùng.');
                };
            }
        };
        $('#' + cfg.btn).click(function () { self.tim(); });
        // Enter bị chặn toàn cục ở sự kiện keypress (systemroot.js) nên bắt ở keyup
        $('#' + cfg.txt).on('keyup', function (e) { if (e.which === 13) self.tim(); });
        return self;
    },

    // Danh mục vai trò hệ thống (hàm chuẩn của module vai trò ở ApisCMS) → [{MA, TEN}] (MA = MAVAITRO, TEN = TENVAITRO); lỗi thì []
    loadVaiTro: function (fnDone) {
        PQ.call(PQ.API.VAITRO_LAYDS, {
            'strLoaiVaiTro_Id': '', 'strTuKhoa': '', 'pageIndex': 1, 'pageSize': 5000,
            'dTrangThai': 1, 'strChung_VaiTro_Cha_Id': ''
        }, function (data) {
            var dt = (data.Success && data.Data) ? data.Data : [];
            if (!data.Success && window.console) console.warn('[pq] LayDanhSachVaiTro:', data.Message);
            if (dt.length > 0 && PQ.g(dt[0], 'MAVAITRO') === '' && window.console) {
                console.warn('[pq] LayDanhSachVaiTro không có cột MAVAITRO — các cột nhận được:', Object.keys(dt[0]));
            }
            fnDone($.map(dt, function (r) { return { MA: PQ.g(r, 'MAVAITRO'), TEN: PQ.g(r, 'TENVAITRO') }; }));
        }, function () {
            if (window.console) console.warn('[pq] Không nạp được danh mục vai trò.');
            fnDone([]);
        });
    },

    // Danh mục chức năng của TOÀN HỆ THỐNG (mọi ứng dụng) kèm tên ứng dụng để phân biệt chức năng trùng tên.
    // → [{ID, TEN, MA, UD, LABEL}] đã sắp theo ứng dụng rồi tên; lỗi thì [].
    // LABEL = "Ứng dụng › Tên chức năng (mã)".
    loadChucNang: function (fnDone) {
        var dtCn = null, mapUd = null, dtQt = null;
        function xong() {
            if (dtCn === null || mapUd === null || dtQt === null) return;
            // Chức năng "Phân quyền dữ liệu" (CN_QT_PQ) do PKG_CORE_QUANTRI_05.KhaiChucNangQuanTri tạo có TRANGTHAI trống
            // → không có trong danh sách dTrangThai = 1; lấy riêng (dTrangThai = -1 = mọi trạng thái) rồi gộp vào.
            var daCo = {};
            $.each(dtCn, function (i, r) { daCo[PQ.g(r, 'ID')] = 1; });
            $.each(dtQt, function (i, r) {
                if (String(PQ.g(r, 'MACHUCNANG')).toUpperCase() === 'CN_QT_PQ' && !daCo[PQ.g(r, 'ID')]) dtCn.push(r);
            });
            var items = $.map(dtCn, function (r) {
                var ten = PQ.g(r, 'TENCHUCNANG'), ma = PQ.g(r, 'MACHUCNANG');
                var idUd = PQ.g(r, 'CHUNG_UNGDUNG_ID');
                var ud = (idUd !== '' && PQ.has(mapUd, idUd)) ? mapUd[idUd] : '';
                return {
                    ID: PQ.g(r, 'ID'), TEN: ten, MA: ma, UD: ud,
                    LABEL: (ud ? ud + ' › ' : '') + ten + (ma ? ' (' + ma + ')' : '')
                };
            });
            items.sort(function (a, b) {
                return (a.UD + '\u0000' + a.TEN).localeCompare(b.UD + '\u0000' + b.TEN, 'vi');
            });
            fnDone(items);
        }
        PQ.call(PQ.API.CHUCNANG_LAYDS, {
            'strTuKhoa': '', 'strChung_UngDung_Id': '', 'strCHUCNANGCHA_Id': '',
            'pageIndex': 1, 'pageSize': 5000, 'strNGUONTRUYCAP_Id': '', 'dTrangThai': 1
        }, function (data) {
            dtCn = (data.Success && data.Data) ? data.Data : [];
            if (!data.Success && window.console) console.warn('[pq] LayDanhSachChucNang:', data.Message);
            if (dtCn.length > 0 && PQ.g(dtCn[0], 'ID') === '' && window.console) {
                console.warn('[pq] LayDanhSachChucNang không có cột ID — các cột nhận được:', Object.keys(dtCn[0]));
            }
            xong();
        }, function () {
            if (window.console) console.warn('[pq] Không nạp được danh mục chức năng.');
            dtCn = [];
            xong();
        });
        PQ.call(PQ.API.CHUCNANG_LAYDS, {
            'strTuKhoa': 'CN_QT_PQ', 'strChung_UngDung_Id': '', 'strCHUCNANGCHA_Id': '',
            'pageIndex': 1, 'pageSize': 1000, 'strNGUONTRUYCAP_Id': '', 'dTrangThai': -1
        }, function (data) {
            dtQt = (data.Success && data.Data) ? data.Data : [];
            xong();
        }, function () { dtQt = []; xong(); });
        PQ.call(PQ.API.UNGDUNG_LAYDS, {
            'strTuKhoa': '', 'pageIndex': 1, 'pageSize': 1000, 'dTrangThai': 1
        }, function (data) {
            var dt = (data.Success && data.Data) ? data.Data : [];
            mapUd = {};
            $.each(dt, function (i, r) { mapUd[PQ.g(r, 'ID')] = PQ.g(r, 'TENUNGDUNG'); });
            xong();
        }, function () {
            mapUd = {};   // thiếu tên ứng dụng thì nhãn chỉ không có tiền tố, không chặn màn hình
            xong();
        });
    },

    // Đổ danh mục [{ID, TEN}] vào các ô chọn: value = ID, hiển thị = TEN (đã tự escape)
    loadCombo: function (arrId, items, strTitle) {
        edu.system.loadToCombo_data({
            data: items,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "ID",
                mRender: function (j, r) { return PQ.esc(r.TEN); }
            },
            renderPlace: arrId,
            title: strTitle
        });
    },

    // Đổ danh mục {MA, TEN} vào các ô chọn, hiển thị "TEN (MA)" theo chuẩn dự án
    loadCombo_MaTen: function (arrId, dt, strTitle) {
        edu.system.loadToCombo_data({
            data: dt,
            renderInfor: {
                id: "MA",
                parentId: "",
                name: "TEN",
                code: "MA",
                mRender: function (j, r) {
                    return r.TEN ? PQ.esc(r.TEN) + " (" + PQ.esc(r.MA) + ")" : PQ.esc(r.MA);
                }
            },
            renderPlace: arrId,
            title: strTitle
        });
    }
};

/*------------------------------------------
--Giao diện chung v3 (2026-12-11): nạp css/pq-ui.css 1 lần cho cả module (link tĩnh trong fragment không được trình nạp
--thêm tiền tố Apis<X>/ như <script> → 404, nên nạp bằng JS theo edu.system.appCode, giống ktx-ui.css).
--Tên bảng CSDL trong tiêu đề trang (.pq-tbl) bị CSS ẩn → ghi vào tooltip của tiêu đề để DBA vẫn tra được.
-------------------------------------------*/
(function () {
    if (!document.getElementById('pq-ui-css')) {
        var l = document.createElement('link');
        l.id = 'pq-ui-css';
        l.rel = 'stylesheet';
        l.href = ((window.edu && edu.system && edu.system.appCode) ? edu.system.appCode + '/' : '') + 'modules/phanquyen/css/pq-ui.css?v=1.0.0.1';
        document.head.appendChild(l);
    }
    $('#main-content-wrapper .aps-phanquyen .box-header .pq-tbl').each(function () {
        var $h = $(this).closest('.box-title');
        if (!$h.attr('title')) $h.attr('title', 'Bảng dữ liệu: ' + $.trim($(this).text()));
    });
})();

/*------------------------------------------
--Phân trang phía trình duyệt cho MỌI bảng danh sách của các màn phân quyền (bản A + bản B)
--Tự gắn: bảng nào xuất hiện trong #main-content-wrapper (kể cả trong modal) đều có thanh phân trang dưới bảng
--  (Hiển thị x–y / n dòng · số dòng/trang 20/50/100/200/Tất cả · « ‹ 1 2 … › »). Vẽ lại bảng thì tự phân trang lại.
--Không gắn: bảng chọn (.pq-pick-tbl), bảng có data-nopage. Chỉ ẩn/hiện dòng — dữ liệu, STT, Xuất Excel không đổi.
-------------------------------------------*/
(function () {
    if (window.PQPager) return;
    var KEY = 'pqPageSize', SIZES = [20, 50, 100, 200, 0];
    var sizeMacDinh = function () { var v = parseInt(localStorage.getItem(KEY), 10); return isNaN(v) ? 20 : v; };
    var cssDaGan = false;
    var ganCss = function () {
        if (cssDaGan) return; cssDaGan = true;
        $('head').append('<style id="pqPagerCss">' + [
            '.pq-pager{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 4px 2px;font-size:13px;color:#475569}',
            '.pq-pager .pq-pg-info b{color:#0f172a}',
            '.pq-pager .pq-pg-right{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
            '.pq-pager select{height:30px;padding:2px 6px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-size:13px}',
            '.pq-pager .pq-pg-btns{display:flex;gap:4px}',
            '.pq-pager .pq-pg-btns a{min-width:30px;height:30px;padding:0 8px;display:inline-flex;align-items:center;justify-content:center;border:1px solid #dfe6f1;border-radius:6px;background:#fff;color:#223771;cursor:pointer;text-decoration:none;user-select:none}',
            '.pq-pager .pq-pg-btns a:hover{background:#eef3fb}',
            '.pq-pager .pq-pg-btns a.on{background:#223771;border-color:#223771;color:#fff;font-weight:700;cursor:default}',
            '.pq-pager .pq-pg-btns a.off{opacity:.4;pointer-events:none}',
            '.pq-pager .pq-pg-btns span{padding:0 4px;align-self:center}'
        ].join('') + '</style>');
    };
    var dongDuLieu = function ($t) {
        var $tr = $t.children('tbody').children('tr');
        // 1 dòng trống/đang tải (1 ô colspan) không tính
        if ($tr.length === 1 && $tr.children('td').length === 1 && $tr.children('td').attr('colspan')) return $();
        return $tr;
    };
    function Pager($t) {
        var me = this;
        me.$t = $t; me.trang = 1; me.size = sizeMacDinh(); me.tong = -1;
        var $neo = $t.parent('.table-responsive, .dataTables_wrapper, .pq-table-wrap').length ? $t.parent() : $t;
        me.$bar = $('<div class="pq-pager" style="display:none"></div>').insertAfter($neo);
        me.$bar.on('click', '[data-p]', function () { me.trang = +$(this).attr('data-p'); me.ve(); });
        me.$bar.on('change', 'select', function () {
            me.size = +$(this).val(); me.trang = 1;
            try { localStorage.setItem(KEY, me.size); } catch (e) { }
            me.ve();
        });
        var hen = null;
        new MutationObserver(function () {
            clearTimeout(hen); hen = setTimeout(function () { me.lamMoi(); }, 30);
        }).observe($t[0], { childList: true, subtree: true });
        me.lamMoi();
    }
    Pager.prototype.lamMoi = function () {
        var n = dongDuLieu(this.$t).length;
        if (n !== this.tong) { this.tong = n; this.trang = 1; }
        this.ve();
    };
    Pager.prototype.ve = function () {
        var me = this, $tr = dongDuLieu(me.$t), n = $tr.length, size = me.size || n || 1;
        var soTrang = Math.max(1, Math.ceil(n / size));
        if (me.trang > soTrang) me.trang = soTrang;
        if (me.trang < 1) me.trang = 1;
        var tu = (me.trang - 1) * size, den = Math.min(n, tu + size);
        $tr.each(function (i) { this.style.display = (i >= tu && i < den) ? '' : 'none'; });
        if (n <= SIZES[0]) { me.$bar.hide(); return; }
        var b = function (p, txt, cls) { return '<a data-p="' + p + '" class="' + (cls || '') + '">' + txt + '</a>'; };
        var h = b(1, '«', me.trang === 1 ? 'off' : '') + b(me.trang - 1, '‹', me.trang === 1 ? 'off' : '');
        var a = Math.max(1, me.trang - 2), z = Math.min(soTrang, me.trang + 2);
        if (a > 1) h += b(1, '1') + (a > 2 ? '<span>…</span>' : '');
        for (var p = a; p <= z; p++) h += b(p, p, p === me.trang ? 'on' : '');
        if (z < soTrang) h += (z < soTrang - 1 ? '<span>…</span>' : '') + b(soTrang, soTrang);
        h += b(me.trang + 1, '›', me.trang === soTrang ? 'off' : '') + b(soTrang, '»', me.trang === soTrang ? 'off' : '');
        var opt = $.map(SIZES, function (s) { return '<option value="' + s + '"' + (s === me.size ? ' selected' : '') + '>' + (s ? s + ' dòng/trang' : 'Tất cả') + '</option>'; }).join('');
        me.$bar.html('<div class="pq-pg-info">Hiển thị <b>' + (tu + 1) + '–' + den + '</b> / <b>' + n.toLocaleString('vi-VN') + '</b> dòng</div>'
            + '<div class="pq-pg-right"><select title="Số dòng mỗi trang">' + opt + '</select><div class="pq-pg-btns">' + h + '</div></div>').show();
    };
    var quet = function () {
        var $goc = $('#main-content-wrapper');
        if (!$goc.length) $goc = $('.content-wrapper');
        $goc.find('table').each(function () {
            var $t = $(this);
            if ($t.data('pqPager') || $t.is('[data-nopage], .pq-pick-tbl') || !$t.children('tbody').length) return;
            ganCss();
            $t.data('pqPager', new Pager($t));
        });
    };
    window.PQPager = { quet: quet };
    $(function () {
        var hen = null, $goc = $('#main-content-wrapper');
        if (!$goc.length) $goc = $('.content-wrapper');
        if (!$goc.length) return;
        quet();
        new MutationObserver(function (ms) {
            for (var i = 0; i < ms.length; i++) {
                for (var j = 0; j < ms[i].addedNodes.length; j++) {
                    var nd = ms[i].addedNodes[j];
                    if (nd.nodeType === 1 && (nd.tagName === 'TABLE' || nd.getElementsByTagName('table').length)) {
                        clearTimeout(hen); hen = setTimeout(quet, 50); return;
                    }
                }
            }
        }).observe($goc[0], { childList: true, subtree: true });
    });
})();

/*-------------------------------------------
--2026-12-10: chữ bảng gọn lại. edu.tableView (tự gắn ở Đông Á) phóng tiêu đề cột IN HOA đậm 800 lên 13,5px
--→ dày, sát nhau, cột tên bị ép xuống dòng. Giữ tiêu đề 12px đậm 700; cột tên (td.pqb-left) rộng tối thiểu 150px.
--(--tv-th-font đặt inline trên bảng → khai báo !important ở stylesheet thắng; :not(#pqx) để thắng CSS trong từng trang)
-------------------------------------------*/
(function () {
    if (document.getElementById('pqFontCss')) return;
    $('head').append('<style id="pqFontCss">' + [
        '.aps-phanquyen table.tv-on{--tv-th-font:12px !important}',
        'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table:not(#pqx) > thead > tr > th{font-size:12px !important;font-weight:700 !important;letter-spacing:.03em !important;color:#475569 !important;line-height:1.35 !important}',
        'html body.skin-blue #main-content-wrapper .aps-phanquyen table.pq-table:not(#pqx) td.pqb-left{min-width:150px}'
    ].join('\n') + '</style>');
})();
