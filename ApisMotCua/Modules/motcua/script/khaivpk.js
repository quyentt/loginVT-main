/*----------------------------------------------
--Author: AICreate
--Date of created: 17/12/2026
--Note: Khai tai khoan Van phong khoa (VPK) nhan phuc khao theo khoa / bo mon (UTT).
--  API XLHV_AICreate_PhucKhaoVPK_MH (AICREATE_PK_VPK): LayDSDonVi, LayDSNguoiNhan, TimNguoiDung, ThemNguoiNhan, XoaNguoiNhan.
----------------------------------------------*/
function KhaiVPK() { };
KhaiVPK.prototype = {
    ds: [],
    locKpi: '',

    init: function () {
        var me = this;
        PKV.css();
        $("#txtKV_Loc, #dropKV_Loc").on("input change", function () { me.ve(); });
        $("#pkvKhaiVPK").on("click", ".pkv-kpi>div", function () { $("#dropKV_Loc").val(this.getAttribute("data-loc") || ""); me.ve(); });
        $("#btnKV_Tai").click(function () { me.tai(); });
        $("#btnKV_Excel").click(function () {
            PKV.xuatExcel('VPK_NhanPhucKhao', 'VĂN PHÒNG KHOA NHẬN PHÚC KHẢO', ['Ngày xuất: ' + PKV.ngayVN(PKV.ngayISO())], $("#tblKV"));
        });
        $("#tblKV").on("click", "button[data-sua]", function () {
            var id = this.getAttribute("data-sua");
            me.moSua(me.ds.filter(function (d) { return d.ID === id; })[0]);
        });
        me.tai();
    },

    tai: function () {
        var me = this;
        $("#tblKV tbody").html('<tr><td colspan="5" class="pkv-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        PKV.goi('LayDSDonVi', { 'strTuKhoa': '' }, function (d) { me.ds = PKV.mang(d); me.ve(); },
            function (e) { $("#tblKV tbody").html('<tr><td colspan="5" class="pkv-trong" style="color:#b91c1c">' + PKV.esc(e) + '</td></tr>'); });
    },

    ve: function () {
        var me = this, q = PKV.kd($("#txtKV_Loc").val()), loc = $("#dropKV_Loc").val() || '';
        $("#lblKV_Tong").text(me.ds.length);
        $("#lblKV_Da").text(me.ds.filter(function (d) { return +d.SOVPK > 0; }).length);
        $("#lblKV_Chua").text(me.ds.filter(function (d) { return !(+d.SOVPK > 0); }).length);
        $("#pkvKhaiVPK .pkv-kpi>div").each(function () { $(this).toggleClass("dang", (this.getAttribute("data-loc") || "") === loc); });
        var a = me.ds.filter(function (d) {
            if (loc === 'DA' && !(+d.SOVPK > 0)) return false;
            if (loc === 'CHUA' && +d.SOVPK > 0) return false;
            return !q || PKV.kd(d.TEN + ' ' + (d.MA || '') + ' ' + (d.CHA_TEN || '') + ' ' + (d.DSVPK || '')).indexOf(q) >= 0;
        });
        if (!a.length) { $("#tblKV tbody").html('<tr><td colspan="5" class="pkv-trong">Không có đơn vị phù hợp</td></tr>'); return; }
        $("#tblKV tbody").html(a.map(function (d, i) {
            var laKhoa = +d.SOCON > 0;
            return '<tr><td>' + (i + 1) + '</td><td>' + (laKhoa ? '<i class="fa fa-university" style="color:#4338ca"></i> <b>' : '') + PKV.esc(d.TEN) + (laKhoa ? '</b>' : '')
                + (d.MA ? '<div class="pkv-phu">' + PKV.esc(d.MA) + '</div>' : '') + '</td>'
                + '<td>' + PKV.esc(d.CHA_TEN || '') + '</td>'
                + '<td>' + (+d.SOVPK > 0 ? PKV.esc(d.DSVPK) : '<span class="pkv-nhan pkv-xam">Chưa khai' + (laKhoa ? '' : ' — dùng VPK của khoa') + '</span>') + '</td>'
                + '<td class="pkv-khongxuat"><button type="button" class="pkv-nut pkv-nut-nho" data-sua="' + PKV.esc(d.ID) + '"><i class="fa fa-user-plus"></i> Khai VPK</button></td></tr>';
        }).join(''));
    },

    moSua: function (dv) {
        var me = this;
        if (!dv) return;
        var $m = PKV.modal('pkvModal2', '<i class="fa fa-user-plus" style="color:#2563eb"></i> VPK nhận phúc khảo',
            '<div class="pkv-tt" style="display:block"><b>' + PKV.esc(dv.TEN) + '</b>' + (dv.CHA_TEN ? ' <span class="pkv-phu">— ' + PKV.esc(dv.CHA_TEN) + '</span>' : '') + '</div>'
            + '<div class="pkv-o"><label>Tài khoản đang nhận</label><div id="zoneKV_Dang" class="pkv-phu"><i class="fa fa-spinner fa-spin"></i></div></div>'
            + '<div class="pkv-o"><label for="txtKV_Tim">Thêm cán bộ (gõ tài khoản hoặc họ tên, tối thiểu 2 ký tự)</label><input type="search" id="txtKV_Tim" autocomplete="off" placeholder="Ví dụ: KVVP3009 hoặc Nguyễn Văn…" />'
            + '<div id="zoneKV_KQ" style="max-height:240px;overflow:auto;margin-top:6px"></div></div>',
            '<button type="button" class="pkv-nut" data-dismiss="modal" data-bs-dismiss="modal">Đóng</button>');
        var daDoi = false;
        var taiDang = function () {
            PKV.goi('LayDSNguoiNhan', { 'strDonVi_Id': dv.ID }, function (d) {
                var a = PKV.mang(d);
                $m.find('#zoneKV_Dang').html(a.length ? a.map(function (x) {
                    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #f1f5f9;color:#1f2937">'
                        + '<span><i class="fa fa-user"></i> <b>' + PKV.esc(x.TAIKHOAN) + '</b> — ' + PKV.esc(x.HOTEN) + (x.EMAIL ? ' <span class="pkv-phu">' + PKV.esc(x.EMAIL) + '</span>' : '') + '</span>'
                        + '<button type="button" class="pkv-nut pkv-nut-nho pkv-nut-do" data-xoa="' + PKV.esc(x.ID) + '" aria-label="Gỡ ' + PKV.esc(x.TAIKHOAN) + '"><i class="fa fa-times"></i> Gỡ</button></div>';
                }).join('') : '<span class="pkv-nhan pkv-xam">Chưa có</span>');
            });
        };
        var tg = null;
        $m.on('input', '#txtKV_Tim', function () {
            var q = $.trim(this.value);
            clearTimeout(tg);
            if (q.length < 2) { $m.find('#zoneKV_KQ').html(''); return; }
            tg = setTimeout(function () {
                $m.find('#zoneKV_KQ').html('<div class="pkv-phu"><i class="fa fa-spinner fa-spin"></i> Đang tìm…</div>');
                PKV.goi('TimNguoiDung', { 'strTuKhoa': q }, function (d) {
                    var a = PKV.mang(d);
                    $m.find('#zoneKV_KQ').html(a.length ? a.map(function (u) {
                        return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border:1px solid #eef2f7;border-radius:8px;margin-bottom:4px">'
                            + '<span><b>' + PKV.esc(u.TAIKHOAN) + '</b> — ' + PKV.esc(u.HOTEN) + (u.DONVI_TEN ? '<div class="pkv-phu">' + PKV.esc(u.DONVI_TEN) + '</div>' : '') + '</span>'
                            + '<button type="button" class="pkv-nut pkv-nut-nho pkv-nut-chinh" data-them="' + PKV.esc(u.ID) + '"><i class="fa fa-plus"></i> Thêm</button></div>';
                    }).join('') : '<div class="pkv-phu">Không tìm thấy cán bộ</div>');
                });
            }, 300);
        });
        $m.on('click', 'button[data-them]', function () {
            var $b = $(this).prop('disabled', true);
            PKV.goi('ThemNguoiNhan', { 'strDonVi_Id': dv.ID, 'strDSNguoiDung_Id': this.getAttribute('data-them') }, function () {
                daDoi = true; $b.html('<i class="fa fa-check"></i> Đã thêm'); taiDang();
            }, function (e) { PKV.bao(e, 'w'); $b.prop('disabled', false); });
        });
        $m.on('click', 'button[data-xoa]', function () {
            var $b = $(this).prop('disabled', true);
            PKV.goi('XoaNguoiNhan', { 'strId': this.getAttribute('data-xoa') }, function () { daDoi = true; taiDang(); },
                function (e) { PKV.bao(e, 'w'); $b.prop('disabled', false); });
        });
        $m.on('hidden.bs.modal', function () { if (daDoi) me.tai(); });
        taiDang();
        setTimeout(function () { $m.find('#txtKV_Tim').focus(); }, 300);
    }
};
