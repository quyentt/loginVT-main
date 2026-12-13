/*----------------------------------------------
--Author: 
--Phone:
--Date of created: 29/06/2018
--Input:
--Output:
--Note: Lịch giảng nhiều phòng học
----------------------------------------------*/
function LichGiangNhieuPhong() { };
LichGiangNhieuPhong.prototype = {
    strNgayBatDau: '',
    strNgayKetThuc: '',
    dtLichHoc: [],
    dtPhongHoc: [],
    dtPhongHocFull: [],
    dtPhongHocOriginal: [], // Lưu bản gốc không bị filter
    dtToaNha: [],
    arrMauNen: ["#223771", "#d49f3a", "#ec4c00", "#5a7adb", "#3c5398"],
    arrLopHocPhanMau: [],
    iPageSize: 10, // Mỗi phòng cao ~260px (2 dòng module) → màn hình chỉ thấy ~3 phòng; tải 10, cuộn tới đâu tải thêm tới đó
    iCurrentPage: 1,
    isLoading: false,
    strSelectedBuilding: '',
    strSelectedRoomType: 'all', // Mặc định hiển thị tất cả loại phòng
    strEfficiencyMode: 'days', // Mặc định tính theo ngày sử dụng
    strNgayDangChon: '',

    // Giảm tải server: LayLichPhongHoc chỉ nhận 1 phòng/lần gọi → cache kết quả + giới hạn số request song song.
    // Đổi bộ lọc / cách tính hiệu suất / quay lại tuần đã xem thì dùng cache, không gọi lại API.
    iCacheTTL: 5 * 60 * 1000,   // Lịch hết hạn cache sau 5 phút
    iMaxConcurrent: 5,          // Tối đa 5 request LayLichPhongHoc cùng lúc
    objCacheLich: {},           // key: IdPhong|NgayBatDau|NgayKetThuc → { t, data }
    objCachePhong: {},          // key: ToaNha_Id ('' = tất cả) → danh sách phòng
    iLoadToken: 0,              // Tăng mỗi lượt tải → bỏ kết quả của lượt tải cũ (đổi tuần liên tục)
    bDaXemLich: false,          // false = đổi tuần/bộ lọc không tự tải (init bật true vì vào trang là tải luôn)
    iNextRow: 3,                // Dòng grid kế tiếp khi vẽ thêm phòng (mỗi phòng chiếm 2 dòng)
    ioCuon: null,               // IntersectionObserver theo dõi dòng "Cuộn xuống..." để tải thêm phòng

    // Đổi lịch ngay trên trang (giảng viên) — chỉ gọi API khi giảng viên bấm, mở trang không tải thêm gì
    objLichCuaToi: {},          // key: NgayBatDau|NgayKetThuc → lịch dạy của người đăng nhập (LayDSLichGiang)
    dtLopCuaToiDangChon: [],    // Các buổi dạy đang liệt kê trong modal chọn buổi
    objLopDoi: null,            // Buổi học đang yêu cầu đổi (bản ghi lịch cá nhân — đủ trường cho API đổi lịch)
    objDichDoi: null,           // Ô trống đích { IDPHONGHOC, TENPHONG, SUCCHUA, KIEUPHONG, NGAYHOC, TU, DEN }
    dtGiangVienThayDoi: [],     // rsGiangVien của lần khởi tạo đổi lịch
    bSangDoiLich: false,        // Đang chuyển từ modal chọn buổi sang modal đổi lịch (giữ tô ô đang chọn)
    strLoaiPhongDoi: '',        // Loại phòng hiện tại của buổi đang đổi (LT/TH) → chỉ cho đổi sang phòng cùng loại
    iTokenChiTiet: 0,           // Chống lệch khi bấm liên tiếp nhiều thẻ lịch
    objPhongDuocDoi: null,      // { ID phòng: 1 } — danh mục phòng được đổi lịch vào (rsDanhMucPhong); null = chưa biết → không lọc
    bPhongDuocDoiLoi: false,    // Nạp danh mục thất bại/rỗng → thôi không thử lại trong phiên

    // Lưới chọn thời gian mới của modal đổi lịch (kiểu TKB): ô xanh = các giảng viên của lớp rảnh đủ số tiết
    strTuanDoi: '',             // Thứ 2 của tuần đang hiện trên lưới (dd/MM/yyyy)
    arrNgayDoi: [],             // 7 ngày của tuần đang hiện { vn, iso, thu, d }
    objBanDoi: {},              // 'dd/MM/yyyy|tiết' → [{ gv, hp, tu, den }] lịch bận của giảng viên (trừ buổi đang đổi)
    arrGVKhongDoiChieu: [],     // Giảng viên chưa lấy/đối chiếu được lịch → ô xanh chỉ mang tính tham khảo
    iSoTietDoi: 3,              // Số tiết của buổi cần đổi
    iTokenLuoiDoi: 0,           // Bỏ kết quả lượt vẽ lưới cũ khi chuyển tuần liên tục
    iTokenKiemTra: 0,           // Bỏ kết quả "Kiểm tra trùng lịch" cũ khi đổi phòng/ngày liên tục
    dtPhongTrongDoi: null,      // Phòng trống đúng loại ở ngày/tiết đã chọn (trước khi lọc sức chứa); null = chưa tải
    strKhungPhongDoi: '',       // 'T4-6 ngày 31/12/2026' — dùng cho nhãn số phòng
    // Phòng máy / thực hành: cột loại phòng của BE vẫn là LT (kể cả "A6-605 (PC)", "B4-203 (TH)") nên chỉ nhận ra qua tên → coi là TH
    arrMauTenPhongMay: [/\(\s*PC\s*\)/i, /\(\s*TH\s*\)/i],

    // Lọc phòng trong modal đổi lịch: sĩ số lớp (mặc định = sức chứa tối thiểu) + tòa nhà
    iSiSoDoi: null,             // Sĩ số lớp đang đổi (TONGSOSV); null = chưa biết/không lấy được → không lọc sức chứa
    iTokenSiSoDoi: 0,           // Bỏ kết quả sĩ số của lượt mở modal cũ
    objSiSoLop: {},             // key: IdLopHocPhan → sĩ số (chỉ cache khi lấy được)
    bFormDoiSan: false,         // Form đổi lịch đã dựng xong (sĩ số về trước form thì chưa được vẽ lại ô chọn phòng)
    bXetPhongLuoi: false,       // Lặp lưới có truyền phòng không: false (mặc định) = chỉ xét thời gian; true = kiểm theo phòng đang chọn (ô "Kiểm cả theo phòng đang chọn")
    strToaNhaDoi: '',           // Tòa nhà đang lọc ở ô chọn phòng ('' = tất cả)
    objPhongToaNhaDoi: null,    // { ID phòng: 1 } của tòa đang lọc; null = không lọc / chưa lọc được

    // Ô xanh = đổi được: lặp hàm kiểm tra đổi lịch (KiemTraLichCanDoi) cho từng ô của 1 tuần đang xem (sếp 03/11/2026)
    iTokenKiemLuoi: 0,          // Bỏ kết quả lượt kiểm tra cũ khi đổi tuần/phòng/giảng viên hoặc đóng modal
    iMaxKiemO: 120,             // Chặn trên số ô kiểm tra mỗi lượt (tối đa 7 ngày × 15 tiết = 105)
    iLoiLienTiepToiDa: 3,       // Quá số lần lỗi liên tiếp này thì dừng, khỏi dồn thêm request vào máy chủ đang lỗi
    dtDanhMucGV: [],            // rsDanhMucGiangVien của lần khởi tạo đổi lịch (tra người dạy thay)

    // Module 3 tiết theo lịch xếp thường gặp. Sáng/Chiều mỗi buổi 2 module (trên/dưới), Tối 1 module.
    arrModule: [
        { tu: 1, den: 3, buoi: 'sang', tenBuoi: 'Sáng' },
        { tu: 4, den: 6, buoi: 'sang', tenBuoi: 'Sáng' },
        { tu: 7, den: 9, buoi: 'chieu', tenBuoi: 'Chiều' },
        { tu: 10, den: 12, buoi: 'chieu', tenBuoi: 'Chiều' },
        { tu: 13, den: 15, buoi: 'toi', tenBuoi: 'Tối' }
    ],
    // Icon Font Awesome Pro 6.4 duotone (assets/css/fontawesome-6.css) thay emoji — màu 2 lớp đặt ở CSS .session-icon.buoi-*
    arrBuoi: [
        { key: 'sang', ten: 'SÁNG', icon: 'fa-sun-bright', mau: '#FFF9E6' },
        { key: 'chieu', ten: 'CHIỀU', icon: 'fa-cloud-sun', mau: '#E6F3FF' },
        { key: 'toi', ten: 'TỐI', icon: 'fa-moon-stars', mau: '#F0E6FF' }
    ],

    // Helper function to clean HTML tags from text
    cleanHtmlTags: function(text) {
        if (!text) return '';
        return text
            .replace(/<br\s*\/?>/gi, ', ')  // Replace <br> with comma
            .replace(/,\s*,/g, ',')          // Remove double commas
            .replace(/^,\s*/, '')            // Remove leading comma
            .replace(/,\s*$/, '');           // Remove trailing comma
    },

    // Sức chứa phòng — LayDSPhongHoc chưa rõ tên cột nên dò theo danh sách key hay dùng,
    // fallback: số trong ngoặc cuối TEN (VD "A1-101(154)" → 154). Trả null nếu không xác định được.
    arrSucChuaKeys: ['SUCCHUAHOC', 'SUCCHUA', 'SUC_CHUA', 'SUCCHUA_HOC', 'SOCHOHOC', 'SOCHO', 'SOCHONGOI', 'SOLUONGCHO', 'SOLUONG'],
    getSucChua: function(room) {
        var me = this;
        for (var i = 0; i < me.arrSucChuaKeys.length; i++) {
            var v = room[me.arrSucChuaKeys[i]];
            if (v !== undefined && v !== null && v !== '' && !isNaN(v)) return parseInt(v, 10);
        }
        var m = /\((\d+)\)\s*$/.exec(room.TEN || '');
        return m ? parseInt(m[1], 10) : null;
    },

    // Tên phòng gọn: bỏ "(N)" sức chứa ở cuối TEN (đã hiện ở nhãn riêng)
    getTenPhong: function(room) {
        var ten = room.TEN || '';
        return this.getSucChua(room) !== null ? ten.replace(/\s*\(\d+\)\s*$/, '') : ten;
    },

    // Tên phòng + nhãn sức chứa. Nếu sức chứa lấy từ "(N)" cuối TEN thì bỏ phần đó khỏi tên cho gọn.
    genHtml_RoomName: function(room) {
        var me = this;
        var sucChua = me.getSucChua(room);
        var html = '<div style="font-weight: 600; margin-bottom: 3px;">' + me.getTenPhong(room) + '</div>';
        if (sucChua !== null) {
            html += '<div style="margin-bottom: 3px;">';
            html += '<span title="Sức chứa" style="display: inline-block; background: #fff3e0; color: #e65100; border: 1px solid #ffcc80; padding: 1px 6px; border-radius: 10px; font-size: 11px; font-weight: 600; white-space: nowrap;">';
            html += '<i class="fa-solid fa-users" style="margin-right: 4px;"></i>' + sucChua + ' chỗ</span>';
            html += '</div>';
        }
        return html;
    },

    // Phân loại buổi (sang/chieu/toi) — ưu tiên TIETBATDAU, fallback theo GIOBATDAU khi API không trả tiết
    getSession: function(event) {
        var tiet = event.TIETBATDAU;
        if (tiet) {
            if (tiet >= 1 && tiet <= 6) return 'sang';
            if (tiet >= 7 && tiet <= 12) return 'chieu';
            if (tiet >= 13 && tiet <= 15) return 'toi';
        }
        var gio = event.GIOBATDAU;
        if (gio != null) {
            if (gio < 13) return 'sang';
            if (gio < 19) return 'chieu';
            return 'toi';
        }
        return null;
    },

    // Ước lượng (tiết bắt đầu, tiết kết thúc) — fallback theo giờ khi API không trả TIETBATDAU/TIETKETTHUC.
    // Quy ước: mỗi tiết ~1 giờ, tiết 1 ~ 7h → sáng T1-6 (7h-12h), chiều T7-12 (13h-18h), tối T13-15 (19h-21h).
    getTietRange: function(event) {
        var batDau = event.TIETBATDAU;
        var ketThuc = event.TIETKETTHUC;
        var g;
        if (!batDau && event.GIOBATDAU != null) {
            g = event.GIOBATDAU;
            if (g < 13) batDau = Math.max(1, Math.min(6, g - 6));
            else if (g < 19) batDau = Math.max(7, Math.min(12, g - 6));
            else batDau = Math.max(13, Math.min(15, g - 6));
        }
        if (!ketThuc && event.GIOKETTHUC != null) {
            g = event.GIOKETTHUC;
            if (g <= 12) ketThuc = Math.max(1, Math.min(6, g - 6));
            else if (g <= 18) ketThuc = Math.max(7, Math.min(12, g - 6));
            else ketThuc = Math.max(13, Math.min(15, g - 6));
        }
        return { batDau: batDau, ketThuc: ketThuc };
    },

    // Kiểm tra ngày dd/MM/yyyy có phải Chủ nhật không
    isSunday: function(dateStr) {
        if (!dateStr) return false;
        var parts = dateStr.split('/');
        if (parts.length !== 3) return false;
        var d = new Date(parts[2], parts[1] - 1, parts[0]);
        return d.getDay() === 0;
    },

    // Calculate efficiency based on selected mode
    // Hiệu suất tính trên 6 ngày làm việc (T2-T7), bỏ Chủ nhật khỏi cả tử & mẫu
    calculateEfficiency: function(roomSchedules, arrDays) {
        var me = this;
        var mode = me.strEfficiencyMode;

        // Loại Chủ nhật khỏi mẫu số
        var workingDays = arrDays.filter(function(d) {
            return !me.isSunday(d.date);
        }).length;

        // Loại lịch rơi vào Chủ nhật khỏi tử số
        var validSchedules = roomSchedules.filter(function(s) {
            return !me.isSunday(s.NGAYHOC);
        });

        if (workingDays === 0) return 0;

        if (mode === 'days') {
            // Tính theo ngày: đếm số ngày có lịch
            var uniqueDays = {};
            validSchedules.forEach(function(schedule) {
                if (schedule.NGAYHOC) {
                    uniqueDays[schedule.NGAYHOC] = true;
                }
            });
            var usedDays = Object.keys(uniqueDays).length;
            return Math.round((usedDays / workingDays) * 100);
        }

        // Tính theo tiết học
        var totalUsedPeriods = 0;
        var totalPeriods = 0;

        // Xác định range tiết theo mode
        var periodRange = { min: 1, max: 15 };
        switch(mode) {
            case 'morning':
                periodRange = { min: 1, max: 6 };
                totalPeriods = workingDays * 6;
                break;
            case 'afternoon':
                periodRange = { min: 7, max: 12 };
                totalPeriods = workingDays * 6;
                break;
            case 'evening':
                periodRange = { min: 13, max: 15 };
                totalPeriods = workingDays * 3;
                break;
            case 'morning-afternoon':
                periodRange = { min: 1, max: 12 };
                totalPeriods = workingDays * 12;
                break;
            case 'afternoon-evening':
                periodRange = { min: 7, max: 15 };
                totalPeriods = workingDays * 9;
                break;
            case 'all-sessions':
            case 'periods':
            default:
                periodRange = { min: 1, max: 15 };
                totalPeriods = workingDays * 15;
                break;
        }

        // Đếm số tiết đã sử dụng trong range (fallback theo giờ nếu thiếu TIETBATDAU/TIETKETTHUC)
        validSchedules.forEach(function(schedule) {
            var range = me.getTietRange(schedule);
            if (range.batDau && range.ketThuc) {
                var start = Math.max(range.batDau, periodRange.min);
                var end = Math.min(range.ketThuc, periodRange.max);
                if (start <= end) {
                    totalUsedPeriods += (end - start + 1);
                }
            }
        });

        return totalPeriods > 0 ? Math.round((totalUsedPeriods / totalPeriods) * 100) : 0;
    },
    
    // Get efficiency label text based on mode
    getEfficiencyModeLabel: function() {
        var me = this;
        switch(me.strEfficiencyMode) {
            case 'days': return 'Theo ngày';
            case 'morning': return 'Buổi sáng';
            case 'afternoon': return 'Buổi chiều';
            case 'evening': return 'Buổi tối';
            case 'morning-afternoon': return 'Sáng + Chiều';
            case 'afternoon-evening': return 'Chiều + Tối';
            case 'all-sessions': return 'Cả 3 buổi';
            case 'periods':
            default: return 'Theo tiết';
        }
    },

    // Update statistics display
    updateStats: function(totalRooms, totalSchedules) {
        // Removed - no longer displaying stats
        // Removed - no longer displaying stats
        $("#totalRoomsDisplay").text(totalRooms + " phòng");
        $("#totalSchedulesDisplay").text(totalSchedules + " lịch");
    },

    // Update statistics with TOTAL count (not paginated count)
    updateStatsTotal: function() {
        // Removed - no longer displaying stats
        // Removed - no longer displaying stats

        var me = this;
        
        // Load tất cả lịch để tính tổng
        var loadedCount = 0;
        var allSchedules = [];
        
        me.dtPhongHocFull.forEach(function(room) {
            me.getList_LichPhongHoc(room.ID, me.strNgayBatDau, me.strNgayKetThuc, function(schedules) {
                allSchedules = allSchedules.concat(schedules);
                loadedCount++;
                
                // Khi đã load xong tất cả
                if (loadedCount === me.dtPhongHocFull.length) {
                    $("#totalRoomsDisplay").text(me.dtPhongHocFull.length + " phòng");
                    $("#totalSchedulesDisplay").text(allSchedules.length + " lịch");
                }
            });
        });
    },

    init: function () {
        var me = this;
        // Giao diện modal "Yêu cầu đổi lịch" dùng chung (doilich_modal.js) — phải nạp TRƯỚC khi gắn sự kiện / dùng #modal_doilich
        DoiLichModal.nap();
        // Cache riêng cho mỗi lần mở trang (không dùng object chung trên prototype)
        me.objCacheLich = {};
        me.objCachePhong = {};
        me.objDangTai = {};
        me.objLichCuaToi = {};
        me.objSiSoLop = {};
        me.objPhongDuocDoi = null;
        me.bPhongDuocDoiLoi = false;

        var date = new Date();
        var nMonth = date.getMonth() + 1;
        var nYear = date.getFullYear();

        $("#nam").attr("title", nYear);
        $("#nam").html(nYear);

        $("#thang").attr("title", nMonth);
        $("#thang").html("Tháng " + nMonth);
        me.genHtml_Month(0);

        // Mở trang: chọn sẵn tuần hiện tại (tự tải lịch ở cuối init)
        var elHomNay = $(".days .poiter.active")[0];
        if (elHomNay) me.chonTuan(elHomNay);
        // Muốn mở trang KHÔNG tự tải (chờ bấm Xem): bỏ comment dòng dưới + comment 2 dòng tự tải ở cuối init
        // me.genHtml_ChuaXem();

        // Calendar click event — chọn tuần; chỉ tự tải khi đã bấm Xem trước đó
        $(".days").delegate(".poiter", "click", function () {
            me.chonTuan(this);
            $("#zoneChonTuan").hide();
        });

        // Popup lịch tháng để chọn tuần (nằm trên thanh tuần của lưới)
        $("#btnChonTuan").click(function (e) {
            e.stopPropagation();
            $("#zoneChonTuan").toggle();
        });
        $(document).off("mousedown.lichgiangnhieuphong").on("mousedown.lichgiangnhieuphong", function (e) {
            if (!$(e.target).closest("#zoneChonTuan, #btnChonTuan").length) $("#zoneChonTuan").hide();
        });

        // Month navigation
        $("#btnPrevMonth").click(function () {
            me.genHtml_Month(-1);
        });
        $("#btnNextMonth").click(function () {
            me.genHtml_Month(1);
        });
        
        // Legacy support for old calendar
        $(".month").delegate(".prev", "click", function () {
            me.genHtml_Month(-1);
        });
        $(".month").delegate(".next", "click", function () {
            me.genHtml_Month(1);
        });

        // Week navigation buttons
        $("#btnPrevWeek").click(function () {
            me.navigateWeek(-7);
        });
        
        $("#btnNextWeek").click(function () {
            me.navigateWeek(7);
        });

        // Search button
        $("#btnSearch").click(function () {
            var arrMulti = $("#dropSearch_PhongHocMulti").val() || [];
            var hasFilter = $("#dropSearch_ToaNha").val() || arrMulti.length > 0
                || $("#txtSucChua_Tu").val() || $("#txtSucChua_Den").val();
            if (!hasFilter) {
                edu.system.alert("Vui lòng chọn tòa nhà, phòng học hoặc sức chứa");
                return;
            }
            if (!me.strNgayBatDau || !me.strNgayKetThuc) {
                edu.system.alert("Vui lòng chọn tuần trên lịch");
                return;
            }
            me.bDaXemLich = true;
            me.getList_TuanHienTai();
        });

        // View all button — reset bộ lọc bằng 'change.select2' (chỉ cập nhật giao diện select2,
        // không chạy handler change của trang) rồi tải đúng 1 lần
        $("#btnViewAll").click(function () {
            $("#dropSearch_ToaNha").val('').trigger('change.select2');
            $("#dropSearch_PhongHocMulti").val(null).trigger('change.select2');
            $("#txtSucChua_Tu, #txtSucChua_Den").val('');
            me.loadPhongHocByToaNha('');
            if (!me.strNgayBatDau || !me.strNgayKetThuc) {
                edu.system.alert("Vui lòng chọn tuần trên lịch");
                return;
            }
            me.bDaXemLich = true;
            me.getList_TuanHienTai();
        });

        // Building filter change
        $("#dropSearch_ToaNha").change(function () {
            var toaNhaId = $(this).val();

            // Đóng dropdown Select2
            $(this).select2('close');

            // Bỏ chọn phòng của tòa cũ NGAY (trước khi tải) — nếu không, lượt tải dưới vẫn lọc theo phòng tòa cũ
            $("#dropSearch_PhongHocMulti").val(null).trigger('change.select2');
            me.loadPhongHocByToaNha(toaNhaId);

            if (me.bDaXemLich) me.getList_TuanHienTai();
        });

        // Multi-room filter change — KHÔNG tự load, user bấm nút "Xem lịch phòng" để load
        $("#dropSearch_PhongHocMulti").change(function () {
            var selected = $(this).val() || [];
            console.log("Đã chọn", selected.length, "phòng (chờ bấm 'Xem lịch phòng')");
        });

        // Room type filter change
        $("#dropRoomType").change(function () {
            me.strSelectedRoomType = $(this).val();
            // Lọc lại trên danh sách phòng + lịch đã cache, chỉ gọi API cho phòng chưa tải
            if (me.bDaXemLich) me.getList_TuanHienTai();
        });

        // Sức chứa filter change
        $("#txtSucChua_Tu, #txtSucChua_Den").change(function () {
            if (me.bDaXemLich) me.getList_TuanHienTai();
        });

        // select2 4.0.3 khóa cuộn các khung cha khi mở dropdown và chỉ gỡ khóa ở khung ĐANG có thanh cuộn lúc đóng.
        // Chọn xong → lưới đổi thành "Đang tải..." (trang ngắn lại, hết thanh cuộn) → khóa không được gỡ → trang đứng im, không cuộn được.
        // → Tự gỡ khóa ở mọi khung cha mỗi khi một ô chọn của thẻ lọc đóng lại.
        $(".lgnp-filter-card").on("select2:close", "select", function () {
            $(this).parents().off("scroll.select2");
        });

        // Lọc "Phòng trống lúc" (ngày + khung tiết) — đổi khung tiết khi chưa chọn ngày thì không cần tải lại
        $("#dropLoc_ThuTrong, #dropLoc_TietTrong").each(function () {
            if ($(this).hasClass("select2-hidden-accessible")) $(this).select2("destroy");
            $(this).select2({ width: '100%', minimumResultsForSearch: Infinity });
        });
        // Dòng tóm tắt lọc phòng trống: đổi qua lại 1 ngày / cả tuần (vẽ lại từ dữ liệu đang có), bỏ lọc
        $("#zoneLocTrong").on("click", "#btnLocTrong_CaTuan", function () {
            me.bLocXemCaTuan = !me.bLocXemCaTuan;
            me.capNhatThanhLocTrong();
            if (me.dtPhongHoc.length > 0) me.genTable_ThongTin(me.dtLichHoc);
        });
        // Khoảng nhiều ngày: chỉ phòng trống đủ mọi ngày ↔ cả phòng trống một phần (dữ liệu đã cache, không gọi lại API)
        $("#zoneLocTrong").on("click", "#btnLocTrong_MotPhan", function () {
            me.bLocTrongMotPhan = !me.bLocTrongMotPhan;
            me.getList_TuanHienTai();
        });
        $("#zoneLocTrong").on("click", "#btnLocTrong_Bo", function () {
            $("#txtLoc_TuNgay, #txtLoc_DenNgay").val('');
            $("#dropLoc_ThuTrong").val('').trigger('change.select2');
            me.getList_TuanHienTai();
        });
        // Chọn thứ: có khoảng ngày → chỉ xét thứ đó trong khoảng; không nhập ngày → thứ đó của tuần đang xem
        $("#dropLoc_ThuTrong").change(function () {
            if (me.bDaXemLich) me.getList_TuanHienTai();
        });
        $("#txtLoc_TuNgay, #txtLoc_DenNgay").change(function () {
            var strTu = $("#txtLoc_TuNgay").val(), strDen = $("#txtLoc_DenNgay").val();
            // Chỉ nhập "Đến ngày" → coi là 1 ngày đó; Đến < Từ → kéo Đến về bằng Từ
            if (!strTu && strDen) { strTu = strDen; $("#txtLoc_TuNgay").val(strTu); }
            if (strTu && strDen && strDen < strTu) { strDen = strTu; $("#txtLoc_DenNgay").val(strDen); }
            if (!me.bDaXemLich) return;
            // Lọc đúng 1 ngày nằm ngoài tuần đang xem → nhảy sang tuần chứa ngày đó (chonTuan tự tải lại)
            var dTu = me.toDate(me.isoToVn(strTu)), dDau = me.toDate(me.strNgayBatDau), dCuoi = me.toDate(me.strNgayKetThuc);
            if (dTu && (!strDen || strDen === strTu) && dDau && dCuoi && (dTu < dDau || dTu > dCuoi)) {
                var strDauCu = me.strNgayBatDau;
                me.bGiuNgayLoc = true;
                me.navigateWeek(Math.round((dTu - dDau) / 86400000));
                me.bGiuNgayLoc = false;
                if (me.strNgayBatDau !== strDauCu) return;
            }
            me.getList_TuanHienTai();
        });
        $("#dropLoc_TietTrong").change(function () {
            if (!$("#txtLoc_TuNgay").val() && !$("#dropLoc_ThuTrong").val()) return;
            if (me.bDaXemLich) me.getList_TuanHienTai();
        });
        // Bảng phòng trống theo khoảng ngày: bấm ô Trống → đổi lịch vào đó (giống ô Trống trên lưới tuần)
        $("#scheduleGrid").delegate(".kn-o.is-free", "click", function () {
            me.chonOTrong($(this));
        });

        // Efficiency mode change — chỉ vẽ lại từ dữ liệu đang có, không gọi API
        $("#dropEfficiencyMode").change(function () {
            me.strEfficiencyMode = $(this).val();
            if (me.dtPhongHoc.length > 0) {
                me.genTable_ThongTin(me.dtLichHoc);
            }
        });

        // Export Excel button
        $("#btnExportExcel").click(function () {
            me.showExportModal();
        });
        
        // Event: Khi đóng modal xuất Excel, destroy Select2
        $("#modal_export_excel").on('hidden.bs.modal', function () {
            if ($("#exportCustomRoom").hasClass("select2-hidden-accessible")) {
                $("#exportCustomRoom").select2('destroy');
            }
        });

        // Export modal events
        $("#exportTimeRange").change(function () {
            var value = $(this).val();
            $("#customDateSection").hide();
            $("#customRangeSection").hide();
            
            if (value === "custom_date") {
                $("#customDateSection").show();
            } else if (value === "custom_range") {
                $("#customRangeSection").show();
            }
        });

        $("#exportRoomFilter").change(function () {
            var value = $(this).val();
            if (value === "custom") {
                $("#customRoomSection").show();
            } else {
                $("#customRoomSection").hide();
            }
        });

        $("#btnConfirmExport").click(function () {
            me.processExport();
        });

        // Modal xuất: bấm thẻ lựa chọn → gán giá trị vào select ẩn tương ứng (processExport vẫn đọc select như cũ)
        $("#modal_export_excel").delegate(".lgnp-opt", "click", function () {
            $("#" + $(this).data("for")).val($(this).data("value")).trigger("change");
        });
        $("#exportTimeRange, #exportRoomFilter, #exportFileFormat, #exportTemplateMode").change(function () {
            me.dongBoLuaChonXuat();
        });

        // Đổi lịch ngay trên trang: bấm ô Trống → chọn buổi dạy của mình → modal yêu cầu đổi lịch điền sẵn
        $("#scheduleGrid").delegate(".schedule-module.is-free:not(.khong-doi)", "click", function () {
            me.chonOTrong($(this));
        });
        $("#zoneDoi_DSLop").delegate(".lgnp-lop-item", "click", function () {
            var objLop = me.dtLopCuaToiDangChon[parseInt($(this).attr("data-idx"), 10)];
            var objDich = me.objDichDoi;
            me.bSangDoiLich = true;
            me.dongModal("modal_chon_lop_doi", function () {
                me.bSangDoiLich = false;
                me.moDoiLich(objLop, objDich);
            });
        });
        $("#modal_chon_lop_doi").on("hidden.bs.modal", function () {
            if (!me.bSangDoiLich) $("#scheduleGrid .o-dang-chon").removeClass("o-dang-chon");
        });
        // Sự kiện của modal "Yêu cầu đổi lịch" dùng chung (nút, lưới tuần, lọc phòng...) → bindDoiLich, để trang khác dùng lại được
        me.bindDoiLich();
        // Bấm thẻ lớp của chính mình → modal chi tiết có nút "Yêu cầu đổi lịch"
        $("#btnDetail_DoiLich").click(function () {
            var objLop = me.objLopDoi;
            me.dongModal("modal_detail", function () { me.moDoiLich(objLop, null); });
        });

        // Quy trình sếp muốn: chọn lớp học phần cần đổi TRƯỚC (nút trên đầu trang) → lưới chọn thời gian mới → danh sách phòng xếp được
        $("#btnDoiLichDay").click(function () {
            me.moChonLopDoi();
        });
        $("#txtDoi_TimLop").on("input", function () {
            me.locDSLopCuaToi();
        });


        // Modal chọn lớp đổi: bấm Tải lịch
        $("#btnDoi_TaiLich").click(function () {
            var strTu = me.isoToVn($("#txtDoi_TuNgay").val());
            var strDen = me.isoToVn($("#txtDoi_DenNgay").val()) || strTu;
            if (!strTu || !strDen || me.toDate(strTu) > me.toDate(strDen)) {
                edu.system.alert("Khoảng ngày xem lịch không hợp lệ.");
                return;
            }
            me.taiLichCuaToiChoModal(strTu, strDen);
        });
        $("#txtDoi_TuNgay, #txtDoi_DenNgay").on("change", function () {
            $(".btnDoi_Quick").removeClass("active");
        });
        // Modal chọn lớp đổi: nút chọn nhanh khoảng ngày theo tháng của ô đích
        $("#modal_chon_lop_doi").delegate(".btnDoi_Quick", "click", function () {
            var range = $(this).attr("data-range");
            $(".btnDoi_Quick").removeClass("active");
            $(this).addClass("active");
            var strTu = '', strDen = '';
            if (range === 'tuan_nay') {
                strTu = me.strNgayBatDau;
                strDen = me.strNgayKetThuc;
            } else if (range === 'thang_truoc' || range === 'thang_sau' || range === 'ca_hai') {
                var dDich = me.toDate(me.objDichDoi && me.objDichDoi.NGAYHOC);
                var iLech = range === 'thang_truoc' ? -1 : (range === 'thang_sau' ? 1 : 0);
                var dThang = dDich ? new Date(dDich.getFullYear(), dDich.getMonth() + iLech, 1) : new Date();
                var dDau = new Date(dThang.getFullYear(), dThang.getMonth(), 1);
                var dCuoi = new Date(dThang.getFullYear(), dThang.getMonth() + 1, 0);
                if (range === 'ca_hai') {
                    dCuoi = new Date(dThang.getFullYear(), dThang.getMonth() + 2, 0);
                }
                strTu = me.formatVnDate(dDau);
                strDen = me.formatVnDate(dCuoi);
            }
            if (strTu && strDen) {
                $("#txtDoi_TuNgay").val(me.vnToIso(strTu));
                $("#txtDoi_DenNgay").val(me.vnToIso(strDen));
                if (typeof dThang !== 'undefined') me.capNhatNhanNhanhDoiLich(dThang);
                me.taiLichCuaToiChoModal(strTu, strDen);
            }
        });

        // Schedule event click
        $("#scheduleGrid").delegate(".schedule-event", "click", function () {
            var $el = $(this);
            var eventId = $el.data('event-id');
            var roomId = $el.data('room-id');
            var date = $el.data('date');
            var lopHocPhan = $el.data('lophocphan');
            
            console.log("Click event:", { eventId: eventId, roomId: roomId, date: date, lopHocPhan: lopHocPhan });
            
            me.showScheduleDetail(eventId, roomId, date, lopHocPhan);
        });

        // Scroll event for lazy loading
        // Scroll event for pagination
        $(".schedule-grid-container").scroll(function () {
            if (me.isLoading) return;
            
            var container = $(this);
            var scrollTop = container.scrollTop();
            var scrollHeight = container[0].scrollHeight;
            var clientHeight = container.height();
            
            // Load more when scrolled to 80% of content
            if (scrollTop + clientHeight >= scrollHeight * 0.8) {
                me.loadMoreRooms();
            }
        });
        $("#scheduleGrid").delegate(".scroll-notice", "click", function () {
            me.loadMoreRooms();
        });

        // Bề ngang đổi (cửa sổ, thu/mở sidebar) → xét lại chế độ bung hết / khung cuộn riêng
        me.capNhatCheDoLuoi();
        var elKhung = $(".schedule-grid-container")[0];
        if (elKhung && typeof ResizeObserver !== 'undefined') {
            var iRongCu = 0;
            new ResizeObserver(function (arrEntry) {
                var iRong = Math.round(arrEntry[0].contentRect.width);
                if (iRong === iRongCu) return;
                iRongCu = iRong;
                window.requestAnimationFrame(function () { me.capNhatCheDoLuoi(); });
            }).observe(elKhung);
        }

        // Initialize
        me.getList_ToaNha();

        // Vào trang hiển thị luôn lịch tuần hiện tại của tất cả phòng (trang đầu iPageSize phòng, cuộn để tải thêm)
        me.bDaXemLich = true;
        me.getList_TuanHienTai();
    },

    // Gắn sự kiện cho modal "Yêu cầu đổi lịch" DÙNG CHUNG (#modal_doilich, giao diện ở doilich_modal.js).
    // Tách khỏi init để trang khác (VD Thời khóa biểu cá nhân — lichgiang.js) dùng lại đúng modal này mà không phải dựng lưới phòng của trang Lịch giảng đường (xem initDoiLichRieng).
    // Phải gọi SAU DoiLichModal.nap() (modal được tạo mới mỗi lần vào trang → sự kiện gắn ở đây gỡ theo modal khi sang trang khác).
    bindDoiLich: function () {
        var me = this;
        $("#modal_doilich").on("hidden.bs.modal", function () {
            $("#scheduleGrid .o-dang-chon").removeClass("o-dang-chon");
            me.iTokenKiemLuoi++; // đóng modal → dừng lặp kiểm tra các ô (không bắn thêm request)
        });
        $("#btnDL_KiemTra").click(function () {
            me.save_KiemTraTrungLich();
        });
        $("#btnDL_Gui").click(function () {
            me.save_DoiLich();
        });
        // Sửa ngày/tiết/phòng sau khi đã kiểm tra → kết quả kiểm tra cũ không còn đúng
        $("#txtDL_Ngay, #txtDL_TietBatDau, #txtDL_TietKetThuc, #dropDL_PhongHoc").on("change", function () {
            me.iTokenKiemTra++;
            $("#zoneDL_KetQua").hide();
        });
        // Đổi ngày/tiết mới → tìm lại phòng trống (chờ 400ms cho gõ xong, tránh gọi API mỗi phím)
        $("#txtDL_Ngay, #txtDL_TietBatDau, #txtDL_TietKetThuc").on("change input", function () {
            clearTimeout(me.tHenPhongTrong);
            me.tHenPhongTrong = setTimeout(function () { me.capNhatPhongTrong_DoiLich(); }, 400);
        });
        // Chọn phòng xong → tự kiểm tra trùng lịch giảng viên/sinh viên (khỏi phải bấm thêm nút)
        $("#dropDL_PhongHoc").on("change", function () {
            if (!$(this).val()) return;
            var t = me.getThayDoiDoiLich(); // chưa đổi gì (VD chọn lại đúng phòng hiện tại) thì khỏi kiểm tra
            if (!t.gv && !t.phong && !t.thoigian) return;
            clearTimeout(me.tHenKiemTra);
            me.tHenKiemTra = setTimeout(function () { me.save_KiemTraTrungLich(); }, 300);
        });
        // Dòng tóm tắt "Đang đổi: Giảng viên · Phòng · Thời gian" cập nhật theo mọi thay đổi (sửa tay hoặc chọn từ lưới)
        $("#txtDL_Ngay, #txtDL_TietBatDau, #txtDL_TietKetThuc, #dropDL_PhongHoc").on("change input", function () {
            me.capNhatTomTatDoi();
        });
        // Chỉ khi tick "Kiểm cả theo phòng đang chọn" thì ô xanh mới phụ thuộc phòng → đổi phòng thì vẽ lại lưới rồi lặp kiểm tra lại
        // (kết quả từng ô đã cache theo phòng). Mặc định (chỉ xét thời gian) đổi phòng KHÔNG làm lưới đổi.
        $("#dropDL_PhongHoc").on("change", function () {
            if (!me.bFormDoiSan || !me.bXetPhongLuoi || !$(this).val()) return;
            clearTimeout(me.tHenLuoiPhong);
            me.tHenLuoiPhong = setTimeout(function () { me.genHtml_LuoiDoi(); }, 300);
        });
        // Bật/tắt xét phòng khi tìm giờ đổi được (anh Tú 26/11: không truyền phòng = chỉ thời gian; truyền phòng = theo phòng đang chọn)
        $("#chkDL_XetPhongLuoi").on("change", function () {
            me.bXetPhongLuoi = $(this).prop("checked");
            if (me.bFormDoiSan) me.genHtml_LuoiDoi();
        });
        // Đổi giảng viên dạy thay → lịch bận của lưới phải theo người mới (vẽ lại, tự kiểm tra lại các ô)
        $("#zoneDL_GiangVien").on("change", "select", function () {
            me.iTokenKiemTra++;
            $("#zoneDL_KetQua").hide();
            me.capNhatTomTatDoi();
            me.veLuoiDoiLich();
        });
        // Có ô chưa kiểm tra được (lỗi kết nối) → kiểm tra lại: chỉ các ô lỗi bị gọi lại, ô đã có kết quả lấy từ cache
        $("#zoneDL_LuoiTienDo").on("click", "#btnDL_KiemLai", function () {
            me.genHtml_LuoiDoi();
        });
        // Lọc phòng theo sức chứa tối thiểu (để trống = lấy sĩ số lớp; tick "Bỏ qua SC" = không lọc sức chứa)
        $("#txtDL_SucChuaTu").on("input change", function () {
            me.veLaiComboPhongDoi();
        });
        $("#chkDL_BoQuaSC").on("change", function () {
            me.veLaiComboPhongDoi();
        });
        // Lọc phòng theo tòa nhà
        $("#dropDL_ToaNha").on("change", function () {
            me.locPhongTheoToaDoi($(this).val() || '');
        });
        // Lưới chọn thời gian mới (kiểu TKB): chuyển tuần, rê chuột xem trước khối tiết, bấm ô xanh để chọn ngày + tiết
        $("#btnDL_TuanTruoc").click(function () { me.chuyenTuanDoi(-7); });
        $("#btnDL_TuanSau").click(function () { me.chuyenTuanDoi(7); });
        $("#btnDL_TuanCu").click(function () { me.chuyenTuanDoi(0); });
        $("#txtDL_DenTuan").on("change", function () {
            var d = me.toDate(me.isoToVn(this.value));
            if (d) me.chuyenTuanDoi(0, d);
        });
        $("#zoneDL_LuoiBang").delegate(".dl-o", "mouseenter", function () { me.xemTruocKhoiDoi($(this)); });
        $("#zoneDL_LuoiBang").on("mouseleave", function () { $("#zoneDL_LuoiBang .xem-truoc").removeClass("xem-truoc ok loi"); });
        $("#zoneDL_LuoiBang").delegate(".dl-o", "click", function () { me.chonOLuoiDoi($(this)); });
        // Ngày/tiết sửa tay → lưới tô lại cho khớp (ngày ở tuần khác thì nhảy sang tuần đó)
        $("#txtDL_Ngay, #txtDL_TietBatDau, #txtDL_TietKetThuc").on("change", function () { me.dongBoOChonLuoi(true); });
    },

    // Chỉ dùng modal đổi lịch, KHÔNG dựng trang Lịch giảng đường (VD trang Thời khóa biểu cá nhân — lichgiang.js).
    // Nạp giao diện dùng chung + gắn sự kiện + nạp tòa nhà và toàn bộ phòng (cần cho nhãn sức chứa/loại phòng, lọc theo tòa), xong thì gọi fnXong.
    // Lỗi tải danh mục vẫn gọi fnXong (modal chạy tiếp, chỉ thiếu nhãn sức chứa/loại phòng như khi fail-open ở trang Lịch giảng đường).
    initDoiLichRieng: function (fnXong) {
        var me = this;
        me.objCacheLich = {};
        me.objCachePhong = {};
        me.objDangTai = {};
        me.objLichCuaToi = {};
        me.objSiSoLop = {};
        me.objPhongDuocDoi = null;
        me.bPhongDuocDoiLoi = false;
        DoiLichModal.nap();
        me.bindDoiLich();
        var iCon = 2;
        var fnMotXong = function () {
            if (--iCon === 0 && typeof fnXong === 'function') fnXong();
        };
        me.getList_ToaNha(fnMotXong, true);
        me.getDS_PhongHoc_Cache('', fnMotXong);
    },

    navigateWeek: function (days) {
        var me = this;
        if (!me.strNgayBatDau) return;
        
        var parts = me.strNgayBatDau.split('/');
        var currentDate = new Date(parts[2], parts[1] - 1, parts[0]);
        currentDate.setDate(currentDate.getDate() + days);
        
        // Find the Monday of the new week
        var dayOfWeek = currentDate.getDay();
        var diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        currentDate.setDate(currentDate.getDate() + diff);
        
        var newMonth = currentDate.getMonth() + 1;
        var newYear = currentDate.getFullYear();
        
        // Update calendar if month changed
        var currentMonth = parseInt($("#thang").attr("title"));
        var currentYear = parseInt($("#nam").attr("title"));
        
        if (newMonth !== currentMonth || newYear !== currentYear) {
            $("#thang").attr("title", newMonth);
            $("#thang").html("Tháng " + newMonth);
            $("#nam").attr("title", newYear);
            $("#nam").html(newYear);
            me.genHtml_Month(0);
        }

        // Chọn tuần mới (genHtml_Month vẽ đồng bộ nên tìm được ngay, không cần setTimeout)
        var targetElement = $(".days li.poiter[ngay='" + currentDate.getDate() + "']")[0];
        if (targetElement) me.chonTuan(targetElement);
    },

    // Chọn tuần theo 1 ô ngày trên lịch tháng. Chỉ tự tải khi người dùng đã bấm Xem ít nhất 1 lần.
    chonTuan: function (el) {
        var me = this;
        var $el = $(el);
        $(".days .active").removeClass("active");
        $el.addClass("active");
        var dDauCu = me.toDate(me.strNgayBatDau);
        me.strNgayBatDau = $el.attr('batdau');
        me.strNgayKetThuc = $el.attr('ketthuc');
        me.strNgayDangChon = $el.attr('title');
        $("#weekInfo").html("Tuần (" + me.strNgayBatDau + " - " + me.strNgayKetThuc + ")");
        me.danhDauTuanDangChon();
        //me.genCombo_NgayTrong(); // ô chọn ngày trong tuần đã thay bằng Từ ngày / Đến ngày
        // Đang lọc phòng trống mà chuyển tuần → dời Từ/Đến ngày theo đúng số ngày chuyển (giữ nguyên thứ)
        var dDauMoi = me.toDate(me.strNgayBatDau);
        if (dDauCu && dDauMoi && !me.bGiuNgayLoc) {
            var iLech = Math.round((dDauMoi - dDauCu) / 86400000);
            if (iLech) $("#txtLoc_TuNgay, #txtLoc_DenNgay").each(function () {
                var d = me.toDate(me.isoToVn(this.value));
                if (!d) return;
                d.setDate(d.getDate() + iLech);
                this.value = d.getFullYear() + '-' + me.returnTwo(d.getMonth() + 1) + '-' + me.returnTwo(d.getDate());
            });
        }
        if (me.bDaXemLich) me.getList_TuanHienTai();
    },

    // Tô cả hàng tuần đang chọn trên lịch tháng (so theo ngày, kể cả ngày của tháng trước/sau)
    danhDauTuanDangChon: function () {
        var me = this;
        var dBatDau = me.toDate(me.strNgayBatDau);
        var dKetThuc = me.toDate(me.strNgayKetThuc);
        $(".days li").each(function () {
            var d = me.toDate($(this).attr('title'));
            var bTrongTuan = d && dBatDau && dKetThuc && d >= dBatDau && d <= dKetThuc;
            $(this).toggleClass("week-selected", !!bTrongTuan);
        });
    },

    // dd/MM/yyyy → Date (null nếu sai định dạng)
    toDate: function (str) {
        var arr = (str || '').split('/');
        if (arr.length !== 3) return null;
        return new Date(arr[2], arr[1] - 1, arr[0]);
    },

    // Trạng thái ban đầu của lưới: chưa tải gì cho tới khi bấm Xem
    genHtml_ChuaXem: function () {
        var html = '<div class="schedule-empty">';
        html += '<i class="fa-solid fa-magnifying-glass"></i>';
        html += '<div>Chọn <b>tòa nhà</b>, <b>phòng học</b> hoặc <b>sức chứa</b> rồi bấm <b>Xem lịch phòng</b>';
        html += ' — hoặc bấm <b>Xem tất cả lịch phòng</b>.</div>';
        html += '</div>';
        $("#scheduleGrid").html(html);
    },

    getList_TuanHienTai: function () {
        var me = this;
        if (!me.strNgayBatDau || !me.strNgayKetThuc) return;

        // Mỗi lượt tải có token riêng: đổi tuần/bộ lọc liên tục thì kết quả lượt cũ bị bỏ qua
        var iToken = ++me.iLoadToken;
        me.iCurrentPage = 1;
        me.dtLichHoc = [];
        me.dtPhongHoc = [];
        me.dtPhongHocFull = [];
        me.arrLopHocPhanMau = [];
        me.isLoading = false;

        $("#scheduleGrid").html('<div class="schedule-empty"><i class="fas fa-spinner fa-spin text-primary"></i><div>Đang tải dữ liệu... <span id="lblTienDoTai"></span></div></div>');

        me.getList_PhongHoc(function() {
            if (iToken !== me.iLoadToken) return;
            me.capNhatThanhLocTrong();
            var o = me.objLocTrong;
            $("#scheduleGrid").removeClass("lgnp-khoang lgnp-1ngay");
            if (me.dtPhongHocFull.length === 0) {
                var strThongBao = 'Không có phòng học phù hợp bộ lọc';
                if (o && o.arrNgay.length > 1) strThongBao = 'Không có phòng nào trống ' + (me.bLocTrongMotPhan ? 'ngày nào' : 'đủ cả ' + o.arrNgay.length + ' ngày') + ' từ ' + o.arrNgay[0] + ' đến ' + o.arrNgay[o.arrNgay.length - 1] + ', tiết ' + o.TU + '-' + o.DEN + ' phù hợp bộ lọc';
                else if (o) strThongBao = 'Không có phòng trống ' + me.getThu(o.NGAYHOC) + ' ' + o.NGAYHOC + ' tiết ' + o.TU + '-' + o.DEN + ' phù hợp bộ lọc';
                $("#scheduleGrid").html('<div class="schedule-empty"><i class="fa-solid fa-door-closed"></i><div>' + strThongBao + '</div></div>');
                return;
            }

            if (me.strLoiLocTrong) edu.system.alert(me.strLoiLocTrong);

            // Lọc theo khoảng nhiều ngày → bảng phòng × ngày, vẽ thẳng từ kết quả phòng trống (không cần tải lịch từng phòng)
            if (o && o.bBang) {
                me.dtPhongHoc = me.dtPhongHocFull;
                me.genTable_KhoangNgay();
                return;
            }

            // Hiển thị trang đầu tiên (có phân trang)
            me.dtPhongHoc = me.dtPhongHocFull.slice(0, me.iPageSize);

            me.loadSchedulesForPage(me.dtPhongHoc, iToken, function() {
                me.genTable_ThongTin(me.dtLichHoc);
            });
        });
    },

    // Tải lịch nhiều phòng: dùng cache + tối đa iMaxConcurrent request cùng lúc (trước đây bắn 1 request/phòng cùng lúc).
    // fnConHieuLuc() trả false khi lượt tải đã bị thay bằng lượt mới → dừng, không gọi fnXong.
    taiLichNhieuPhong: function (rooms, strNgayBatDau, strNgayKetThuc, fnConHieuLuc, fnTienDo, fnXong) {
        var me = this;
        var dtKetQua = [];
        var iTiepTheo = 0;
        var iXong = 0;
        var iTong = rooms.length;
        if (iTong === 0) {
            fnXong(dtKetQua);
            return;
        }
        function chayTiep() {
            if (!fnConHieuLuc() || iTiepTheo >= iTong) return;
            var room = rooms[iTiepTheo++];
            me.getList_LichPhongHoc(room.ID, strNgayBatDau, strNgayKetThuc, function (dtLich) {
                if (!fnConHieuLuc()) return;
                dtKetQua = dtKetQua.concat(dtLich);
                iXong++;
                if (typeof fnTienDo === 'function') fnTienDo(iXong, iTong);
                if (iXong === iTong) fnXong(dtKetQua);
                else chayTiep();
            });
        }
        for (var i = 0; i < Math.min(me.iMaxConcurrent, iTong); i++) {
            chayTiep();
        }
    },

    loadSchedulesForPage: function (rooms, iToken, callback) {
        var me = this;
        me.taiLichNhieuPhong(rooms, me.strNgayBatDau, me.strNgayKetThuc,
            function () { return iToken === me.iLoadToken; },
            function (iXong, iTong) { $("#lblTienDoTai").text('(' + iXong + '/' + iTong + ' phòng)'); },
            function (dtLich) {
                me.dtLichHoc = me.dtLichHoc.concat(dtLich);
                if (typeof callback === 'function') callback();
            });
    },

    loadMoreRooms: function () {
        var me = this;

        if (me.isLoading) return;
        if (me.dtPhongHoc.length === 0 || me.dtPhongHoc.length >= me.dtPhongHocFull.length) return;

        me.isLoading = true;
        me.iCurrentPage++;
        var iToken = me.iLoadToken;

        var startIndex = (me.iCurrentPage - 1) * me.iPageSize;
        var endIndex = Math.min(startIndex + me.iPageSize, me.dtPhongHocFull.length);
        var newRooms = me.dtPhongHocFull.slice(startIndex, endIndex);

        $(".scroll-notice").html('<i class="fas fa-spinner fa-spin"></i> Đang tải thêm ' + newRooms.length + ' phòng... <span id="lblTienDoTai"></span>');

        me.loadSchedulesForPage(newRooms, iToken, function() {
            me.dtPhongHoc = me.dtPhongHoc.concat(newRooms);
            me.appendRoomsToGrid(newRooms);
            me.isLoading = false;
        });
    },

    appendRoomsToGrid: function (newRooms) {
        var me = this;
        if (me.objLocTrong && me.objLocTrong.bBang) return; // bảng khoảng ngày đã vẽ đủ mọi phòng
        var arrDays = me.getNgayHienThi();
        $(".scroll-notice").remove();
        $("#scheduleGrid").append(me.genHtml_DongPhong(newRooms, arrDays, me.dtLichHoc));
        me.genHtml_ThongBaoCuon();
        me.capNhatOKhongDuocDoi();
    },

    // Dòng "Cuộn xuống để xem thêm" khi còn phòng chưa vẽ (bấm vào cũng tải thêm)
    genHtml_ThongBaoCuon: function () {
        var me = this;
        var iConLai = me.dtPhongHocFull.length - me.dtPhongHoc.length;
        if (iConLai <= 0) return;
        $("#scheduleGrid").append('<div class="scroll-notice" style="grid-row: ' + me.iNextRow + ';"><i class="fas fa-arrow-down"></i> Cuộn xuống (hoặc bấm vào đây) để xem thêm ' + iConLai + ' phòng</div>');
        me.theoDoiThongBaoCuon();
    },

    // Tự tải thêm khi dòng "Cuộn xuống..." sắp lọt vào vùng nhìn thấy — chạy cả khi lưới cuộn theo trang (bung hết)
    // lẫn cuộn trong khung riêng (màn hẹp). Trình duyệt cũ không có IntersectionObserver thì vẫn còn bấm vào dòng đó.
    theoDoiThongBaoCuon: function () {
        var me = this;
        if (me.ioCuon) me.ioCuon.disconnect();
        var el = $("#scheduleGrid .scroll-notice")[0];
        if (!el || typeof IntersectionObserver === 'undefined') return;
        me.ioCuon = new IntersectionObserver(function (arrEntry) {
            if (arrEntry[0].isIntersecting) me.loadMoreRooms();
        }, { root: me.getScrollParent(el), rootMargin: '0px 0px 300px 0px' });
        me.ioCuon.observe(el);
    },

    // Phần tử cha gần nhất đang cuộn dọc (null = cả trang)
    getScrollParent: function (el) {
        var p = el.parentElement;
        while (p && p !== document.body && p !== document.documentElement) {
            var strOverflow = window.getComputedStyle(p).overflowY;
            if ((strOverflow === 'auto' || strOverflow === 'scroll') && p.scrollHeight > p.clientHeight) return p;
            p = p.parentElement;
        }
        return null;
    },

    // Lưới vừa bề ngang → bung hết chiều cao, cuộn theo trang (tiêu đề ngày/buổi vẫn dính trên cùng).
    // Không vừa (màn hẹp) → giữ khung cuộn riêng để còn thanh cuộn ngang + tiêu đề dính.
    capNhatCheDoLuoi: function () {
        var elGrid = document.getElementById('scheduleGrid');
        if (!elGrid) return;
        var $khung = $(elGrid).closest('.schedule-grid-container');
        $khung.addClass('lgnp-full');
        $khung.toggleClass('lgnp-full', elGrid.scrollWidth <= elGrid.clientWidth + 1);
    },

    getList_PhongHoc: function (callback) {
        var me = this;
        var strToaNha_Id = $("#dropSearch_ToaNha").val() || '';
        me.getDS_PhongHoc_Cache(strToaNha_Id, function (dtPhong) {
            // Lưu bản gốc (theo tòa nhà) rồi lọc theo phòng / loại phòng / sức chứa, sau đó lọc "Phòng trống lúc"
            me.dtPhongHocOriginal = dtPhong;
            me.locPhongTrong(me.locPhongHoc(dtPhong), function (dtKetQua) {
                me.dtPhongHocFull = dtKetQua;
                if (typeof callback === 'function') callback();
            });
        });
    },

    // Các ngày lưới sẽ vẽ: bình thường cả tuần; đang lọc "Phòng trống lúc" thì chỉ ngày đã chọn
    // (trừ khi người dùng bấm "Xem cả tuần" trên dòng tóm tắt).
    getNgayHienThi: function () {
        var me = this;
        var arrDays = me.getDaysInWeek(me.strNgayBatDau, me.strNgayKetThuc);
        var o = me.objLocTrong;
        if (!o || me.bLocXemCaTuan) return arrDays;
        var arrMotNgay = arrDays.filter(function (d) { return d.date === o.NGAYHOC; });
        return arrMotNgay.length ? arrMotNgay : arrDays;
    },

    // Dòng tóm tắt phía trên lưới khi đang lọc "Phòng trống lúc": số phòng trống + nút xem cả tuần / bỏ lọc
    capNhatThanhLocTrong: function () {
        var me = this;
        var o = me.objLocTrong;
        var $zone = $("#zoneLocTrong");
        if (!o) { me.bLocXemCaTuan = false; $zone.hide().html(''); return; }
        var bd = me.getGioTiet(o.TU, false), kt = me.getGioTiet(o.DEN, true);
        var fn2 = function (i) { return (i < 10 ? '0' : '') + i; };
        var strGio = bd && kt ? ' (' + fn2(bd.gio) + ':' + fn2(bd.phut) + ' - ' + fn2(kt.gio) + ':' + fn2(kt.phut) + ')' : '';
        var html = '';
        if (o.bBang) {
            // Khoảng nhiều ngày
            var iSoNgay = o.arrNgay.length;
            html = '<i class="fa-solid fa-door-open"></i><span><b>' + o.iTrongDu + ' phòng trống đủ cả ' + iSoNgay + ' ngày</b>';
            if (me.bLocTrongMotPhan) html += ' + ' + (me.dtPhongHocFull.length - o.iTrongDu) + ' phòng trống một phần';
            html += ' — ' + (o.strThu ? 'các ' + o.strThu + ' ' : '') + 'từ ' + me.getThu(o.arrNgay[0]) + ' ' + o.arrNgay[0] + ' đến ' + me.getThu(o.arrNgay[iSoNgay - 1]) + ' ' + o.arrNgay[iSoNgay - 1] + ', tiết ' + o.TU + '-' + o.DEN + strGio + '</span>';
            html += '<span class="lgnp-thanh-loc-nut">';
            html += '<button type="button" class="btn btn-xem" id="btnLocTrong_MotPhan">' + (me.bLocTrongMotPhan ? '<i class="fa-solid fa-check-double me-1"></i>Chỉ phòng trống đủ ' + iSoNgay + ' ngày' : '<i class="fa-solid fa-list me-1"></i>Hiện cả phòng trống một phần (' + o.iTrongMotPhan + ')') + '</button>';
            html += '<button type="button" class="btn btn-bo" id="btnLocTrong_Bo"><i class="fa-solid fa-xmark me-1"></i>Bỏ lọc</button>';
            html += '</span>';
            $zone.html(html).css('display', 'flex');
            return;
        }
        html = '<i class="fa-solid fa-door-open"></i>';
        html += '<span><b>' + me.dtPhongHocFull.length + ' phòng trống</b> ' + me.getThu(o.NGAYHOC) + ' ' + o.NGAYHOC + ', tiết ' + o.TU + '-' + o.DEN + strGio;
        html += me.bLocXemCaTuan ? '' : ' — đang chỉ hiện ngày này';
        html += '</span>';
        html += '<span class="lgnp-thanh-loc-nut">';
        html += '<button type="button" class="btn btn-xem" id="btnLocTrong_CaTuan">' + (me.bLocXemCaTuan ? '<i class="fa-solid fa-calendar-day me-1"></i>Chỉ xem ngày này' : '<i class="fa-solid fa-calendar-week me-1"></i>Xem cả tuần') + '</button>';
        html += '<button type="button" class="btn btn-bo" id="btnLocTrong_Bo"><i class="fa-solid fa-xmark me-1"></i>Bỏ lọc</button>';
        html += '</span>';
        $zone.html(html).css('display', 'flex');
    },

    // Danh sách ngày trong tuần đang xem cho ô "Phòng trống lúc" (giữ thứ đã chọn khi chuyển tuần)
    genCombo_NgayTrong: function () {
        var me = this;
        var $drop = $("#dropLoc_NgayTrong");
        var iThuCu = $drop[0] ? $drop[0].selectedIndex : 0;
        var html = '<option value="">Không lọc</option>';
        if (me.strNgayBatDau && me.strNgayKetThuc) {
            me.getDaysInWeek(me.strNgayBatDau, me.strNgayKetThuc).forEach(function (d) {
                html += '<option value="' + d.date + '">' + d.dayName + ' ' + d.dateStr + '</option>';
            });
        }
        $drop.html(html);
        if (iThuCu > 0 && $drop[0].options.length > iThuCu) $drop[0].selectedIndex = iThuCu;
        $drop.trigger('change.select2'); // cập nhật chữ hiển thị của select2, không tải lại lưới
    },

    // Lọc "Phòng trống" theo Từ ngày - Đến ngày + khung tiết. API TKB_CHUNG.LAYPHONGHOCTRONG nhận 1 ngày/lần gọi
    // → mỗi ngày 1 request (cache + tối đa iMaxConcurrent cùng lúc), tối đa iMaxNgayLoc ngày.
    // 1 ngày: giữ phòng trống ngày đó. Nhiều ngày: giữ phòng trống ĐỦ mọi ngày (bLocTrongMotPhan → cả phòng trống ≥ 1 ngày,
    // xếp phòng trống nhiều ngày lên trước). Không nhập Từ ngày → không lọc. API lỗi → giữ nguyên danh sách + báo lỗi.
    iMaxNgayLoc: 31,
    locPhongTrong: function (dtPhong, callback) {
        var me = this;
        var strTu = me.isoToVn($("#txtLoc_TuNgay").val());
        var strDen = me.isoToVn($("#txtLoc_DenNgay").val()) || strTu;
        me.objLocTrong = null;
        me.strLoiLocTrong = '';
        // Chọn thứ mà không nhập ngày → xét thứ đó trong tuần đang xem
        var strThu = $("#dropLoc_ThuTrong").val() || '';
        if (!strTu && strThu !== '') { strTu = me.strNgayBatDau; strDen = me.strNgayKetThuc; }
        var dTu = me.toDate(strTu), dDen = me.toDate(strDen);
        if (!strTu || !dTu || !dDen) { callback(dtPhong); return; }
        // Khoảng quá dài (gõ nhầm năm...) → chỉ xét 1 năm kể từ Từ ngày
        if ((dDen - dTu) / 86400000 > 366) {
            dDen = new Date(dTu.getFullYear(), dTu.getMonth(), dTu.getDate() + 366);
            strDen = me.returnTwo(dDen.getDate()) + '/' + me.returnTwo(dDen.getMonth() + 1) + '/' + dDen.getFullYear();
        }
        var arrNgay = me.getDaysInWeek(strTu, strDen).map(function (d) { return d.date; });
        if (arrNgay.length === 0) arrNgay = [strTu];
        if (strThu !== '') {
            arrNgay = arrNgay.filter(function (strNgay) { return String(me.toDate(strNgay).getDay()) === strThu; });
            if (arrNgay.length === 0) {
                me.strLoiLocTrong = 'Khoảng ngày đã chọn không có ' + $("#dropLoc_ThuTrong option:selected").text() + ' nào — chưa lọc phòng trống.';
                callback(dtPhong);
                return;
            }
        }
        if (arrNgay.length > me.iMaxNgayLoc) {
            arrNgay = arrNgay.slice(0, me.iMaxNgayLoc);
            me.strLoiLocTrong = 'Khoảng ngày lọc phòng trống tối đa ' + me.iMaxNgayLoc + ' ngày — đang tính tới ' + arrNgay[arrNgay.length - 1] + '.';
            if ($("#txtLoc_TuNgay").val()) $("#txtLoc_DenNgay").val(me.vnToIso(arrNgay[arrNgay.length - 1]));
        }
        var arrTiet = ($("#dropLoc_TietTrong").val() || '1-3').split('-');
        var iTu = parseInt(arrTiet[0], 10), iDen = parseInt(arrTiet[1], 10);
        // Loại phòng KHÔNG gửi BE (gửi 'LT'/'TH' nghi bị proc trả 0 phòng) — đã lọc ở FE trong locPhongHoc, 1 kết quả/ngày dùng chung mọi loại
        var strLoai = '';
        var o = me.objLocTrong = { NGAYHOC: arrNgay[0], arrNgay: arrNgay, strThu: strThu !== '' ? $("#dropLoc_ThuTrong option:selected").text() : '', TU: iTu, DEN: iDen, objTrong: {}, objSoNgay: {}, iTrongDu: 0, iTrongMotPhan: 0 };
        // Vẽ dạng bảng phòng × ngày khi lọc nhiều ngày, hoặc 1 ngày nằm ngoài tuần đang xem (lưới tuần không có ngày đó)
        var dNgayDau = me.toDate(arrNgay[0]);
        o.bBang = arrNgay.length > 1 || dNgayDau < me.toDate(me.strNgayBatDau) || dNgayDau > me.toDate(me.strNgayKetThuc);
        var iToken = me.iLoadToken;

        var iTiep = 0, iXong = 0, strLoi = '';
        var fnXongHet = function () {
            if (iToken !== me.iLoadToken) return;
            if (strLoi) {
                me.strLoiLocTrong = 'Chưa lọc được phòng trống — BE báo: ' + strLoi + '. Đang hiện tất cả phòng.';
                me.objLocTrong = null;
                callback(dtPhong);
                return;
            }
            var dtCo = [];
            dtPhong.forEach(function (p) {
                var iSo = 0;
                arrNgay.forEach(function (strNgay) { if (o.objTrong[strNgay][String(p.ID)]) iSo++; });
                o.objSoNgay[String(p.ID)] = iSo;
                if (iSo === arrNgay.length) o.iTrongDu++;
                else if (iSo > 0) o.iTrongMotPhan++;
                if (iSo === arrNgay.length || (iSo > 0 && me.bLocTrongMotPhan)) dtCo.push(p);
            });
            // Phòng trống nhiều ngày hơn lên trước; cùng số ngày giữ thứ tự danh mục
            if (me.bLocTrongMotPhan && arrNgay.length > 1) {
                dtCo = dtCo.map(function (p, i) { return { p: p, i: i }; })
                    .sort(function (a, b) { return (o.objSoNgay[String(b.p.ID)] - o.objSoNgay[String(a.p.ID)]) || (a.i - b.i); })
                    .map(function (x) { return x.p; });
            }
            callback(dtCo);
        };
        var fnChay = function () {
            if (iToken !== me.iLoadToken || iTiep >= arrNgay.length) return;
            var strNgay = arrNgay[iTiep++];
            me.getDS_PhongTrong(strNgay, iTu, iDen, strLoai, function (dtTrong, strLoiNgay) {
                var objNgay = o.objTrong[strNgay] = {};
                if (dtTrong) dtTrong.forEach(function (r) { objNgay[String(r.ID || r.IDPHONGHOC || r.TKB_PHONGHOC_ID)] = 1; });
                else if (!strLoi) strLoi = strLoiNgay || 'lỗi';
                iXong++;
                if (arrNgay.length > 1) $("#lblTienDoTai").text('(phòng trống ' + iXong + '/' + arrNgay.length + ' ngày)');
                if (iXong === arrNgay.length) fnXongHet();
                else fnChay();
            });
        };
        // Phòng trống ở đây là để đổi lịch vào → bỏ phòng không có trong danh mục phòng được đổi TRƯỚC khi đếm "N phòng trống"
        me.getPhongDuocDoi(function () {
            dtPhong = dtPhong.filter(function (p) { return me.isPhongDuocDoi(p.ID); });
            for (var i = 0; i < Math.min(me.iMaxConcurrent, arrNgay.length); i++) fnChay();
        });
    },

    // Phòng trống của 1 ngày + khung tiết (cache theo ngày|tiết|loại). callback(dt) hoặc callback(null, strLoi)
    getDS_PhongTrong: function (strNgay, iTu, iDen, strLoai, callback) {
        var me = this;
        var bd = me.getGioTiet(iTu, false), kt = me.getGioTiet(iDen, true);
        var strKey = 'T|' + strNgay + '|' + iTu + '|' + iDen + '|' + strLoai;
        var objCache = me.objCacheLich[strKey];
        if (objCache && (new Date().getTime() - objCache.t) < me.iCacheTTL) { callback(objCache.data); return; }

        me.goiMotLan(strKey, function (fnXong) {
            var obj_save = {
                'action': 'SV_TKB_Chung_MH/DQAYEQkODwYJDgIVEw4PBgPP',
                'func': 'TKB_CHUNG.LAYPHONGHOCTRONG',
                'iM': edu.system.iM,
                'strNgay': strNgay,
                'dGioBatDau': bd.gio,
                'dPhutBatDau': bd.phut,
                'dGioKetThuc': kt.gio,
                'dPhutKetThuc': kt.phut,
                'strKieuPhong': strLoai,
                'dSucChuaTu': null,     // sức chứa + tòa nhà đã lọc ở FE (locPhongHoc / LayDSPhongHoc)
                'dSucChuaDen': null,
                'dIdToaNha': null,
                'strIdLichBoQua': '',
            };
            edu.system.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        var dt = data.Data || [];
                        me.objCacheLich[strKey] = { t: new Date().getTime(), data: dt };
                        fnXong(dt);
                    } else {
                        console.error("LAYPHONGHOCTRONG lỗi:", data, "tham số:", obj_save);
                        fnXong(null, data.Message || 'BE trả Success=false, không có Message');
                    }
                },
                error: function (er) {
                    console.error("LAYPHONGHOCTRONG lỗi kết nối:", er, "tham số:", obj_save);
                    fnXong(null, 'lỗi kết nối' + (er && er.status ? ' HTTP ' + er.status : ''));
                },
                type: 'POST',
                action: obj_save.action,
                contentType: true,
                data: obj_save,
            }, false, false, false, null);
        }, callback);
    },

    // Bảng phòng trống theo khoảng ngày: mỗi phòng 1 dòng, mỗi ngày 1 cột (Trống / Có lịch ở khung tiết đang lọc).
    // Bấm ô Trống → đổi lịch vào phòng + ngày + tiết đó.
    genTable_KhoangNgay: function () {
        var me = this;
        var o = me.objLocTrong;
        var iSoNgay = o.arrNgay.length;
        var html = '<div class="kn-head kn-goc" style="grid-column: 1; grid-row: 1;">Phòng</div>';
        html += '<div class="kn-head" style="grid-column: 2; grid-row: 1;">Trống<small>tiết ' + o.TU + '-' + o.DEN + '</small></div>';
        o.arrNgay.forEach(function (strNgay, i) {
            var strThu = me.getThu(strNgay);
            html += '<div class="kn-head' + (strThu === 'CN' ? ' kn-cn' : '') + '" style="grid-column: ' + (3 + i) + '; grid-row: 1;">' + strThu + '<small>' + strNgay.substring(0, 5) + '</small></div>';
        });
        me.dtPhongHocFull.forEach(function (room, iPhong) {
            var iDong = iPhong + 2;
            var strId = String(room.ID);
            var iSucChua = me.getSucChua(room);
            var arrMoTa = [];
            if (iSucChua !== null) arrMoTa.push(iSucChua + ' chỗ');
            if (room.KIEUPHONG) arrMoTa.push(room.KIEUPHONG);
            var iSo = o.objSoNgay[strId] || 0;
            html += '<div class="kn-phong" style="grid-column: 1; grid-row: ' + iDong + ';">' + me.getTenPhong(room) + (arrMoTa.length ? '<small>' + arrMoTa.join(' · ') + '</small>' : '') + '</div>';
            html += '<div class="kn-dem' + (iSo === iSoNgay ? ' du' : '') + '" style="grid-column: 2; grid-row: ' + iDong + ';">' + iSo + '/' + iSoNgay + ' ngày</div>';
            o.arrNgay.forEach(function (strNgay, i) {
                var strViTri = ' style="grid-column: ' + (3 + i) + '; grid-row: ' + iDong + ';"';
                if (o.objTrong[strNgay][strId]) {
                    html += '<div class="kn-o is-free"' + strViTri + ' data-room-id="' + strId + '" data-date="' + strNgay + '" data-tu="' + o.TU + '" data-den="' + o.DEN
                        + '" title="Bấm để đổi lịch vào phòng này, ' + me.getThu(strNgay) + ' ' + strNgay + ' tiết ' + o.TU + '-' + o.DEN + '">Trống</div>';
                } else {
                    html += '<div class="kn-o is-busy"' + strViTri + ' title="Đã có lịch trong khung tiết ' + o.TU + '-' + o.DEN + '">Có lịch</div>';
                }
            });
        });
        $("#scheduleGrid").addClass("lgnp-khoang").css("--so-ngay", iSoNgay).html(html);
        me.capNhatCheDoLuoi();
    },

    // Danh sách phòng gần như không đổi trong phiên → cache theo tòa nhà, mỗi tòa chỉ gọi LayDSPhongHoc 1 lần
    getDS_PhongHoc_Cache: function (strToaNha_Id, callback) {
        var me = this;
        strToaNha_Id = strToaNha_Id || '';
        if (me.objCachePhong[strToaNha_Id]) {
            callback(me.objCachePhong[strToaNha_Id]);
            return;
        }
        me.goiMotLan('P|' + strToaNha_Id, function (fnXong) {
            var obj_save = {
                'action': 'NS_ThongTinCanBo_MH/DSA4BRIRKS4vJgkuIgPP',
                'func': 'pkg_congthongtincanbo.LayDSPhongHoc',
                'iM': edu.system.iM,
                'strNguoiThucHien_Id': edu.system.userId,
                'strTKB_ToaNha_Id': strToaNha_Id, // Tham số lọc theo tòa nhà ('' = tất cả)
            };
            edu.system.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        var dtPhong = data.Data || [];
                        me.objCachePhong[strToaNha_Id] = dtPhong;
                        if (dtPhong.length > 0) console.log("Các cột phòng học từ API:", Object.keys(dtPhong[0]));
                        fnXong(dtPhong);
                    } else {
                        console.error("API failed:", data.Message);
                        fnXong([]);
                    }
                },
                error: function (err) {
                    console.error("API error:", err);
                    fnXong([]);
                },
                type: 'POST',
                action: obj_save.action,
                contentType: true,
                data: obj_save,
            }, false, false, false, null);
        }, callback);
    },

    // Lọc danh sách phòng theo: phòng đã chọn (1 hoặc nhiều), loại phòng (KIEUPHONG), sức chứa (Từ - Đến)
    locPhongHoc: function (dtPhong) {
        var me = this;
        var arrPhongHoc_Ids = $("#dropSearch_PhongHocMulti").val() || [];
        var strLoaiPhong = (me.strSelectedRoomType || 'all').toUpperCase();
        var iSucChuaTu = parseInt($("#txtSucChua_Tu").val(), 10);
        var iSucChuaDen = parseInt($("#txtSucChua_Den").val(), 10);
        return dtPhong.filter(function (room) {
            if (arrPhongHoc_Ids.length > 0 && arrPhongHoc_Ids.indexOf(room.ID) === -1) return false;
            if (strLoaiPhong !== 'ALL' && (room.KIEUPHONG || '').toUpperCase() !== strLoaiPhong) return false;
            if (!isNaN(iSucChuaTu) || !isNaN(iSucChuaDen)) {
                var iSucChua = me.getSucChua(room);
                if (iSucChua === null) return false;
                if (!isNaN(iSucChuaTu) && iSucChua < iSucChuaTu) return false;
                if (!isNaN(iSucChuaDen) && iSucChua > iSucChuaDen) return false;
            }
            return true;
        });
    },

    // Gộp các lời gọi trùng khóa khi request trước chưa trả về → bấm/đổi bộ lọc liên tục không bắn request trùng
    goiMotLan: function (strKey, fnGoiApi, callback) {
        var me = this;
        if (me.objDangTai[strKey]) {
            me.objDangTai[strKey].push(callback);
            return;
        }
        me.objDangTai[strKey] = [callback];
        fnGoiApi(function (dt, strLoi) {
            var arrCallback = me.objDangTai[strKey] || [];
            delete me.objDangTai[strKey];
            arrCallback.forEach(function (fn) {
                if (typeof fn === 'function') fn(dt, strLoi);
            });
        });
    },

    getList_LichPhongHoc: function (strPhongHoc_Id, strNgayBatDau, strNgayKetThuc, callback) {
        var me = this;
        var strKey = strPhongHoc_Id + '|' + strNgayBatDau + '|' + strNgayKetThuc;
        var objCache = me.objCacheLich[strKey];
        if (objCache && (new Date().getTime() - objCache.t) < me.iCacheTTL) {
            if (typeof callback === 'function') callback(objCache.data);
            return;
        }

        me.goiMotLan('L|' + strKey, function (fnXong) {
            var obj_save = {
                'action': 'NS_ThongTinCanBo_MH/DSA4DSgiKREpLi8mCS4i',
                'func': 'pkg_congthongtincanbo.LayLichPhongHoc',
                'iM': edu.system.iM,
                'strIdPhongHoc': strPhongHoc_Id,
                'strNgayBatDau': strNgayBatDau,
                'strNgayKetThuc': strNgayKetThuc,
            };

            edu.system.makeRequest({
                success: function (data) {
                    var dtLich = data.Success ? (data.Data || []) : [];
                    if (data.Success) me.objCacheLich[strKey] = { t: new Date().getTime(), data: dtLich };
                    fnXong(dtLich);
                },
                error: function () {
                    fnXong([]);
                },
                type: 'POST',
                action: obj_save.action,
                contentType: true,
                data: obj_save,
            }, false, false, false, null);
        }, callback);
    },

    // fnXong (tùy chọn): gọi khi xong (kể cả lỗi). bChiNapSoLieu = true: chỉ nạp me.dtToaNha, không đụng giao diện trang (dùng ở initDoiLichRieng)
    getList_ToaNha: function (fnXong, bChiNapSoLieu) {
        var me = this;

        console.log("=== Calling getList_ToaNha ===");
        
        var obj_save = {
            'action': 'NS_ThongTinCanBo_MH/DSA4BRIVLiAPKSAP',
            'func': 'PKG_CONGTHONGTINCANBO.LayDSToaNha',
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': edu.system.userId,
        };

        console.log("Request:", obj_save);

        edu.system.makeRequest({
            success: function (data) {
                console.log("Response getList_ToaNha:", data);
                
                if (data.Success) {
                    var buildings = data.Data || [];
                    
                    console.log("Tổng số tòa nhà:", buildings.length);
                    console.log("Danh sách tòa nhà:", buildings);
                    
                    me.dtToaNha = buildings;
                    if (!bChiNapSoLieu) {
                        me.genCombo_ToaNha(buildings);
                        me.genCombo_PhongHoc(); // Load danh sách phòng sau khi có tòa nhà
                    }
                } else {
                    console.error("API failed:", data.Message);
                }
                if (typeof fnXong === 'function') fnXong();
            },
            error: function(err) {
                console.error("API error:", err);
                if (typeof fnXong === 'function') fnXong();
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
        }, false, false, false, null);
    },

    genCombo_ToaNha: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENTOANHA",
            },
            renderPlace: ["dropSearch_ToaNha"],
            title: "Tất cả tòa nhà"
        };
        edu.system.loadToCombo_data(obj);
        $("#dropSearch_ToaNha").select2({
            placeholder: "Chọn tòa nhà...",
            allowClear: true
        });
    },

    genCombo_PhongHoc: function () {
        // Ô chọn phòng: tất cả phòng (dùng chung cache LayDSPhongHoc với lượt tải lịch)
        this.loadPhongHocByToaNha('');
    },

    populateMultiRoomDropdown: function (roomList) {
        var $multi = $("#dropSearch_PhongHocMulti");

        // Destroy Select2 cũ trước khi load options mới
        if ($multi.hasClass("select2-hidden-accessible")) {
            $multi.select2('destroy');
        }

        var options = '';
        roomList.forEach(function(room) {
            options += '<option value="' + room.ID + '">' + room.TEN + '</option>';
        });
        $multi.html(options);

        $multi.select2({
            placeholder: "Chọn nhiều phòng học...",
            allowClear: true,
            multiple: true,
            closeOnSelect: false,
            width: '100%'
        });
    },

    loadPhongHocByToaNha: function (toaNhaId) {
        var me = this;
        me.getDS_PhongHoc_Cache(toaNhaId || '', function (rooms) {
            // Convert rooms to dropdown format
            var roomList = rooms.map(function(room) {
                return {
                    ID: room.ID,
                    TEN: room.TEN || room.TENPHONGHOC || room.MA || 'Phòng ' + room.ID,
                };
            });

            // Sort by name
            roomList.sort(function(a, b) {
                return a.TEN.localeCompare(b.TEN);
            });
            me.dtPhongHocList = roomList;

            // Reset & reload multi-select theo tòa nhà mới
            $("#dropSearch_PhongHocMulti").val(null);
            me.populateMultiRoomDropdown(roomList);
        });
    },

    genTable_ThongTin: function (data) {
        var me = this;

        // Đang lọc phòng trống theo khoảng nhiều ngày → luôn vẽ bảng phòng × ngày. Các đường vẽ lại khác
        // (đổi "Cách tính hiệu suất", tải thêm phòng...) trước đây rơi vào lưới tuần 1 ngày → chỉ thấy ngày đầu tiên.
        if (me.objLocTrong && me.objLocTrong.bBang) {
            me.genTable_KhoangNgay();
            return;
        }
        $("#scheduleGrid").removeClass("lgnp-khoang");

        if (me.dtPhongHoc.length === 0) {
            $("#scheduleGrid").html('<div class="schedule-empty"><i class="fa-solid fa-door-closed"></i><div>Không có dữ liệu phòng học</div></div>');
            return;
        }

        var arrDays = me.getNgayHienThi();
        var html = '';
        $("#scheduleGrid").toggleClass("lgnp-1ngay", arrDays.length === 1);

        // Header: Phòng | Hiệu suất | mỗi ngày 3 cột buổi (Sáng/Chiều/Tối)
        html += '<div class="schedule-header" style="grid-column: 1; grid-row: 1 / 3;">Phòng</div>';
        html += '<div class="schedule-header" style="grid-column: 2; grid-row: 1 / 3;">Hiệu suất<br/>sử dụng</div>';
        arrDays.forEach(function (day, iNgay) {
            var iCot = 3 + iNgay * 3;
            html += '<div class="schedule-header day-end" style="grid-column: ' + iCot + ' / span 3; grid-row: 1;">';
            html += '<div>' + day.dayName + '</div>';
            html += '<div style="font-size: 12px; font-weight: normal;">' + day.dateStr + '</div>';
            html += '</div>';
            me.arrBuoi.forEach(function (buoi, iBuoi) {
                var arrMod = me.arrModule.filter(function (m) { return m.buoi === buoi.key; });
                var strTiet = 'T' + arrMod[0].tu + '-' + arrMod[arrMod.length - 1].den;
                html += '<div class="schedule-subheader' + (iBuoi === me.arrBuoi.length - 1 ? ' day-end' : '') + '" style="grid-column: ' + (iCot + iBuoi) + '; grid-row: 2;">';
                html += '<div class="session-label" style="background: ' + buoi.mau + ';">';
                html += '<i class="fa-duotone ' + buoi.icon + ' session-icon buoi-' + buoi.key + '"></i>';
                html += '<div class="session-name">' + buoi.ten + '</div>';
                html += '<div class="session-time">' + strTiet + '</div>';
                html += '</div>';
                html += '</div>';
            });
        });

        me.iNextRow = 3;
        html += me.genHtml_DongPhong(me.dtPhongHoc, arrDays, data);
        $("#scheduleGrid").html(html);

        me.capNhatCheDoLuoi();

        // Dòng buổi (Sáng/Chiều/Tối) dính ngay dưới dòng ngày: đo chiều cao thật (CSS cố định top 60px bị che khi cuộn)
        var iCaoDongNgay = $("#scheduleGrid .schedule-header.day-end").first().outerHeight();
        if (iCaoDongNgay) $("#scheduleGrid .schedule-subheader").css("top", iCaoDongNgay + "px");

        me.genHtml_ThongBaoCuon();
        me.capNhatOKhongDuocDoi();
    },

    // Vẽ các phòng: mỗi phòng chiếm 2 dòng grid (module trên / module dưới của mỗi buổi)
    genHtml_DongPhong: function (rooms, arrDays, data) {
        var me = this;
        var html = '';

        // Gom lịch theo phòng và theo phòng + ngày 1 lần (tránh filter cả mảng cho từng ô)
        var objTheoPhong = {};
        var objTheoPhongNgay = {};
        data.forEach(function (item) {
            var strKey = item.IDPHONGHOC + '|' + item.NGAYHOC;
            (objTheoPhong[item.IDPHONGHOC] = objTheoPhong[item.IDPHONGHOC] || []).push(item);
            (objTheoPhongNgay[strKey] = objTheoPhongNgay[strKey] || []).push(item);
        });

        var modeLabel = me.getEfficiencyModeLabel();
        // Hiệu suất luôn tính trên cả tuần, kể cả khi lưới chỉ vẽ 1 ngày (đang lọc phòng trống)
        var arrDaysTuan = me.getDaysInWeek(me.strNgayBatDau, me.strNgayKetThuc);
        rooms.forEach(function (room) {
            var iDong = me.iNextRow;

            // Tính hiệu suất sử dụng phòng
            var efficiency = me.calculateEfficiency(objTheoPhong[room.ID] || [], arrDaysTuan);

            // Xác định màu sắc
            var efficiencyClass = 'low';
            var efficiencyLabel = 'Thấp';
            if (efficiency > 60) {
                efficiencyClass = 'high';
                efficiencyLabel = 'Cao';
            } else if (efficiency > 30) {
                efficiencyClass = 'medium';
                efficiencyLabel = 'Trung bình';
            }

            html += '<div class="schedule-cell room-name" style="grid-column: 1; grid-row: ' + iDong + ' / span 2;"><div>' + me.genHtml_ThongTinPhong(room) + '</div></div>';

            // Cột hiệu suất
            html += '<div class="schedule-cell efficiency ' + efficiencyClass + '" style="grid-column: 2; grid-row: ' + iDong + ' / span 2;">';
            html += '<div class="efficiency-percent">' + efficiency + '%</div>';
            html += '<div class="efficiency-label">' + efficiencyLabel + '</div>';
            html += '<div class="efficiency-bar">';
            html += '<div class="efficiency-bar-fill" style="width: ' + efficiency + '%"></div>';
            html += '</div>';
            html += '<div style="font-size: 9px; margin-top: 4px; opacity: 0.7;">' + modeLabel + '</div>';
            html += '</div>';

            arrDays.forEach(function (day, iNgay) {
                var events = objTheoPhongNgay[room.ID + '|' + day.date] || [];
                me.arrBuoi.forEach(function (buoi, iBuoi) {
                    html += me.genHtml_Buoi(events, room, day, buoi.key, 3 + iNgay * 3 + iBuoi, iDong);
                });
            });

            me.iNextRow += 2;
        });
        return html;
    },

    // Ô tên phòng: tên + sức chứa + kiểu phòng (LT/TH) + mô tả
    genHtml_ThongTinPhong: function (room) {
        var me = this;
        var roomInfo = me.genHtml_RoomName(room);

        // Thêm kiểu phòng nếu có
        if (room.KIEUPHONG) {
            roomInfo += '<div style="font-size: 10px; color: #666; margin-bottom: 2px;">';
            roomInfo += '<span style="background: #e3f2fd; padding: 2px 6px; border-radius: 3px; font-weight: 600;">' + room.KIEUPHONG + '</span>';
            roomInfo += '</div>';
        }

        // Thêm mô tả kiểu phòng
        var moTa = room.MOTAKIEUPHONG;
        if (!moTa && room.KIEUPHONG === 'TH') {
            moTa = 'Phòng thực hành';
        }
        if (moTa) {
            roomInfo += '<div style="font-size: 9px; color: #888; font-style: italic;">' + moTa + '</div>';
        }
        return roomInfo;
    },

    // 1 cột buổi của 1 ngày: Sáng/Chiều = 2 module xếp trên/dưới (lịch dài hơn 3 tiết thì tràn cả 2 ô),
    // Tối = 1 module chiếm trọn 2 dòng. Module không có lịch hiện "Trống".
    genHtml_Buoi: function (events, room, day, strBuoi, iCot, iDong) {
        var me = this;
        var arrMod = me.arrModule.filter(function (m) { return m.buoi === strBuoi; });
        var html = '';
        me.chiaKhoiModule(events, arrMod).forEach(function (khoi, i) {
            if (!khoi) return; // module đã nằm trong khối phía trên
            var iSoDong = arrMod.length === 1 ? 2 : khoi.rowspan;
            var strClass = 'schedule-module buoi-' + strBuoi;
            if (strBuoi === 'toi') strClass += ' day-end';
            if (i === 0 && iSoDong === 1) strClass += ' module-top';
            strClass += khoi.events.length > 0 ? ' is-busy' : ' is-free';
            // Ô trống nằm trong khung đang lọc "Phòng trống lúc" → viền xanh
            var oLoc = me.objLocTrong;
            if (oLoc && !khoi.events.length && day.date === oLoc.NGAYHOC && arrMod[i].tu <= oLoc.DEN && arrMod[i + (iSoDong > 1 && arrMod.length > 1 ? 1 : 0)].den >= oLoc.TU) strClass += ' o-loc';

            // Ô trống mang theo phòng/ngày/tiết → bấm vào là đổi lịch vào đó (chonOTrong)
            var strDataOTrong = khoi.events.length > 0 ? '' : ' data-room-id="' + room.ID + '" data-date="' + day.date
                + '" data-tu="' + arrMod[i].tu + '" data-den="' + arrMod[i].den + '" title="Bấm để đổi lịch vào phòng này, tiết ' + arrMod[i].tu + '-' + arrMod[i].den + '"';
            html += '<div class="' + strClass + '" style="grid-column: ' + iCot + '; grid-row: ' + (iDong + i) + ' / span ' + iSoDong + ';"' + strDataOTrong + '>';
            if (khoi.events.length === 0) {
                html += '<div class="module-free"><span>T' + arrMod[i].tu + '-' + arrMod[i].den + '</span><b class="nhan">Trống</b><em class="goi-y">+ Đổi lịch</em></div>';
            } else {
                khoi.events.forEach(function (event, idx) {
                    html += me.genHtml_SuKien(event, room, day, strBuoi, idx);
                });
            }
            html += '</div>';
        });
        return html;
    },

    // Chia module thành khối: các module liên tiếp bị cùng 1 lịch chạm vào thì gộp thành 1 khối (tràn ô).
    // Trả mảng cùng độ dài arrMod: phần tử đầu khối = { rowspan, events }, module đã bị gộp = null.
    // Module bị chiếm dù chỉ 1 tiết vẫn tính là bận (không xếp được lớp 3 tiết vào đó).
    chiaKhoiModule: function (events, arrMod) {
        var me = this;
        var arrLich = [];
        events.forEach(function (e) {
            var k = me.getKhoangTiet(e);
            if (!k) return;
            var a = -1;
            var b = -1;
            arrMod.forEach(function (m, i) {
                if (k.tu <= m.den && k.den >= m.tu) {
                    if (a === -1) a = i;
                    b = i;
                }
            });
            if (a !== -1) arrLich.push({ e: e, a: a, b: b, tu: k.tu });
        });

        var arrKhoi = [];
        var i = 0;
        while (i < arrMod.length) {
            // Nới khối tới module xa nhất mà các lịch trong khối kéo dài tới
            var iCuoi = i;
            var bMoRong = true;
            while (bMoRong) {
                bMoRong = false;
                arrLich.forEach(function (x) {
                    if (x.a <= iCuoi && x.b > iCuoi) {
                        iCuoi = x.b;
                        bMoRong = true;
                    }
                });
            }
            var iDau = i;
            var arrTrongKhoi = arrLich.filter(function (x) { return x.a <= iCuoi && x.b >= iDau; });
            arrTrongKhoi.sort(function (x, y) {
                return (x.tu - y.tu) || (me.getPhutBatDau(x.e) - me.getPhutBatDau(y.e));
            });
            arrKhoi.push({ rowspan: iCuoi - i + 1, events: arrTrongKhoi.map(function (x) { return x.e; }) });
            for (var j = i + 1; j <= iCuoi; j++) arrKhoi.push(null);
            i = iCuoi + 1;
        }
        return arrKhoi;
    },

    // Khoảng tiết của 1 lịch (ước lượng theo giờ nếu API thiếu tiết). null nếu không xác định được.
    getKhoangTiet: function (event) {
        var range = this.getTietRange(event);
        var tu = parseInt(range.batDau, 10);
        var den = parseInt(range.ketThuc, 10);
        if (isNaN(tu)) return null;
        if (isNaN(den) || den < tu) den = tu;
        return { tu: tu, den: den };
    },

    getPhutBatDau: function (event) {
        return (parseInt(event.GIOBATDAU, 10) || 0) * 60 + (parseInt(event.PHUTBATDAU, 10) || 0);
    },

    // Thẻ 1 lịch học (click mở chi tiết)
    genHtml_SuKien: function (event, room, day, strBuoi, idx) {
        var me = this;
        var colorClass = me.getColorClass(event.IDLOPHOCPHAN);
        var uniqueId = event.ID || ('evt_' + room.ID + '_' + day.date + '_' + strBuoi + '_' + idx);
        var giangVien = me.cleanHtmlTags(event.THONGTINGIANGVIEN);
        // Thẻ trong ô hẹp bị cắt dòng → tooltip hiện đủ: học phần, giờ/tiết, giảng viên
        var strTooltip = event.TENHOCPHAN + '\n' + me.returnTwo(event.GIOBATDAU) + ':' + me.returnTwo(event.PHUTBATDAU) + ' - '
            + me.returnTwo(event.GIOKETTHUC) + ':' + me.returnTwo(event.PHUTKETTHUC)
            + (event.TIETBATDAU ? ' (Tiết ' + event.TIETBATDAU + '-' + event.TIETKETTHUC + ')' : '')
            + (giangVien ? '\n' + giangVien : '');
        var html = '<div class="schedule-event ' + colorClass + '" data-event-id="' + uniqueId + '" data-room-id="' + room.ID + '" data-date="' + day.date + '" data-lophocphan="' + event.IDLOPHOCPHAN + '" title="' + me.escAttr(strTooltip) + '">';
        // Đầu thẻ đổ màu chữ trắng (giờ + học phần), thân thẻ trắng (giảng viên) — giống thẻ trang Thời khóa biểu cá nhân
        html += '<div class="event-head">';
        html += '<div class="event-time">' + me.returnTwo(event.GIOBATDAU) + ':' + me.returnTwo(event.PHUTBATDAU) + (event.TIETBATDAU ? ' (T' + event.TIETBATDAU + '-' + event.TIETKETTHUC + ')' : '') + '</div>';
        html += '<div class="event-subject">' + event.TENHOCPHAN + '</div>';
        html += '</div>';
        if (giangVien) {
            html += '<div class="event-teacher">' + giangVien + '</div>';
        }
        html += '</div>';
        return html;
    },

    // Escape cho giá trị đặt trong attribute (tên học phần có dấu " làm vỡ thẻ)
    escAttr: function (str) {
        return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    },

    showScheduleDetail: function (strId, roomId, date, lopHocPhan) {
        var me = this;
        
        console.log("=== Show Schedule Detail ===");
        console.log("ID:", strId, "Room:", roomId, "Date:", date, "LopHocPhan:", lopHocPhan);
        console.log("Total schedules:", me.dtLichHoc.length);
        
        // Try to find by ID first
        var objLich = me.dtLichHoc.find(function(e) { return e.ID === strId; });
        
        // If not found by ID, try to find by other properties
        if (!objLich && roomId && date && lopHocPhan) {
            console.log("Searching by room, date, and lophocphan...");
            objLich = me.dtLichHoc.find(function(e) { 
                return e.IDPHONGHOC === roomId && 
                       e.NGAYHOC === date && 
                       e.IDLOPHOCPHAN === lopHocPhan;
            });
        }
        
        console.log("Found schedule:", objLich);
        
        if (!objLich) {
            console.error("Không tìm thấy lịch với ID:", strId);
            edu.system.alert("Không tìm thấy thông tin lịch học!");
            return;
        }
        
        // Học phần
        $("#lblHocPhan").html(objLich.TENHOCPHAN || 'Chưa có thông tin');
        
        // Lớp học phần
        $("#lblLopHocPhan").html('Lớp: ' + (objLich.TENLOPHOCPHAN || 'Chưa có thông tin'));
        
        // Phòng học
        $("#txtPhongHoc_Detail").val(objLich.TENPHONGHOC || 'Chưa có thông tin');
        
        // Ngày học
        $("#txtNgayHoc_Detail").val(objLich.NGAYHOC || 'Chưa có thông tin');
        
        // Thời gian
        var thoiGian = me.returnTwo(objLich.GIOBATDAU) + ':' + me.returnTwo(objLich.PHUTBATDAU) + 
                       ' - ' + me.returnTwo(objLich.GIOKETTHUC) + ':' + me.returnTwo(objLich.PHUTKETTHUC);
        $("#txtThoiGian_Detail").val(thoiGian);
        
        // Tiết học (fallback theo giờ nếu API không trả TIETBATDAU/TIETKETTHUC)
        var tietRange = me.getTietRange(objLich);
        var tietHoc = 'Tiết ' + (tietRange.batDau || '?') + ' - ' + (tietRange.ketThuc || '?');
        $("#txtTietHoc_Detail").val(tietHoc);
        
        // Giảng viên - Remove <br> tags
        var giangVienText = me.cleanHtmlTags(objLich.THONGTINGIANGVIEN) || 'Chưa có thông tin';
        $("#txtGiangVien_Detail").val(giangVienText);

        // Buổi này là của giảng viên đang đăng nhập → hiện nút "Yêu cầu đổi lịch"
        var iToken = ++me.iTokenChiTiet;
        $("#btnDetail_DoiLich").hide();
        me.objLopDoi = null;
        me.getLichCuaToi(me.strNgayBatDau, me.strNgayKetThuc, function (dtCuaToi) {
            if (iToken !== me.iTokenChiTiet) return;
            var objCuaToi = me.timLichCuaToi(objLich, dtCuaToi);
            if (!objCuaToi) return;
            me.objLopDoi = objCuaToi;
            $("#btnDetail_DoiLich").show();
        });

        // Show modal
        try {
            var modalEl = document.getElementById('modal_detail');
            if (modalEl) {
                if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
                    var modal = new bootstrap.Modal(modalEl);
                    modal.show();
                } else {
                    $("#modal_detail").modal("show");
                }
                console.log("Modal opened successfully");
            } else {
                console.error("Modal element not found!");
            }
        } catch (e) {
            console.error("Error opening modal:", e);
            $("#modal_detail").modal("show");
        }
    },

    /*------------------------------------------
    --Đổi lịch ngay trên trang (giảng viên)
    --Luồng 1: bấm ô "Trống" → chọn buổi dạy của mình trong tuần → modal yêu cầu đổi lịch điền sẵn ngày/tiết/phòng.
    --Luồng 2: bấm thẻ lớp của mình trên lưới → nút "Yêu cầu đổi lịch" trong modal chi tiết.
    --API + tham số giống hệt trang Thời khóa biểu cá nhân (lichgiang.js): LayDSLichGiang,
    --KhoiTaoThongTinYeuCauDoiLich, KiemTraLichCanDoi, GuiYeuCauDoiLich.
    -------------------------------------------*/
    // Mở / đóng modal Bootstrap 5 (fnSau chạy sau khi modal đóng hẳn — tránh chồng 2 modal)
    moModal: function (strId) {
        var el = document.getElementById(strId);
        if (!el) return;
        if (typeof bootstrap !== 'undefined' && bootstrap.Modal) bootstrap.Modal.getOrCreateInstance(el).show();
        else $(el).modal("show");
    },

    dongModal: function (strId, fnSau) {
        var el = document.getElementById(strId);
        if (!el || !$(el).hasClass("show")) {
            if (typeof fnSau === 'function') fnSau();
            return;
        }
        if (typeof fnSau === 'function') $(el).one("hidden.bs.modal", fnSau);
        if (typeof bootstrap !== 'undefined' && bootstrap.Modal) bootstrap.Modal.getOrCreateInstance(el).hide();
        else $(el).modal("hide");
    },

    // Lịch dạy của người đăng nhập trong khoảng ngày (API của trang Thời khóa biểu cá nhân) — cache theo tuần
    getLichCuaToi: function (strNgayBatDau, strNgayKetThuc, callback) {
        var me = this;
        var strKey = strNgayBatDau + '|' + strNgayKetThuc;
        if (me.objLichCuaToi[strKey]) {
            callback(me.objLichCuaToi[strKey]);
            return;
        }
        me.goiMotLan('G|' + strKey, function (fnXong) {
            var obj_list = {
                'action': 'NS_ThongTinCanBo/LayDSLichGiang',
                'type': 'GET',
                'strNhanSu_HoSoCanBo_Id': edu.system.userId,
                'strNgayBatDau': strNgayBatDau,
                'strNgayKetThuc': strNgayKetThuc,
                'strNgayDangChon': strNgayBatDau,
            };
            edu.system.makeRequest({
                success: function (data) {
                    var dtLich = data.Success ? (data.Data || []) : [];
                    if (data.Success) me.objLichCuaToi[strKey] = dtLich;
                    fnXong(dtLich);
                },
                error: function () {
                    fnXong([]);
                },
                type: 'GET',
                action: obj_list.action,
                contentType: true,
                data: obj_list,
            }, false, false, false, null);
        }, callback);
    },

    // Buổi học trên lưới (LayLichPhongHoc) có trong lịch dạy của mình không → trả bản ghi lịch cá nhân tương ứng
    timLichCuaToi: function (objLich, dtCuaToi) {
        return (dtCuaToi || []).find(function (x) {
            if (x.NGAYHOC !== objLich.NGAYHOC) return false;
            if (x.IDLICHHOC && objLich.IDLICHHOC) return x.IDLICHHOC === objLich.IDLICHHOC;
            return x.IDLOPHOCPHAN === objLich.IDLOPHOCPHAN && String(x.TIETBATDAU) === String(objLich.TIETBATDAU);
        }) || null;
    },

    // Loại phòng (LT/TH) theo ID — tra danh sách phòng đã cache từ LayDSPhongHoc. '' nếu không rõ.
    getKieuPhong: function (strPhongId) {
        var me = this;
        var arrNguon = (me.objCachePhong[''] || []).concat(me.dtPhongHocOriginal || []);
        var room = arrNguon.find(function (x) { return String(x.ID) === String(strPhongId); });
        return room ? me.getLoaiPhongDoi(room) : '';
    },

    // Loại phòng dùng để ghép lớp–phòng khi đổi lịch: LT / TH. Phòng máy "(PC)" có cột loại phòng = LT trong dữ liệu BE
    // → nhận qua tên và coi là TH (lớp đang ở phòng máy chỉ được đổi sang phòng máy, lớp lý thuyết không vào phòng máy).
    getLoaiPhongDoi: function (room) {
        var me = this;
        if (!room) return '';
        var strTen = (room.TEN || '') + ' ' + (room.TENPHONGHOC || '');
        if (me.arrMauTenPhongMay.some(function (re) { return re.test(strTen); })) return 'TH';
        return String(room.KIEUPHONG || '').toUpperCase();
    },

    getTenLoaiPhong: function (strLoai) {
        if (strLoai === 'TH') return 'thực hành (TH)';
        if (strLoai === 'LT') return 'lý thuyết (LT)';
        return strLoai;
    },

    getThu: function (strNgay) {
        var d = this.toDate(strNgay);
        return d ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()] : '';
    },

    // dd/MM/yyyy ↔ yyyy-MM-dd (ô input type="date")
    vnToIso: function (strNgay) {
        var arr = (strNgay || '').split('/');
        return arr.length === 3 ? arr[2] + '-' + this.returnTwo(arr[1]) + '-' + this.returnTwo(arr[0]) : '';
    },

    isoToVn: function (strNgay) {
        var arr = (strNgay || '').split('-');
        return arr.length === 3 ? arr[2] + '/' + arr[1] + '/' + arr[0] : '';
    },

    formatVnDate: function (date) {
        return this.returnTwo(date.getDate()) + '/' + this.returnTwo(date.getMonth() + 1) + '/' + date.getFullYear();
    },

    capNhatNhanNhanhDoiLich: function (dThang) {
        var strThangTruoc = new Date(dThang.getFullYear(), dThang.getMonth() - 1, 1);
        var strThangSau = new Date(dThang.getFullYear(), dThang.getMonth() + 1, 1);
        var strThang = dThang.getMonth() + 1;
        var strNam = dThang.getFullYear();
        $(".btnDoi_Quick[data-range='thang_truoc']").text('Tháng ' + (strThangTruoc.getMonth() + 1) + '/' + strThangTruoc.getFullYear());
        $(".btnDoi_Quick[data-range='thang_sau']").text('Tháng ' + (strThangSau.getMonth() + 1) + '/' + strThangSau.getFullYear());
        $(".btnDoi_Quick[data-range='ca_hai']").text('Tháng ' + strThang + '/' + strNam + ' & tháng sau');
    },

    // Chế độ của modal chọn buổi dạy: bTheoLop = true → vào từ nút "Đổi lịch dạy" (chọn buổi trước, chưa có ô đích);
    // false → vào từ ô Trống (đã có ô đích: buổi cùng giờ / đúng loại phòng xếp lên đầu)
    datCheDoChonLopDoi: function (bTheoLop) {
        $("#lblChonLopDoi").html(bTheoLop
            ? '<i class="fa-solid fa-calendar-lines-pen me-2"></i>Chọn lớp học phần cần đổi lịch'
            : '<i class="fa-solid fa-right-left me-2"></i>Đổi lịch vào phòng trống');
        $("#lblDoi_TieuDeChon").html(bTheoLop
            ? '<i class="fa-solid fa-chalkboard-user me-1"></i>Chọn buổi dạy cần đổi — bước sau sẽ chọn thời gian mới và phòng:'
            : '<i class="fa-solid fa-calendar-check me-1"></i>Chọn buổi dạy của bạn cần chuyển vào đây:');
        $("#zoneDoi_Dich").toggle(!bTheoLop);
        $("#txtDoi_TimLop").val('');
    },

    // Nút "Đổi lịch dạy" trên đầu trang: chọn lớp học phần / buổi dạy cần đổi TRƯỚC (không cần bấm ô Trống).
    // Chọn xong mở modal yêu cầu đổi lịch (objDich = null) → lưới chọn thời gian mới → phòng xếp được.
    moChonLopDoi: function () {
        var me = this;
        me.objDichDoi = null;
        $("#scheduleGrid .o-dang-chon").removeClass("o-dang-chon");
        me.datCheDoChonLopDoi(true);
        // Mặc định từ hôm nay tới hết tháng sau (buổi đã qua không đổi được)
        var dHomNay = new Date();
        var strTu = me.formatVnDate(new Date(dHomNay.getFullYear(), dHomNay.getMonth(), dHomNay.getDate()));
        var strDen = me.formatVnDate(new Date(dHomNay.getFullYear(), dHomNay.getMonth() + 2, 0));
        $("#txtDoi_TuNgay").val(me.vnToIso(strTu));
        $("#txtDoi_DenNgay").val(me.vnToIso(strDen));
        me.capNhatNhanNhanhDoiLich(new Date(dHomNay.getFullYear(), dHomNay.getMonth(), 1));
        $(".btnDoi_Quick").removeClass("active");
        me.moModal("modal_chon_lop_doi");
        me.taiLichCuaToiChoModal(strTu, strDen);
    },

    // Lọc nhanh danh sách buổi dạy theo chữ gõ (học phần / lớp / phòng / ngày, không phân biệt dấu) — lọc tại chỗ, không gọi API
    locDSLopCuaToi: function () {
        var fnBoDau = function (str) {
            return String(str || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
        };
        var strLoc = $.trim(fnBoDau($("#txtDoi_TimLop").val()));
        var $arr = $("#zoneDoi_DSLop .lgnp-lop-item");
        if ($arr.length === 0) return;
        var iHien = 0;
        $arr.each(function () {
            var bHien = !strLoc || fnBoDau($(this).text()).indexOf(strLoc) !== -1;
            $(this).toggle(bHien);
            if (bHien) iHien++;
        });
        $("#lblDoi_SoBuoi").text(strLoc ? 'Hiện ' + iHien + '/' + $arr.length + ' buổi dạy' : 'Tìm thấy ' + $arr.length + ' buổi dạy');
    },

    // Bấm 1 ô "Trống" → mở modal chọn buổi dạy của mình để chuyển vào ô này
    chonOTrong: function ($o) {
        var me = this;
        me.datCheDoChonLopDoi(false);
        var strRoomId = $o.attr("data-room-id");
        var room = me.dtPhongHoc.find(function (r) { return String(r.ID) === strRoomId; }) || {};
        me.objDichDoi = {
            IDPHONGHOC: strRoomId,
            TENPHONG: me.getTenPhong(room),
            SUCCHUA: me.getSucChua(room),
            KIEUPHONG: me.getLoaiPhongDoi(room),
            NGAYHOC: $o.attr("data-date"),
            TU: parseInt($o.attr("data-tu"), 10),
            DEN: parseInt($o.attr("data-den"), 10)
        };
        $("#scheduleGrid .o-dang-chon").removeClass("o-dang-chon");
        $o.addClass("o-dang-chon");

        var d = me.objDichDoi;
        var html = '<span class="icon"><i class="fa-solid fa-door-open"></i></span>';
        html += '<div><div class="ten">Phòng ' + d.TENPHONG + (d.SUCCHUA !== null ? ' · ' + d.SUCCHUA + ' chỗ' : '') + (d.KIEUPHONG ? ' · ' + d.KIEUPHONG : '') + '</div>';
        html += '<div class="mota">' + me.getThu(d.NGAYHOC) + ' ' + d.NGAYHOC + ' · Tiết ' + d.TU + '-' + d.DEN + ' đang trống</div></div>';
        $("#zoneDoi_Dich").html(html);

        // Xác định khoảng ngày tải buổi dạy theo tháng của ô đích.
        var strLocTu = me.isoToVn($("#txtLoc_TuNgay").val());
        var strLocDen = me.isoToVn($("#txtLoc_DenNgay").val()) || strLocTu;
        var dDich = me.toDate(d.NGAYHOC) || new Date();
        var dThangDich = new Date(dDich.getFullYear(), dDich.getMonth(), 1);
        var strTu = me.formatVnDate(dThangDich);
        var strDen = me.formatVnDate(new Date(dThangDich.getFullYear(), dThangDich.getMonth() + 2, 0));
        var strQuick = 'ca_hai';

        if (strLocTu && strLocDen) {
            strTu = strLocTu;
            strDen = strLocDen;
            strQuick = '';
        }
        $("#txtDoi_TuNgay").val(me.vnToIso(strTu));
        $("#txtDoi_DenNgay").val(me.vnToIso(strDen));
        me.capNhatNhanNhanhDoiLich(dThangDich);
        $(".btnDoi_Quick").removeClass("active");
        if (strQuick) $(".btnDoi_Quick[data-range='" + strQuick + "']").addClass("active");

        me.moModal("modal_chon_lop_doi");
        me.taiLichCuaToiChoModal(strTu, strDen);
    },

    taiLichCuaToiChoModal: function (strNgayBatDau, strNgayKetThuc) {
        var me = this;
        var iToken = me.iTokenTaiLichModal = (me.iTokenTaiLichModal || 0) + 1;
        $("#zoneDoi_DSLop").html('<div class="lgnp-ds-trong"><i class="fas fa-spinner fa-spin"></i><div>Đang tải lịch dạy của bạn (' + strNgayBatDau + ' - ' + strNgayKetThuc + ')...</div></div>');
        $("#lblDoi_SoBuoi").text('Đang tải...');
        me.getLichCuaToi(strNgayBatDau, strNgayKetThuc, function (dtLich) {
            if (iToken !== me.iTokenTaiLichModal) return;
            me.genHtml_DSLopCuaToi(dtLich, strNgayBatDau, strNgayKetThuc);
        });
    },

    // Danh sách buổi dạy của mình trong tuần: buổi cùng ngày + nằm gọn trong ô trống (chỉ đổi phòng) xếp lên đầu
    genHtml_DSLopCuaToi: function (dtLich, strNgayBatDau, strNgayKetThuc) {
        var me = this;
        var d = me.objDichDoi;
        var strTuHien = strNgayBatDau || me.strNgayBatDau;
        var strDenHien = strNgayKetThuc || me.strNgayKetThuc;
        if (!dtLich || dtLich.length === 0) {
            me.dtLopCuaToiDangChon = [];
            $("#lblDoi_SoBuoi").text('0 buổi');
            $("#zoneDoi_DSLop").html('<div class="lgnp-ds-trong"><i class="fa-solid fa-calendar-xmark"></i><div>Bạn không có buổi dạy nào trong khoảng ('
                + strTuHien + ' - ' + strDenHien + ').<br/><small class="text-muted">Chọn khoảng ngày khác ở trên để tìm.</small></div></div>');
            return;
        }
        var arr = dtLich.map(function (x) {
            var k = me.getKhoangTiet(x) || { tu: 0, den: 0 };
            var dNgay = me.toDate(x.NGAYHOC);
            var strLoai = me.getKieuPhong(x.IDPHONGHOC);
            return {
                x: x,
                k: k,
                strLoai: strLoai,
                // Chỉ đổi sang phòng cùng loại: lớp TH (phòng máy) không vào phòng LT và ngược lại (chưa có ô đích → chưa so sánh)
                bSaiLoai: !!(d && strLoai && d.KIEUPHONG && strLoai !== d.KIEUPHONG),
                bCungGio: !!d && x.NGAYHOC === d.NGAYHOC && k.tu >= d.TU && k.den <= d.DEN,
                iNgay: dNgay ? dNgay.getTime() : 0
            };
        });
        arr.sort(function (a, b) {
            return (a.bSaiLoai - b.bSaiLoai) || (b.bCungGio - a.bCungGio) || (a.iNgay - b.iNgay) || (a.k.tu - b.k.tu);
        });
        me.dtLopCuaToiDangChon = arr.map(function (a) { return a.x; });
        $("#lblDoi_SoBuoi").text('Tìm thấy ' + arr.length + ' buổi dạy');

        var html = '';
        arr.forEach(function (a, i) {
            var x = a.x;
            var iSoTiet = a.k.den - a.k.tu + 1;
            var strNgayFull = x.NGAYHOC || '';
            var strNgayNgan = strNgayFull.substr(0, 5);
            var strNam = strNgayFull.length === 10 ? '<small style="display:block;font-size:10px;opacity:.7;">' + strNgayFull.substr(6, 4) + '</small>' : '';
            html += '<button type="button" class="lgnp-lop-item' + (a.bSaiLoai ? ' khoa' : '') + '" data-idx="' + i + '"' + (a.bSaiLoai ? ' disabled' : '') + '>';
            html += '<span class="ngay"><b>' + me.getThu(x.NGAYHOC) + '</b><span>' + strNgayNgan + '</span>' + strNam + '</span>';
            html += '<span class="noidung">';
            html += '<span class="ten">' + (x.TENHOCPHAN || '') + '</span>';
            html += '<span class="mota">Tiết ' + a.k.tu + '-' + a.k.den + ' · ' + me.returnTwo(x.GIOBATDAU) + ':' + me.returnTwo(x.PHUTBATDAU)
                + ' · Phòng ' + (x.TENPHONGHOC || '?') + (x.TENLOPHOCPHAN ? ' · ' + x.TENLOPHOCPHAN : '') + '</span>';
            if (a.bSaiLoai) html += '<span class="lgnp-tag sai-loai">Lớp học phòng ' + me.getTenLoaiPhong(a.strLoai) + ' — không đổi sang phòng ' + d.KIEUPHONG + '</span>';
            else if (a.bCungGio) html += '<span class="lgnp-tag cung-gio">Cùng giờ — chỉ đổi phòng</span>';
            else if (d && iSoTiet > d.DEN - d.TU + 1) html += '<span class="lgnp-tag dai">' + iSoTiet + ' tiết — dài hơn ô trống</span>';
            html += '</span>';
            html += a.bSaiLoai ? '<span class="chon"><i class="fa-solid fa-lock"></i></span>' : '<span class="chon">Chọn <i class="fa-solid fa-chevron-right"></i></span>';
            html += '</button>';
        });
        $("#zoneDoi_DSLop").html(html);
        me.locDSLopCuaToi(); // đang gõ chữ lọc mà đổi khoảng ngày → áp lại bộ lọc cho danh sách mới
    },

    // Tham số API KhoiTaoThongTinYeuCauDoiLich cho 1 buổi dạy (modal đổi lịch + nạp danh mục phòng được đổi dùng chung)
    getThamSo_KhoiTaoDoiLich: function (objLop) {
        return {
            'action': 'KHCT_LichGiang_DoiLich/KhoiTaoThongTinYeuCauDoiLich',
            'type': 'GET',
            'strNguoiThucHien_Id': edu.system.userId,
            'strIdLichHoc': objLop.IDLICHHOC,
            'strIdHocPhan': objLop.IDHOCPHAN,
            'strIdPhongHoc': objLop.IDPHONGHOC,
            'strIdLopHocPhan': objLop.IDLOPHOCPHAN,
            'strNgayHoc': objLop.NGAYHOC,
            'strThu': objLop.THUHOC,
            'strTietBatDau': objLop.TIETBATDAU,
            'strTietKetThuc': objLop.TIETKETTHUC,
            'strGioBatDau': objLop.GIOBATDAU,
            'strPhutBatDau': objLop.PHUTBATDAU,
            'strGioKetThuc': objLop.GIOKETTHUC,
            'strPhutKetThuc': objLop.PHUTKETTHUC,
        };
    },

    // Danh mục phòng được phép đổi lịch vào = rsDanhMucPhong của KhoiTaoThongTinYeuCauDoiLich. API đó đòi 1 buổi dạy của mình
    // → lấy buổi đầu tiên trong tuần đang xem, nạp 1 lần/phiên. Tuần không có buổi dạy → chưa nạp được (tuần sau thử lại);
    // lỗi hoặc danh mục rỗng → objPhongDuocDoi giữ null = KHÔNG lọc (như trước), bước "Kiểm tra trùng lịch" của BE vẫn chặn.
    getPhongDuocDoi: function (callback) {
        var me = this;
        if (me.objPhongDuocDoi || me.bPhongDuocDoiLoi) { callback(); return; }
        me.getLichCuaToi(me.strNgayBatDau, me.strNgayKetThuc, function (dtLich) {
            var objLop = (dtLich || []).find(function (x) { return x.IDLICHHOC; });
            if (!objLop) { callback(); return; }
            me.goiMotLan('D|PhongDuocDoi', function (fnXong) {
                var obj_list = me.getThamSo_KhoiTaoDoiLich(objLop);
                edu.system.makeRequest({
                    success: function (data) {
                        fnXong(data.Success ? (data.Data || {}).rsDanhMucPhong : null);
                    },
                    error: function () {
                        fnXong(null);
                    },
                    type: 'GET',
                    action: obj_list.action,
                    contentType: true,
                    data: obj_list,
                }, false, false, false, null);
            }, function (dtPhong) {
                if (dtPhong && dtPhong.length > 0) {
                    var obj = {};
                    dtPhong.forEach(function (p) { obj[String(p.ID)] = 1; });
                    me.objPhongDuocDoi = obj;
                    console.log("Danh mục phòng được đổi lịch (rsDanhMucPhong): " + dtPhong.length + " phòng");
                } else {
                    me.bPhongDuocDoiLoi = true;
                    console.warn("Không nạp được danh mục phòng được đổi lịch — không lọc phòng ở lưới.");
                }
                callback();
            });
        });
    },

    // Phòng có được đổi lịch vào không (chưa có danh mục → coi như được, BE vẫn kiểm tra ở bước kiểm tra trùng lịch)
    isPhongDuocDoi: function (strPhongId) {
        var me = this;
        return !me.objPhongDuocDoi || !!me.objPhongDuocDoi[String(strPhongId)];
    },

    // Ô Trống của phòng không có trong danh mục được đổi → không bấm được (khỏi phải mở modal đổi lịch rồi mới biết bị chặn).
    // Danh mục chưa nạp thì nạp nền 1 lần rồi đánh dấu lại — không chặn việc vẽ lưới.
    capNhatOKhongDuocDoi: function () {
        var me = this;
        if (me.objPhongDuocDoi) { me.danhDauOKhongDuocDoi(); return; }
        me.getPhongDuocDoi(function () {
            if (me.objPhongDuocDoi) me.danhDauOKhongDuocDoi();
        });
    },

    danhDauOKhongDuocDoi: function () {
        var me = this;
        $("#scheduleGrid .schedule-module.is-free[data-room-id]").each(function () {
            if (me.isPhongDuocDoi($(this).attr("data-room-id"))) return;
            $(this).addClass("khong-doi").removeAttr("data-room-id").attr("title", "Phòng không có trong danh mục phòng được đổi lịch");
        });
    },

    // Mở modal yêu cầu đổi lịch cho 1 buổi dạy (objDich = ô trống đã chọn, null nếu mở từ thẻ lớp)
    moDoiLich: function (objLop, objDich) {
        var me = this;
        if (!objLop) return;
        me.objLopDoi = objLop;
        me.objDichDoi = objDich;
        me.dtGiangVienThayDoi = [];
        me.strLoaiPhongDoi = '';
        me.dtPhongTrongDoi = null;
        me.arrNgayDoi = [];
        me.iTokenLuoiDoi++;
        me.bFormDoiSan = false;
        me.bXetPhongLuoi = false; // mỗi lần mở: mặc định chỉ xét thời gian
        $("#chkDL_XetPhongLuoi").prop("checked", false);
        me.iTokenKiemLuoi++; // dừng lượt kiểm tra ô của buổi trước (nếu còn)
        $("#zoneDL_LuoiTienDo").empty();
        me.iSiSoDoi = null;
        $("#lblDL_GoiYPhong").text('');
        $("#txtDL_SucChuaTu").val('');
        $("#chkDL_BoQuaSC").prop("checked", false);
        me.capNhatNhanSiSoDoi();
        $("#zoneDL_LuoiBang, #zoneDL_LuoiCanhBao").empty();

        // Sĩ số lớp → mặc định lọc phòng đủ chỗ (chạy song song với khởi tạo; lỗi thì thôi không lọc sức chứa)
        var iTokenSiSo = ++me.iTokenSiSoDoi;
        me.getSiSoLop(objLop, function (iSiSo) {
            if (iTokenSiSo !== me.iTokenSiSoDoi) return;
            me.iSiSoDoi = iSiSo;
            me.capNhatNhanSiSoDoi();
            if (me.bFormDoiSan) me.veLaiComboPhongDoi();
        });

        var k = me.getKhoangTiet(objLop) || { tu: objLop.TIETBATDAU, den: objLop.TIETKETTHUC };
        $("#lblDL_TieuDe").text((objLop.TENHOCPHAN || '') + (objLop.TENLOPHOCPHAN ? ' · Lớp: ' + objLop.TENLOPHOCPHAN : ''));
        $("#lblDL_Cu").text(me.getThu(objLop.NGAYHOC) + ' ' + (objLop.NGAYHOC || '') + ' · Tiết ' + k.tu + '-' + k.den
            + ' (' + me.returnTwo(objLop.GIOBATDAU) + ':' + me.returnTwo(objLop.PHUTBATDAU) + ' - ' + me.returnTwo(objLop.GIOKETTHUC) + ':' + me.returnTwo(objLop.PHUTKETTHUC) + ')'
            + ' · Phòng ' + (objLop.TENPHONGHOC || '?'));
        $("#zoneDL_Form, #zoneDL_KetQua, #zoneDL_CanhBao").hide();
        $("#zoneDL_DangTai").html('<i class="fas fa-spinner fa-spin me-2"></i>Đang tải thông tin buổi học...').show();
        $("#btnDL_KiemTra, #btnDL_Gui").prop("disabled", true);
        me.moModal("modal_doilich");

        var obj_list = me.getThamSo_KhoiTaoDoiLich(objLop);
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.viewForm_DoiLich(data.Data || {});
                } else {
                    $("#zoneDL_DangTai").empty().append($('<span class="text-danger">').text(data.Message || 'Không khởi tạo được yêu cầu đổi lịch'));
                }
            },
            error: function (er) {
                $("#zoneDL_DangTai").empty().append($('<span class="text-danger">').text('Lỗi kết nối: ' + JSON.stringify(er)));
            },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
        }, false, false, false, null);
    },

    // Đổ dữ liệu khởi tạo vào form. Có ô trống đích thì điền ngày/tiết/phòng của ô đó (giữ nguyên số tiết của buổi học).
    viewForm_DoiLich: function (data) {
        var me = this;
        var objLop = me.objLopDoi;
        var objDich = me.objDichDoi;
        var aData = (data.rsThongTinChung || [])[0] || {};
        me.dtGiangVienThayDoi = data.rsGiangVien || [];
        me.dtDanhMucGV = data.rsDanhMucGiangVien || [];
        $("#txtDL_NoiDung").val(aData.NOIDUNG || '');

        var strNgay = aData.NGAYHOC_THAYDOI || objLop.NGAYHOC;
        var iTu = parseInt(aData.TIETBATDAU_THAYDOI || objLop.TIETBATDAU, 10);
        var iDen = parseInt(aData.TIETKETTHUC_THAYDOI || objLop.TIETKETTHUC, 10);
        var strPhong = aData.IDPHONGHOC_THAYDOI || objLop.IDPHONGHOC;
        var arrCanhBao = [];

        // Chỉ cho đổi sang phòng CÙNG LOẠI với phòng hiện tại: lớp TH (phòng máy) → phòng TH, lớp LT → phòng LT
        var strLoaiCu = me.getKieuPhong(objLop.IDPHONGHOC);
        var dtPhongDM = data.rsDanhMucPhong || [];
        var dtPhongHopLe = dtPhongDM;
        me.strLoaiPhongDoi = strLoaiCu;
        if (strLoaiCu) {
            dtPhongHopLe = dtPhongDM.filter(function (p) { return me.getKieuPhong(p.ID) === strLoaiCu; });
            if (dtPhongHopLe.length === 0) {
                // Không tra được loại phòng nào trong danh mục → không lọc, chỉ nhắc
                dtPhongHopLe = dtPhongDM;
                me.strLoaiPhongDoi = '';
                arrCanhBao.push('Chưa xác định được loại phòng trong danh mục — hãy chọn phòng cùng loại ' + me.getTenLoaiPhong(strLoaiCu) + '.');
            }
        }
        var bCoPhongDich = !!objDich && dtPhongHopLe.some(function (p) { return String(p.ID) === String(objDich.IDPHONGHOC); });
        if (objDich) {
            var k = me.getKhoangTiet(objLop) || { tu: iTu, den: iDen };
            var bCungGio = objLop.NGAYHOC === objDich.NGAYHOC && k.tu >= objDich.TU && k.den <= objDich.DEN;
            strNgay = objDich.NGAYHOC;
            iTu = bCungGio ? k.tu : objDich.TU;
            iDen = iTu + (k.den - k.tu);
            // Buổi dài hơn phần còn lại của ngày (VD 4 tiết vào ô T13-15): không điền tiết kết thúc > 15 (không có tiết 16).
            // KHÔNG "lùi" tiết bắt đầu cho vừa: BE cấm buổi vắt qua ca (đo 04/11/2026: BanKhongDuocPhepXepVuotQuaCaSang/Chieu), mà mọi buổi ≥ 4 tiết
            // lùi về cuối ngày đều vắt qua ca chiều/tối (T12-15) → lùi chỉ tạo lựa chọn bị từ chối. Để trống tiết, bắt chọn ô xanh trên lưới.
            if (iDen > 15) {
                arrCanhBao.push('Buổi học dài ' + (k.den - k.tu + 1) + ' tiết, không xếp vừa ô trống T' + objDich.TU + '-' + objDich.DEN + ' (một buổi không được vắt qua ca và không quá tiết 15) — hãy chọn một ô xanh khác trên lưới.');
                iTu = NaN;
                iDen = NaN;
            }
            if (bCoPhongDich) strPhong = objDich.IDPHONGHOC;
            else if (me.strLoaiPhongDoi && objDich.KIEUPHONG && objDich.KIEUPHONG !== me.strLoaiPhongDoi) {
                arrCanhBao.push('Lớp đang học phòng ' + me.getTenLoaiPhong(me.strLoaiPhongDoi) + ', không đổi sang phòng ' + objDich.TENPHONG + ' (' + objDich.KIEUPHONG + ') được — hãy chọn phòng cùng loại.');
            }
            else arrCanhBao.push('Phòng ' + objDich.TENPHONG + ' không có trong danh mục phòng được đổi — hãy chọn phòng khác.');
            if (iDen > objDich.DEN) arrCanhBao.push('Buổi học dài ' + (k.den - k.tu + 1) + ' tiết, vượt ô trống T' + objDich.TU + '-' + objDich.DEN + ' — nên bấm "Kiểm tra trùng lịch" trước khi gửi.');
        }
        $("#txtDL_Ngay").val(me.vnToIso(strNgay));
        $("#txtDL_TietBatDau").val(isNaN(iTu) ? '' : iTu);
        $("#txtDL_TietKetThuc").val(isNaN(iDen) ? '' : iDen);
        $("#lblDL_GoiYPhong").text(me.strLoaiPhongDoi ? '— chỉ hiện phòng ' + me.getTenLoaiPhong(me.strLoaiPhongDoi) + ', cùng loại phòng hiện tại' : '');

        // Phòng: danh mục của BE (đã lọc cùng loại) → vẽ tạm, rồi hỏi LAYPHONGHOCTRONG để chỉ giữ phòng trống ở ngày/giờ mới
        me.dtPhongHopLeDoi = dtPhongHopLe;
        me.genCombo_ToaNhaDoi();
        me.veLaiComboPhongDoi(strPhong); // đã áp sĩ số lớp nếu lấy được (không thì liệt kê đủ phòng cùng loại như trước)
        me.capNhatPhongTrong_DoiLich();

        // Giảng viên: mỗi giảng viên hiện tại → chọn giảng viên thay (mặc định giữ nguyên)
        var fnTenGV = function (g) {
            return (g.HODEM || '') + ' ' + (g.TEN || '') + (g.MASO ? ' - ' + g.MASO : '');
        };
        var strOptGV = '<option value="">Chọn giảng viên</option>' + (data.rsDanhMucGiangVien || []).map(function (g) {
            return '<option value="' + g.ID + '">' + fnTenGV(g) + '</option>';
        }).join('');
        var htmlGV = '';
        me.dtGiangVienThayDoi.forEach(function (gv) {
            htmlGV += '<div class="lgnp-dl-gv-row"><span class="cu" title="' + me.escAttr(fnTenGV(gv)) + '">' + fnTenGV(gv) + '</span>';
            htmlGV += '<i class="fa-solid fa-arrow-right"></i><select class="form-select" id="dropDL_GiangVien' + gv.ID + '"></select></div>';
        });
        $("#zoneDL_GiangVien").html(htmlGV ? '<label>Giảng viên</label>' + htmlGV : '');
        me.dtGiangVienThayDoi.forEach(function (gv) {
            $("#dropDL_GiangVien" + gv.ID).html(strOptGV).val(gv.ID)
                .select2({ dropdownParent: $("#modal_doilich"), width: '100%' });
        });

        if (arrCanhBao.length) $("#zoneDL_CanhBao").html('<i class="fa-solid fa-triangle-exclamation me-2"></i>' + arrCanhBao.join('<br/>')).show();
        $("#zoneDL_DangTai").hide();
        $("#zoneDL_Form").show();
        $("#btnDL_KiemTra, #btnDL_Gui").prop("disabled", false);
        me.bFormDoiSan = true;
        me.capNhatTomTatDoi(); // giảng viên đã dựng xong → tóm tắt "đang đổi gì" (mở ra thì chưa đổi gì, trừ khi vào từ ô trống)

        // Lưới chọn thời gian mới: mở ở tuần chứa ngày đang điền sẵn (ô trống đã bấm, hoặc ngày buổi học)
        me.strTuanDoi = me.formatVnDate(me.layThuHai(me.toDate(strNgay) || new Date()));
        me.veLuoiDoiLich();
    },

    // Vẽ ô chọn phòng của modal đổi lịch; ghi thêm sức chứa / loại phòng từ danh sách phòng đã cache (trùng ID).
    // Giữ phòng đang chọn nếu còn trong danh sách, không thì để trống cho giảng viên chọn lại.
    genCombo_PhongDoiLich: function (dtPhong, strPhongChon) {
        var me = this;
        var dtPhongCache = me.objCachePhong[''] || [];
        var strHienTai = me.objLopDoi ? String(me.objLopDoi.IDPHONGHOC || '') : '';
        // Phòng hiện tại của buổi lên đầu danh sách (đổi lịch không bắt buộc đổi phòng)
        var arrPhong = dtPhong.slice();
        for (var i = 0; i < arrPhong.length; i++) {
            if (strHienTai && String(arrPhong[i].ID) === strHienTai) { arrPhong.unshift(arrPhong.splice(i, 1)[0]); break; }
        }
        var htmlPhong = '<option value="">Chọn phòng học</option>';
        arrPhong.forEach(function (p) {
            var r = dtPhongCache.find(function (x) { return String(x.ID) === String(p.ID); });
            var strThem = '';
            if (r) {
                var iSucChua = me.getSucChua(r);
                strThem = (iSucChua !== null ? ' · ' + iSucChua + ' chỗ' : '') + (me.getLoaiPhongDoi(r) ? ' · ' + me.getLoaiPhongDoi(r) : '');
            }
            if (strHienTai && String(p.ID) === strHienTai) strThem += ' — phòng hiện tại';
            htmlPhong += '<option value="' + me.escAttr(p.ID) + '">' + me.escAttr(p.TENPHONGHOC || p.MA || '') + strThem + '</option>';
        });
        var $dropPhong = $("#dropDL_PhongHoc");
        if ($dropPhong.hasClass("select2-hidden-accessible")) $dropPhong.select2("destroy");
        var bCon = dtPhong.some(function (p) { return String(p.ID) === String(strPhongChon); });
        $dropPhong.html(htmlPhong).val(bCon ? strPhongChon : '');
        $dropPhong.select2({ dropdownParent: $("#modal_doilich"), width: '100%' });
        me.capNhatTomTatDoi(); // phòng được chọn bằng code (không bắn change) → cập nhật dòng tóm tắt "đang đổi gì"
        return bCon;
    },

    // ═══ Đổi lịch KHÔNG có nghĩa là phải đổi phòng (sếp 13/11/2026). Một yêu cầu có thể chỉ gồm 1 trong các nhánh:
    //   1. chỉ đổi GIẢNG VIÊN (ngày, tiết, phòng giữ nguyên)   2. đổi PHÒNG   3. đổi THỜI GIAN (kèm hoặc không kèm đổi phòng)
    // Nhánh nào cũng không bắt buộc chọn "phòng mới": ô Phòng học mặc định là phòng hiện tại và luôn chọn được khi giữ nguyên ngày + tiết.

    // Form đang giữ NGUYÊN ngày + tiết của buổi hiện tại?
    giuNguyenThoiGian: function () {
        var me = this;
        var objLop = me.objLopDoi;
        var k = objLop ? me.getKhoangTiet(objLop) : null;
        if (!k) return false;
        return me.isoToVn($("#txtDL_Ngay").val()) === objLop.NGAYHOC
            && parseInt($("#txtDL_TietBatDau").val(), 10) === k.tu
            && parseInt($("#txtDL_TietKetThuc").val(), 10) === k.den;
    },

    // Đang đổi những gì so với buổi hiện tại: { gv, phong, thoigian }
    getThayDoiDoiLich: function () {
        var me = this;
        var objLop = me.objLopDoi;
        if (!objLop) return { gv: false, phong: false, thoigian: false };
        var strPhong = $("#dropDL_PhongHoc").val();
        return {
            gv: (me.dtGiangVienThayDoi || []).some(function (gv) {
                var strMoi = $("#dropDL_GiangVien" + gv.ID).val();
                return !!strMoi && String(strMoi) !== String(gv.ID);
            }),
            phong: !!strPhong && String(strPhong) !== String(objLop.IDPHONGHOC),
            thoigian: !me.giuNguyenThoiGian()
        };
    },

    // Dòng tóm tắt phía trên form: "Đang đổi: Giảng viên · Phòng · Thời gian" (hoặc nhắc chưa đổi gì)
    capNhatTomTatDoi: function () {
        var me = this;
        var $z = $("#zoneDL_TomTat");
        if (!$z.length || !me.objLopDoi) return;
        var t = me.getThayDoiDoiLich();
        var arr = [];
        if (t.gv) arr.push('Giảng viên');
        if (t.phong) arr.push('Phòng');
        if (t.thoigian) arr.push('Thời gian');
        $z.toggleClass("rong", arr.length === 0).empty();
        if (arr.length === 0) {
            $z.append($('<span>').text('Chưa thay đổi gì — chọn đổi giảng viên, phòng và/hoặc thời gian (không bắt buộc đổi phòng).'));
            return;
        }
        $z.append($('<span class="nhan">').text('Đang đổi:'));
        arr.forEach(function (s) { $z.append($('<span class="chip">').text(s)); });
    },

    // Khung giờ tiết (mỗi tiết 50 phút) — dùng khi trên lưới chưa có lịch thật của tiết đó để lấy giờ
    arrGioTiet: [[6, 45], [7, 40], [8, 35], [9, 30], [10, 25], [11, 20], [13, 0], [13, 55], [14, 50], [15, 45], [16, 40], [17, 35], [18, 30], [19, 25], [20, 20]],

    // Giờ bắt đầu (hoặc kết thúc) của 1 tiết: ưu tiên lấy từ lịch thật đang tải trên lưới, không có thì theo khung chuẩn
    getGioTiet: function (iTiet, bKetThuc) {
        var me = this;
        if (!(iTiet >= 1 && iTiet <= 15)) return null;
        var src = (me.dtLichHoc || []).find(function (e) {
            return bKetThuc ? (parseInt(e.TIETKETTHUC, 10) === iTiet && e.GIOKETTHUC != null)
                : (parseInt(e.TIETBATDAU, 10) === iTiet && e.GIOBATDAU != null);
        });
        if (src) {
            return bKetThuc ? { gio: parseInt(src.GIOKETTHUC, 10), phut: parseInt(src.PHUTKETTHUC, 10) || 0 }
                : { gio: parseInt(src.GIOBATDAU, 10), phut: parseInt(src.PHUTBATDAU, 10) || 0 };
        }
        var g = me.arrGioTiet[iTiet - 1];
        var iPhut = g[0] * 60 + g[1] + (bKetThuc ? 50 : 0);
        return { gio: Math.floor(iPhut / 60), phut: iPhut % 60 };
    },

    // Hỏi BE phòng trống ở ngày/giờ mới (TKB_CHUNG.LAYPHONGHOCTRONG) → ô chọn phòng chỉ còn phòng trống cùng loại.
    // Lỗi / thiếu ngày-tiết thì giữ danh sách cùng loại như cũ (vẫn còn nút Kiểm tra trùng lịch).
    capNhatPhongTrong_DoiLich: function () {
        var me = this;
        var objLop = me.objLopDoi;
        var dtHopLe = me.dtPhongHopLeDoi || [];
        var iToken = me.iTokenPhongTrong = (me.iTokenPhongTrong || 0) + 1;
        me.dtPhongTrongDoi = null; // kết quả của ngày/tiết cũ không còn dùng được cho bộ lọc sức chứa
        var strNgay = me.isoToVn($("#txtDL_Ngay").val());
        var bd = me.getGioTiet(parseInt($("#txtDL_TietBatDau").val(), 10), false);
        var kt = me.getGioTiet(parseInt($("#txtDL_TietKetThuc").val(), 10), true);
        var strLoai = me.strLoaiPhongDoi ? me.getTenLoaiPhong(me.strLoaiPhongDoi) : '';
        if (!objLop || !strNgay || !bd || !kt) {
            $("#lblDL_GoiYPhong").text(strLoai ? '— chỉ hiện phòng ' + strLoai + ', cùng loại phòng hiện tại' : '');
            return;
        }
        $("#lblDL_GoiYPhong").text('— đang tìm phòng trống...');
        var obj_save = {
            'action': 'SV_TKB_Chung_MH/DQAYEQkODwYJDgIVEw4PBgPP',
            'func': 'TKB_CHUNG.LAYPHONGHOCTRONG',
            'iM': edu.system.iM,
            'strNgay': strNgay,
            'dGioBatDau': bd.gio,
            'dPhutBatDau': bd.phut,
            'dGioKetThuc': kt.gio,
            'dPhutKetThuc': kt.phut,
            // Không lọc loại phòng ở BE: gửi 'LT'/'TH' thì modal ra 0 phòng (nghi proc không so được mã chữ này với cột loại phòng).
            // Loại phòng đã lọc ở FE qua dtPhongHopLeDoi (cùng loại phòng hiện tại).
            'strKieuPhong': '',
            'dSucChuaTu': null,     // NUMBER rỗng phải gửi null
            'dSucChuaDen': null,
            'dIdToaNha': null,      // không lọc tòa (ID tòa trên trang là chuỗi, cột BE là NUMBER)
            'strIdLichBoQua': objLop.IDLICHHOC || '',
        };
        var strKhung = 'T' + $("#txtDL_TietBatDau").val() + '-' + $("#txtDL_TietKetThuc").val() + ' ngày ' + strNgay;
        edu.system.makeRequest({
            success: function (data) {
                if (iToken !== me.iTokenPhongTrong) return; // đã đổi ngày/tiết khác
                if (!data.Success) {
                    console.error("LAYPHONGHOCTRONG lỗi:", data, "tham số:", obj_save);
                    $("#lblDL_GoiYPhong").text('— chưa lấy được phòng trống (' + (data.Message || 'lỗi') + '), đang hiện tất cả phòng ' + strLoai);
                    return;
                }
                var dtTrong = data.Data || [];
                if (dtTrong.length > 0) console.log("LAYPHONGHOCTRONG các cột:", Object.keys(dtTrong[0]));
                var objTrong = {};
                dtTrong.forEach(function (r) { objTrong[String(r.ID || r.IDPHONGHOC || r.TKB_PHONGHOC_ID)] = 1; });
                var dtHienThi = dtHopLe.filter(function (p) { return objTrong[String(p.ID)]; });
                if (dtTrong.length > 0 && dtHienThi.length === 0) {
                    // BE có phòng trống mà không phòng nào khớp danh mục được đổi → in ra để so mã phòng 2 bên
                    console.warn("Đổi lịch: " + dtTrong.length + " phòng trống nhưng 0 phòng khớp danh mục " + dtHopLe.length + " phòng cùng loại '" + me.strLoaiPhongDoi + "'",
                        { mauPhongTrong: dtTrong.slice(0, 3), mauDanhMuc: dtHopLe.slice(0, 3) });
                }
                // Vẽ combo phòng (có lọc sức chứa tối thiểu nếu đã nhập) + nhãn số phòng trống
                me.dtPhongTrongDoi = dtHienThi;
                me.strKhungPhongDoi = strKhung;
                me.veLaiComboPhongDoi();
                $("#zoneDL_KetQua").hide();
            },
            error: function () {
                if (iToken !== me.iTokenPhongTrong) return;
                $("#lblDL_GoiYPhong").text('— chưa lấy được phòng trống, đang hiện tất cả phòng ' + strLoai);
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
        }, false, false, false, null);
    },

    // Tham số gửi BE — cùng bộ trường với lichgiang.js (save_DoiLich / save_KiemTraTrungLich);
    // các trường *_ThayDoi về Thứ/Giờ/Phút bên đó đọc từ ô không tồn tại (txtAAAA) nên luôn là "" → giữ nguyên "".
    // objGhiDe (tùy chọn): các tham số *_ThayDoi muốn thay giá trị đọc từ form — dùng khi kiểm tra từng ô trên lưới (kiemTraMotO)
    getThamSo_DoiLich: function (objGhiDe) {
        var me = this;
        var objLich = me.objLopDoi;
        var arrGiangVien_Id = [];
        var arrGiangVienThayDoi_Id = [];
        me.dtGiangVienThayDoi.forEach(function (e) {
            arrGiangVien_Id.push(e.ID);
            arrGiangVienThayDoi_Id.push($("#dropDL_GiangVien" + e.ID).val());
        });
        var objThamSo = {
            'strIdLichHoc': objLich.IDLICHHOC,
            'strIdHocPhan': objLich.IDHOCPHAN,
            'strIdPhongHoc': objLich.IDPHONGHOC,
            'strIdLopHocPhan': objLich.IDLOPHOCPHAN,
            'strNgayHoc': objLich.NGAYHOC,
            'strThu': objLich.THUHOC,
            'strTietBatDau': objLich.TIETBATDAU,
            'strTietKetThuc': objLich.TIETKETTHUC,
            'strGioBatDau': objLich.GIOBATDAU,
            'strPhutBatDau': objLich.PHUTBATDAU,
            'strGioKetThuc': objLich.GIOKETTHUC,
            'strPhutKetThuc': objLich.PHUTKETTHUC,
            'strIdHinhThucXep': objLich.IDHINHTHUCXEP,
            'strNguoiThucHien_Id': edu.system.userId,
            'strNoiDung': edu.util.getValById('txtDL_NoiDung'),
            'strIdPhongHoc_ThayDoi': edu.util.getValById('dropDL_PhongHoc'),
            'strNgayHoc_ThayDoi': me.isoToVn(edu.util.getValById('txtDL_Ngay')),
            'strThu_ThayDoi': '',
            'strTietBatDau_ThayDoi': edu.util.getValById('txtDL_TietBatDau'),
            'strTietKetThuc_ThayDoi': edu.util.getValById('txtDL_TietKetThuc'),
            'strGioBatDau_ThayDoi': '',
            'strPhutBatDau_ThayDoi': '',
            'strGioKetThuc_ThayDoi': '',
            'strPhutKetThuc_ThayDoi': '',
            'strGiangVien_Ids': arrGiangVien_Id.toString(),
            'strGiangVien_ThayDoi_Ids': arrGiangVienThayDoi_Id.toString(),
        };
        return $.extend(objThamSo, objGhiDe || {});
    },

    // Kết quả kiểm tra / lỗi hiện ngay trong modal (không bật thêm alert chồng lên modal)
    hienKetQuaDoiLich: function (strLoai, strThongBao) {
        var strIcon = strLoai === 'ok' ? 'fa-circle-check' : (strLoai === 'dang' ? 'fa-spinner fa-spin' : 'fa-circle-exclamation');
        $("#zoneDL_KetQua").attr("class", "lgnp-dl-ketqua " + strLoai)
            .empty().append('<i class="fa-solid ' + strIcon + ' me-2"></i>').append($("<span>").text(strThongBao)).show();
    },

    // ═══ Lưới chọn thời gian mới (kiểu phần mềm TKB): tiết 1-15 × 7 ngày, ô xanh = giảng viên của lớp rảnh ═══
    // Bấm ô xanh → điền ngày + tiết (tiết kết thúc = tiết bắt đầu + số tiết của buổi) → tự tìm phòng trống đúng loại.
    // Lưới chỉ xét lịch giảng viên (API sẵn có); phòng + lịch sinh viên được kiểm tra khi chọn phòng ("Kiểm tra trùng lịch").

    // Thứ 2 của tuần chứa ngày d
    layThuHai: function (d) {
        var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
        return x;
    },

    // Chuyển tuần trên lưới: iSoNgay = ±7; dMoc = ngày bất kỳ (nhảy tới tuần chứa nó); không truyền gì = về tuần của buổi học
    chuyenTuanDoi: function (iSoNgay, dMoc) {
        var me = this;
        var dDau;
        if (dMoc) {
            dDau = me.layThuHai(dMoc);
        } else if (iSoNgay) {
            dDau = me.toDate(me.strTuanDoi) || me.layThuHai(new Date());
            dDau.setDate(dDau.getDate() + iSoNgay);
        } else {
            dDau = me.layThuHai(me.toDate(me.objLopDoi && me.objLopDoi.NGAYHOC) || new Date());
        }
        me.strTuanDoi = me.formatVnDate(dDau);
        me.veLuoiDoiLich();
    },

    // Lịch dạy của 1 giảng viên bất kỳ trong khoảng ngày (cùng API trang bận/rỗi giảng viên) — cache 5 phút. Lỗi → callback(null)
    getLichGiangVien: function (strGV_Id, strNgayBatDau, strNgayKetThuc, callback) {
        var me = this;
        var strKey = 'V|' + strGV_Id + '|' + strNgayBatDau + '|' + strNgayKetThuc;
        var objCache = me.objCacheLich[strKey];
        if (objCache && (new Date().getTime() - objCache.t) < me.iCacheTTL) { callback(objCache.data); return; }
        me.goiMotLan(strKey, function (fnXong) {
            var obj_list = {
                'action': 'NS_ThongTinCanBo/LayDSLichGiang',
                'type': 'GET',
                'strNhanSu_HoSoCanBo_Id': strGV_Id,
                'strNgayBatDau': strNgayBatDau,
                'strNgayKetThuc': strNgayKetThuc,
                'strNgayDangChon': strNgayBatDau,
            };
            edu.system.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        var dt = data.Data || [];
                        me.objCacheLich[strKey] = { t: new Date().getTime(), data: dt };
                        fnXong(dt);
                    } else {
                        fnXong(null);
                    }
                },
                error: function () {
                    fnXong(null);
                },
                type: 'GET',
                action: obj_list.action,
                contentType: true,
                data: obj_list,
            }, false, false, false, null);
        }, callback);
    },

    // Vẽ lưới tuần me.strTuanDoi: tải lịch từng giảng viên của lớp (song song) rồi tô ô trống / bận
    veLuoiDoiLich: function () {
        var me = this;
        var objLop = me.objLopDoi;
        if (!objLop || !me.strTuanDoi) return;
        var iToken = ++me.iTokenLuoiDoi;
        var dDau = me.toDate(me.strTuanDoi);
        var arrNgay = [];
        for (var i = 0; i < 7; i++) {
            var d = new Date(dDau.getFullYear(), dDau.getMonth(), dDau.getDate() + i);
            var strVn = me.formatVnDate(d);
            arrNgay.push({ vn: strVn, iso: me.vnToIso(strVn), thu: d.getDay(), d: d });
        }
        me.arrNgayDoi = arrNgay;
        $("#lblDL_Tuan").text('Tuần ' + arrNgay[0].vn.substr(0, 5) + ' - ' + arrNgay[6].vn);
        $("#txtDL_DenTuan").val('');
        $("#zoneDL_LuoiBang").html('<div class="lgnp-dl-luoi-tai"><i class="fas fa-spinner fa-spin me-2"></i>Đang tải lịch giảng viên...</div>');

        var k = me.getKhoangTiet(objLop);
        me.iSoTietDoi = k ? Math.max(1, k.den - k.tu + 1) : 3;
        me.objBanDoi = {};
        me.arrGVKhongDoiChieu = [];
        var arrGV = me.layDSGVTrongLuoi();
        if (arrGV.length === 0) { me.genHtml_LuoiDoi(); return; }
        var iXong = 0;
        arrGV.forEach(function (gv) {
            me.getLichGiangVien(gv.ID, arrNgay[0].vn, arrNgay[6].vn, function (dtLich) {
                if (iToken !== me.iTokenLuoiDoi) return; // đã chuyển tuần khác
                me.ghiLichBanDoi(gv, dtLich);
                if (++iXong === arrGV.length) me.genHtml_LuoiDoi();
            });
        });
    },

    // Giảng viên dùng để tô ô bận: giảng viên của lớp; đã chọn người dạy thay ở ô bên phải thì lấy lịch của người thay
    // (người thay không dạy lớp này nên đánh dấu bThayThe để khỏi đối chiếu "lịch phải chứa buổi đang đổi")
    layDSGVTrongLuoi: function () {
        var me = this;
        var arr = [];
        (me.dtGiangVienThayDoi || []).forEach(function (gv) {
            var strMoi = $("#dropDL_GiangVien" + gv.ID).val();
            var objMoi = strMoi && String(strMoi) !== String(gv.ID)
                ? (me.dtDanhMucGV || []).find(function (g) { return String(g.ID) === String(strMoi); })
                : null;
            var o = objMoi ? $.extend({}, objMoi, { bThayThe: true }) : gv;
            if (!arr.some(function (x) { return String(x.ID) === String(o.ID); })) arr.push(o);
        });
        return arr;
    },

    // Ghi lịch dạy của 1 giảng viên vào bản đồ bận 'dd/MM/yyyy|tiết' (bỏ chính buổi đang đổi)
    ghiLichBanDoi: function (gv, dtLich) {
        var me = this;
        var objLop = me.objLopDoi;
        var strTenGV = ((gv.HODEM || '') + ' ' + (gv.TEN || '')).trim() || gv.MASO || 'Giảng viên';
        if (dtLich === null) { me.arrGVKhongDoiChieu.push(strTenGV + ' (không tải được lịch)'); return; }
        // Đối chiếu: tuần đang xem chứa buổi cần đổi mà lịch của giảng viên không có buổi đó → mã giảng viên lệch / API trả thiếu
        var bTuanCoBuoi = me.arrNgayDoi.some(function (n) { return n.vn === objLop.NGAYHOC; });
        if (bTuanCoBuoi && !gv.bThayThe && !dtLich.some(function (x) {
            return x.NGAYHOC === objLop.NGAYHOC && (x.IDLICHHOC === objLop.IDLICHHOC || x.IDLOPHOCPHAN === objLop.IDLOPHOCPHAN);
        })) {
            me.arrGVKhongDoiChieu.push(strTenGV + ' (lịch không khớp buổi học hiện tại)');
        }
        dtLich.forEach(function (x) {
            if (x.IDLICHHOC && objLop.IDLICHHOC && x.IDLICHHOC === objLop.IDLICHHOC) return;
            var k = me.getKhoangTiet(x);
            if (!k) return;
            for (var t = k.tu; t <= k.den; t++) {
                var strKey = x.NGAYHOC + '|' + t;
                (me.objBanDoi[strKey] = me.objBanDoi[strKey] || []).push({ gv: strTenGV, hp: x.TENHOCPHAN || '', tu: k.tu, den: k.den });
            }
        });
    },

    // Trạng thái 1 ô (ngày n, tiết t): hien-tai | qua | ban | trong
    layTrangThaiOLuoiDoi: function (n, t, dHomNay, k) {
        var me = this;
        var objLop = me.objLopDoi;
        if (k && n.vn === objLop.NGAYHOC && t >= k.tu && t <= k.den) {
            return { cls: 'hien-tai', text: t === k.tu ? 'Buổi này' : '', tip: 'Buổi học hiện tại (T' + k.tu + '-' + k.den + ')' };
        }
        if (n.d < dHomNay) return { cls: 'qua', text: '', tip: n.vn + ': ngày đã qua' };
        var arrBan = me.objBanDoi[n.vn + '|' + t];
        if (arrBan) {
            var bDau = arrBan.some(function (b) { return b.tu === t; });
            return {
                cls: 'ban',
                text: bDau ? me.escAttr(arrBan[0].hp || 'Bận') : '',
                tip: arrBan.map(function (b) { return b.gv + ' bận: ' + b.hp + ' (T' + b.tu + '-' + b.den + ')'; }).join('\n')
            };
        }
        return { cls: 'trong', text: '', tip: me.getThu(n.vn) + ' ' + n.vn + ' · tiết ' + t + ' — giảng viên rảnh, bấm để chọn' };
    },

    genHtml_LuoiDoi: function () {
        var me = this;
        var objLop = me.objLopDoi;
        var arrNgay = me.arrNgayDoi || [];
        var k = me.getKhoangTiet(objLop);
        var dHomNay = new Date();
        dHomNay = new Date(dHomNay.getFullYear(), dHomNay.getMonth(), dHomNay.getDate());
        var html = '<div class="dl-luoi"><div class="dau"></div>';
        arrNgay.forEach(function (n) {
            html += '<div class="dau' + (n.d.getTime() === dHomNay.getTime() ? ' hom-nay' : '') + '">' + me.getThu(n.vn) + '<small>' + n.vn.substr(0, 5) + '</small></div>';
        });
        for (var t = 1; t <= 15; t++) {
            var strBuoi = t <= 6 ? 'sang' : (t <= 12 ? 'chieu' : 'toi');
            var strDauBuoi = (t === 7 || t === 13) ? ' dau-buoi' : '';
            var bd = me.getGioTiet(t, false);
            html += '<div class="tiet ' + strBuoi + strDauBuoi + '">T' + t + (bd ? '<small>' + me.returnTwo(bd.gio) + ':' + me.returnTwo(bd.phut) + '</small>' : '') + '</div>';
            arrNgay.forEach(function (n) {
                var o = me.layTrangThaiOLuoiDoi(n, t, dHomNay, k);
                html += '<div class="dl-o ' + o.cls + strDauBuoi + '" data-ngay="' + n.vn + '" data-tiet="' + t + '" title="' + me.escAttr(o.tip) + '">' + o.text + '</div>';
            });
        }
        html += '</div>';
        $("#zoneDL_LuoiBang").html(html);

        var arrCanhBao = [];
        if ((me.dtGiangVienThayDoi || []).length === 0) {
            arrCanhBao.push('Buổi học chưa có giảng viên nên lưới chỉ thể hiện ngày giờ, chưa xét lịch bận.');
        } else if (me.arrGVKhongDoiChieu.length) {
            arrCanhBao.push('Chưa đối chiếu được lịch giảng viên: ' + me.arrGVKhongDoiChieu.join('; ') + ' — ô xanh chỉ mang tính tham khảo, hệ thống vẫn kiểm tra trùng lịch sau khi chọn phòng.');
        }
        var $cb = $("#zoneDL_LuoiCanhBao");
        if (arrCanhBao.length) $cb.empty().append('<i class="fa-solid fa-triangle-exclamation me-2"></i>').append($('<span>').text(arrCanhBao.join(' '))).show();
        else $cb.hide().empty();
        me.dongBoOChonLuoi();

        // Ô xanh = đổi được: vẽ xong thì lặp hàm kiểm tra cho từng ô của tuần này. Chờ 500ms để lật tuần/đổi phòng liên tục không bắn request.
        var iTokenKiem = ++me.iTokenKiemLuoi;
        $("#zoneDL_LuoiTienDo").attr("class", "lgnp-dl-luoi-tiendo")
            .empty().append('<i class="fas fa-spinner fa-spin me-1"></i>').append($('<span>').text('Đang chuẩn bị kiểm tra các ô trong tuần...'));
        setTimeout(function () { me.kiemTraLuoiDoi(iTokenKiem); }, 500);
    },

    // ═══ Ô xanh = đổi được (sếp Anh Tú 03/11/2026: "anh for hàm đổi lịch để xem đổi được không; 1 tuần chọn để for thôi, cho đỡ nặng") ═══
    // Lặp ĐÚNG hàm của bước "Kiểm tra trùng lịch" (KiemTraLichCanDoi) cho từng ô của tuần đang xem — không có hàm BE riêng.
    // Một ô = 1 lời gọi (ngày, tiết bắt đầu, tiết kết thúc = bắt đầu + số tiết của buổi - 1, phòng đang chọn trong form).
    // Chỉ gọi cho ô giảng viên rảnh và đủ tiết liên tiếp (ô đã qua / giảng viên bận / không đủ tiết thì khỏi hỏi máy chủ).
    // Tối đa iMaxConcurrent request cùng lúc, cache từng ô; lỗi liên tiếp thì dừng — ô còn lại giữ xanh nhạt (mới chỉ xét giảng viên).

    // Phòng đưa vào hàm kiểm tra khi lặp lưới. Anh Tú 26/11/2026: "muốn không check phòng trước thì ĐỪNG truyền phòng vào — hàm đổi lịch không phòng
    // để check thời gian thôi; để phòng thì là với phòng đang chọn; bỏ chọn phòng đi thì là thời gian, mình linh hoạt sử dụng".
    // → MẶC ĐỊNH không truyền phòng (chỉ xét thời gian: giảng viên + sinh viên, giống TKB "[Không có phòng học]"); tick "Kiểm cả theo phòng đang chọn" mới truyền.
    // Giảng viên bấm 1 ô giờ rồi mới chọn phòng (danh sách phòng trống) và kiểm tra lại với phòng đó.
    getPhongKiemLuoi: function () {
        var me = this;
        if (!me.bXetPhongLuoi) return '';
        return $("#dropDL_PhongHoc").val() || (me.objLopDoi ? String(me.objLopDoi.IDPHONGHOC || '') : '');
    },

    getTenPhongDoi: function (strPhong_Id) {
        var me = this;
        var p = (me.dtPhongHopLeDoi || []).find(function (x) { return String(x.ID) === String(strPhong_Id); });
        if (p) return p.TENPHONGHOC || p.MA || '';
        return me.objLopDoi && String(me.objLopDoi.IDPHONGHOC) === String(strPhong_Id) ? (me.objLopDoi.TENPHONGHOC || '') : '';
    },

    // Mã quy tắc BE trả trong Message của KiemTraLichCanDoi / GuiYeuCauDoiLich (Success=false) → câu tiếng Việt. Mã lạ giữ nguyên để còn tra.
    objMaLoiKiemTra: {
        'BanKhongDuocPhepXepVuotQuaCaSang': 'Buổi học vắt qua ca sáng — không được xếp vượt ca (chọn tiết bắt đầu sao cho cả buổi nằm trong 1 ca)',
        'BanKhongDuocPhepXepVuotQuaCaChieu': 'Buổi học vắt qua ca chiều — không được xếp vượt ca (chọn tiết bắt đầu sao cho cả buổi nằm trong 1 ca)',
        'DaBiTrungLich': 'Đã bị trùng lịch'
    },
    // BE còn trả mã kèm chi tiết, VD "DaBiTrungLich. Phong: VPC1-407; Thu: 2; Tiet: 1 -> 3" (đo 13/11/2026) → "Đã bị trùng lịch — Phòng VPC1-407 · Thứ 2 · Tiết 1 → 3"
    reMaQuyTac: /^((?:[A-Z][a-z0-9]+){2,})(?:\.\s*(.*))?$/,
    dichMaLoiKiemTra: function (strMsg) {
        var m = this.reMaQuyTac.exec($.trim(strMsg || ''));
        if (!m) return strMsg;
        var strDich = this.objMaLoiKiemTra[m[1]] || m[1];
        if (!m[2]) return strDich;
        var objKhoa = { Phong: 'Phòng', Thu: 'Thứ', Tiet: 'Tiết', Ngay: 'Ngày', GiangVien: 'Giảng viên', LopHocPhan: 'Lớp học phần' };
        var arr = m[2].split(/;\s*/).map(function (p) {
            var kv = /^([^:]+):\s*(.*)$/.exec(p);
            if (!kv) return p;
            var strKhoa = $.trim(kv[1]);
            return (objKhoa[strKhoa] || strKhoa) + ' ' + kv[2].replace(/\s*->\s*/g, ' → ');
        });
        return strDich + ' — ' + arr.join(' · ');
    },

    // 1 ô = 1 lần gọi KiemTraLichCanDoi. callback({ ok, ly, ca }) hoặc callback(null, strLoi) khi lỗi / không trả dữ liệu
    // (lỗi không cache → "Kiểm tra lại" gọi lại được; strLoi = nguyên văn BE báo, để hiện lên màn hình cho biết vì sao)
    kiemTraMotO: function (strNgay, iTu, iDen, strPhong_Id, callback) {
        var me = this;
        var obj_list = $.extend({
            'action': 'KHCT_LichGiang_DoiLich/KiemTraLichCanDoi',
            'type': 'GET',
        }, me.getThamSo_DoiLich({
            'strNoiDung': '',
            'strIdPhongHoc_ThayDoi': strPhong_Id,
            'strNgayHoc_ThayDoi': strNgay,
            'strTietBatDau_ThayDoi': iTu,
            'strTietKetThuc_ThayDoi': iDen,
        }));
        var strKey = 'K|' + obj_list.strIdLichHoc + '|' + strNgay + '|' + iTu + '|' + iDen + '|' + strPhong_Id + '|' + obj_list.strGiangVien_ThayDoi_Ids;
        var objCache = me.objCacheLich[strKey];
        if (objCache && (new Date().getTime() - objCache.t) < me.iCacheTTL) { callback(objCache.data); return; }
        edu.system.makeRequest({
            success: function (data) {
                var strMa = data.Message || '';
                // Success=false + Message bắt đầu bằng MÃ QUY TẮC dạng PascalCase (VD BanKhongDuocPhepXepVuotQuaCaSang = buổi vắt qua ca sáng;
                // DaBiTrungLich. Phong: VPC1-407; Thu: 2; Tiet: 1 -> 3 = trùng lịch, có chi tiết phía sau) = BE trả lời "ô này không đổi được" —
                // đây là KẾT QUẢ kiểm tra, không phải lỗi máy chủ (đo trên BE thật 04/11 và 13/11/2026). Lỗi hệ thống (ORA-..., chữ thường có dấu cách,
                // không có Message) mới tính là lỗi → dừng vòng lặp khi lỗi liên tiếp.
                if (!data.Success && me.reMaQuyTac.test($.trim(strMa))) {
                    var kqTuChoi = { ok: false, ly: me.dichMaLoiKiemTra(strMa), ca: /^BanKhongDuocPhepXepVuotQuaCa/.test(strMa) };
                    me.objCacheLich[strKey] = { t: new Date().getTime(), data: kqTuChoi };
                    callback(kqTuChoi);
                    return;
                }
                var dt = data.Success ? (data.Data || []) : [];
                if (dt.length === 0) {
                    var strLoi = data.Success ? 'BE không trả dữ liệu kiểm tra (Data rỗng)' : (strMa || 'BE trả Success=false, không có Message');
                    console.warn("KiemTraLichCanDoi (ô " + strNgay + " tiết " + iTu + "-" + iDen + ") lỗi:", strLoi, "tham số:", obj_list, "phản hồi:", data);
                    callback(null, strLoi);
                    return;
                }
                // HOPLE xét giống bước "Kiểm tra trùng lịch" (save_KiemTraTrungLich)
                var kq = { ok: !!dt[0].HOPLE, ly: dt[0].THONGTINLOI || '' };
                me.objCacheLich[strKey] = { t: new Date().getTime(), data: kq };
                callback(kq);
            },
            error: function (er) {
                var strLoi = 'lỗi kết nối' + (er && er.status ? ' HTTP ' + er.status : '') + (er && er.statusText ? ' ' + er.statusText : '');
                console.warn("KiemTraLichCanDoi (ô " + strNgay + " tiết " + iTu + "-" + iDen + ") " + strLoi, "tham số:", obj_list, "phản hồi:", er);
                callback(null, strLoi);
            },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
        }, false, false, false, null);
    },

    capNhatTienDoKiemLuoi: function (strTrangThai, iXong, iTong, strTenPhong, iDoiDuoc, iLoi, strLoiDau, iVatCa) {
        var $z = $("#zoneDL_LuoiTienDo").attr("class", "lgnp-dl-luoi-tiendo " + (strTrangThai === 'dang' ? '' : strTrangThai));
        var strPhongTxt = strTenPhong ? ' với phòng ' + strTenPhong : (this.bXetPhongLuoi ? '' : ' (chỉ xét thời gian, chưa xét phòng)');
        var strIcon = strTrangThai === 'dang' ? 'fas fa-spinner fa-spin' : (strTrangThai === 'xong' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation');
        var strNoiDung;
        if (strTrangThai === 'dang') strNoiDung = 'Đang kiểm tra ' + iXong + '/' + iTong + ' ô' + strPhongTxt + '...';
        else if (iTong === 0) strNoiDung = 'Tuần này không có ô nào để kiểm tra (giảng viên bận hoặc ngày đã qua).';
        else if (strTrangThai === 'dung') strNoiDung = 'Dừng kiểm tra sau ' + iXong + '/' + iTong + ' ô vì máy chủ lỗi liên tiếp' + (strLoiDau ? ' (BE báo: ' + strLoiDau + ')' : '') + ' — ô xanh nhạt mới chỉ xét giảng viên.';
        else strNoiDung = 'Đã kiểm tra ' + iTong + ' ô' + strPhongTxt + ': ' + iDoiDuoc + ' ô đổi được' + (iVatCa ? ', ' + iVatCa + ' ô bị loại vì buổi vắt qua ca sáng/chiều' : '') + '.' + (iLoi ?' ' + iLoi + ' ô chưa kiểm tra được (xanh nhạt)' + (strLoiDau ? ' — BE báo: ' + strLoiDau : '') + '.' : '');
        $z.empty().append('<i class="' + strIcon + ' me-1"></i>').append($('<span>').text(strNoiDung));
        if (strTrangThai !== 'dang' && iLoi) $z.append(' <button type="button" class="lgnp-kiemlai" id="btnDL_KiemLai">Kiểm tra lại</button>');
    },

    kiemTraLuoiDoi: function (iToken) {
        var me = this;
        var objLop = me.objLopDoi;
        if (iToken !== me.iTokenKiemLuoi || !objLop || !me.arrNgayDoi || !me.arrNgayDoi.length) return;
        var strPhong = me.getPhongKiemLuoi();
        var strTenPhong = me.getTenPhongDoi(strPhong);
        var arrCan = [];
        me.arrNgayDoi.forEach(function (n) {
            for (var t = 1; t <= 15; t++) {
                var $c = $('#zoneDL_LuoiBang .dl-o[data-ngay="' + n.vn + '"][data-tiet="' + t + '"]');
                if (!$c.hasClass('trong')) continue; // chỉ ô giảng viên rảnh mới đáng hỏi máy chủ
                var kq = me.kiemTraKhoiDoi(n.vn, t);
                if (!kq.ok) { $c.removeClass('trong').addClass('ngan').attr('title', kq.ly); continue; }
                arrCan.push({ ngay: n.vn, tu: t, den: t + me.iSoTietDoi - 1, $c: $c });
            }
        });
        if (arrCan.length > me.iMaxKiemO) arrCan = arrCan.slice(0, me.iMaxKiemO);
        var iTong = arrCan.length, iTiep = 0, iXong = 0, iDangChay = 0, iDoiDuoc = 0, iVatCa = 0, iLoi = 0, iLoiLienTiep = 0, bDung = false, bKetThuc = false, strLoiDau = '';
        var iVuong = 0, strLyVuong = '', bLyKhacNhau = false, bDaGhiLog = false; // theo dõi "mọi ô bị từ chối cùng 1 lý do" (nghi BE chưa cho kiểm giờ khi không có phòng)
        if (iTong === 0) { me.capNhatTienDoKiemLuoi('xong', 0, 0, strTenPhong, 0, 0); return; }
        arrCan.forEach(function (o) { o.$c.addClass('kiem'); });
        me.capNhatTienDoKiemLuoi('dang', 0, iTong, strTenPhong);

        var fnKetThuc = function () {
            if (bKetThuc) return;
            bKetThuc = true;
            arrCan.slice(iTiep).forEach(function (o) { o.$c.removeClass('kiem'); }); // ô chưa kịp kiểm (do dừng) về xanh nhạt
            me.capNhatTienDoKiemLuoi(bDung ? 'dung' : 'xong', iXong, iTong, strTenPhong, iDoiDuoc, iLoi, strLoiDau, iVatCa);
            // Kiểm giờ KHÔNG truyền phòng mà MỌI ô (không kể ô vắt ca) đều bị từ chối cùng 1 lý do → nhiều khả năng BE đòi phòng: nói rõ + chỉ cách (tick "Kiểm cả theo phòng đang chọn")
            if (!bDung && !me.bXetPhongLuoi && iDoiDuoc === 0 && iVuong >= 6 && !bLyKhacNhau) {
                $("#zoneDL_LuoiTienDo").append($('<div class="canh-bao">').text('Tất cả ' + iVuong + ' ô đều bị BE từ chối cùng một lý do: "' + strLyVuong
                    + '". Nếu BE chưa cho kiểm giờ khi chưa có phòng, hãy tick "Kiểm cả theo phòng đang chọn" ở trên.'));
            }
            me.dongBoOChonLuoi(); // ô đang chọn có thể vừa chuyển sang "vướng" → cập nhật ghi chú
        };
        var fnChayTiep = function () {
            if (iToken !== me.iTokenKiemLuoi) return;
            if (bDung || iTiep >= iTong) { if (iDangChay === 0) fnKetThuc(); return; }
            var o = arrCan[iTiep++];
            iDangChay++;
            me.kiemTraMotO(o.ngay, o.tu, o.den, strPhong, function (kq, strLoi) {
                iDangChay--;
                if (iToken !== me.iTokenKiemLuoi) return; // đã đổi tuần/phòng/giảng viên hoặc đóng modal
                iXong++;
                o.$c.removeClass('kiem');
                if (kq === null) {
                    iLoi++;
                    if (!strLoiDau) strLoiDau = strLoi || '';
                    if (++iLoiLienTiep >= me.iLoiLienTiepToiDa) bDung = true;
                } else {
                    iLoiLienTiep = 0;
                    var strMoTa = me.getThu(o.ngay) + ' ' + o.ngay + ' · tiết ' + o.tu + '-' + o.den;
                    if (kq.ok) {
                        iDoiDuoc++;
                        o.$c.removeClass('trong').addClass('doi-duoc').attr('title', strMoTa + ' — đổi được'
                            + (strTenPhong ? ' (phòng ' + strTenPhong + ')' : (me.bXetPhongLuoi ? '' : ' về thời gian (chưa xét phòng — bấm ô này rồi chọn phòng)')) + ', bấm để chọn');
                    } else if (kq.ca) {
                        // Buổi dài vắt qua ca sáng/chiều: do độ dài buổi + tiết bắt đầu, đổi phòng cũng không cứu được → ô xám như "không đủ tiết liên tiếp"
                        iVatCa++;
                        o.$c.removeClass('trong').addClass('ngan').attr('data-ly', kq.ly).attr('title', strMoTa + ' — ' + kq.ly);
                    } else {
                        iVuong++;
                        if (!strLyVuong) strLyVuong = kq.ly || ''; else if (strLyVuong !== (kq.ly || '')) bLyKhacNhau = true;
                        if (!me.bXetPhongLuoi && !bDaGhiLog) { // chẩn đoán: ô đầu tiên bị từ chối khi KHÔNG truyền phòng (để biết BE trả gì)
                            bDaGhiLog = true;
                            console.warn("Kiểm giờ KHÔNG truyền phòng — ô đầu tiên bị BE từ chối:", o.ngay, 'tiết ' + o.tu + '-' + o.den, '→', kq.ly);
                        }
                        o.$c.removeClass('trong').addClass('vuong').attr('data-ly', kq.ly || 'Không đổi được')
                            .attr('title', strMoTa + ' — không đổi được: ' + (kq.ly || 'vướng lịch') + '\n(bấm để chọn, rồi đổi sang phòng khác nếu vướng do phòng)');
                    }
                }
                if (iXong % 5 === 0 && !bDung) me.capNhatTienDoKiemLuoi('dang', iXong, iTong, strTenPhong);
                fnChayTiep();
            });
        };
        for (var i = 0; i < Math.min(me.iMaxConcurrent, iTong); i++) fnChayTiep();
    },

    // Khối me.iSoTietDoi tiết liên tiếp bắt đầu từ tiết iTu của ngày strNgay có đặt được không (không quá tiết 15, không ngày qua, không đè lịch bận)
    kiemTraKhoiDoi: function (strNgay, iTu) {
        var me = this;
        var iDen = iTu + me.iSoTietDoi - 1;
        if (iDen > 15) return { ok: false, ly: 'Buổi học dài ' + me.iSoTietDoi + ' tiết, bắt đầu từ tiết ' + iTu + ' sẽ vượt tiết 15 — chọn tiết bắt đầu sớm hơn.' };
        for (var t = iTu; t <= iDen; t++) {
            var $c = $('#zoneDL_LuoiBang .dl-o[data-ngay="' + strNgay + '"][data-tiet="' + t + '"]');
            if ($c.hasClass('qua')) return { ok: false, ly: 'Ngày ' + strNgay + ' đã qua, không đổi sang được.' };
            if ($c.hasClass('ban')) return { ok: false, ly: 'Không đủ ' + me.iSoTietDoi + ' tiết liên tiếp từ tiết ' + iTu + ' — vướng tiết ' + t + ': ' + ($c.attr('title') || 'giảng viên bận').replace(/\n/g, '; ') };
        }
        return { ok: true, iDen: iDen };
    },

    // Rê chuột vào 1 ô → tô thử cả khối tiết (xanh đậm = đặt được, đỏ = vướng)
    xemTruocKhoiDoi: function ($o) {
        var me = this;
        $("#zoneDL_LuoiBang .xem-truoc").removeClass("xem-truoc ok loi");
        var strNgay = $o.attr("data-ngay");
        var iTu = parseInt($o.attr("data-tiet"), 10);
        var kq = me.kiemTraKhoiDoi(strNgay, iTu);
        for (var t = iTu; t <= Math.min(15, iTu + me.iSoTietDoi - 1); t++) {
            $('#zoneDL_LuoiBang .dl-o[data-ngay="' + strNgay + '"][data-tiet="' + t + '"]').addClass('xem-truoc ' + (kq.ok ? 'ok' : 'loi'));
        }
    },

    // Bấm ô: hợp lệ thì điền ngày + tiết vào form (→ tự tìm phòng trống), sau đó cuộn tới phần chọn phòng
    chonOLuoiDoi: function ($o) {
        var me = this;
        var strNgay = $o.attr("data-ngay");
        var iTu = parseInt($o.attr("data-tiet"), 10);
        var kq = me.kiemTraKhoiDoi(strNgay, iTu);
        if (!kq.ok) { me.hienGhiChuLuoiDoi('loi', kq.ly); return; }
        $("#txtDL_Ngay").val(me.vnToIso(strNgay));
        $("#txtDL_TietBatDau").val(iTu);
        $("#txtDL_TietKetThuc").val(kq.iDen);
        $("#txtDL_Ngay, #txtDL_TietBatDau, #txtDL_TietKetThuc").trigger("change");
        var el = document.getElementById("zoneDL_Moi");
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },

    hienGhiChuLuoiDoi: function (strLoai, strNoiDung) {
        var strIcon = strLoai === 'ok' ? 'fa-circle-check' : (strLoai === 'loi' ? 'fa-circle-exclamation' : 'fa-hand-pointer');
        $("#zoneDL_LuoiGhiChu").attr("class", "lgnp-dl-luoi-ghichu " + strLoai)
            .empty().append('<i class="fa-solid ' + strIcon + ' me-2"></i>').append($('<span>').text(strNoiDung));
    },

    // Tô các ô đang chọn theo ngày/tiết trong form (cả khi sửa tay). bNhayTuan: ngày nằm ngoài tuần đang hiện → chuyển sang tuần đó
    dongBoOChonLuoi: function (bNhayTuan) {
        var me = this;
        var objLop = me.objLopDoi;
        if (!objLop || !me.arrNgayDoi || !me.arrNgayDoi.length) return;
        var strNgay = me.isoToVn($("#txtDL_Ngay").val());
        var d = me.toDate(strNgay);
        if (bNhayTuan && d && (d < me.arrNgayDoi[0].d || d > me.arrNgayDoi[6].d)) {
            me.chuyenTuanDoi(0, d);
            return;
        }
        $("#zoneDL_LuoiBang .dl-o.da-chon").removeClass("da-chon");
        var iTu = parseInt($("#txtDL_TietBatDau").val(), 10);
        var iDen = parseInt($("#txtDL_TietKetThuc").val(), 10);
        if (!d || isNaN(iTu) || isNaN(iDen) || iDen < iTu) {
            me.hienGhiChuLuoiDoi('', 'Bấm vào ô xanh để chọn ngày và tiết mới — hệ thống tự lấy phòng trống phù hợp.');
            return;
        }
        var k = me.getKhoangTiet(objLop);
        if (k && strNgay === objLop.NGAYHOC && iTu === k.tu && iDen === k.den) {
            me.hienGhiChuLuoiDoi('', 'Đang giữ nguyên thời gian hiện tại (chỉ đổi phòng/giảng viên). Muốn đổi giờ, bấm vào ô xanh khác.');
            return;
        }
        for (var t = iTu; t <= iDen; t++) {
            $('#zoneDL_LuoiBang .dl-o[data-ngay="' + strNgay + '"][data-tiet="' + t + '"]').addClass('da-chon');
        }
        // Khối đang điền (do ô Trống điền sẵn hoặc gõ tay) mà đặt không được (vượt tiết 15 / ngày đã qua / vướng lịch bận) → báo đỏ ngay trên lưới
        var kq = { ok: true };
        if (iDen > 15) kq = { ok: false, ly: 'Một ngày chỉ có tiết 1-15 — tiết kết thúc ' + iDen + ' không hợp lệ.' };
        else if (iDen - iTu + 1 === me.iSoTietDoi) kq = me.kiemTraKhoiDoi(strNgay, iTu); // gõ độ dài khác số tiết của lớp thì không xét vướng lịch bận
        if (!kq.ok) { me.hienGhiChuLuoiDoi('loi', kq.ly); return; }
        // Ô bắt đầu đã được hàm kiểm tra báo "vướng" (theo phòng đang chọn) → vẫn cho chọn để đổi phòng khác, nhưng nói rõ lý do
        var $dau = $('#zoneDL_LuoiBang .dl-o[data-ngay="' + strNgay + '"][data-tiet="' + iTu + '"]');
        if ($dau.hasClass('ngan') && $dau.attr('data-ly')) { // BE đã từ chối khối này vì vắt ca → đổi phòng cũng vô ích, chỉ còn chọn ô khác
            me.hienGhiChuLuoiDoi('loi', 'Ô ' + me.getThu(strNgay) + ' ' + strNgay + ' · tiết ' + iTu + '-' + iDen + ' không đổi được: ' + $dau.attr('data-ly') + '.');
            return;
        }
        if ($dau.hasClass('vuong')) {
            var strTenPhong = me.getTenPhongDoi(me.getPhongKiemLuoi());
            me.hienGhiChuLuoiDoi('loi', 'Ô ' + me.getThu(strNgay) + ' ' + strNgay + ' · tiết ' + iTu + '-' + iDen + (strTenPhong ? ' chưa đổi được với phòng ' + strTenPhong : ' chưa đổi được')
                + ': ' + ($dau.attr('data-ly') || 'vướng lịch') + ' — chọn phòng khác ở bên dưới (lưới sẽ kiểm tra lại) hoặc chọn ô khác.');
            return;
        }
        var bd = me.getGioTiet(iTu, false), kt = me.getGioTiet(iDen, true);
        var fn2 = function (i) { return me.returnTwo(i); };
        me.hienGhiChuLuoiDoi('ok', 'Đã chọn ' + me.getThu(strNgay) + ' ' + strNgay + ' · tiết ' + iTu + '-' + iDen
            + (bd && kt ? ' (' + fn2(bd.gio) + ':' + fn2(bd.phut) + ' - ' + fn2(kt.gio) + ':' + fn2(kt.phut) + ')' : '') + ' — chọn phòng ở bên dưới.');
    },

    // Sĩ số lớp học phần (TONGSOSV) — cùng API chi tiết mà các trang Lịch giảng khác dùng; cache theo lớp.
    // callback(số) hoặc callback(null) khi lỗi / không có (→ không tự lọc sức chứa, giảng viên vẫn nhập "Sức chứa từ" tay được)
    getSiSoLop: function (objLop, callback) {
        var me = this;
        var strLop_Id = objLop && objLop.IDLOPHOCPHAN;
        if (!strLop_Id) { callback(null); return; }
        if (me.objSiSoLop[strLop_Id]) { callback(me.objSiSoLop[strLop_Id]); return; }
        me.goiMotLan('S|' + strLop_Id, function (fnXong) {
            var obj_list = {
                'func': 'PKG_CHUYENCAN_THONGTIN.LayTTTongHopDiemDanhTheoLop',
                'iM': edu.system.iM,
                'action': 'XLHV_CC_ThongTin_MH/DSA4FRUVLi8mCS4xBSgkLAUgLykVKSQuDS4x',
                'type': 'POST',
                'strNgayGhiNhan': objLop.NGAYHOC,
                'strGio': objLop.GIOBATDAU,
                'strPhut': objLop.PHUTBATDAU,
                'strGiay': '',
                'strDaoTao_LopHocPhan_Id': strLop_Id,
            };
            edu.system.makeRequest({
                success: function (data) {
                    var iSiSo = data.Success && data.Data && data.Data.length > 0 ? parseInt(data.Data[0].TONGSOSV, 10) : NaN;
                    if (isNaN(iSiSo) || iSiSo <= 0) {
                        console.warn("Không lấy được sĩ số lớp (CC_GiangVien_TuGhiNhan/LayChiTiet) — không tự lọc sức chứa phòng.", data);
                        fnXong(null);
                        return;
                    }
                    fnXong(iSiSo);
                },
                error: function () {
                    fnXong(null);
                },
                type: 'GET',
                action: obj_list.action,
                contentType: true,
                data: obj_list,
            }, false, false, false, null);
        }, function (iSiSo) {
            if (iSiSo) me.objSiSoLop[strLop_Id] = iSiSo;
            callback(iSiSo);
        });
    },

    // Gợi ý sĩ số lớp ngay trong ô "Sức chứa từ" (ô để trống = lọc theo sĩ số)
    capNhatNhanSiSoDoi: function () {
        var me = this;
        $("#txtDL_SucChuaTu").attr("placeholder", me.iSiSoDoi ? me.iSiSoDoi + ' (sĩ số)' : 'VD: 40');
    },

    // Ô chọn tòa nhà của form đổi lịch (danh sách tòa đã nạp ở init); mỗi lần mở modal đặt lại "Tất cả tòa nhà"
    genCombo_ToaNhaDoi: function () {
        var me = this;
        var strHtml = '<option value="">Tất cả tòa nhà</option>';
        (me.dtToaNha || []).forEach(function (t) {
            strHtml += '<option value="' + me.escAttr(t.ID) + '">' + me.escAttr(t.TENTOANHA || t.MATOANHA || t.ID) + '</option>';
        });
        var $drop = $("#dropDL_ToaNha");
        if ($drop.hasClass("select2-hidden-accessible")) $drop.select2("destroy");
        $drop.html(strHtml).val('');
        $drop.select2({ dropdownParent: $("#modal_doilich"), width: '100%' });
        me.strToaNhaDoi = '';
        me.objPhongToaNhaDoi = null;
    },

    // Lọc phòng của form đổi lịch theo tòa nhà: LayDSPhongHoc đã có tham số tòa (dùng chung cache với trang) → lấy ID các phòng của tòa đó.
    // Lỗi / tòa không trả phòng nào → không lọc (fail-open) và nói rõ trong dòng gợi ý.
    locPhongTheoToaDoi: function (strToaNha_Id) {
        var me = this;
        me.strToaNhaDoi = strToaNha_Id;
        me.objPhongToaNhaDoi = null;
        if (!strToaNha_Id) { me.veLaiComboPhongDoi(); return; }
        me.getDS_PhongHoc_Cache(strToaNha_Id, function (dtPhong) {
            if (me.strToaNhaDoi !== strToaNha_Id) return; // đã chọn tòa khác trong lúc chờ
            if (dtPhong && dtPhong.length > 0) {
                var obj = {};
                dtPhong.forEach(function (r) { obj[String(r.ID)] = 1; });
                me.objPhongToaNhaDoi = obj;
            }
            me.veLaiComboPhongDoi();
        });
    },

    // Vẽ lại ô chọn phòng từ danh sách phòng trống (hoặc danh mục cùng loại nếu chưa tải được), lọc theo sức chứa + tòa nhà.
    // Sức chứa tối thiểu: giảng viên nhập tay thì theo số đó; để trống thì lấy sĩ số lớp (trừ khi tick "Bỏ qua SC").
    // strChonMoi: phòng muốn giữ chọn (mặc định = phòng đang chọn trong ô)
    veLaiComboPhongDoi: function (strChonMoi) {
        var me = this;
        var dtGoc = me.dtPhongTrongDoi || me.dtPhongHopLeDoi || [];
        var dtCache = me.objCachePhong[''] || [];
        var iNhap = parseInt($("#txtDL_SucChuaTu").val(), 10);
        var bTuDong = isNaN(iNhap) && !$("#chkDL_BoQuaSC").prop("checked") && me.iSiSoDoi > 0;
        var iMin = !isNaN(iNhap) ? iNhap : (bTuDong ? me.iSiSoDoi : NaN);
        var strPhongDangHoc = me.objLopDoi ? String(me.objLopDoi.IDPHONGHOC) : '';
        var dt = isNaN(iMin) ? dtGoc : dtGoc.filter(function (p) {
            var r = dtCache.find(function (x) { return String(x.ID) === String(p.ID); });
            var iSucChua = r ? me.getSucChua(r) : null;
            // Sĩ số tự động: phòng chưa rõ sức chứa vẫn giữ (không đủ căn cứ loại), phòng lớp đang học thì chắc chắn đủ chỗ
            if (bTuDong) return iSucChua === null || iSucChua >= iMin || String(p.ID) === strPhongDangHoc;
            return iSucChua !== null && iSucChua >= iMin;
        });
        if (me.objPhongToaNhaDoi) dt = dt.filter(function (p) { return me.objPhongToaNhaDoi[String(p.ID)]; });
        // Giữ NGUYÊN ngày + tiết → phòng hiện tại luôn chọn được (VD chỉ đổi giảng viên). KHÔNG dựa vào danh sách "phòng trống" của BE:
        // đo trên BE thật 13/11/2026, phòng đang xếp cho chính buổi này bị tính là có lịch nên không bao giờ nằm trong danh sách đó → ô Phòng học trống, không gửi được.
        var bGiuNguyen = me.giuNguyenThoiGian();
        var bThemHienTai = bGiuNguyen && !!strPhongDangHoc
            && (!me.objPhongToaNhaDoi || !!me.objPhongToaNhaDoi[strPhongDangHoc])
            && !dt.some(function (p) { return String(p.ID) === strPhongDangHoc; });
        if (bThemHienTai) dt = [{ ID: me.objLopDoi.IDPHONGHOC, TENPHONGHOC: me.objLopDoi.TENPHONGHOC || '' }].concat(dt);
        var strChon = strChonMoi !== undefined ? strChonMoi : $("#dropDL_PhongHoc").val();
        me.genCombo_PhongDoiLich(dt, strChon);
        if (strChon && !$("#dropDL_PhongHoc").val()) { // phòng đang chọn bị loại → kết quả kiểm tra cũ hết đúng
            me.iTokenKiemTra++;
            $("#zoneDL_KetQua").hide();
        }
        if (!me.dtPhongTrongDoi) return; // chưa có kết quả phòng trống → giữ nguyên nhãn hiện tại
        var strLoai = me.strLoaiPhongDoi ? me.getTenLoaiPhong(me.strLoaiPhongDoi) : '';
        var bConTrong = !strChon || (bGiuNguyen && String(strChon) === strPhongDangHoc)
            || me.dtPhongTrongDoi.some(function (p) { return String(p.ID) === String(strChon); });
        var strToa = '';
        if (me.strToaNhaDoi) {
            var strTenToa = $.trim($("#dropDL_ToaNha option:selected").text());
            strToa = me.objPhongToaNhaDoi ? ', ' + (/^tòa/i.test(strTenToa) ? strTenToa : 'tòa ' + strTenToa) : ' (chưa lọc được theo tòa nhà)'; // tên tòa đã có chữ "Tòa" thì không lặp
        }
        $("#lblDL_GoiYPhong").text('— ' + (dt.length - (bThemHienTai ? 1 : 0)) + ' phòng ' + (strLoai || '') + ' trống ' + me.strKhungPhongDoi
            + (isNaN(iMin) ? '' : ', sức chứa từ ' + iMin + (bTuDong ? ' (= sĩ số lớp)' : ''))
            + strToa
            + (bGiuNguyen ? ' · giữ nguyên ngày/tiết nên vẫn chọn được phòng hiện tại' : '')
            + (bConTrong ? '' : ' (phòng vừa chọn đã có lịch, chọn phòng khác)'));
    },

    kiemTraNhapDoiLich: function () {
        var me = this;
        if (!$("#txtDL_Ngay").val() || !$("#txtDL_TietBatDau").val() || !$("#txtDL_TietKetThuc").val()) {
            me.hienKetQuaDoiLich('loi', 'Nhập đủ ngày học, tiết bắt đầu và tiết kết thúc mới.');
            return false;
        }
        // Một ngày chỉ có tiết 1-15 (ô nhập có max=15 nhưng giá trị điền bằng code không bị chặn)
        var iTu = parseInt($("#txtDL_TietBatDau").val(), 10);
        var iDen = parseInt($("#txtDL_TietKetThuc").val(), 10);
        if (isNaN(iTu) || isNaN(iDen) || iTu < 1 || iDen > 15 || iDen < iTu) {
            me.hienKetQuaDoiLich('loi', 'Tiết học phải nằm trong T1-T15 và tiết kết thúc không nhỏ hơn tiết bắt đầu (đang nhập T' + $("#txtDL_TietBatDau").val() + '-T' + $("#txtDL_TietKetThuc").val() + ').');
            return false;
        }
        if (!$("#dropDL_PhongHoc").val()) {
            me.hienKetQuaDoiLich('loi', 'Chọn phòng học: giữ phòng hiện tại (nếu không đổi phòng) hoặc chọn phòng khác còn trống ở ngày/tiết đã chọn.');
            return false;
        }
        // Chốt chặn: không cho đổi sang phòng khác loại (TH ↔ LT)
        var strLoaiMoi = me.getKieuPhong($("#dropDL_PhongHoc").val());
        if (me.strLoaiPhongDoi && strLoaiMoi && strLoaiMoi !== me.strLoaiPhongDoi) {
            me.hienKetQuaDoiLich('loi', 'Lớp đang học phòng ' + me.getTenLoaiPhong(me.strLoaiPhongDoi) + ' — không đổi sang phòng ' + me.getTenLoaiPhong(strLoaiMoi) + ' được.');
            return false;
        }
        // Yêu cầu phải đổi ít nhất 1 thứ (giảng viên / phòng / thời gian) — không đổi gì thì không có gì để duyệt
        var t = me.getThayDoiDoiLich();
        if (!t.gv && !t.phong && !t.thoigian) {
            me.hienKetQuaDoiLich('loi', 'Chưa có thay đổi nào so với buổi hiện tại — hãy đổi giảng viên, phòng hoặc thời gian.');
            return false;
        }
        return true;
    },

    save_KiemTraTrungLich: function () {
        var me = this;
        if (!me.objLopDoi || !me.kiemTraNhapDoiLich()) return;
        var obj_list = $.extend({
            'action': 'KHCT_LichGiang_DoiLich/KiemTraLichCanDoi',
            'type': 'GET',
        }, me.getThamSo_DoiLich());
        // Mỗi lượt kiểm tra có token riêng: đổi phòng/ngày liên tục (hoặc kiểm tra tự động chồng lên bấm tay) thì chỉ lượt mới nhất được hiện
        var iToken = ++me.iTokenKiemTra;
        me.hienKetQuaDoiLich('dang', 'Đang kiểm tra trùng lịch...');
        edu.system.makeRequest({
            success: function (data) {
                if (iToken !== me.iTokenKiemTra) return;
                if (!data.Success) {
                    me.hienKetQuaDoiLich('loi', me.dichMaLoiKiemTra(data.Message) || 'Không kiểm tra được');
                    return;
                }
                var dtResult = data.Data || [];
                if (dtResult.length === 0) me.hienKetQuaDoiLich('loi', 'Không trả về dữ liệu kiểm tra');
                else if (dtResult[0].HOPLE) me.hienKetQuaDoiLich('ok', 'Dữ liệu kiểm tra hợp lệ — không trùng lịch, có thể gửi yêu cầu.');
                else me.hienKetQuaDoiLich('loi', dtResult[0].THONGTINLOI || 'Lịch mới bị trùng');
            },
            error: function (er) {
                if (iToken !== me.iTokenKiemTra) return;
                me.hienKetQuaDoiLich('loi', obj_list.action + ' (er): ' + JSON.stringify(er));
            },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
        }, false, false, false, null);
    },

    save_DoiLich: function () {
        var me = this;
        if (!me.objLopDoi || !me.kiemTraNhapDoiLich()) return;
        var obj_save = $.extend({
            'action': 'KHCT_LichGiang_DoiLich/GuiYeuCauDoiLich',
            'type': 'POST',
        }, me.getThamSo_DoiLich());
        $("#btnDL_Gui").prop("disabled", true);
        me.hienKetQuaDoiLich('dang', 'Đang gửi yêu cầu...');
        edu.system.makeRequest({
            success: function (data) {
                $("#btnDL_Gui").prop("disabled", false);
                if (data.Success) {
                    // Đóng modal xong mới báo (tránh alert chồng lên modal đang mở)
                    me.dongModal("modal_doilich", function () {
                        // Trang dùng modal này có thể cần làm mới danh sách yêu cầu của nó (VD lichgiang.js → getList_DoiLich)
                        if (typeof me.fnSauKhiGuiDoiLich === 'function') me.fnSauKhiGuiDoiLich();
                        edu.system.alert("Gửi yêu cầu đổi lịch thành công. Lịch sẽ thay đổi sau khi yêu cầu được duyệt.");
                    });
                } else {
                    me.hienKetQuaDoiLich('loi', me.dichMaLoiKiemTra(data.Message) || 'Gửi yêu cầu không thành công');
                }
            },
            error: function (er) {
                $("#btnDL_Gui").prop("disabled", false);
                me.hienKetQuaDoiLich('loi', obj_save.action + ' (er): ' + JSON.stringify(er));
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
        }, false, false, false, null);
    },

    getDaysInWeek: function (strStart, strEnd) {
        var arrDays = [];
        var dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        
        var parts = strStart.split('/');
        var currentDate = new Date(parts[2], parts[1] - 1, parts[0]);
        
        var endParts = strEnd.split('/');
        var endDate = new Date(endParts[2], endParts[1] - 1, endParts[0]);
        
        while (currentDate <= endDate) {
            var day = currentDate.getDate();
            var month = currentDate.getMonth() + 1;
            var year = currentDate.getFullYear();
            var dayOfWeek = currentDate.getDay();
            
            arrDays.push({
                date: this.returnTwo(day) + '/' + this.returnTwo(month) + '/' + year,
                dateStr: this.returnTwo(day) + '/' + this.returnTwo(month),
                dayName: dayNames[dayOfWeek]
            });
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        return arrDays;
    },

    getColorClass: function (strLopHocPhan_Id) {
        var me = this;
        
        var found = me.arrLopHocPhanMau.find(function (item) {
            return item.ID === strLopHocPhan_Id;
        });
        
        if (!found) {
            var colorIndex = me.arrLopHocPhanMau.length % me.arrMauNen.length;
            me.arrLopHocPhanMau.push({
                ID: strLopHocPhan_Id,
                COLOR_INDEX: colorIndex + 1
            });
            return 'color-' + (colorIndex + 1);
        }
        
        return 'color-' + found.COLOR_INDEX;
    },

    genHtml_Month: function (cal) {
        var me = this;
        var nMonth = parseInt($("#thang").attr("title"));
        var nYear = parseInt($("#nam").attr("title"));
        nMonth += cal;
        if (nMonth == 0) {
            nMonth = 12;
            nYear--;
            $("#nam").attr("title", nYear);
            $("#nam").html(nYear);
        }
        if (nMonth == 13) {
            nMonth = 1;
            nYear++;
            $("#nam").attr("title", nYear);
            $("#nam").html(nYear);
        }
        $("#thang").attr("title", nMonth);
        $("#thang").html("Tháng " + nMonth);

        var iDayOfMonth = getDay(nMonth, nYear);

        // Ô tô active: ngày đang chọn nếu thuộc tháng đang xem; chưa chọn tuần nào thì là hôm nay.
        // Lật tháng KHÔNG tự đổi tuần nữa (trước đây tự click ngày 1 sau 1 giây → tự tải lại lịch).
        var date = new Date();
        var iDay = -1;
        var arrNgayChon = (me.strNgayDangChon || '').split('/');
        if (arrNgayChon.length === 3) {
            if (parseInt(arrNgayChon[1], 10) === nMonth && parseInt(arrNgayChon[2], 10) === nYear) iDay = parseInt(arrNgayChon[0], 10);
        } else if (date.getMonth() + 1 == nMonth && date.getFullYear() == nYear) {
            iDay = date.getDate();
        }

        var iThu = new Date(nYear, nMonth - 1, 1, 0, 0, 0, 0);
        iThu = iThu.getDay();
        if (iThu == 0) iThu = 7;
        var html = "";
        var strNgayBatDau = '';
        var strNgayKetThuc = '';
        var uuid = edu.util.uuid();
        var iDayOfPreMonth = getDay(nMonth - 1, nYear);
        for (var i = iThu - 2; i >= 0; i--) {
            html += '<li class="day-of-other-month ' + uuid + '" title="' + getSMonth(iDayOfPreMonth - i, (nMonth - 1), nYear) + '" >' + (iDayOfPreMonth - i) + '</li>';
        }

        if (iThu > 1) {
            strNgayBatDau = getSMonth(iDayOfPreMonth - iThu + 2, (nMonth - 1), nYear);
            strNgayKetThuc = getSMonth(8 - iThu, nMonth, nYear);
        }
        for (var i = 1; i <= iDayOfMonth; i++) {
            var strClass = "";
            if (i == iDay) strClass = 'active';
            if ((i % 7 + iThu) % 7 == 2) {
                strNgayBatDau = getSMonth(i, nMonth, nYear);
                strNgayKetThuc = (i + 6 > iDayOfMonth) ? getSMonth(i + 6 - iDayOfMonth, (nMonth + 1), nYear) : getSMonth(i + 6, nMonth, nYear);
                uuid = edu.util.uuid();
            }

            html += '<li class="poiter ' + strClass + ' ' + uuid + '" ngay="' + i + '"  title="' + getSMonth(i, nMonth, nYear) + '" name="' + uuid + '" batdau="' + strNgayBatDau + '" ketthuc="' + strNgayKetThuc + '"><span>' + i + '</span></li>';
        }
        var iMax = 35 - iDayOfMonth - iThu;
        if (iMax < 0) iMax += 7;
        // Các ngày tràn sang tháng sau (hàng cuối lịch tháng) — cũng thuộc tuần cuối của tháng này.
        // Cho phép click (class poiter) và gán batdau/ketthuc của tuần đó để chọn được tuần kéo sang tháng sau.
        for (var i = 1; i < iMax + 2; i++) {
            html += '<li class="day-of-other-month poiter ' + uuid + '" title="' + getSMonth(i, (nMonth + 1), nYear) + '" batdau="' + strNgayBatDau + '" ketthuc="' + strNgayKetThuc + '">' + i + '</li>';
        }
        $(".days").html(html);
        me.danhDauTuanDangChon();

        function getDay(nMonth, nYear) {
            var iDayOfMonth = 31;
            switch (nMonth) {
                case 2: {
                    iDayOfMonth = 28;
                    if (nYear % 4 == 0) iDayOfMonth = 29;
                } break;
                case 4:
                case 6:
                case 9:
                case 11: iDayOfMonth = 30; break;
            }
            return iDayOfMonth;
        }
        function getSMonth(iDay, nMonth, Year) {
            if (nMonth == 0) {
                nMonth = 12;
                Year--;
            }
            if (nMonth == 13) {
                nMonth = 1;
                Year++;
            }
            return returnTwo(iDay) + '/' + returnTwo(nMonth) + '/' + Year;
        }

        function returnTwo(iDay) {
            iDay = "" + iDay;
            if (iDay.length == 1) return "0" + iDay;
            else return iDay;
        }
    },
    
    returnTwo: function (iDay) {
        iDay = "" + iDay;
        if (iDay.length == 1) return "0" + iDay;
        else return iDay;
    },

    // Danh sách phòng cho xuất file: phòng của lượt tải gần nhất; chưa tải lần nào thì lấy cache danh sách phòng
    getDSPhongXuat: function () {
        var me = this;
        if (me.dtPhongHocOriginal && me.dtPhongHocOriginal.length > 0) return me.dtPhongHocOriginal;
        return me.objCachePhong[$("#dropSearch_ToaNha").val() || ''] || me.objCachePhong[''] || [];
    },

    // Tô thẻ lựa chọn đang chọn trong modal xuất theo giá trị các select ẩn
    dongBoLuaChonXuat: function () {
        $("#modal_export_excel .lgnp-opt").each(function () {
            var $opt = $(this);
            $opt.toggleClass("active", $("#" + $opt.data("for")).val() === String($opt.data("value")));
        });
    },

    showExportModal: function () {
        var me = this;
        
        if (!me.strNgayBatDau || !me.strNgayKetThuc) {
            edu.system.alert("Vui lòng chọn tuần trước khi xuất");
            return;
        }
        
        console.log("Opening export modal...");
        
        // Load danh sách PHÒNG HỌC vào dropdown (không phải tòa nhà)
        var roomOptions = '<option value="">-- Chọn phòng --</option>';
        var dtPhongXuat = me.getDSPhongXuat();
        if (dtPhongXuat.length > 0) {
            // Sort phòng theo tên để dễ tìm
            var sortedRooms = dtPhongXuat.slice().sort(function(a, b) {
                return (a.TEN || '').localeCompare(b.TEN || '');
            });
            
            sortedRooms.forEach(function(room) {
                roomOptions += '<option value="' + room.ID + '">' + room.TEN + '</option>';
            });
        }
        $("#exportCustomRoom").html(roomOptions);
        
        // Khởi tạo Select2 cho dropdown chọn phòng với tìm kiếm
        $("#exportCustomRoom").select2({
            placeholder: "Tìm kiếm phòng học...",
            allowClear: true,
            width: '100%',
            dropdownParent: $('#modal_export_excel') // Hiển thị dropdown trong modal
        });
        
        // Set default dates
        var startParts = me.strNgayBatDau.split('/');
        var endParts = me.strNgayKetThuc.split('/');
        var startDate = startParts[2] + '-' + startParts[1] + '-' + startParts[0];
        var endDate = endParts[2] + '-' + endParts[1] + '-' + endParts[0];
        
        $("#exportSingleDate").val(startDate);
        $("#exportStartDate").val(startDate);
        $("#exportEndDate").val(endDate);
        
        // Reset form
        $("#exportTimeRange").val("current_week");
        $("#exportRoomFilter").val("all");
        $("#exportFileFormat").val("xlsx");
        $("#exportTemplateMode").val("full");
        $("#customDateSection").hide();
        $("#customRangeSection").hide();
        $("#customRoomSection").hide();

        // Nhãn trên các thẻ lựa chọn: tuần đang xem + số phòng của từng phạm vi
        $("#lblXuat_TuanTieuDe").text(me.strNgayBatDau + ' - ' + me.strNgayKetThuc);
        $("#lblXuat_Tuan").text(me.strNgayBatDau.substr(0, 5) + ' - ' + me.strNgayKetThuc); // 28/09 - 04/10/2026 cho vừa thẻ
        $("#lblXuat_SoPhongTatCa").text(me.getDSPhongXuat().length + ' phòng');
        $("#lblXuat_SoPhongLoc").text(me.dtPhongHocFull.length + ' phòng');
        me.dongBoLuaChonXuat();

        // Show modal - thử cả 2 cách
        try {
            var modalEl = document.getElementById('modal_export_excel');
            if (modalEl) {
                // Bootstrap 5
                if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
                    var modal = new bootstrap.Modal(modalEl);
                    modal.show();
                } else {
                    // Bootstrap 4 hoặc jQuery
                    $("#modal_export_excel").modal("show");
                }
                console.log("Modal opened successfully");
            } else {
                console.error("Modal element not found!");
                edu.system.alert("Không tìm thấy modal. Vui lòng refresh trang!");
            }
        } catch (e) {
            console.error("Error opening modal:", e);
            edu.system.alert("Lỗi mở modal: " + e.message);
        }
    },

    processExport: function () {
        var me = this;
        
        var timeRange = $("#exportTimeRange").val();
        var roomFilter = $("#exportRoomFilter").val();
        var fileFormat = $("#exportFileFormat").val();
        var templateMode = $("#exportTemplateMode").val() || 'full';
        
        var startDate, endDate;
        
        // Xác định khoảng thời gian
        if (timeRange === "current_week") {
            startDate = me.strNgayBatDau;
            endDate = me.strNgayKetThuc;
        } else if (timeRange === "custom_date") {
            var dateVal = $("#exportSingleDate").val();
            if (!dateVal) {
                edu.system.alert("Vui lòng chọn ngày");
                return;
            }
            var parts = dateVal.split('-');
            startDate = endDate = parts[2] + '/' + parts[1] + '/' + parts[0];
        } else if (timeRange === "custom_range") {
            var startVal = $("#exportStartDate").val();
            var endVal = $("#exportEndDate").val();
            if (!startVal || !endVal) {
                edu.system.alert("Vui lòng chọn đầy đủ khoảng thời gian");
                return;
            }
            var startParts = startVal.split('-');
            var endParts = endVal.split('-');
            startDate = startParts[2] + '/' + startParts[1] + '/' + startParts[0];
            endDate = endParts[2] + '/' + endParts[1] + '/' + endParts[0];
        }
        
        // Xác định phòng cần xuất
        var roomsToExport = [];
        if (roomFilter === "all") {
            // Lấy TẤT CẢ phòng học (theo tòa nhà đang chọn nếu có)
            var dtPhongXuat = me.getDSPhongXuat();
            if (dtPhongXuat.length > 0) {
                roomsToExport = dtPhongXuat;
            } else {
                edu.system.alert("Đang tải danh sách phòng...");
                // Gọi lại API để lấy đầy đủ
                me.getList_PhongHoc(function() {
                    if (me.dtPhongHocOriginal && me.dtPhongHocOriginal.length > 0) {
                        me.processExport();
                    } else {
                        edu.system.alert("Không có dữ liệu phòng học");
                    }
                });
                return;
            }
        } else if (roomFilter === "current") {
            if (me.strSelectedBuilding) {
                // Nếu đang lọc 1 phòng
                roomsToExport = me.dtPhongHocFull;
            } else {
                // Nếu đang xem tất cả nhưng chỉ load 1 phần
                roomsToExport = me.dtPhongHocFull;
            }
        } else if (roomFilter === "custom") {
            var selectedRoomId = $("#exportCustomRoom").val();
            if (!selectedRoomId) {
                edu.system.alert("Vui lòng chọn phòng");
                return;
            }
            roomsToExport = me.getDSPhongXuat().filter(function(r) {
                return r.ID === selectedRoomId;
            });
        }
        
        if (roomsToExport.length === 0) {
            edu.system.alert("Không có phòng nào để xuất");
            return;
        }
        
        console.log("Xuất Excel:");
        console.log("- Thời gian:", startDate, "-", endDate);
        console.log("- Số phòng:", roomsToExport.length);
        console.log("- Định dạng:", fileFormat);
        console.log("- Kiểu mẫu:", templateMode);

        // Đóng modal
        $("#modal_export_excel").modal("hide");

        // Gọi API lấy dữ liệu theo khoảng thời gian mới
        me.exportWithCustomData(startDate, endDate, roomsToExport, fileFormat, templateMode);
    },

    exportWithCustomData: function (startDate, endDate, rooms, fileFormat, templateMode) {
        var me = this;
        me.showExportLoading();

        // Dùng chung cache + giới hạn request song song như lưới (trước đây bắn 1 request/phòng cùng lúc)
        me.taiLichNhieuPhong(rooms, startDate, endDate,
            function () { return true; },
            function (iXong, iTong) { $("#lblTienDoXuat").text('Đang tải lịch ' + iXong + '/' + iTong + ' phòng'); },
            function (exportData) {
                if (fileFormat === "xlsx") {
                    me.exportToExcelAdvanced(startDate, endDate, rooms, exportData, templateMode);
                } else {
                    me.exportToCSVAdvanced(startDate, endDate, rooms, exportData, templateMode);
                }
            });
    },

    exportToExcelAdvanced: function (startDate, endDate, rooms, scheduleData, templateMode) {
        var me = this;

        console.log("=== EXPORT EXCEL VERSION 3.0.0.4 - DIRECT XLSX FORMAT ===");

        // Bỏ qua ExcelJS vì CDN không load được, dùng thẳng XLSX format mới
        me.exportToExcelWithXLSX(startDate, endDate, rooms, scheduleData, templateMode);
    },

    exportToExcelWithXLSX: function (startDate, endDate, rooms, scheduleData, templateMode) {
        var me = this;
        
        console.log("=== EXPORT WITH SIMPLE HTML TABLE METHOD ===");
        
        // Hiển thị loading đẹp
        me.showExportLoading();
        $("#lblTienDoXuat").text('Đang tạo file...');

        // Delay nhỏ để loading hiển thị
        setTimeout(function() {
            var isBusyMode = (templateMode === 'busy');
            // Tạo HTML table và xuất thành Excel
            var arrDays = me.getDaysInWeek(startDate, endDate);
            
            // Tạo HTML table
            var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
            html += '<head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>';
            html += '<x:Name>Lịch giảng</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet>';
            html += '</x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body>';
            
            html += '<table border="1" cellpadding="5" cellspacing="0" style="border-collapse:collapse;font-family:Arial;">';
            
            // Tiêu đề
            var numCols = arrDays.length + 3;
            var titleText = isBusyMode ? 'LỊCH GIẢNG NHIỀU PHÒNG HỌC (ĐÁNH DẤU PHÒNG BẬN)' : 'LỊCH GIẢNG NHIỀU PHÒNG HỌC';
            html += '<tr><td colspan="' + numCols + '" align="center" style="font-size:16px;font-weight:bold;height:30px;">' + titleText + '</td></tr>';
            html += '<tr><td colspan="' + numCols + '" style="height:25px;">Thời gian: ' + startDate + ' - ' + endDate + '</td></tr>';
            html += '<tr><td colspan="' + numCols + '" style="height:25px;">Số phòng: ' + rooms.length + '</td></tr>';
            html += '<tr><td colspan="' + numCols + '" style="height:25px;">Ngày xuất: ' + new Date().toLocaleString('vi-VN') + '</td></tr>';
            if (isBusyMode) {
                html += '<tr><td colspan="' + numCols + '" style="height:25px;font-style:italic;color:#666;">Ghi chú: mỗi dòng là 1 module 3 tiết. Ô <span style="background-color:#FFEB3B;padding:0 8px;">&nbsp;&nbsp;&nbsp;</span> = phòng đã có lịch sử dụng, ô trắng = phòng trống</td></tr>';
            } else {
                html += '<tr><td colspan="' + numCols + '" style="height:25px;font-style:italic;color:#666;">Ghi chú: mỗi dòng là 1 module 3 tiết. Ô xanh = có lịch (lịch dài hơn 3 tiết được gộp ô), ô trắng = phòng trống</td></tr>';
            }
            html += '<tr><td colspan="' + numCols + '" style="height:10px;"></td></tr>';
            
            // Header
            html += '<tr style="background-color:#D9D9D9;font-weight:bold;height:35px;">';
            html += '<td align="center" style="width:50px;">STT</td>';
            html += '<td align="center" style="width:150px;">Phòng học</td>';
            html += '<td align="center" style="width:80px;">Ca học</td>';
            arrDays.forEach(function(day) {
                html += '<td align="center" style="width:350px;">' + day.dayName + '<br>(' + day.dateStr + ')</td>';
            });
            html += '</tr>';
            
            // Dữ liệu
            // Mỗi phòng 5 dòng = 5 module 3 tiết; lịch dài hơn 1 module thì gộp ô (rowspan) → nhìn là biết module nào trống
            var nModule = me.arrModule.length;
            var strCaoDong = isBusyMode ? '36px' : '80px';
            rooms.forEach(function(room, iPhong) {
                var roomSchedules = scheduleData.filter(function(item) {
                    return item.IDPHONGHOC === room.ID;
                });
                var arrKhoiTheoNgay = arrDays.map(function (day) {
                    var events = roomSchedules.filter(function (item) {
                        return item.NGAYHOC === day.date;
                    });
                    return me.chiaKhoiModule(events, me.arrModule);
                });

                me.arrModule.forEach(function (mod, iMod) {
                    html += '<tr style="height:' + strCaoDong + ';">';

                    // STT + Phòng học (gộp theo số module)
                    if (iMod === 0) {
                        html += '<td align="center" rowspan="' + nModule + '" valign="middle">' + (iPhong + 1) + '</td>';
                        html += '<td rowspan="' + nModule + '" valign="middle">' + room.TEN + '</td>';
                    }

                    // Ca học: buổi + khoảng tiết của module
                    html += '<td align="center" valign="middle" style="font-weight:bold;">' + mod.tenBuoi + '<br>T' + mod.tu + '-' + mod.den + '</td>';

                    // Các ngày
                    arrDays.forEach(function (day, iNgay) {
                        var khoi = arrKhoiTheoNgay[iNgay][iMod];
                        if (!khoi) return; // module đã gộp vào ô phía trên
                        var strRowspan = khoi.rowspan > 1 ? ' rowspan="' + khoi.rowspan + '"' : '';

                        // Module trống
                        if (khoi.events.length === 0) {
                            html += '<td' + strRowspan + '>&nbsp;</td>';
                            return;
                        }

                        // Mẫu đánh dấu bận: chỉ tô vàng, không hiện nội dung
                        if (isBusyMode) {
                            html += '<td' + strRowspan + ' bgcolor="#FFFF00" style="background-color:#FFFF00;background:#FFFF00;mso-pattern:auto none #FFFF00;">&nbsp;</td>';
                            return;
                        }

                        html += '<td' + strRowspan + ' valign="top" bgcolor="#DDEBF7" style="white-space:pre-wrap;background-color:#DDEBF7;mso-pattern:auto none #DDEBF7;">';
                        khoi.events.forEach(function(event, idx) {
                            if (idx > 0) html += '<br>---<br>';

                            // Thời gian
                            html += me.returnTwo(event.GIOBATDAU) + ':' + me.returnTwo(event.PHUTBATDAU) +
                                   '-' + me.returnTwo(event.GIOKETTHUC) + ':' + me.returnTwo(event.PHUTKETTHUC);

                            if (event.TIETBATDAU) {
                                html += ' (T' + event.TIETBATDAU;
                                if (event.TIETKETTHUC && event.TIETKETTHUC !== event.TIETBATDAU) {
                                    html += '-' + event.TIETKETTHUC;
                                }
                                html += ')';
                            }

                            html += '<br>' + event.TENHOCPHAN;

                            if (event.TENLOPHOCPHAN) {
                                html += '<br>Lớp: ' + event.TENLOPHOCPHAN;
                            }

                            if (event.THONGTINGIANGVIEN) {
                                var giangVien = me.cleanHtmlTags(event.THONGTINGIANGVIEN);
                                html += '<br>GV: ' + giangVien;
                            }
                        });
                        html += '</td>';
                    });

                    html += '</tr>';
                });
            });

            html += '</table></body></html>';
            
            // Tạo Blob và download
            var blob = new Blob(['\ufeff', html], {
                type: 'application/vnd.ms-excel;charset=utf-8'
            });
            
            // Tạo tên file thông minh dựa trên khoảng thời gian
            var fileName = me.generateSmartFileName(startDate, endDate);
            
            if (navigator.msSaveBlob) {
                // IE 10+
                navigator.msSaveBlob(blob, fileName);
            } else {
                var link = document.createElement('a');
                if (link.download !== undefined) {
                    var url = URL.createObjectURL(blob);
                    link.setAttribute('href', url);
                    link.setAttribute('download', fileName);
                    link.style.visibility = 'hidden';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                }
            }
            
            // Ẩn loading và hiển thị thông báo thành công
            me.hideExportLoading();
            me.showExportSuccess(fileName, rooms.length, scheduleData.length);
            
            console.log("Excel file exported successfully!");
        }, 300);
    },
    
    // Hiển thị loading khi xuất file
    showExportLoading: function() {
        // Đã hiện rồi thì thôi (tải dữ liệu và tạo file đều gọi) — tránh 2 overlay trùng id không tắt được
        if ($('#exportLoadingOverlay').length) return;
        var loadingHtml = '<div id="exportLoadingOverlay" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:9999;display:flex;align-items:center;justify-content:center;">';
        loadingHtml += '<div style="background:white;padding:40px;border-radius:15px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,0.3);min-width:300px;">';
        loadingHtml += '<div class="spinner-border text-primary" role="status" style="width:60px;height:60px;border-width:6px;margin-bottom:20px;">';
        loadingHtml += '<span class="sr-only">Loading...</span>';
        loadingHtml += '</div>';
        loadingHtml += '<h4 style="color:#223771;margin:0 0 10px 0;font-weight:600;">Đang xuất file Excel...</h4>';
        loadingHtml += '<p id="lblTienDoXuat" style="color:#666;margin:0;font-size:14px;">Vui lòng đợi trong giây lát</p>';
        loadingHtml += '</div>';
        loadingHtml += '</div>';
        
        $('body').append(loadingHtml);
    },
    
    // Ẩn loading
    hideExportLoading: function() {
        $('#exportLoadingOverlay').fadeOut(300, function() {
            $(this).remove();
        });
    },
    
    // Hiển thị thông báo thành công
    showExportSuccess: function(fileName, roomCount, scheduleCount) {
        var successHtml = '<div id="exportSuccessModal" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;">';
        successHtml += '<div style="background:white;padding:30px;border-radius:15px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,0.3);max-width:500px;animation:slideIn 0.3s ease-out;">';
        successHtml += '<div style="width:80px;height:80px;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);border-radius:50%;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;">';
        successHtml += '<i class="fa fa-check" style="color:white;font-size:40px;"></i>';
        successHtml += '</div>';
        successHtml += '<h3 style="color:#223771;margin:0 0 15px 0;font-weight:600;">Xuất file thành công!</h3>';
        successHtml += '<div style="background:#f8f9fa;padding:20px;border-radius:10px;margin-bottom:20px;text-align:left;">';
        successHtml += '<p style="margin:0 0 10px 0;color:#495057;"><i class="fa fa-file-excel-o" style="color:#28a745;margin-right:10px;"></i><strong>File:</strong> ' + fileName + '</p>';
        successHtml += '<p style="margin:0 0 10px 0;color:#495057;"><i class="fa fa-building-o" style="color:#007bff;margin-right:10px;"></i><strong>Số phòng:</strong> ' + roomCount + '</p>';
        successHtml += '<p style="margin:0;color:#495057;"><i class="fa fa-calendar-check-o" style="color:#17a2b8;margin-right:10px;"></i><strong>Số lịch:</strong> ' + scheduleCount + '</p>';
        successHtml += '</div>';
        successHtml += '<button onclick="$(\'#exportSuccessModal\').fadeOut(300, function(){ $(this).remove(); });" class="btn btn-primary" style="padding:10px 30px;font-size:16px;border-radius:25px;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);border:none;">';
        successHtml += '<i class="fa fa-check-circle" style="margin-right:8px;"></i>Đóng';
        successHtml += '</button>';
        successHtml += '</div>';
        successHtml += '</div>';
        
        // Add animation CSS
        if (!$('#exportAnimationStyle').length) {
            $('head').append('<style id="exportAnimationStyle">@keyframes slideIn{from{transform:translateY(-50px);opacity:0;}to{transform:translateY(0);opacity:1;}}</style>');
        }
        
        $('body').append(successHtml);
        
        // Auto close after 5 seconds
        setTimeout(function() {
            $('#exportSuccessModal').fadeOut(300, function() {
                $(this).remove();
            });
        }, 5000);
    },
    
    // Hàm tạo tên file thông minh
    generateSmartFileName: function(startDate, endDate) {
        var me = this;
        
        // Parse dates (format: dd/MM/yyyy)
        var parseDate = function(dateStr) {
            var parts = dateStr.split('/');
            return new Date(parts[2], parts[1] - 1, parts[0]);
        };
        
        var start = parseDate(startDate);
        var end = parseDate(endDate);
        
        // Tính số ngày chênh lệch
        var diffTime = Math.abs(end - start);
        var diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // Format ngày đẹp: 30.3 thay vì 30/03
        var formatDateShort = function(date) {
            var day = date.getDate();
            var month = date.getMonth() + 1;
            return day + '.' + month;
        };
        
        // Format ngày đầy đủ: 30.3.2026
        var formatDateFull = function(date) {
            var day = date.getDate();
            var month = date.getMonth() + 1;
            var year = date.getFullYear();
            return day + '.' + month + '.' + year;
        };
        
        // Tính số tuần
        var getWeekNumber = function(date) {
            var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
            var dayNum = d.getUTCDay() || 7;
            d.setUTCDate(d.getUTCDate() + 4 - dayNum);
            var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
            return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        };
        
        var fileName = '';
        
        if (diffDays === 0) {
            // Cùng ngày - Theo ngày
            fileName = 'Lich hoc ngay ' + formatDateFull(start) + '.xls';
        } else if (diffDays === 6) {
            // 7 ngày - Theo tuần
            var weekNum = getWeekNumber(start);
            fileName = 'Lich hoc tuan ' + weekNum + ' tu ngay ' + formatDateShort(start) + ' den ' + formatDateFull(end) + '.xls';
        } else {
            // Khoảng thời gian tùy chọn
            fileName = 'Lich hoc tu ' + formatDateShort(start) + ' den ' + formatDateFull(end) + '.xls';
        }
        
        return fileName;
    },
    
    exportToCSVAdvanced: function (startDate, endDate, rooms, scheduleData, templateMode) {
        var me = this;
        var isBusyMode = (templateMode === 'busy');

        // Tạo CSV content
        var csvContent = '';

        // Tiêu đề
        csvContent += (isBusyMode ? 'LỊCH GIẢNG NHIỀU PHÒNG HỌC (ĐÁNH DẤU PHÒNG BẬN)' : 'LỊCH GIẢNG NHIỀU PHÒNG HỌC') + '\n';
        csvContent += 'Thời gian: ' + startDate + ' - ' + endDate + '\n';
        csvContent += 'Số phòng: ' + rooms.length + '\n';
        csvContent += 'Ngày xuất: ' + new Date().toLocaleString('vi-VN') + '\n';
        csvContent += 'Ghi chú: mỗi dòng là 1 module 3 tiết; ô trống = phòng trống module đó'
            + (isBusyMode ? '; ô "BẬN" = đã có lịch' : '') + '\n';
        csvContent += '\n';

        // Header
        var arrDays = me.getDaysInWeek(startDate, endDate);
        csvContent += 'STT,Phòng học,Ca học';
        arrDays.forEach(function (day) {
            csvContent += ',' + day.dayName + ' (' + day.dateStr + ')';
        });
        csvContent += '\n';

        // Mỗi phòng 5 dòng = 5 module 3 tiết (CSV không gộp ô được → lịch kéo dài ghi ở mọi module nó chiếm)
        rooms.forEach(function (room, index) {
            var roomSchedules = scheduleData.filter(function (item) {
                return item.IDPHONGHOC === room.ID;
            });

            me.arrModule.forEach(function (mod, iMod) {
                csvContent += (iMod === 0 ? (index + 1) : '') + ',"' + (iMod === 0 ? String(room.TEN || '').replace(/"/g, '""') : '') + '"';
                csvContent += ',"' + mod.tenBuoi + ' T' + mod.tu + '-' + mod.den + '"';

                arrDays.forEach(function (day) {
                    var events = roomSchedules.filter(function (item) {
                        if (item.NGAYHOC !== day.date) return false;
                        var k = me.getKhoangTiet(item);
                        return k && k.tu <= mod.den && k.den >= mod.tu;
                    });

                    // Sort theo giờ
                    events.sort(function (a, b) {
                        return me.getPhutBatDau(a) - me.getPhutBatDau(b);
                    });

                    // Mẫu đánh dấu bận: chỉ ghi BẬN, không xuất nội dung
                    if (isBusyMode) {
                        csvContent += ',"' + (events.length > 0 ? 'BẬN' : '') + '"';
                        return;
                    }

                    // Ghép các buổi học
                    var cellContent = '';
                    events.forEach(function (event, idx) {
                        if (idx > 0) cellContent += ' | ';

                        cellContent += me.returnTwo(event.GIOBATDAU) + ':' + me.returnTwo(event.PHUTBATDAU) +
                                      '-' + me.returnTwo(event.GIOKETTHUC) + ':' + me.returnTwo(event.PHUTKETTHUC);

                        if (event.TIETBATDAU) {
                            cellContent += ' (T' + event.TIETBATDAU + '-' + event.TIETKETTHUC + ')';
                        }

                        cellContent += ' ' + event.TENHOCPHAN;

                        if (event.TENLOPHOCPHAN) {
                            cellContent += ' - Lớp: ' + event.TENLOPHOCPHAN;
                        }

                        if (event.THONGTINGIANGVIEN) {
                            cellContent += ' - GV: ' + me.cleanHtmlTags(event.THONGTINGIANGVIEN);
                        }
                    });

                    csvContent += ',"' + cellContent.replace(/"/g, '""') + '"';
                });

                csvContent += '\n';
            });
        });

        // Thống kê
        csvContent += '\nTHỐNG KÊ\n';
        csvContent += 'Tổng số phòng:,' + rooms.length + '\n';
        csvContent += 'Tổng số lịch:,' + scheduleData.length + '\n';

        // Tạo Blob và download
        var BOM = "﻿"; // UTF-8 BOM for Excel
        var blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        var link = document.createElement("a");
        var url = URL.createObjectURL(blob);

        // Tạo tên file thông minh, thay .xls thành .csv
        var fileName = me.generateSmartFileName(startDate, endDate).replace('.xls', '.csv');

        link.setAttribute("href", url);
        link.setAttribute("download", fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Ẩn loading (bật từ lúc tải dữ liệu) + hiển thị thông báo thành công
        me.hideExportLoading();
        me.showExportSuccess(fileName, rooms.length, scheduleData.length);
    },
}
