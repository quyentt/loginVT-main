/*----------------------------------------------
--Author: AICreate
--Date of created: 10/12/2026
--Note: Cau hinh he thong 1 cua: loai de nghi, truong nhap, buoc xu ly, nguoi nhan (PKG_MC_DENGHI)
--  Ghi can chuc nang MC.CAUHINH (package kiem tra).
----------------------------------------------*/
function MCCauHinh() { };
MCCauHinh.prototype = {
    dsLoai: [],
    loaiId: '',
    tt: null,          // ket qua LayTTMC_Loai
    truongId: '',
    buocId: '',
    nnBuoc: null,      // buoc dang them nguoi nhan
    nnNguoi: {},       // id -> {ID, TAIKHOAN, HOTEN}
    daNapDM: false,

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        me.getDSLoai();
        MC.goi('LayDSMC_HanhDong', {}, function (dt) {
            $("#dropMCH_HanhDong").html('<option value="">Không — chỉ duyệt, người xử lý tự làm</option>' + MC.mang(dt).map(function (h) {
                return '<option value="' + MC.esc(h.ID) + '">' + MC.esc(h.TEN) + (h.NGUCANH ? ' (cần ' + MC.esc(h.NGUCANH === 'LOPHOCPHAN' ? 'lớp HP' : h.NGUCANH === 'DANHSACHTHI' ? 'DS thi' : h.NGUCANH) + ')' : '') + '</option>';
            }).join(''));
        }, function () { });

        $("#txtMCH_Loc").on("input", function () { me.genDSLoai(); });
        $("#zoneMCH_DS").on("click", ".mc-ch-loai", function () { me.chonLoai(this.getAttribute("data-id")); });
        $("#btnMCH_Them").click(function () { me.chonLoai(''); });
        $("#btnMCH_Luu").click(function () { me.luuLoai(); });
        $("#btnMCH_Xoa").click(function () { me.xoaLoai(); });

        $("#btnMCH_ThemTruong").click(function () { me.moTruong(null); });
        $("#tblMCH_Truong").on("click", "button[data-sua]", function () { me.moTruong(MC.mang(me.tt.rsTruong)[+this.getAttribute("data-sua")]); });
        $("#tblMCH_Truong").on("click", "button[data-xoa]", function () {
            var r = MC.mang(me.tt.rsTruong)[+this.getAttribute("data-xoa")];
            MC.xacNhan('Xóa trường "' + MC.esc(r.TEN) + '"?', function () { me.ghi('Xoa_MC_Loai_Truong', { 'strId': r.ID }); });
        });
        $("#dropMCH_TKieu").on("change", function () { $("#zoneMCH_TChon").toggle(this.value === 'CHON'); });
        $("#btnMCH_LuuTruong").click(function () { me.luuTruong(); });

        $("#btnMCH_ThemBuoc").click(function () { me.moBuoc(null); });
        $("#btnMCH_LuuBuoc").click(function () { me.luuBuoc(); });
        $("#zoneMCH_Buoc").on("click", "button[data-sua]", function () { me.moBuoc(me.timBuoc(this.getAttribute("data-sua"))); });
        $("#zoneMCH_Buoc").on("click", "button[data-xoa]", function () {
            var b = me.timBuoc(this.getAttribute("data-xoa"));
            MC.xacNhan('Xóa bước "' + MC.esc(b.TEN) + '" và toàn bộ người nhận của bước?', function () { me.ghi('Xoa_MC_Loai_Buoc', { 'strId': b.ID }); });
        });
        $("#zoneMCH_Buoc").on("click", "button[data-nn]", function () { me.moNguoiNhan(me.timBuoc(this.getAttribute("data-nn"))); });
        $("#zoneMCH_Buoc").on("click", "button[data-xoann]", function () {
            var id = this.getAttribute("data-xoann");
            me.ghi('Xoa_MC_NguoiNhan', { 'strIds': id });
        });

        var tg = null;
        $("#txtMCH_NNTim").on("input", function () {
            clearTimeout(tg);
            var q = $.trim(this.value);
            if (q.length < 2) { $("#zoneMCH_NNKQ").hide().html(''); return; }
            tg = setTimeout(function () {
                MC.goi('TimNguoiDung', { 'strTuKhoa': q }, function (dt) {
                    var a = MC.mang(dt);
                    $("#zoneMCH_NNKQ").show().html(a.length ? a.map(function (u) {
                        return '<button type="button" data-u="' + MC.esc(JSON.stringify({ ID: u.ID, TAIKHOAN: u.TAIKHOAN, HOTEN: u.HOTEN })) + '"><b>' + MC.esc(u.HOTEN) + '</b> <small>' + MC.esc(u.TAIKHOAN) + '</small></button>';
                    }).join('') : '<div class="gs-trong-nho">Không tìm thấy</div>');
                });
            }, 300);
        });
        $("#zoneMCH_NNKQ").on("click", "button[data-u]", function () {
            var u = JSON.parse(this.getAttribute("data-u"));
            me.nnNguoi[u.ID] = u;
            $("#zoneMCH_NNKQ").hide(); $("#txtMCH_NNTim").val('');
            me.genNNChon();
        });
        $("#zoneMCH_NNChon").on("click", "button[data-bo]", function () { delete me.nnNguoi[this.getAttribute("data-bo")]; me.genNNChon(); });
        $("#btnMCH_LuuNN").click(function () { me.luuNguoiNhan(); });
    },

    timBuoc: function (strId) { return MC.mang(this.tt && this.tt.rsBuoc).filter(function (b) { return b.ID === strId; })[0]; },
    so: function (strId) { var v = $.trim($("#" + strId).val()); return v === '' ? null : +v; },

    /*------------------------------------------
    --Discription: [1] ACCESS DB
    -------------------------------------------*/
    getDSLoai: function (cb) {
        var me = this;
        MC.goi('LayDSMC_Loai', { 'strTuKhoa': '', 'strHieuLuc': '' }, function (dt) {
            me.dsLoai = MC.mang(dt);
            me.genDSLoai();
            if (typeof cb === "function") cb();
        }, function (e) { $("#zoneMCH_DS").html('<div class="mc-tl-loi">' + MC.esc(e) + '</div>'); });
    },
    getTTLoai: function () {
        var me = this;
        if (!me.loaiId) return;
        MC.goi('LayTTMC_Loai', { 'strId': me.loaiId }, function (d) {
            me.tt = d;
            me.genChiTiet();
        });
    },
    // ghi xong -> tai lai chi tiet + danh sach
    ghi: function (strFunc, objData, fnXong) {
        var me = this;
        MC.goi(strFunc, objData, function (d, raw) {
            edu.system.alert('Đã lưu.', 's');
            if (typeof fnXong === "function") fnXong(raw);
            me.getTTLoai();
            me.getDSLoai();
        }, function (e) { edu.system.alert(e, 'w'); });
    },
    luuLoai: function () {
        var me = this;
        var obj = {
            'strMa': $.trim($("#txtMCH_Ma").val()),
            'strTen': $.trim($("#txtMCH_Ten").val()),
            'strMoTa': $.trim($("#txtMCH_MoTa").val()),
            'strNhom': $.trim($("#txtMCH_Nhom").val()),
            'strDoiTuongGui': $("#dropMCH_DoiTuong").val() || '',
            'strMaChucNang': $.trim($("#txtMCH_MaChucNang").val()),
            'strNguCanh': $("#dropMCH_NguCanh").val() || '',
            'dBatBuocMinhChung': $("#chkMCH_MinhChung").is(":checked") ? 1 : 0,
            'dSoGioXuLy': me.so("txtMCH_SoGio"),
            'strMC_HanhDong_Id': $("#dropMCH_HanhDong").val() || '',
            'strHuongDan': $.trim($("#txtMCH_HuongDan").val()),
            'dThuTu': me.so("txtMCH_ThuTu"),
            'dHieuLuc': $("#chkMCH_HieuLuc").is(":checked") ? 1 : 0
        };
        if (!obj.strMa || !obj.strTen) { edu.system.alert('Vui lòng nhập mã và tên loại đề nghị.', 'w'); return; }
        if (me.loaiId) {
            obj.strId = me.loaiId;
            me.ghi('Sua_MC_Loai', obj);
            return;
        }
        MC.goi('Them_MC_Loai', obj, function (d, raw) {
            edu.system.alert('Đã thêm loại đề nghị. Tiếp tục khai báo bước xử lý.', 's');
            me.getDSLoai(function () {
                var l = me.dsLoai.filter(function (x) { return x.MA === obj.strMa.toUpperCase(); })[0];
                me.chonLoai(raw && raw.Id ? raw.Id : (l ? l.ID : ''));
            });
        }, function (e) { edu.system.alert(e, 'w'); });
    },
    xoaLoai: function () {
        var me = this, l = me.dsLoai.filter(function (x) { return x.ID === me.loaiId; })[0];
        if (!l) return;
        var nd = +l.SODENGHI > 0 ? 'Loại "' + MC.esc(l.TEN) + '" đã có ' + l.SODENGHI + ' đề nghị — hệ thống sẽ chỉ NGỪNG SỬ DỤNG để giữ lịch sử. Tiếp tục?'
            : 'Xóa hẳn loại "' + MC.esc(l.TEN) + '" cùng các bước, trường, người nhận?';
        MC.xacNhan(nd, function () {
            MC.goi('Xoa_MC_Loai', { 'strId': me.loaiId }, function () {
                edu.system.alert('Đã cập nhật.', 's');
                me.loaiId = '';
                $("#zoneMCH_ChiTiet").hide(); $("#zoneMCH_Trong").show();
                me.getDSLoai();
            }, function (e) { edu.system.alert(e, 'w'); });
        });
    },
    luuTruong: function () {
        var me = this;
        var obj = {
            'strId': me.truongId,
            'strMC_Loai_Id': me.loaiId,
            'strMa': $.trim($("#txtMCH_TMa").val()),
            'strTen': $.trim($("#txtMCH_TTen").val()),
            'strKieu': $("#dropMCH_TKieu").val(),
            'strGiaTriChon': $("#dropMCH_TKieu").val() === 'CHON' ? $.trim($("#txtMCH_TChon").val()) : '',
            'strGoiY': $.trim($("#txtMCH_TGoiY").val()),
            'dBatBuoc': $("#chkMCH_TBatBuoc").is(":checked") ? 1 : 0,
            'dThuTu': me.so("txtMCH_TThuTu")
        };
        if (!obj.strTen) { edu.system.alert('Vui lòng nhập tên trường.', 'w'); return; }
        if (obj.strKieu === 'CHON' && !obj.strGiaTriChon) { edu.system.alert('Vui lòng nhập giá trị chọn.', 'w'); return; }
        me.ghi('Luu_MC_Loai_Truong', obj, function () { $("#modalMCH_Truong").modal('hide'); });
    },
    luuBuoc: function () {
        var me = this;
        var obj = {
            'strId': me.buocId,
            'strMC_Loai_Id': me.loaiId,
            'dThuTu': me.so("txtMCH_BThuTu"),
            'strTen': $.trim($("#txtMCH_BTen").val()),
            'strLuatNguoiNhan': $("#dropMCH_BLuat").val(),
            'dDuocTraLai': $("#chkMCH_BTraLai").is(":checked") ? 1 : 0
        };
        if (!obj.strTen) { edu.system.alert('Vui lòng nhập tên bước.', 'w'); return; }
        me.ghi('Luu_MC_Loai_Buoc', obj, function () { $("#modalMCH_Buoc").modal('hide'); });
    },
    luuNguoiNhan: function () {
        var me = this;
        var dv = ($("#dropMCH_NNDonVi").val() || []).join(','), vt = ($("#dropMCH_NNVaiTro").val() || []).join(','), nd = Object.keys(me.nnNguoi).join(',');
        if (!vt && !nd) { edu.system.alert('Chọn ít nhất một vai trò hoặc người dùng.', 'w'); return; }
        me.ghi('Them_MC_NguoiNhan', { 'strMC_Loai_Buoc_Id': me.nnBuoc.ID, 'strDSDonVi_Id': dv, 'strDSNguoiDung_Id': nd, 'strDSVaiTro_Id': vt },
            function () { $("#modalMCH_NguoiNhan").modal('hide'); });
    },
    napDanhMuc: function (cb) {
        var me = this;
        if (me.daNapDM) { cb(); return; }
        var xong = 0, kt = function () { if (++xong === 2) { me.daNapDM = true; cb(); } };
        MC.goi('LayDSDonVi', {}, function (dt) {
            $("#dropMCH_NNDonVi").html(MC.mang(dt).map(function (d) {
                return '<option value="' + MC.esc(d.ID) + '">' + MC.esc(d.TEN) + (d.TENCHA ? ' — ' + MC.esc(d.TENCHA) : '') + '</option>';
            }).join(''));
            kt();
        }, function (e) { edu.system.alert(e, 'w'); kt(); });
        MC.goi('LayDSVaiTro', {}, function (dt) {
            $("#dropMCH_NNVaiTro").html(MC.mang(dt).map(function (v) {
                return '<option value="' + MC.esc(v.ID) + '">' + MC.esc(v.TENVAITRO) + (v.MAVAITRO ? ' (' + MC.esc(v.MAVAITRO) + ')' : '') + '</option>';
            }).join(''));
            kt();
        }, function (e) { edu.system.alert(e, 'w'); kt(); });
    },

    /*------------------------------------------
    --Discription: [2] GEN HTML / popup
    -------------------------------------------*/
    genDSLoai: function () {
        var me = this, q = MC.boDau($.trim($("#txtMCH_Loc").val()));
        var a = me.dsLoai.filter(function (l) { return !q || MC.boDau(l.TEN + ' ' + l.MA + ' ' + (l.NHOM || '')).indexOf(q) >= 0; });
        $("#zoneMCH_DS").html(a.length ? a.map(function (l) {
            var phu = [MC.esc(l.MA), (l.SOBUOC || 0) + ' bước'];
            if (+l.SOCHODUYET) phu.push('<b style="color:#2457d6">' + l.SOCHODUYET + ' chờ duyệt</b>');
            return '<button type="button" class="mc-ch-loai' + (l.ID === me.loaiId ? ' on' : '') + (l.HIEULUC == 0 ? ' tat' : '') + '" data-id="' + MC.esc(l.ID) + '"><b>' + MC.esc(l.TEN) + '</b>'
                + '<small>' + phu.join(' · ') + (l.HIEULUC == 0 ? ' · ngừng sử dụng' : '') + (+l.SOBUOC === 0 ? ' · <span style="color:#c62828">chưa có bước</span>' : '') + '</small></button>';
        }).join('') : '<div class="gs-mo" style="padding:12px">Chưa có loại đề nghị.</div>');
    },
    chonLoai: function (strId) {
        var me = this;
        me.loaiId = strId || '';
        me.tt = null;
        me.genDSLoai();
        $("#zoneMCH_Trong").hide(); $("#zoneMCH_ChiTiet").show();
        $("#btnMCH_Xoa").toggle(!!me.loaiId);
        $("#zoneMCH_Sau").toggle(!!me.loaiId);
        if (!me.loaiId) {
            $("#lblMCH_TieuDe").text('Thêm loại đề nghị');
            $("#txtMCH_Ma, #txtMCH_Ten, #txtMCH_Nhom, #txtMCH_MaChucNang, #txtMCH_SoGio, #txtMCH_ThuTu, #txtMCH_MoTa, #txtMCH_HuongDan").val('');
            $("#dropMCH_NguCanh, #dropMCH_HanhDong, #dropMCH_DoiTuong").val('');
            $("#chkMCH_MinhChung").prop("checked", false); $("#chkMCH_HieuLuc").prop("checked", true);
            $("#txtMCH_Ma").prop("disabled", false).focus();
            return;
        }
        $("#lblMCH_TieuDe").text('Đang tải…');
        me.getTTLoai();
    },
    genChiTiet: function () {
        var me = this, l = MC.mang(me.tt.rsLoai)[0];
        if (!l) return;
        $("#lblMCH_TieuDe").text(l.TEN);
        $("#txtMCH_Ma").val(l.MA); $("#txtMCH_Ten").val(l.TEN); $("#txtMCH_Nhom").val(l.NHOM || ''); $("#txtMCH_MaChucNang").val(l.MACHUCNANG || '');
        $("#txtMCH_SoGio").val(l.SOGIOXULY === null || l.SOGIOXULY === undefined ? '' : l.SOGIOXULY);
        $("#txtMCH_ThuTu").val(l.THUTU === null || l.THUTU === undefined ? '' : l.THUTU);
        $("#txtMCH_MoTa").val(l.MOTA || ''); $("#txtMCH_HuongDan").val(l.HUONGDAN || '');
        $("#dropMCH_NguCanh").val(l.NGUCANH || ''); $("#dropMCH_HanhDong").val(l.MC_HANHDONG_ID || ''); $("#dropMCH_DoiTuong").val(l.DOITUONGGUI || '');
        $("#chkMCH_MinhChung").prop("checked", l.BATBUOCMINHCHUNG == 1); $("#chkMCH_HieuLuc").prop("checked", l.HIEULUC != 0);

        var buoc = MC.mang(me.tt.rsBuoc), nn = MC.mang(me.tt.rsNguoiNhan);
        $("#zoneMCH_Buoc").html(buoc.length ? buoc.map(function (b, i) {
            var cua = nn.filter(function (x) { return x.MC_LOAI_BUOC_ID === b.ID; });
            var nnHtml = b.LUATNGUOINHAN === 'NGUOIGUICHON' ? '<span class="gs-nhan n-chinh">Người gửi tự chọn người nhận</span>'
                : (cua.length ? cua.map(function (x) {
                    var ten = x.NGUOIDUNG_ID ? (x.HOTEN || '') + (x.TAIKHOAN ? ' (' + x.TAIKHOAN + ')' : '') : 'Vai trò: ' + (x.TENVAITRO || '');
                    return '<span class="mc-nn' + (x.VAITRO_ID ? ' vt' : '') + '"><i class="fa ' + (x.VAITRO_ID ? 'fa-users' : 'fa-user') + '"></i> ' + MC.esc(ten)
                        + (x.DONVI_ID ? ' <span class="gs-mo">· ' + MC.esc(x.TENDONVI || x.MADONVI) + '</span>' : '')
                        + ' <button type="button" data-xoann="' + MC.esc(x.ID) + '" aria-label="Xóa người nhận" title="Xóa">×</button></span>';
                }).join('') : '<span class="gs-nhan n-cam">Chưa có người nhận — người có quyền cấu hình xử lý thay</span>');
            return '<div class="mc-buoc-the"><div class="mc-buoc-dau"><span><span class="mc-buoc-so">' + (i + 1) + '</span><b>' + MC.esc(b.TEN) + '</b>'
                + (b.DUOCTRALAI == 0 ? ' <span class="gs-mo" style="font-size:12px">· không cho trả lại</span>' : '') + '</span>'
                + '<span style="display:flex;gap:6px">' + (b.LUATNGUOINHAN !== 'NGUOIGUICHON' ? '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho" data-nn="' + MC.esc(b.ID) + '"><i class="fa fa-user-plus"></i> Người nhận</button>' : '')
                + '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho" data-sua="' + MC.esc(b.ID) + '" aria-label="Sửa bước"><i class="fa fa-pencil"></i></button>'
                + '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho" data-xoa="' + MC.esc(b.ID) + '" aria-label="Xóa bước"><i class="fa fa-trash-o"></i></button></span></div>'
                + '<div class="mc-nn-hang">' + nnHtml + '</div></div>';
        }).join('') + (l.TENHANHDONG ? '<div class="gs-mo" style="font-size:13px"><i class="fa fa-flag-checkered"></i> Duyệt xong bước cuối → tự động: <b>' + MC.esc(l.TENHANHDONG) + '</b></div>' : '')
            : '<div class="gs-trong" style="padding:24px"><i class="fa fa-random"></i><b>Chưa có bước xử lý</b>Loại đề nghị cần ít nhất 1 bước mới gửi được.</div>');

        var truong = MC.mang(me.tt.rsTruong);
        var tenKieu = { TEXT: 'Một dòng', TEXTAREA: 'Nhiều dòng', SO: 'Số', NGAY: 'Ngày', CHON: 'Chọn' };
        $("#tblMCH_Truong tbody").html(truong.length ? truong.map(function (t, i) {
            return '<tr><td class="so">' + MC.esc(t.THUTU) + '</td><td class="mc-so">' + MC.esc(t.MA) + '</td><td><b>' + MC.esc(t.TEN) + '</b></td><td>' + MC.esc(tenKieu[t.KIEU] || t.KIEU) + '</td>'
                + '<td>' + MC.esc(t.KIEU === 'CHON' ? t.GIATRICHON : t.GOIY) + '</td><td class="so">' + (t.BATBUOC == 1 ? '<i class="fa fa-check" style="color:#15803d"></i>' : '') + '</td>'
                + '<td style="white-space:nowrap;text-align:right"><button type="button" class="gs-nut gs-nut-phu gs-nut-nho" data-sua="' + i + '" aria-label="Sửa"><i class="fa fa-pencil"></i></button> '
                + '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho" data-xoa="' + i + '" aria-label="Xóa"><i class="fa fa-trash-o"></i></button></td></tr>';
        }).join('') : '<tr><td colspan="7" class="gs-mo" style="text-align:center;padding:20px">Không có trường riêng — người gửi chỉ nhập nội dung tự do.</td></tr>');
    },
    moTruong: function (t) {
        var me = this;
        me.truongId = t ? t.ID : '';
        $("#lblMCH_TruongTen").text(t ? 'Sửa trường thông tin' : 'Thêm trường thông tin');
        $("#txtMCH_TTen").val(t ? t.TEN : ''); $("#txtMCH_TMa").val(t ? t.MA : '');
        $("#dropMCH_TKieu").val(t ? (t.KIEU || 'TEXT') : 'TEXT').trigger("change");
        $("#txtMCH_TChon").val(t ? (t.GIATRICHON || '') : ''); $("#txtMCH_TGoiY").val(t ? (t.GOIY || '') : '');
        $("#txtMCH_TThuTu").val(t ? (t.THUTU === null || t.THUTU === undefined ? '' : t.THUTU) : MC.mang(me.tt.rsTruong).length + 1);
        $("#chkMCH_TBatBuoc").prop("checked", t ? t.BATBUOC == 1 : false);
        MC.moModal($("#modalMCH_Truong"));
    },
    moBuoc: function (b) {
        var me = this;
        me.buocId = b ? b.ID : '';
        $("#lblMCH_BuocTen").text(b ? 'Sửa bước xử lý' : 'Thêm bước xử lý');
        $("#txtMCH_BTen").val(b ? b.TEN : '');
        $("#txtMCH_BThuTu").val(b ? b.THUTU : MC.mang(me.tt.rsBuoc).length + 1);
        $("#dropMCH_BLuat").val(b ? (b.LUATNGUOINHAN || 'CAUHINH') : 'CAUHINH');
        $("#chkMCH_BTraLai").prop("checked", b ? b.DUOCTRALAI != 0 : true);
        MC.moModal($("#modalMCH_Buoc"));
    },
    moNguoiNhan: function (b) {
        var me = this;
        me.nnBuoc = b; me.nnNguoi = {};
        $("#lblMCH_NNPhu").text('Bước: ' + b.TEN);
        $("#txtMCH_NNTim").val(''); $("#zoneMCH_NNKQ").hide().html('');
        me.genNNChon();
        me.napDanhMuc(function () {
            $("#dropMCH_NNDonVi, #dropMCH_NNVaiTro").val([]);
            if ($.fn.select2) {
                ["dropMCH_NNDonVi", "dropMCH_NNVaiTro"].forEach(function (id) {
                    var $s = $("#" + id);
                    if ($s.hasClass("select2-hidden-accessible")) $s.trigger("change");
                    else { try { $s.select2({ width: '100%', dropdownParent: $("#modalMCH_NguoiNhan"), placeholder: 'Chọn…' }); } catch (e) { } }
                });
            }
            MC.moModal($("#modalMCH_NguoiNhan"));
        });
    },
    genNNChon: function () {
        var me = this;
        $("#zoneMCH_NNChon").html(Object.keys(me.nnNguoi).map(function (id) {
            var u = me.nnNguoi[id];
            return '<span class="mc-chon-nguoi"><i class="fa fa-user"></i> ' + MC.esc(u.HOTEN + ' (' + u.TAIKHOAN + ')') + ' <button type="button" data-bo="' + MC.esc(id) + '" aria-label="Bỏ">×</button></span>';
        }).join(''));
    }
};
