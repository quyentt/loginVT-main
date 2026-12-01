/*----------------------------------------------
--Author: Claude
--Date of created: 01/12/2026
--Discription: Form "Chỉnh sửa - Hồ sơ đề xuất" (#zoneEdit) - thêm tab "Xét tuyển & Gia đình".
--  Tự gắn tab vào mọi #zoneEdit (bản inject của zoneEditModal_inject.js hay bản viết sẵn trong hoso_taomoi.html),
--  không sửa file form gốc.
--  - Xét tuyển: SV_AICreate_XetTuyen_MH = AICREATE_PERSON_XT.LayTT_PersonXetTuyen / Luu_PersonXetTuyen
--    (bảng AICREATE_PERSON_XETTUYEN, có lịch sử). Chưa có trong hồ sơ thì điền sẵn từ file trường đã nạp.
--  - Bố / Mẹ: bảng PERSON_FAMILY qua API có sẵn NS_HoSoNhanSu6_MH (Ins/Upd_Person_Family).
--  Lưu: nút "Lưu xét tuyển & gia đình" trong tab, hoặc nút Lưu chung của form (nếu tab đã bị sửa).
----------------------------------------------*/
(function () {
    // Trang quản trị nạp màn hình kiểu SPA: mở lại màn = dựng #zoneEdit mới nhưng file này không chạy lại
    // từ đầu (đã có window.ZeXetTuyen) -> chỉ bật lại bộ canh để gắn tab vào form mới.
    if (window.ZeXetTuyen && window.ZeXetTuyen.canh) { window.ZeXetTuyen.canh(); return; }

    var A_LAY = 'SV_AICreate_XetTuyen_MH/DSA4FRUeESQzMi4vGSQ1FTQ4JC8P';
    var F_LAY = 'AICREATE_PERSON_XT.LayTT_PersonXetTuyen';
    var A_LUU = 'SV_AICreate_XetTuyen_MH/DTQ0HhEkMzIuLxkkNRU0OCQv';
    var F_LUU = 'AICREATE_PERSON_XT.Luu_PersonXetTuyen';
    var A_FAM_INS = 'NS_HoSoNhanSu6_MH/CC8yHhEkMzIuLx4HICwoLTgP';
    var A_FAM_UPD = 'NS_HoSoNhanSu6_MH/FDElHhEkMzIuLx4HICwoLTgP';

    // [id ô, cột dữ liệu, nhãn, kiểu]
    var XT = [
        ['zeXT_PT', 'PT_XETTUYEN', 'Phương thức xét tuyển', 'full'],
        ['zeXT_DTTS', 'DOITUONG_TUYENSINH', 'Đối tượng tuyển sinh'],
        ['zeXT_DTUT', 'DOITUONG_UUTIEN', 'Đối tượng ưu tiên'],
        ['zeXT_KVUT', 'KHUVUC_UUTIEN', 'Khu vực ưu tiên'],
        ['zeXT_TOHOP', 'TOHOP_TRUNGTUYEN', 'Tổ hợp môn trúng tuyển'],
        ['zeXT_MATINH', 'MATINH_LOP12', 'Mã tỉnh lớp 12'],
        ['zeXT_MATRUONG', 'MATRUONG_LOP12', 'Mã trường lớp 12'],
        ['zeXT_TENTRUONG', 'TENTRUONG_LOP12', 'Tên trường lớp 12', 'full'],
        ['zeXT_HOCLUC', 'HOCLUC_LOP12', 'Học lực / Kết quả học tập lớp 12'],
        ['zeXT_HANHKIEM', 'HANHKIEM_LOP12', 'Hạnh kiểm / Kết quả rèn luyện lớp 12'],
        ['zeXT_NAMTN', 'NAM_TOTNGHIEP', 'Năm tốt nghiệp'],
        ['zeXT_D1', 'DIEM_MON1', 'Điểm môn 1', 'so'],
        ['zeXT_D2', 'DIEM_MON2', 'Điểm môn 2', 'so'],
        ['zeXT_D3', 'DIEM_MON3', 'Điểm môn 3', 'so'],
        ['zeXT_UTKV', 'DIEM_UT_KHUVUC', 'Điểm ưu tiên khu vực', 'so'],
        ['zeXT_UTDT', 'DIEM_UT_DOITUONG', 'Điểm ưu tiên đối tượng', 'so'],
        ['zeXT_TONG', 'TONG_DIEM_XT', 'Tổng điểm xét tuyển', 'so'],
        ['zeXT_SOQD', 'SOQD_TRUNGTUYEN', 'Số quyết định trúng tuyển'],
        ['zeXT_NGAYQD', 'NGAY_QD_TRUNGTUYEN', 'Ngày ban hành QĐ trúng tuyển (dd/mm/yyyy)'],
        ['zeXT_GHICHU', 'GHICHU', 'Ghi chú', 'full']
    ];
    var FAM = [
        ['HOTEN', 'Họ và tên', 'full'],
        ['NAMSINH', 'Năm sinh', 'so'],
        ['DIENTHOAI', 'Số điện thoại liên hệ'],
        ['NOIO', 'Nơi ở hiện nay', 'full']
    ];

    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function o(id) { return document.getElementById(id); }
    function val(id) { var e = o(id); return e ? String(e.value || '').trim() : ''; }
    function setVal(id, v) { var e = o(id); if (e) e.value = v == null ? '' : v; }
    function soHienThi(v) {           // Oracle to_char(0.22) = ".22"
        if (v == null || v === '') return '';
        var s = String(v).trim();
        if (/^-?\./.test(s)) s = s.replace('.', '0.');
        return s;
    }
    function oNhap(id, nhan, kieu) {
        return '<div class="aps-sv-field' + (kieu === 'full' ? ' aps-sv-col-full' : '') + '"><label class="aps-sv-label" for="' + id + '">' + esc(nhan) + '</label>'
            + '<input class="aps-sv-input zeXT-input" id="' + id + '"' + (kieu === 'so' ? ' inputmode="decimal"' : '') + ' autocomplete="off"></div>';
    }

    var Z = {
        strPerson_Id: '',
        data: null,
        bDaSua: false,
        bDangTai: false,
        bDangLuu: false,

        htmlPane: function () {
            var h = '<div class="zoneEdit-pane" id="tabXetTuyen"><div class="ze-form" id="zoneXetTuyen">'
                + '<div id="zeXT_ThongBao" class="zeXT-note" style="display:none"></div>'
                + '<div class="aps-sv-section"><div class="aps-sv-section-title"><i class="fa-light fa-graduation-cap"></i> Thông tin xét tuyển</div><div class="aps-sv-grid">';
            XT.forEach(function (c) { h += oNhap(c[0], c[2], c[3]); });
            h += '</div></div>';
            [['BO', 'Thông tin về Bố', 'fa-person'], ['ME', 'Thông tin về Mẹ', 'fa-person-dress']].forEach(function (p) {
                h += '<div class="aps-sv-section"><div class="aps-sv-section-title"><i class="fa-light ' + p[2] + '"></i> ' + p[1] + ' <span class="zeXT-nguon" id="zeXT_' + p[0] + '_Nguon"></span></div><div class="aps-sv-grid">';
                FAM.forEach(function (f) { h += oNhap('zeXT_' + p[0] + '_' + f[0], f[1], f[2]); });
                h += '</div></div>';
            });
            h += '<div class="zeXT-actions"><span class="zeXT-hint">Sửa xong bấm Lưu để ghi vào hồ sơ. Ô để trống sẽ được lưu là trống.</span>'
                + '<a class="btn btn-primary" id="btnZeXT_Luu"><i class="fal fa-save"></i> Lưu xét tuyển &amp; gia đình</a></div>'
                + '</div></div>';
            return h;
        },

        css: function () {
            if (o('zeXT_css')) return;
            var s = document.createElement('style');
            s.id = 'zeXT_css';
            s.textContent = ''
                + '#zoneXetTuyen{padding:16px 24px 8px}'
                + '#zoneXetTuyen .zeXT-note{margin:0 0 14px;padding:10px 14px;border-radius:8px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:13px;line-height:1.5}'
                + '#zoneXetTuyen .zeXT-note.is-ok{background:#ecfdf5;border-color:#a7f3d0;color:#065f46}'
                + '#zoneXetTuyen .zeXT-note.is-err{background:#fef2f2;border-color:#fecaca;color:#991b1b}'
                + '#zoneXetTuyen .zeXT-nguon{margin-left:8px;font-size:12px;font-weight:500;color:#9a3412;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:1px 8px}'
                + '#zoneXetTuyen .zeXT-nguon:empty{display:none}'
                + '#zoneXetTuyen .zeXT-nguon.is-hoso{color:#065f46;background:#ecfdf5;border-color:#a7f3d0}'
                + '#zoneXetTuyen .zeXT-actions{display:flex;align-items:center;justify-content:flex-end;gap:12px;flex-wrap:wrap;margin:6px 0 10px}'
                + '#zoneXetTuyen .zeXT-hint{color:#64748b;font-size:12.5px;margin-right:auto}'
                + '#zoneXetTuyen .zeXT-input.is-err{border-color:#ef4444 !important;box-shadow:0 0 0 2px rgba(239,68,68,.15)}'
                + '#zoneXetTuyen.is-busy{opacity:.55;pointer-events:none}';
            document.head.appendChild(s);
        },

        // Gắn tab + pane vào form nếu chưa có
        ganTab: function () {
            var modal = o('zoneEdit');
            if (!modal) return false;
            var bar = modal.querySelector('.zoneEdit-tabbar');
            if (!bar || bar.querySelector('[data-zetab="tabXetTuyen"]')) return !!bar;
            Z.css();
            var tab = document.createElement('div');
            tab.className = 'zoneEdit-tab';
            tab.setAttribute('data-zetab', 'tabXetTuyen');
            tab.innerHTML = '<i class="fal fa-graduation-cap"></i> Xét tuyển &amp; Gia đình';
            bar.appendChild(tab);
            var panes = modal.querySelectorAll('.zoneEdit-pane');
            var last = panes.length ? panes[panes.length - 1] : null;
            // Form mới (ô trống) -> quên dữ liệu đã nạp cho form cũ, lần mở tab sẽ nạp lại
            Z.strPerson_Id = '';
            Z.data = null;
            Z.bDaSua = false;
            var wrap = document.createElement('div');
            wrap.innerHTML = Z.htmlPane();
            if (last) last.parentNode.insertBefore(wrap.firstChild, last.nextSibling);
            else bar.parentNode.insertBefore(wrap.firstChild, bar.nextSibling);
            return true;
        },

        dx: function () { return (window.main_doc && window.main_doc.DeXuatHoSo) || null; },
        layPersonId: function () {
            var dx = Z.dx(), id = '';
            if (dx) id = dx._lockedPersonId || dx.strDeXuatHoSo_Id || '';
            return /^[A-Za-z0-9]{32}$/.test(id) ? id : '';
        },

        thongBao: function (s, kieu) {
            var e = o('zeXT_ThongBao');
            if (!e) return;
            e.className = 'zeXT-note' + (kieu ? ' is-' + kieu : '');
            e.innerHTML = s || '';
            e.style.display = s ? '' : 'none';
        },

        // Mở form cho người khác -> quên dữ liệu cũ
        datLai: function () {
            Z.strPerson_Id = '';
            Z.data = null;
            Z.bDaSua = false;
            if (!o('zoneXetTuyen')) return;
            $('#zoneXetTuyen .zeXT-input').val('').removeClass('is-err');
            Z.thongBao('');
            $('#zeXT_BO_Nguon,#zeXT_ME_Nguon').text('').removeClass('is-hoso');
        },

        nap: function (bEp) {
            Z.ganTab();
            var pid = Z.layPersonId();
            if (!pid || !o('zoneXetTuyen')) return;
            if (!bEp && Z.strPerson_Id === pid && Z.data) return;
            if (Z.strPerson_Id !== pid) Z.datLai();
            Z.strPerson_Id = pid;
            Z.bDangTai = true;
            $('#zoneXetTuyen').addClass('is-busy');
            edu.system.makeRequest({
                success: function (data) {
                    Z.bDangTai = false;
                    $('#zoneXetTuyen').removeClass('is-busy');
                    if (pid !== Z.layPersonId()) return;            // đã chuyển sang người khác
                    if (!data.Success) { Z.thongBao('Không lấy được thông tin xét tuyển: ' + esc(data.Message), 'err'); return; }
                    var r = (data.Data && data.Data[0]) || {};
                    Z.data = r;
                    Z.hienThi(r);
                },
                error: function (er) {
                    Z.bDangTai = false;
                    $('#zoneXetTuyen').removeClass('is-busy');
                    Z.thongBao('Không lấy được thông tin xét tuyển (lỗi kết nối).', 'err');
                },
                type: 'POST',
                action: A_LAY,
                contentType: true,
                data: { 'action': A_LAY, 'func': F_LAY, 'iM': edu.system.iM, 'strPerson_Id': pid, 'strNguoiThucHien_Id': edu.system.userId },
                fakedb: []
            }, false, false, false, null);
        },

        hienThi: function (r) {
            XT.forEach(function (c) { setVal(c[0], c[3] === 'so' ? soHienThi(r[c[1]]) : r[c[1]]); });
            ['BO', 'ME'].forEach(function (p) {
                setVal('zeXT_' + p + '_HOTEN', r[p + '_HOTEN']);
                setVal('zeXT_' + p + '_NAMSINH', r[p + '_NAMSINH']);
                setVal('zeXT_' + p + '_DIENTHOAI', r[p + '_DIENTHOAI']);
                setVal('zeXT_' + p + '_NOIO', r[p + '_NOIO']);
                var $n = $('#zeXT_' + p + '_Nguon');
                if (r[p + '_NGUON'] === 'HOSO') $n.text('Đã có trong hồ sơ').addClass('is-hoso');
                else if (r[p + '_NGUON'] === 'FILE') $n.text('Gợi ý từ file đã nạp - chưa lưu').removeClass('is-hoso');
                else $n.text('').removeClass('is-hoso');
            });
            Z.bDaSua = false;
            $('#zoneXetTuyen .zeXT-input').removeClass('is-err');
            if (r.NGUON_XT === 'FILE' || r.BO_NGUON === 'FILE' || r.ME_NGUON === 'FILE')
                Z.thongBao('Một số thông tin đang lấy từ <b>file danh sách sinh viên đã nạp</b>, chưa có trong hồ sơ. Kiểm tra rồi bấm <b>Lưu</b> để ghi vào hồ sơ.');
            else if (r.NGUON_XT === 'HOSO') Z.thongBao('');
            else Z.thongBao('Chưa có thông tin xét tuyển. Nhập rồi bấm <b>Lưu</b>.');
        },

        kiemTra: function () {
            var loi = [];
            $('#zoneXetTuyen .zeXT-input').removeClass('is-err');
            XT.forEach(function (c) {
                if (c[3] !== 'so') return;
                var v = val(c[0]).replace(',', '.');
                if (v && isNaN(Number(v))) { loi.push(c[2]); $('#' + c[0]).addClass('is-err'); }
            });
            ['BO', 'ME'].forEach(function (p) {
                var v = val('zeXT_' + p + '_NAMSINH');
                if (v && !/^(19|20)\d{2}$/.test(v)) { loi.push('Năm sinh ' + (p === 'BO' ? 'bố' : 'mẹ')); $('#zeXT_' + p + '_NAMSINH').addClass('is-err'); }
            });
            var nqd = val('zeXT_NGAYQD');
            if (nqd && !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(nqd)) { loi.push('Ngày ban hành QĐ (dd/mm/yyyy)'); $('#zeXT_NGAYQD').addClass('is-err'); }
            return loi;
        },

        goi: function (action, func, obj) {
            obj.action = action; obj.func = func; obj.iM = edu.system.iM; obj.strNguoiThucHien_Id = edu.system.userId;
            return new Promise(function (resolve) {
                edu.system.makeRequest({
                    success: function (data) { resolve(data && data.Success ? '' : ((data && data.Message) || 'Lỗi không rõ')); },
                    error: function (er) { resolve('Lỗi kết nối'); },
                    type: 'POST', action: action, contentType: true, data: obj, fakedb: []
                }, false, false, false, null);
            });
        },

        luuGiaDinh: function (p) {
            var r = Z.data || {};
            var ten = val('zeXT_' + p + '_HOTEN');
            var id = r[p + '_ID'] || '';
            if (!ten && !id) return Promise.resolve('');             // không nhập gì -> bỏ qua
            if (!ten) return Promise.resolve('Họ tên ' + (p === 'BO' ? 'bố' : 'mẹ') + ' không được để trống (đã có trong hồ sơ)');
            var t = ten.split(/\s+/);
            var nam = val('zeXT_' + p + '_NAMSINH');
            var obj = {
                'strChucNang_Id': edu.system.strChucNang_Id || '',
                'strVaiTro_Id': edu.system.vaiTroDangNhap_Id || '',
                'strPerson_Id': Z.strPerson_Id,
                'strRelation_Type_Code': r[p === 'BO' ? 'CHA_TYPE_ID' : 'ME_TYPE_ID'] || '',
                'strRelation_Status_Code': r.ACTIVE_STATUS_ID || '',
                'strFull_Name': ten,
                'strLast_Name': t.length > 1 ? t[0] : '',
                'strMiddle_Name': t.length > 2 ? t.slice(1, -1).join(' ') : '',
                'strFirst_Name': t[t.length - 1],
                'strGender_Id': '', 'strDate_Of_Birth': '', 'strDob_Precision_Level': '',
                'dBirth_Day': '', 'dBirth_Month': '', 'dBirth_Year': nam || '',
                'strOccupation': '', 'strWorkplace': '',
                'strPhone_Number': val('zeXT_' + p + '_DIENTHOAI'),
                'strEmail': '',
                'strAddress_Text': val('zeXT_' + p + '_NOIO'),
                'dIs_Dependent': 0, 'dIs_Emergency_Contact': 0, 'dIs_Primary_Contact': 0, 'dIs_Active': 1,
                'strEffective_From': '', 'strEffective_To': '', 'strNote': ''
            };
            if (id) obj.strId = id;
            return Z.goi(id ? A_FAM_UPD : A_FAM_INS, 'PKG_CORE_HOSONHANSU_06.' + (id ? 'Upd_Person_Family' : 'Ins_Person_Family'), obj)
                .then(function (e) { return e ? ('Lưu thông tin ' + (p === 'BO' ? 'bố' : 'mẹ') + ': ' + e) : ''; });
        },

        luu: function (bImLang) {
            if (Z.bDangLuu) return Promise.resolve();
            if (!Z.strPerson_Id || !Z.data) {
                if (!bImLang) Z.thongBao('Chưa nạp xong thông tin của sinh viên, vui lòng đợi rồi bấm Lưu lại.', 'err');
                return Promise.resolve();
            }
            var loi = Z.kiemTra();
            if (loi.length) {
                Z.thongBao('Kiểm tra lại: ' + esc(loi.join(', ')) + '.', 'err');
                Z.moTab();
                return Promise.resolve();
            }
            Z.bDangLuu = true;
            $('#zoneXetTuyen').addClass('is-busy');
            var obj = { 'strPerson_Id': Z.strPerson_Id };
            var map = {
                PT_XETTUYEN: 'strPT_XetTuyen', DOITUONG_TUYENSINH: 'strDoiTuong_TuyenSinh', DOITUONG_UUTIEN: 'strDoiTuong_UuTien',
                KHUVUC_UUTIEN: 'strKhuVuc_UuTien', MATINH_LOP12: 'strMaTinh_Lop12', MATRUONG_LOP12: 'strMaTruong_Lop12',
                TENTRUONG_LOP12: 'strTenTruong_Lop12', HOCLUC_LOP12: 'strHocLuc_Lop12', HANHKIEM_LOP12: 'strHanhKiem_Lop12',
                NAM_TOTNGHIEP: 'strNam_TotNghiep', TOHOP_TRUNGTUYEN: 'strToHop_TrungTuyen', DIEM_MON1: 'strDiem_Mon1',
                DIEM_MON2: 'strDiem_Mon2', DIEM_MON3: 'strDiem_Mon3', DIEM_UT_KHUVUC: 'strDiem_UT_KhuVuc',
                DIEM_UT_DOITUONG: 'strDiem_UT_DoiTuong', TONG_DIEM_XT: 'strTong_Diem_XT', SOQD_TRUNGTUYEN: 'strSoQD_TrungTuyen',
                NGAY_QD_TRUNGTUYEN: 'strNgay_QD_TrungTuyen', GHICHU: 'strGhiChu'
            };
            XT.forEach(function (c) { obj[map[c[1]]] = val(c[0]); });
            var arrLoi = [];
            return Z.goi(A_LUU, F_LUU, obj)
                .then(function (e) { if (e) arrLoi.push('Lưu xét tuyển: ' + e); return Z.luuGiaDinh('BO'); })
                .then(function (e) { if (e) arrLoi.push(e); return Z.luuGiaDinh('ME'); })
                .then(function (e) {
                    if (e) arrLoi.push(e);
                    Z.bDangLuu = false;
                    $('#zoneXetTuyen').removeClass('is-busy');
                    if (arrLoi.length) {
                        Z.thongBao(esc(arrLoi.join(' | ')), 'err');
                        Z.moTab();
                        return;
                    }
                    Z.nap(true);
                    setTimeout(function () { Z.thongBao('Đã lưu thông tin xét tuyển và gia đình vào hồ sơ.', 'ok'); }, 900);
                });
        },

        moTab: function () {
            var t = document.querySelector('#zoneEdit .zoneEdit-tab[data-zetab="tabXetTuyen"]');
            if (t && !t.classList.contains('active')) t.click();
        }
    };

    // Gỡ sự kiện của bản cũ (nếu trình duyệt đang giữ bản trước khi cập nhật) để không bị gắn 2 lần
    $(document).off('.zext');
    // Chuyển tab (phòng khi trang không có bộ chuyển tab chung) + nạp dữ liệu khi mở tab
    $(document).on('click.zext', '#zoneEdit .zoneEdit-tab', function () {
        var target = this.getAttribute('data-zetab');
        if (target !== 'tabXetTuyen') return;
        var host = o('zoneEdit');
        $(host).find('.zoneEdit-tab').removeClass('active');
        this.classList.add('active');
        $(host).find('.zoneEdit-pane').removeClass('active');
        var pane = o('tabXetTuyen');
        if (pane) pane.classList.add('active');
        Z.nap(false);
    });
    $(document).on('input.zext change.zext', '#zoneXetTuyen .zeXT-input', function () { Z.bDaSua = true; $(this).removeClass('is-err'); });
    $(document).on('click.zext', '#btnZeXT_Luu', function (e) { e.preventDefault(); Z.luu(false); });
    // Nút Lưu chung của form: lưu luôn tab này nếu đã bị sửa
    document.addEventListener('click', function (e) {
        if (!e.target.closest || !e.target.closest('#btnSave_DeXuatHoSo')) return;
        if (Z.bDaSua) Z.luu(true);
    }, true);

    // Mở form cho người khác: quên dữ liệu cũ, nạp sẵn ở nền
    function boc() {
        if (typeof DeXuatHoSo !== 'function' || !DeXuatHoSo.prototype.openEditByPerson || DeXuatHoSo.prototype._zeXTBoc) return;
        var goc = DeXuatHoSo.prototype.openEditByPerson;
        DeXuatHoSo.prototype.openEditByPerson = function (person) {
            var kq = goc.apply(this, arguments);
            Z.datLai();
            setTimeout(function () { Z.ganTab(); Z.nap(true); }, 600);
            return kq;
        };
        DeXuatHoSo.prototype._zeXTBoc = true;
    }

    // Bộ canh: #zoneEdit có thể được chèn muộn (zoneEditModal_inject.js thử lại mỗi 100ms) hoặc dựng lại
    // khi mở lại màn (SPA), dexuathoso.js nạp lại thì DeXuatHoSo.prototype là bản mới -> phải bọc lại.
    //  - Theo dõi DOM (MutationObserver, gom 300ms): thấy #zoneEdit chưa có tab thì gắn.
    //  - Thêm vòng lặp 60s sau mỗi lần nạp màn để chắc chắn (trình duyệt cũ / sự kiện bị lỡ).
    var tCanh = null, tGom = null;
    Z.canh = function () {
        var n = 0;
        if (tCanh) clearInterval(tCanh);
        tCanh = setInterval(function () {
            n++;
            boc();
            Z.ganTab();
            if (n > 120) { clearInterval(tCanh); tCanh = null; }
        }, 500);
    };
    if (window.MutationObserver && document.body) {
        new MutationObserver(function () {
            if (tGom) return;
            tGom = setTimeout(function () {
                tGom = null;
                var m = document.getElementById('zoneEdit');
                if (m && !m.querySelector('[data-zetab="tabXetTuyen"]')) { boc(); Z.ganTab(); }
            }, 300);
        }).observe(document.body, { childList: true, subtree: true });
    }
    Z.canh();

    window.ZeXetTuyen = Z;
})();
