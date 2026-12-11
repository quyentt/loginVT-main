/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Thong ke ket qua giam sat thi + khao sat SV theo phong (PKG_THI_GIAMSAT.LayThongKeGiamSat)
----------------------------------------------*/
function GSThongKe() { };
GSThongKe.prototype = {
    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        if (edu.system.pickerdate) edu.system.pickerdate();
        GSThi.hienPhamVi("gsThongKe");
        GSThi.loadDotThi("dropTK_DotThi", function (dt) {
            var dang = (dt || []).find(function (x) { return x.DANGDIENRA == 1; });
            if (dang) { $("#dropTK_DotThi").val(dang.ID); me.getThongKe(); }
        });
        $("#btnTK_Xem").click(function () { me.getThongKe(); });
        GSThi.ganMenu("btnTK_Excel", "menuTK_Excel", function (strChon) { me.xuatExcel(strChon); });
    },

    bd: {},
    dsTK: null,

    xuatExcel: function (strChon) {
        var me = this;
        var ds = [
            { id: 'tblTK_Phong', ten: 'Chi tiết theo phòng thi' },
            { id: 'tblTK_ViPham', ten: 'Cán bộ coi thi vi phạm' },
            { id: 'tblTK_ViPhamSV', ten: 'Sinh viên vi phạm quy chế' },
            { id: 'tblTK_CauHoi', ten: 'Kết quả khảo sát sinh viên' },
            { id: 'tblTK_TinhTrang', ten: 'Tình trạng phòng thi (theo biên bản)' }
        ];
        if (strChon !== 'all') ds = ds.filter(function (b) { return b.id === strChon; });
        var tt = [];
        var strDot = $("#dropTK_DotThi").val() ? $("#dropTK_DotThi option:selected").text() : '';
        if (strDot) tt.push('Đợt thi: ' + strDot);
        var strTu = $.trim($("#txtTK_TuNgay").val()), strDen = $.trim($("#txtTK_DenNgay").val());
        if (strTu || strDen) tt.push('Thời gian: ' + (strTu || '…') + ' – ' + (strDen || '…'));
        tt.push('Tổng: ' + $("#lblTK_Phong").text() + ' phòng · ' + $("#lblTK_BatThuong").text() + ' phòng bất thường · '
            + $("#lblTK_ViPham").text() + ' lượt vi phạm CBCT · ' + $("#lblTK_ViPhamSV").text() + ' lượt SV vi phạm · SV trả lời/được chọn ' + $("#lblTK_KhaoSat").text() + ' · ' + $("#lblTK_CanhBao").text() + ' phòng cần xem lại');
        tt.push('Ngày xuất: ' + GSThi.homNay());
        GSThi.xuatChuan({
            tieuDe: strChon === 'all' ? 'BÁO CÁO TỔNG HỢP GIÁM SÁT THI' : ds[0].ten.toUpperCase(),
            thongTin: tt,
            bang: ds,
            // Noi dung y kien SV chen ngay duoi dong cau hoi tu luan (cot Y kien chi la so luong)
            chen: { tblTK_CauHoi: function (o) { return me.dongYKien(o[0]); } }
        });
    },

    /*------------------------------------------
    --Discription: Bieu do (Chart.js 2.x nap san o indexi.aspx)
    -------------------------------------------*/
    ve: function (strKey, strCanvas, coDuLieu, config) {
        var me = this;
        if (me.bd[strKey]) { me.bd[strKey].destroy(); me.bd[strKey] = null; }
        var $k = $("#" + strCanvas).closest(".gs-bd-khung");
        $k.toggleClass("trong", !coDuLieu);
        if (!coDuLieu || typeof Chart === "undefined") return;
        config.options = $.extend(true, {
            responsive: true, maintainAspectRatio: false, animation: { duration: 500 },
            legend: { labels: { fontFamily: 'inherit', fontColor: '#374151', boxWidth: 12, padding: 14 } },
            tooltips: { backgroundColor: '#111827', titleFontStyle: '600', xPadding: 10, yPadding: 8, cornerRadius: 8 }
        }, config.options || {});
        me.bd[strKey] = new Chart(document.getElementById(strCanvas).getContext("2d"), config);
    },

    veTinhTrang: function (dt) {
        var mauDo = ['#dc2626', '#ea580c', '#d97706', '#be123c', '#f97316', '#9f1239', '#b45309'], iDo = 0;
        var tong = dt.reduce(function (s, e) { return s + (e.SOLUONG || 0); }, 0);
        var bt = dt.filter(function (e) { return e.BINHTHUONG == 1; }).reduce(function (s, e) { return s + (e.SOLUONG || 0); }, 0);
        $("#lblTKBD_TinhTrang").text(tong ? (Math.round(100 * bt / tong) + '% bình thường · ' + tong + ' biên bản') : '');
        this.ve('tt', 'cvTK_TinhTrang', tong > 0, {
            type: 'doughnut',
            data: {
                labels: dt.map(function (e) { return e.TEN; }),
                datasets: [{ data: dt.map(function (e) { return e.SOLUONG; }), borderWidth: 2, borderColor: '#fff',
                    backgroundColor: dt.map(function (e) { return e.BINHTHUONG == 1 ? '#16a34a' : mauDo[(iDo++) % mauDo.length]; }) }]
            },
            options: { cutoutPercentage: 62, legend: { position: 'right' },
                tooltips: { callbacks: { label: function (it, d) { var v = d.datasets[0].data[it.index]; return d.labels[it.index] + ': ' + v + ' (' + Math.round(100 * v / tong) + '%)'; } } } }
        });
    },

    veTheoNgay: function (dt) {
        var nhom = {};
        dt.forEach(function (e) {
            var k = e.NGAYTHI || '?';
            if (!nhom[k]) nhom[k] = { phong: 0, bt: 0, cb: 0 };
            nhom[k].phong++;
            if (e.SOBATTHUONG > 0 || e.SOVIPHAM > 0 || e.SOVIPHAMSV > 0) nhom[k].bt++;
            if (e.CANHBAO == 1) nhom[k].cb++;
        });
        var khoa = function (s) { var p = (s || '').split('/'); return p.length === 3 ? p[2] + p[1] + p[0] : s; };
        var ngay = Object.keys(nhom).sort(function (a, b) { return khoa(a) < khoa(b) ? -1 : 1; });
        var nhan = ngay.map(function (s) { return s.length === 10 ? s.substring(0, 5) : s; });
        var o = function (ten, mau, k) { return { label: ten, backgroundColor: mau, borderWidth: 0, data: ngay.map(function (d) { return nhom[d][k]; }) }; };
        this.ve('ngay', 'cvTK_Ngay', ngay.length > 0, {
            type: 'bar',
            data: { labels: nhan, datasets: [o('Phòng giám sát', '#93b4f5', 'phong'), o('Phòng bất thường', '#dc2626', 'bt'), o('Cần xem lại', '#f59e0b', 'cb')] },
            options: {
                legend: { position: 'bottom' },
                tooltips: { mode: 'index', intersect: false, callbacks: { title: function (it) { return 'Ngày ' + ngay[it[0].index]; } } },
                scales: {
                    xAxes: [{ gridLines: { display: false }, barPercentage: 0.8, categoryPercentage: 0.7 }],
                    yAxes: [{ ticks: { beginAtZero: true, precision: 0, callback: function (v) { return Math.floor(v) === v ? v : ''; } }, gridLines: { color: '#eef1f5', zeroLineColor: '#e4e8ef' } }]
                }
            }
        });
    },

    veCauHoi: function (dt) {
        var ds = dt.filter(function (e) { return e.LOAICAUHOI == 1; });
        var bt = ds.map(function (e) { return e.BATTHUONGKHICO == 1 ? (e.SOCO || 0) : (e.SOKHONG || 0); });
        var tot = ds.map(function (e) { return e.BATTHUONGKHICO == 1 ? (e.SOKHONG || 0) : (e.SOCO || 0); });
        var coDL = ds.some(function (e) { return (e.SOCO || 0) + (e.SOKHONG || 0) > 0; });
        var ngan = function (s) { s = s || ''; return s.length > 38 ? s.substring(0, 36) + '…' : s; };
        this.ve('ch', 'cvTK_CauHoi', coDL, {
            type: 'horizontalBar',
            data: {
                labels: ds.map(function (e, i) { return (i + 1) + '. ' + ngan(e.TEN); }),
                datasets: [{ label: 'Bình thường', backgroundColor: '#16a34a', data: tot }, { label: 'Báo bất thường', backgroundColor: '#dc2626', data: bt }]
            },
            options: {
                legend: { position: 'bottom' },
                tooltips: { mode: 'index', intersect: false, callbacks: { title: function (it) { return ds[it[0].index].TEN; } } },
                scales: {
                    xAxes: [{ stacked: true, ticks: { beginAtZero: true, callback: function (v) { return Math.floor(v) === v ? v : ''; } }, gridLines: { color: '#eef1f5' } }],
                    yAxes: [{ stacked: true, gridLines: { display: false }, barPercentage: 0.7 }]
                }
            }
        });
    },

    veViPham: function (dt) {
        var nhom = {};
        dt.forEach(function (e) { var k = e.LOAIVIPHAM_TEN || 'Khác'; nhom[k] = (nhom[k] || 0) + (e.SOLAN || 0); });
        var loai = Object.keys(nhom).sort(function (a, b) { return nhom[b] - nhom[a]; });
        this.ve('vp', 'cvTK_ViPham', loai.length > 0, {
            type: 'horizontalBar',
            data: { labels: loai, datasets: [{ label: 'Số lượt', backgroundColor: '#f97316', data: loai.map(function (k) { return nhom[k]; }) }] },
            options: {
                legend: { display: false },
                scales: {
                    xAxes: [{ ticks: { beginAtZero: true, callback: function (v) { return Math.floor(v) === v ? v : ''; } }, gridLines: { color: '#eef1f5' } }],
                    yAxes: [{ gridLines: { display: false }, barPercentage: 0.6 }]
                }
            }
        });
    },

    getThongKe: function () {
        var me = this;
        var strTu = $.trim($("#txtTK_TuNgay").val()), strDen = $.trim($("#txtTK_DenNgay").val());
        if (!GSThi.ngayHopLe(strTu) || !GSThi.ngayHopLe(strDen)) { edu.system.alert("Ngày phải có dạng dd/mm/yyyy."); return; }
        // "Tat ca dot thi" + khong chon ngay = lay toan bo bien ban (gui moc ngay som de qua kiem tra cua package)
        var objLoc = {
            'strThi_DotThi_Id': $("#dropTK_DotThi").val(),
            'strTuNgay': (!$("#dropTK_DotThi").val() && !strTu) ? '01/01/2000' : strTu,
            'strDenNgay': strDen
        };
        GSThi.goi('LayThongKeGiamSat', objLoc, function (ds) {
            me.genTinhTrang(ds.rsTinhTrang || []);
            me.genCauHoi(ds.rsCauHoi || []);
            me.genViPham(ds.rsViPham || []);
            me.genPhong(ds.rsPhong || []);
            me.veTinhTrang(ds.rsTinhTrang || []);
            me.veTheoNgay(ds.rsPhong || []);
            me.veCauHoi(ds.rsCauHoi || []);
            me.veViPham(ds.rsViPham || []);
            me.dtPhong = ds.rsPhong || [];
            me.goiYLoc(me.dtPhong.length);
            me.getViPhamSV(objLoc);
            me.getYKien(objLoc);
        });
    },

    /*------------------------------------------
    --Discription: Noi dung y kien sinh vien (cau hoi tu luan) — lay tu bao cao khao sat (rsYKien)
    -------------------------------------------*/
    getYKien: function (objLoc) {
        var me = this;
        $("#tblTK_YKien tbody").html('<tr><td colspan="4"><div class="gs-trong-nho">Đang tải ý kiến...</div></td></tr>');
        GSThi.goi('LayBaoCaoKhaoSat', objLoc, function (ds) {
            me.genYKien((ds && ds.rsYKien) || []);
        }, function (err) {
            me.genYKien([]);
            edu.system.alert(GSThi.loi(err), "w");
        });
    },

    dsYKien: [],

    // Cac dong xuat Excel cho 1 cau hoi: "   1. <y kien> (phong · ca · ngay)"
    dongYKien: function (strCauHoi) {
        var chuan = function (x) { return $.trim(String(x || '').replace(/\s+/g, ' ')).toLowerCase(); };
        var k = chuan($('<div>').html(strCauHoi).text());
        return this.dsYKien.filter(function (y) { return chuan(y.CAUHOI) === k; }).map(function (y, i) {
            var noi = [y.TENPHONGHOC, y.TENCATHI, y.NGAYTHI].filter(Boolean).join(' · ');
            return ['&nbsp;&nbsp;&nbsp;' + (i + 1) + '. ' + GSThi.esc($.trim(y.YKIEN).replace(/\s+/g, ' ')) + (noi ? ' (' + GSThi.esc(noi) + ')' : ''), '', '', '', '', ''];
        });
    },

    genYKien: function (dt) {
        this.dsYKien = dt.filter(function (y) { return $.trim(y.YKIEN || ''); });
        var html = dt.filter(function (y) { return $.trim(y.YKIEN || ''); }).map(function (y, i) {
            return '<tr><td class="so">' + (i + 1) + '</td><td>' + GSThi.esc(y.CAUHOI || '') + '</td><td style="white-space:pre-wrap">' + GSThi.esc(y.YKIEN) + '</td>'
                + '<td>' + GSThi.esc([y.TENPHONGHOC, y.TENCATHI, y.NGAYTHI].filter(Boolean).join(' · ')) + '</td></tr>';
        }).join('');
        $("#tblTK_YKien tbody").html(html || '<tr><td colspan="4"><div class="gs-trong-nho">Không có ý kiến.</div></td></tr>');
    },

    goiYLoc: function (iSo) {
        var z = $("#zoneTK_GoiY");
        if (iSo > 0) { z.hide(); return; }
        var strDot = $("#dropTK_DotThi").val() ? $("#dropTK_DotThi option:selected").text() : '';
        var strTu = $.trim($("#txtTK_TuNgay").val()), strDen = $.trim($("#txtTK_DenNgay").val());
        var s = [];
        if (strDot) s.push('đợt <b>' + GSThi.esc(strDot) + '</b>');
        if (strTu || strDen) s.push('thời gian <b>' + GSThi.esc((strTu || '…') + ' – ' + (strDen || '…')) + '</b>');
        z.html('<i class="fa fa-info-circle"></i> Không có biên bản giám sát / khảo sát nào ' + (s.length ? 'trong ' + s.join(', ') : 'trên hệ thống')
            + '. Biên bản được tính theo <b>đợt thi của phòng thi</b> — thử chọn <b>-- Tất cả đợt thi --</b> và để trống ngày để xem toàn bộ.').show();
    },

    getViPhamSV: function (objLoc) {
        var me = this;
        GSThi.goi('LayThongKeViPhamSV', objLoc, function (dt) {
            dt = dt || [];
            me.genViPhamSV(dt);
            me.veViPhamSV(dt);
            me.veVPNgay(me.dtPhong || [], dt);
        }, function (err) {
            me.genViPhamSV([]);
            me.veViPhamSV([]);
            me.veVPNgay(me.dtPhong || [], []);
            edu.system.alert(GSThi.loi(err), "w");
        });
    },

    genViPhamSV: function (dt) {
        var dsSV = {};
        var html = dt.map(function (e, i) {
            dsSV[e.QLSV_NGUOIHOC_ID] = 1;
            return '<tr><td class="so">' + (i + 1) + '</td><td>' + GSThi.esc(e.MASINHVIEN || '') + '</td><td><b>' + GSThi.esc(e.HOTEN || '') + '</b></td>'
                + '<td><span class="gs-nhan n-do">' + GSThi.esc(e.LOAIVIPHAM_TEN || '') + '</span></td><td>' + GSThi.esc(e.MOTA || '') + '</td>'
                + '<td>' + GSThi.esc(e.NGAYTHI || '') + '</td><td>' + GSThi.esc(e.TENCATHI || '') + '</td><td>' + GSThi.esc(e.TENPHONGHOC || '') + '</td>'
                + '<td>' + GSThi.esc(e.TENHOCPHAN || '') + (e.MAHOCPHAN ? ' <span class="gs-mo">(' + GSThi.esc(e.MAHOCPHAN) + ')</span>' : '') + '</td>'
                + '<td>' + GSThi.esc(e.CANBOGIAMSAT_TEN || '') + '</td></tr>';
        }).join('');
        var iSV = Object.keys(dsSV).length;
        $("#tblTK_ViPhamSV tbody").html(html || '<tr><td colspan="10"><div class="gs-trong-nho"><i class="fa fa-check"></i> Không có sinh viên vi phạm.</div></td></tr>');
        $("#lblTK_ViPhamSV").text(dt.length);
        $("#lblTK_SoSVVP").text(dt.length ? '(' + iSV + ' SV)' : '');
        $("#lblTK_ViPhamSVPhu").text(dt.length ? dt.length + ' lượt · ' + iSV + ' sinh viên' : '');
    },

    veViPhamSV: function (dt) {
        var nhom = {};
        dt.forEach(function (e) { var k = e.LOAIVIPHAM_TEN || 'Khác'; nhom[k] = (nhom[k] || 0) + 1; });
        var loai = Object.keys(nhom).sort(function (a, b) { return nhom[b] - nhom[a]; });
        this.ve('vpsv', 'cvTK_ViPhamSV', loai.length > 0, {
            type: 'horizontalBar',
            data: { labels: loai, datasets: [{ label: 'Số lượt', backgroundColor: '#dc2626', data: loai.map(function (k) { return nhom[k]; }) }] },
            options: {
                legend: { display: false },
                scales: {
                    xAxes: [{ ticks: { beginAtZero: true, callback: function (v) { return Math.floor(v) === v ? v : ''; } }, gridLines: { color: '#eef1f5' } }],
                    yAxes: [{ gridLines: { display: false }, barPercentage: 0.6 }]
                }
            }
        });
    },

    veVPNgay: function (dtPhong, dtSV) {
        var nhom = {};
        var lay = function (k) { if (!nhom[k]) nhom[k] = { cb: 0, sv: 0 }; return nhom[k]; };
        dtPhong.forEach(function (e) { if (e.SOVIPHAM > 0) lay(e.NGAYTHI || '?').cb += e.SOVIPHAM; });
        dtSV.forEach(function (e) { lay(e.NGAYTHI || '?').sv++; });
        var khoa = function (s) { var p = (s || '').split('/'); return p.length === 3 ? p[2] + p[1] + p[0] : s; };
        var ngay = Object.keys(nhom).sort(function (a, b) { return khoa(a) < khoa(b) ? -1 : 1; });
        var o = function (ten, mau, k) { return { label: ten, backgroundColor: mau, borderWidth: 0, data: ngay.map(function (d) { return nhom[d][k]; }) }; };
        this.ve('vpngay', 'cvTK_VPNgay', ngay.length > 0, {
            type: 'bar',
            data: { labels: ngay.map(function (s) { return s.length === 10 ? s.substring(0, 5) : s; }), datasets: [o('Vi phạm CBCT', '#f97316', 'cb'), o('Sinh viên vi phạm', '#dc2626', 'sv')] },
            options: {
                legend: { position: 'bottom' },
                tooltips: { mode: 'index', intersect: false, callbacks: { title: function (it) { return 'Ngày ' + ngay[it[0].index]; } } },
                scales: {
                    xAxes: [{ gridLines: { display: false }, barPercentage: 0.8, categoryPercentage: 0.6 }],
                    yAxes: [{ ticks: { beginAtZero: true, callback: function (v) { return Math.floor(v) === v ? v : ''; } }, gridLines: { color: '#eef1f5', zeroLineColor: '#e4e8ef' } }]
                }
            }
        });
    },

    genTinhTrang: function (dt) {
        var max = Math.max.apply(null, dt.map(function (e) { return e.SOLUONG; }).concat([1]));
        var html = dt.map(function (e) {
            return '<tr><td>' + GSThi.esc(e.TEN) + '</td><td class="so">' + e.SOLUONG + '</td>'
                + '<td class="gs-khongxuat"><div class="gs-thanh-ngang ' + (e.BINHTHUONG == 1 ? 'luc' : 'do') + '" style="width:' + Math.round(100 * e.SOLUONG / max) + '%"></div></td></tr>';
        }).join('');
        $("#tblTK_TinhTrang tbody").html(html || '<tr><td colspan="3"><div class="gs-trong-nho">Chưa có biên bản.</div></td></tr>');
    },

    genCauHoi: function (dt) {
        var html = dt.map(function (e) {
            var co = '', khong = '';
            if (e.LOAICAUHOI == 1) {
                var tong = (e.SOCO || 0) + (e.SOKHONG || 0);
                var pt = function (x) { return tong ? ' <span class="gs-mo">(' + Math.round(100 * x / tong) + '%)</span>' : ''; };
                co = (e.SOCO || 0) + pt(e.SOCO || 0);
                khong = (e.SOKHONG || 0) + pt(e.SOKHONG || 0);
                if (e.BATTHUONGKHICO == 1 && e.SOCO > 0) co = '<b style="color:#c62828">' + co + '</b>';
            }
            return '<tr><td>' + GSThi.esc(e.TEN) + '</td><td class="so">' + (e.SOTRALOI || 0) + '</td>'
                + '<td class="so">' + co + '</td><td class="so">' + khong + '</td>'
                + '<td class="so">' + (e.LOAICAUHOI == 2 && e.DIEMTB != null ? e.DIEMTB + '/5' : '') + '</td>'
                + '<td class="so">' + (e.LOAICAUHOI == 3 ? (e.SOYKIEN || 0) : '') + '</td></tr>';
        }).join('');
        $("#tblTK_CauHoi tbody").html(html || '<tr><td colspan="6"><div class="gs-trong-nho">Chưa có câu hỏi.</div></td></tr>');
    },

    genViPham: function (dt) {
        var tong = 0;
        var html = dt.map(function (e, i) {
            tong += e.SOLAN || 0;
            return '<tr><td class="so">' + (i + 1) + '</td><td>' + GSThi.esc(e.CANBOCOITHI_TEN) + '</td><td>' + GSThi.esc(e.TAIKHOAN) + '</td>'
                + '<td>' + GSThi.esc(e.LOAIVIPHAM_TEN) + '</td><td class="so"><span class="gs-nhan n-cam">' + e.SOLAN + '</span></td><td>' + GSThi.esc(e.NOIVIPHAM) + '</td></tr>';
        }).join('');
        $("#tblTK_ViPham tbody").html(html || '<tr><td colspan="6"><div class="gs-trong-nho"><i class="fa fa-check"></i> Không có vi phạm.</div></td></tr>');
        $("#lblTK_ViPham").text(tong);
    },

    genPhong: function (dt) {
        var iBT = 0, iChon = 0, iTL = 0, iCB = 0;
        var html = dt.map(function (e, i) {
            if (e.SOBATTHUONG > 0 || e.SOVIPHAM > 0 || e.SOVIPHAMSV > 0) iBT++;
            iChon += e.SOSVKHAOSAT || 0; iTL += e.SOSVDATRALOI || 0;
            if (e.CANHBAO == 1) iCB++;
            return '<tr' + (e.CANHBAO == 1 ? ' class="gs-canhbao"' : '') + '><td class="so">' + (i + 1) + '</td>'
                + '<td>' + GSThi.esc(e.NGAYTHI) + '</td><td>' + GSThi.esc(e.TENCATHI || '') + '</td><td>' + GSThi.esc(e.TENPHONGHOC || '') + '</td>'
                + '<td>' + GSThi.esc(e.TENHOCPHAN || '') + '</td><td>' + GSThi.esc(e.CANBOCOITHI || '') + '</td>'
                + '<td class="so">' + (e.SOBIENBAN || 0) + '</td>'
                + '<td>' + (e.SOBATTHUONG > 0 ? '<span class="gs-nhan n-do">' + GSThi.esc(e.TINHTRANGPHONG) + '</span>' : GSThi.esc(e.TINHTRANGPHONG || '')) + '</td>'
                + '<td>' + GSThi.esc(e.VIPHAMCBCT || '') + '</td>'
                + '<td>' + GSThi.esc(e.VIPHAMSV || '') + '</td>'
                + '<td class="so">' + (e.SOSVKHAOSAT || 0) + '</td><td class="so">' + (e.SOSVDATRALOI || 0) + '</td>'
                + '<td class="so">' + (e.SOSVBAOBATTHUONG > 0 ? '<span class="gs-nhan n-do">' + e.SOSVBAOBATTHUONG + '</span>' : (e.SOSVBAOBATTHUONG || 0)) + '</td>'
                + '<td class="so">' + (e.DIEMTBDANHGIA != null ? e.DIEMTBDANHGIA : '') + '</td></tr>';
        }).join('');
        $("#tblTK_Phong tbody").html(html || '<tr><td colspan="14"><div class="gs-trong" style="border:0"><i class="fa fa-bar-chart"></i><b>Chưa có dữ liệu giám sát</b>Chọn đợt thi hoặc khoảng ngày rồi bấm Thống kê.</div></td></tr>');
        $("#lblTK_Phong").text(dt.length);
        $("#lblTK_BatThuong").text(iBT);
        $("#lblTK_KhaoSat").text(iTL + '/' + iChon);
        $("#barTK_KhaoSat").css("width", (iChon ? Math.round(100 * iTL / iChon) : 0) + '%');
        $("#lblTK_CanhBao").text(iCB);
    }
};
