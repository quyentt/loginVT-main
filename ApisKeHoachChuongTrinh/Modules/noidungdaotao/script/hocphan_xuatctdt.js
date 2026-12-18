/*
18/12/2026 (UTT): nút "Xuất HP thuộc CTĐT đang học" ở màn Học phần (KHCT.NDDT.HOCPHAN)
- AICREATE_HOCPHAN_BOMON.LayDSHocPhanCTDTDangHoc, API D_AICreate_HocPhanBoMon_MH (dll riêng Apis.AICreate.HocPhanBoMon trong quanlydiemapi)
- File Excel: 2 cột đầu MaHocPhan, BoMon đúng mẫu import IMPORTWITHPROC_HPBOMON (Import → 2. Cập nhật bộ môn quản lý học phần)
*/
var HocPhanXuatCTDT = {
    ACT: ["D_AICreate_HocPhanBoMon_MH/DSA4BRIJLiIRKSAvAhUFFQUgLyYJLiIP", "AICREATE_HOCPHAN_BOMON.LayDSHocPhanCTDTDangHoc"],
    init: function () {
        var me = this;
        $(document).off("click.hpxct").on("click.hpxct", "#btnHP_XuatCTDT", function (e) { e.preventDefault(); me.xuat(this); });
    },
    xuat: function (btn) {
        var me = this, $b = $(btn), cu = $b.html();
        $b.prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang xuất...');
        var obj = { action: me.ACT[0], func: me.ACT[1], iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId };
        edu.system.makeRequest({
            success: function (data) {
                $b.prop("disabled", false).html(cu);
                if (!data || !data.Success) { edu.system.alert(me.loi(data && data.Message)); return; }
                var ds = data.Data || [];
                if (!ds.length) { edu.system.alert("Không có học phần nào."); return; }
                me.taiExcel(ds);
            },
            error: function (er) {
                $b.prop("disabled", false).html(cu);
                edu.system.alert("Không gọi được API" + (er && er.status ? " (lỗi " + er.status + ")" : ""));
            },
            type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
        }, false, false, false, null);
    },
    loi: function (s) {
        s = String(s || "Lỗi không xác định");
        if (/khong co quyen/i.test(s)) return "Bạn không có quyền chức năng Học phần.";
        return s;
    },
    taiExcel: function (ds) {
        var me = this;
        var cot = [["MaHocPhan", "MAHOCPHAN", 1], ["BoMon", "BOMON", 1], ["Tên học phần", "TENHOCPHAN", 1], ["Số TC", "SOTC"],
            ["Mã bộ môn hiện tại", "MABOMON", 1], ["Đơn vị cấp trên", "DONVICAPTREN", 1], ["Số CTĐT có SV đang học", "SOCTDT"], ["Số SV đang học (các CTĐT đó)", "SOSVDANGHOC"]];
        var h = '<table border="1"><tr>' + cot.map(function (c, j) {
            return '<th style="background:' + (j < 2 ? '#ffe699' : '#e2efda') + ';">' + me.e(c[0]) + '</th>';
        }).join("") + '</tr>';
        ds.forEach(function (r) {
            h += '<tr>' + cot.map(function (c) {
                return '<td' + (c[2] ? ' style="mso-number-format:\'\\@\';"' : '') + '>' + me.e(r[c[1]]) + '</td>';
            }).join("") + '</tr>';
        });
        h += '</table>';
        var blob = new Blob(["\ufeff<html><head><meta charset='utf-8'></head><body>" + h + "</body></html>"], { type: "application/vnd.ms-excel;charset=utf-8" });
        var d = new Date(), p = function (x) { return (x < 10 ? "0" : "") + x; };
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "HocPhan_CTDT_DangHoc_" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + ".xls";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    },
    e: function (s) { return (s === null || s === undefined) ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
};
HocPhanXuatCTDT.init();
