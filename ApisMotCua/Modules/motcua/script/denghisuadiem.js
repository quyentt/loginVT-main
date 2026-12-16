/*----------------------------------------------
--Author: AICreate
--Date of created: 16/12/2026
--Note: De nghi sua diem (UTT) - GV chon lop HP / danh sach thi duoc phan nhap diem -> gui de nghi XIN_SUADIEM
--      (MC.moGui), Truong BM xac nhan -> Khao thi mo khoa theo dung SV (PKG_MC_HANHDONG.HD_MoKhoaTheoSinhVien)
--      Lop HP: D_Hoc/LayDanhSach (pkg_diem_xulydiem.LayDSDiem_DanhSachHoc - loc lop duoc phan quyen)
--      DST   : TP_Chung/LayThoiGian, LayDotThi, LayDSThiTheoDotThi
--      Tui bai (phach, thi viet) 16/12: TP_Chung/LayDotTaoPhach -> pkg_thi_phach_chung.LayDSTuiTheoDotPhach; chi hien so phach
----------------------------------------------*/
function MCSuaDiem() { };
MCSuaDiem.prototype = {
    tab: 'LOPHOCPHAN',
    ds: [],
    dsDN: [],
    loaiId: '',

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        me.getHocKy();
        me.getLoai();
        $("#tabMSD").on("click", "button[data-tab]", function () {
            me.tab = this.getAttribute("data-tab");
            $("#tabMSD button").removeClass("on").attr("aria-selected", "false");
            $(this).addClass("on").attr("aria-selected", "true");
            $("#zoneMSD_DotThi").toggle(me.tab !== 'LOPHOCPHAN');
            $("#zoneMSD_DotPhach").toggle(me.tab === 'TUIBAI');
            $("#lblMSD_TenBang").text(me.tab === 'DANHSACHTHI' ? 'Danh sách thi được phân nhập điểm' : me.tab === 'TUIBAI' ? 'Túi bài (phách) được phân nhập điểm' : 'Lớp học phần được phân nhập điểm');
            if (me.tab !== 'LOPHOCPHAN' && !$("#dropMSD_DotThi option").length) me.getDotThi();
            else if (me.tab === 'TUIBAI') me.getDotPhach();
            else me.getList();
        });
        $("#btnMSD_Xem").click(function () { me.getList(); });
        $("#dropMSD_HocKy").on("change", function () {
            if (me.tab !== 'LOPHOCPHAN') me.getDotThi(); else me.getList();
        });
        $("#dropMSD_DotThi").on("change", function () { if (me.tab === 'TUIBAI') me.getDotPhach(); else me.getList(); });
        $("#dropMSD_DotPhach").on("change", function () { me.getList(); });
        $("#txtMSD_TuKhoa").on("keyup", function (e) {
            if (e.key === 'Enter') { me.getList(); return; }
            if (me.tab !== 'LOPHOCPHAN') me.locBang();
        });
        $("#tblMSD").on("click", "button[data-i]", function () {
            var r = me.ds[+this.getAttribute("data-i")];
            if (!r) return;
            MC.moGui({
                loaiMa: 'XIN_SUADIEM',
                nguCanh: { loai: me.tab, id: r.ID, moTa: me.moTa(r) },
                sau: function () { me.getDN(); }
            });
        });
        $("#btnMSD_TaiDN").click(function () { me.getDN(); });
        $("#tblMSD_DN").on("click", "tr[data-i]", function () {
            var r = me.dsDN[+this.getAttribute("data-i")];
            if (r) MC.moChiTiet(r.ID, function () { me.getDN(); });
        });
        $("#tblMSD_DN").on("keydown", "tr[data-i]", function (e) { if (e.key === 'Enter') $(this).trigger("click"); });
    },

    moTa: function (r) {
        if (this.tab === 'TUIBAI') return ($("#dropMSD_DotPhach option:selected").text() || '') + ' | Túi ' + $.trim(r.TEN || r.MA || '');
        if (this.tab === 'DANHSACHTHI') return 'DS thi ' + (r.MADANHSACHTHI || '') + (r.THONGTINLOPHOCPHAN ? ' - ' + r.THONGTINLOPHOCPHAN : '');
        return (r.TEN || r.MA || '') + (r.DAOTAO_HOCPHAN_TEN ? ' - ' + r.DAOTAO_HOCPHAN_TEN : '');
    },
    goiApi: function (strAction, objData, cb, strType) {
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) cb(data.Data || []);
                else { edu.system.alert(data.Message, "w"); cb([], data.Message); }
            },
            error: function (er) { cb([], JSON.stringify(er)); },
            type: strType || 'GET',
            action: strAction,
            contentType: true,
            data: $.extend({ 'strNguoiThucHien_Id': edu.system.userId }, objData),
            fakedb: []
        }, false, false, false, null);
    },

    /*------------------------------------------
    --Discription: [1] ACCESS DB
    -------------------------------------------*/
    getHocKy: function () {
        var me = this;
        me.goiApi('TP_Chung/LayThoiGian', {}, function (dt) {
            var a = MC.mang(dt);
            $("#dropMSD_HocKy").html(a.map(function (h) {
                return '<option value="' + MC.esc(h.ID) + '">' + MC.esc(h.THOIGIAN || h.TEN || h.ID) + '</option>';
            }).join(''));
            if ($.fn.select2) { try { $("#dropMSD_HocKy").select2({ width: '100%' }); } catch (e) { } }
            me.getList();
        });
    },
    getDotThi: function () {
        var me = this;
        $("#dropMSD_DotThi").html('<option value="">Đang tải…</option>');
        me.goiApi('TP_Chung/LayDotThi', {
            'strHinhThucThi_Id': '', 'strDiem_ThanhPhanDiem_Id': '',
            'strDaoTao_ThoiGianDaoTao_Id': $("#dropMSD_HocKy").val() || ''
        }, function (dt) {
            var a = MC.mang(dt);
            $("#dropMSD_DotThi").html(a.length ? a.map(function (d) { return '<option value="' + MC.esc(d.ID) + '">' + MC.esc(d.TEN) + '</option>'; }).join('') : '<option value="">(Không có đợt thi)</option>');
            if (me.tab === 'TUIBAI') me.getDotPhach(); else me.getList();
        });
    },
    getDotPhach: function () {
        var me = this;
        $("#dropMSD_DotPhach").html('<option value="">Đang tải…</option>');
        if (!$("#dropMSD_DotThi").val()) { $("#dropMSD_DotPhach").html('<option value="">(Chọn đợt thi)</option>'); me.getList(); return; }
        me.goiApi('TP_Chung/LayDotTaoPhach', {
            'strDotThi_Id': $("#dropMSD_DotThi").val(), 'strDaoTao_HocPhan_Id': '', 'strChucNang_Id': edu.system.strChucNang_Id
        }, function (dt) {
            var a = MC.mang(dt);
            $("#dropMSD_DotPhach").html(a.length ? a.map(function (d) {
                return '<option value="' + MC.esc(d.ID) + '">' + MC.esc((d.DAOTAO_HOCPHAN_MA ? d.DAOTAO_HOCPHAN_MA + ' - ' : '') + (d.DAOTAO_HOCPHAN_TEN || d.TEN || '')) + '</option>';
            }).join('') : '<option value="">(Không có đợt phách)</option>');
            me.getList();
        });
    },
    getList: function () {
        var me = this, tab = me.tab;
        $("#tblMSD tbody").html('<tr><td colspan="6" class="gs-mo" style="text-align:center;padding:24px"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        var xong = function (dt, loi) {
            if (tab !== me.tab) return;
            me.ds = MC.mang(dt);
            me.genTable(loi);
        };
        if (tab === 'TUIBAI') {
            if (!$("#dropMSD_DotPhach").val()) { xong([]); return; }
            me.goiApi('XLHV_TP_Chung_MH/DSA4BRIVNCgVKSQuBS41ESkgIikP', {
                'func': 'pkg_thi_phach_chung.LayDSTuiTheoDotPhach', 'iM': edu.system.iM,
                'strThi_DotPhach_Id': $("#dropMSD_DotPhach").val()
            }, xong, 'POST');
            return;
        }
        if (tab === 'DANHSACHTHI') {
            if (!$("#dropMSD_DotThi").val()) { xong([]); return; }
            me.goiApi('TP_Chung/LayDSThiTheoDotThi', {
                'strThi_DotThi_Id': $("#dropMSD_DotThi").val(),
                'strDaoTao_HocPhan_Id': ''
            }, xong);
            return;
        }
        me.goiApi('D_Hoc/LayDanhSach', {
            'strTuKhoa': $.trim($("#txtMSD_TuKhoa").val()),
            'strDaoTao_LopQuanLy_Id': '',
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strDaoTao_ThoiGianDaoTao_Id': $("#dropMSD_HocKy").val() || '',
            'strDaoTao_HocPhan_Id': '',
            'strTrangThai_Id': '',
            'strDangKy_KeHoachDangKy_Id': '',
            'strLoaiDanhSach_Id': '',
            'strNguoiDung_Id': edu.system.userId,
            'strNguoiTao_Id': '',
            'pageIndex': 1,
            'pageSize': 1000000
        }, xong);
    },
    getLoai: function () {
        var me = this;
        // id loai XIN_SUADIEM (loai duoc gui o chuc nang nay) -> loc danh sach de nghi da gui
        MC.goi('LayDSLoaiDuocGui', { 'strMaChucNang': MC.chucNang().ma, 'strNguCanh_Loai': 'LOPHOCPHAN', 'strLoaiDoiTuong': 'CANBO' }, function (dt) {
            var l = MC.mang(dt).filter(function (x) { return x.MA === 'XIN_SUADIEM'; })[0];
            me.loaiId = l ? l.ID : '';
            if (!l) $("#tblMSD_DN tbody").html('<tr><td colspan="6"><div class="mc-tl-loi" style="padding:14px">Chức năng này chưa được gán loại đề nghị "Đề nghị sửa điểm" — báo quản trị cấu hình loại XIN_SUADIEM.</div></td></tr>');
            else me.getDN();
        }, function (e) { $("#tblMSD_DN tbody").html('<tr><td colspan="6"><div class="mc-tl-loi" style="padding:14px">' + MC.esc(e) + '</div></td></tr>'); });
    },
    getDN: function () {
        var me = this;
        if (!me.loaiId) return;
        MC.goi('LayDSMC_DeNghi', { 'strTuKhoa': '', 'strCheDo': 'CUATOI', 'strMC_Loai_Id': me.loaiId, 'strTrangThai': '', 'strTuNgay': '', 'strDenNgay': '' }, function (dt) {
            me.dsDN = MC.mang(dt);
            me.genDN();
        }, function (e) { $("#tblMSD_DN tbody").html('<tr><td colspan="6"><div class="mc-tl-loi" style="padding:14px">' + MC.esc(e) + '</div></td></tr>'); });
    },

    /*------------------------------------------
    --Discription: [2] GEN HTML
    -------------------------------------------*/
    genTable: function (strLoi) {
        var me = this, dst = me.tab === 'DANHSACHTHI', tui = me.tab === 'TUIBAI';
        $("#lblMSD_So").text(me.ds.length ? '(' + me.ds.length + ')' : '');
        if (!me.ds.length) {
            $("#tblMSD tbody").html('<tr><td colspan="6" style="padding:0;border:0">' + (strLoi ? '<div class="mc-tl-loi" style="padding:14px">' + MC.esc(strLoi) + '</div>'
                : (tui ? MC.trong('fa-archive', 'Không có túi bài', 'Chọn học kỳ, đợt thi và học phần (đợt phách) có túi bài bạn được phân chấm.')
                : MC.trong(dst ? 'fa-list-alt' : 'fa-users', dst ? 'Không có danh sách thi' : 'Không có lớp học phần', dst ? 'Chọn học kỳ và đợt thi có danh sách bạn được phân nhập điểm.' : 'Chọn học kỳ có lớp bạn được phân nhập điểm.'))) + '</td></tr>');
            return;
        }
        $("#tblMSD tbody").html(me.ds.map(function (r, i) {
            var ma = dst ? r.MADANHSACHTHI : r.MA, ten = dst ? (r.THONGTINLOPHOCPHAN || r.TENLOPHOCPHAN) : r.TEN;
            if (tui) { ma = r.MA || r.TEN; ten = 'Túi ' + $.trim(r.TEN || ''); }
            var hp = tui ? ($("#dropMSD_DotPhach option:selected").text() || r.THI_DOTPHACH_TEN || '') : dst ? (r.DAOTAO_HOCPHAN_TEN || r.TENHOCPHAN || r.TENMONTHI || '') : ((r.DAOTAO_HOCPHAN_MA ? r.DAOTAO_HOCPHAN_MA + ' - ' : '') + (r.DAOTAO_HOCPHAN_TEN || ''));
            var tt = tui ? [r.SOBAI ? r.SOBAI + ' bài' : '', (r.SOPHACHBATDAU || r.SOPHACHKETTHUC) ? 'Phách ' + (r.TIENTO || '') + (r.SOPHACHBATDAU || '') + '–' + (r.SOPHACHKETTHUC || '') : ''] : dst ? [r.NGAYTHI, r.TENPHONGTHI || r.PHONGTHI, r.SOLUONG ? r.SOLUONG + ' SV' : ''] : [r.LOAIDANHSACH_TEN, r.SOLUONG ? r.SOLUONG + ' SV' : '', r.DAOTAO_KHOADAOTAO_MA];
            return '<tr><td class="gs-mo">' + (i + 1) + '</td><td>' + MC.esc(ma) + '</td><td>' + MC.esc(ten) + '</td><td>' + MC.esc(hp) + '</td>'
                + '<td class="gs-mo">' + MC.esc(tt.filter(Boolean).join(' · ')) + '</td>'
                + '<td style="text-align:right"><button type="button" class="gs-nut gs-nut-chinh gs-nut-nho" data-i="' + i + '"><i class="fa fa-pencil-square-o"></i> Đề nghị sửa</button></td></tr>';
        }).join(''));
        me.locBang();
    },
    locBang: function () {
        if (this.tab === 'LOPHOCPHAN') return;
        var q = MC.boDau($.trim($("#txtMSD_TuKhoa").val()));
        $("#tblMSD tbody tr").each(function () { $(this).toggle(!q || MC.boDau($(this).text()).indexOf(q) >= 0); });
    },
    genDN: function () {
        var me = this;
        $("#lblMSD_SoDN").text(me.dsDN.length ? '(' + me.dsDN.length + ')' : '');
        if (!me.dsDN.length) {
            $("#tblMSD_DN tbody").html('<tr><td colspan="6" style="padding:0;border:0">' + MC.trong('fa-paper-plane-o', 'Chưa gửi đề nghị sửa điểm nào', 'Bấm "Đề nghị sửa" ở lớp / danh sách thi / túi bài phía trên.') + '</td></tr>');
            return;
        }
        $("#tblMSD_DN tbody").html(me.dsDN.map(function (r, i) {
            var buoc = (r.TRANGTHAI === 'CHODUYET' || r.TRANGTHAI === 'TRALAI') && r.TENBUOC ? MC.esc(r.TENBUOC) + ' <span class="gs-mo">(' + (r.THUTUBUOC || '?') + '/' + (r.TONGSOBUOC || '?') + ')</span>' : '<span class="gs-mo">—</span>';
            return '<tr class="mc-dong" data-i="' + i + '" tabindex="0" title="Bấm để xem chi tiết"><td><span class="mc-so">' + MC.esc(r.SODENGHI) + '</span></td>'
                + '<td><div class="mc-tieude">' + MC.esc(r.TIEUDE || r.TENLOAI) + '</div>' + (r.SODIEM > 0 ? '<div class="mc-phu">' + r.SODIEM + ' điểm</div>' : '') + '</td>'
                + '<td>' + MC.esc(r.NGUCANH_MOTA || '') + '</td><td>' + buoc + '</td><td>' + MC.nhanTT(r.TRANGTHAI, r.TENTRANGTHAI) + '</td>'
                + '<td style="white-space:nowrap">' + MC.esc(MC.ngay(r.NGAYGUI)) + '</td></tr>';
        }).join(''));
    }
};
