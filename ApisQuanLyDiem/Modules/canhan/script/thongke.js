/*----------------------------------------------
--Author: Văn Hiệp
--Phone: 
--Date of created: 
--Input: 
--Output:
--Note:
----------------------------------------------*/
function thongke() { };
thongke.prototype = {
    dtQuyetDinh: [],
    strQuyetDinh_Id: '',
    arrNhanSu_Id: [],
    arrSinhVien_Id: [],
    arrSinhVien: [],
    dtSinhVien: [],
    strPhamViMa: '',
    strSinhVien_Id: '',
    strDaoTao_LopQuanLy_Id: [],
    arrBaoCaoTK: [],
    /* Ô lọc của màn hình: khóa -> { nhãn, các id ô (id có class item-search thì là chính khung ô) } */
    dtLoc_TK: {
        he: { ten: "Hệ đào tạo", id: ["dropSearch_HeDaoTao_QD"] },
        khoa: { ten: "Khóa đào tạo", id: ["dropSearch_KhoaDaoTao_QD"] },
        khoaql: { ten: "Khoa quản lý", id: ["dropSearch_KhoaQuanLy_QD"] },
        ct: { ten: "Chương trình đào tạo", id: ["dropSearch_ChuongTrinh_QD"] },
        lop: { ten: "Lớp", id: ["dropSearch_Lop_QD"] },
        bomon: { ten: "Bộ môn", id: ["dropSearch_BoMon_TK"] },
        hp: { ten: "Học phần", id: ["dropSearch_HocPhan_TK"] },
        lhp: { ten: "Lớp học phần", id: ["txtSearch_LopHocPhan_TK"] },
        loaixet: { ten: "Loại xét", id: ["dropSearch_LoaiXet"] },
        kehoach: { ten: "Kế hoạch (đợt) xét", id: ["dropSearch_KeHoachXet"] },
        loaixd: { ten: "Loại xét duyệt", id: ["dropSearch_LoaiXetDuyet_TK"] },
        quyhb: { ten: "Quỹ học bổng", id: ["dropSearch_QuyHocBong"] },
        sotc: { ten: "Số TC đăng ký từ – đến", id: ["txtSearch_SoTCTuSo", "txtSearch_SoTCDenSo"] },
        lanhoc: { ten: "Lần học", id: ["txtSearch_LanHoc"] },
        lanthi: { ten: "Lần thi", id: ["txtSearch_LanThi"] },
        diemtb: { ten: "Điểm TB từ – đến", id: ["txtSearch_DiemTB_Tu", "txtSearch_DiemTB_Den"] },
        diemtbtl: { ten: "Điểm TBTL từ – đến", id: ["txtSearch_DiemTBTL_Tu", "txtSearch_DiemTBTL_Den"] },
        phamvi: { ten: "Phạm vi tổng hợp (thời gian)", id: ["zonePhamVi_TK"] },
        trangthai: { ten: "Trạng thái sinh viên", id: ["zoneTrangThai_TK"] }
    },
    /* Ô lọc hiện khi chưa chọn mẫu, hoặc chọn mẫu chưa khai báo trong dtMau_TK */
    arrLocMacDinh_TK: ["he", "khoa", "khoaql", "ct", "lop", "loaixet", "kehoach", "quyhb", "sotc", "lanhoc", "lanthi", "diemtb", "diemtbtl", "phamvi", "trangthai"],
    /* Mẫu báo cáo (MAUIMPORT_MA): moTa = dữ liệu xuất ra; sheet = { tên sheet: [các cột Excel] }; loc = các ô lọc mẫu dùng */
    dtMau_TK: {
        "TK_PHODIEMTHEOKHOA": { // BC01
            moTa: "Phổ điểm từng học phần của khóa: số sinh viên và tỷ lệ theo từng khoảng điểm hệ 10, điểm trung bình, tỷ lệ đạt / không đạt.",
            sheet: { "": ["STT", "Mã HP", "Tên HP", "Số SV", "0–<1 … 9–10 (Số lượng, Tỷ lệ)", "Điểm TB", "% đạt", "% không đạt"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "bomon", "lanhoc", "lanthi", "phamvi", "trangthai"]
        },
        "TK_CHUONGTRINHDAOTAOBC": { // BC06
            moTa: "Danh sách học phần trong chương trình đào tạo: khối kiến thức, bắt buộc/tự chọn, số tín chỉ, phân bổ tiết, học kỳ kế hoạch và bộ môn phụ trách.",
            sheet: { "": ["STT", "Mã CTĐT", "Tên chương trình đào tạo", "Khóa", "Ngành/Chuyên ngành", "Khối kiến thức", "Bắt buộc/Tự chọn", "Mã học phần", "Tên học phần", "Số TC", "Số TC tính điểm", "Số TC tính học phí", "Phân bổ tiết", "Học kỳ kế hoạch", "Học kỳ dự kiến", "Thuộc tính", "Bộ môn", "Dòng \"Tổng <mã CTĐT>\""] },
            loc: ["he", "khoa", "khoaql", "ct"]
        },
        "TK_KETQUATHIVONGDAU": { // BC08
            moTa: "Kết quả thi lần 1 theo học phần: số sinh viên dự thi, đạt, không đạt, tỷ lệ và điểm trung bình.",
            sheet: { "": ["STT", "Mã HP", "Tên HP", "Khoa/BM", "Dự thi lần 1", "Đạt lần 1", "Không đạt", "% đạt", "% không đạt", "Điểm TB"] },
            loc: ["he", "khoa", "khoaql", "ct", "bomon", "hp", "lhp", "phamvi"]
        },
        "TK_HOCPHANTYLEKHONGDAT": { // BC09
            moTa: "Học phần xếp theo tỷ lệ thi không đạt (cao xuống thấp), kèm số thi lại, học lại, điểm trung bình và so sánh với kỳ trước.",
            sheet: { "": ["STT", "Mã HP", "Tên HP", "Khoa/BM", "SV dự thi", "Không đạt", "% không đạt", "Thi lại", "Học lại", "Điểm TB", "So kỳ trước"] },
            loc: ["he", "khoa", "khoaql", "ct", "bomon", "hp", "lhp", "phamvi"]
        },
        "TK_PHODIEMHOCKY": { // BC10
            moTa: "Phổ điểm học phần theo khoa / bộ môn / ngành trong học kỳ: số sinh viên theo khoảng điểm, điểm trung bình, tỷ lệ đạt.",
            sheet: { "": ["STT", "Khoa", "Bộ môn", "Ngành", "Mã HP", "Tên HP", "Số SV", "Các khoảng <4 … 9–10", "Điểm TB", "% đạt"] },
            loc: ["he", "khoa", "khoaql", "ct", "bomon", "hp", "lhp", "phamvi"]
        },
        "TK_KETQUAXULYHOCVU": { // BC11
            moTa: "Kết quả xử lý học vụ đã được duyệt, theo khóa – khoa – ngành: cảnh báo, buộc thôi học, thôi học, tạm ngừng, bảo lưu và tỷ lệ xử lý.",
            sheet: { "Tổng hợp": ["STT", "Khóa", "Khoa", "Ngành", "Tổng SV", "Cảnh báo", "Buộc thôi học", "Thôi học NV", "Tạm/ngừng", "Bảo lưu", "Khác", "Tổng xử lý", "%"] },
            loc: ["he", "khoa", "khoaql", "ct", "phamvi"]
        },
        "TK_TOTNGHIEPDUNGHAN": { // BC12
            moTa: "Tiến độ cuối khóa theo khoa / ngành: đủ điều kiện và đã nhận đồ án, đủ điều kiện và đã bảo vệ, công nhận tốt nghiệp, tốt nghiệp đúng hạn (so với thời gian đào tạo tính từ quyết định nhập học).",
            sheet: { "": ["STT", "Khoa/Ngành", "Quy mô khóa", "Đủ ĐK nhận ĐATN", "Đã nhận", "% nhận", "Đủ ĐK BV", "Đã BV", "% BV đạt", "CN tốt nghiệp", "TN đúng hạn", "% TN đúng hạn"] },
            loc: ["he", "khoa", "khoaql", "ct", "phamvi"]
        },
        "TK_SINHVIENCHAMTIENDO": { // BC13
            moTa: "Sinh viên chưa hoàn thành (đang học, tạm ngừng, nghỉ tạm thời, chưa công nhận tốt nghiệp) phân theo thời gian đã học tính đến ngày xuất: trong thời gian thiết kế, quá thời gian thiết kế, quá thời gian tối đa (2 lần).",
            sheet: { "": ["STT", "Khóa", "Khoa", "Ngành", "SV theo dõi", "Trong TG thiết kế", "Quá TG thiết kế còn TG tối đa", "Quá TG tối đa", "% chậm"] },
            loc: ["he", "khoa", "khoaql", "ct"]
        },
        "TK_TRANGTHAISINHVIEN": { // BC14
            moTa: "Trạng thái hiện tại của sinh viên theo khoa – ngành – khóa – lớp; mỗi sinh viên tính vào đúng một cột. Phạm vi tổng hợp chỉ dùng để xét cảnh báo học vụ.",
            sheet: { "": ["STT", "Khoa", "Ngành", "Khóa", "Lớp", "Tổng SV", "Đang học", "Tạm dừng", "Bảo lưu", "Cảnh báo", "Buộc thôi học", "Thôi học NV", "Đã TN", "Quá TG tối đa", "Khác"] },
            loc: ["he", "khoa", "khoaql", "ct", "phamvi"]
        },
        "THONGKEPHODIEMMONHOC": { // DIEM01_7
            moTa: "Phổ điểm chữ từng học phần theo khóa: số lượng và tỷ lệ mỗi mức điểm (A+, A, B+, …), tỷ lệ đạt / không đạt.",
            sheet: { "": ["STT", "Khóa học", "Khoa/Bộ môn quản lý học phần", "Mã học phần", "Tên học phần", "Số tín chỉ", "Số sinh viên", "Mỗi mức điểm chữ (Số lượng, Tỷ lệ)", "Đạt / Không đạt", "Chưa đánh giá", "Chưa quy đổi", "Điểm khác"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "phamvi", "trangthai"]
        },
        "GT1_ThongKeSoTCSinhVienDangKy": { // DK01
            moTa: "Danh sách sinh viên có tổng số tín chỉ đăng ký nằm trong khoảng Từ – Đến (để trống là không giới hạn).",
            sheet: { "": ["STT", "Mã sinh viên", "Họ", "Tên", "Ngày sinh", "Lớp", "Ngành/chuyên ngành", "Khóa", "Số TC"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "sotc", "phamvi", "trangthai"]
        },
        "TK_SVDANGKYKHACKHOA": { // DK02
            moTa: "Sinh viên đăng ký học phần của khóa khác: số tín chỉ tích lũy, tổng tín chỉ đăng ký và tín chỉ đăng ký cùng khóa đang chọn.",
            sheet: { "": ["STT", "Mã sinh viên", "Họ và tên", "Lớp", "Ngành/chuyên ngành", "Khóa", "Số TC tích lũy", "Số TC đăng ký toàn bộ", "Số TC đăng ký cùng khóa đang chọn"] },
            loc: ["he", "khoa", "khoaql", "ct", "phamvi", "trangthai"]
        },
        "TK_DANGKYHOCVUOT": { // DK03
            moTa: "Sinh viên đăng ký học vượt (học phần thuộc học kỳ sau theo chương trình đào tạo): số tín chỉ học vượt và danh sách học phần.",
            sheet: {
                "Tổng hợp": ["STT", "Mã sinh viên", "Họ đệm", "Tên", "Lớp", "Ngành/chuyên ngành", "Khóa", "Số TC đăng ký trong kỳ", "Số TC học vượt"],
                "Chi tiết": ["STT", "Mã sinh viên", "Họ đệm", "Tên", "Lớp", "Ngành/chuyên ngành", "Khóa", "Mã học phần", "Tên học phần", "Số TC", "Lớp học phần", "Học kỳ dự kiến (CTĐT)"]
            },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "phamvi", "trangthai"]
        },
        "TK_DANGKYNGUYENVONG": { // DK04
            moTa: "Số sinh viên đăng ký nguyện vọng theo học phần, mỗi khóa một cột.",
            sheet: { "": ["STT", "Bộ môn", "Mã học phần", "Tên học phần", "Số TC", "Mỗi khóa một cột (số SV)"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "phamvi", "trangthai"]
        },
        "TK_SINHVIENDATHOCBONG": { // HB01
            moTa: "Danh sách sinh viên đạt học bổng: thông tin sinh viên, đợt xét, điểm TBC, số tín chỉ đăng ký và mức học bổng.",
            sheet: { "": ["STT", "Mã sinh viên", "Họ và tên", "Ngày sinh", "Giới tính", "CMT/CCCD", "Lớp", "Ngành", "Khóa học", "Khoa quản lý sinh viên", "Đợt xét", "Điểm TBC", "Số tín chỉ đăng ký", "Mức học bổng"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "quyhb", "phamvi", "trangthai"]
        },
        "TK_DSDATDOANBAOVETN": { // TN03
            moTa: "Danh sách sinh viên được phê duyệt Đạt đồ án tốt nghiệp và/hoặc Đạt bảo vệ tốt nghiệp (theo loại xét duyệt chọn), theo đợt xét trong học kỳ chọn.",
            sheet: { "": ["STT", "Mã sinh viên", "Họ đệm", "Tên", "Ngày sinh", "Lớp", "Ngành", "Khóa", "Khoa", "Loại xét duyệt", "Đợt xét", "Học kỳ"] },
            loc: ["he", "khoa", "khoaql", "loaixd", "phamvi"]
        },
        "TK_THONGKETOTNGHIEP": { // TN01
            moTa: "Thống kê tốt nghiệp: số sinh viên nhận đồ án, đủ điều kiện bảo vệ, tốt nghiệp, tốt nghiệp đúng hạn và tỷ lệ; tổng hợp theo khóa, theo ngành, theo lớp.",
            sheet: {
                "Theo khóa": ["STT", "Khóa", "Số SV", "Nhận ĐATN", "Tỷ lệ ĐATN", "Đủ ĐK BVTN", "Tỷ lệ BVTN", "Tốt nghiệp", "Tỷ lệ tốt nghiệp", "TN đúng hạn", "Tỷ lệ TN đúng hạn"],
                "Theo ngành": ["STT", "Khóa", "Ngành", "Chuyên ngành / CTĐT", "Số SV", "… (như Theo khóa)"],
                "Theo lớp": ["STT", "Khóa", "Ngành", "Lớp", "Số SV", "… (như Theo khóa)"]
            },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "phamvi", "trangthai"]
        },
        "TK_SOTCDANGKY": { // TN02
            moTa: "Số tín chỉ đăng ký: số sinh viên có đăng ký, tổng / bình quân / thấp nhất / cao nhất; tổng hợp theo khóa, theo ngành và chi tiết từng sinh viên.",
            sheet: {
                "Theo khóa": ["STT", "Khóa", "Số SV", "Số SV có đăng ký", "Tổng số TC đăng ký", "TC bình quân / SV đăng ký", "TC thấp nhất", "TC cao nhất"],
                "Theo ngành": ["STT", "Khóa", "Ngành", "Chuyên ngành / CTĐT", "… (như Theo khóa)"],
                "Chi tiết": ["STT", "Mã sinh viên", "Họ đệm", "Tên", "Lớp", "Khóa", "Ngành", "Chuyên ngành / CTĐT", "Số học phần đăng ký", "Số TC đăng ký"]
            },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "phamvi", "trangthai"]
        },
        "TK_SINHVIENTOTNGHIEP": {
            moTa: "Danh sách sinh viên đạt xét tốt nghiệp theo kế hoạch (đợt) xét.",
            sheet: { "": ["STT", "Mã sinh viên", "Họ và tên", "Ngày sinh", "Giới tính", "CMT/CCCD", "Lớp", "Ngành", "Khóa học", "Khoa quản lý sinh viên", "Đợt xét", "Điểm TBC Tích lũy", "Điểm TBC", "Số tín chỉ tích lũy"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "loaixet", "kehoach", "phamvi", "trangthai"]
        },
        "TK_SINHVIENDATBAOVETOTNGHIEP": {
            moTa: "Danh sách sinh viên đạt xét bảo vệ tốt nghiệp theo kế hoạch (đợt) xét.",
            sheet: { "": ["STT", "Mã sinh viên", "Họ và tên", "Ngày sinh", "Giới tính", "CMT/CCCD", "Lớp", "Ngành", "Khóa học", "Khoa quản lý sinh viên", "Đợt xét", "Điểm TBC Tích lũy", "Điểm TBC", "Số tín chỉ tích lũy"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "loaixet", "kehoach", "phamvi", "trangthai"]
        },
        "TK_SINHVIENDATDOANTOTNGHIEP": {
            moTa: "Danh sách sinh viên đạt xét làm đồ án tốt nghiệp theo kế hoạch (đợt) xét.",
            sheet: { "": ["STT", "Mã sinh viên", "Họ và tên", "Ngày sinh", "Giới tính", "CMT/CCCD", "Lớp", "Ngành", "Khóa học", "Khoa quản lý sinh viên", "Đợt xét", "Điểm TBC Tích lũy", "Điểm TBC", "Số tín chỉ tích lũy"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "loaixet", "kehoach", "phamvi", "trangthai"]
        },
        "TK_DIEMTBCVATBCTICHLUY": {
            moTa: "Điểm trung bình chung và điểm trung bình chung tích lũy của từng sinh viên theo học kỳ / năm học, lọc theo khoảng điểm.",
            sheet: { "": ["STT", "Mã SV", "Họ tên", "Khóa", "Lớp", "Khoa", "Ngành", "HK/Năm", "TC đăng ký", "TC đạt", "ĐTBC hệ 10 / hệ 4", "ĐTBC TL hệ 10 / hệ 4", "Xếp loại", "Trạng thái"] },
            loc: ["he", "khoa", "khoaql", "ct", "lop", "diemtb", "diemtbtl", "phamvi", "trangthai"]
        }
    },
    /* Giải thích cách tính các cột không hiển nhiên: MA -> { tiêu đề cột: giải thích } */
    dtGiaiThichCot_TK: {
        "TK_DSDATDOANBAOVETN": {
            "Loại xét duyệt": "Xét làm đồ án, khóa luận tốt nghiệp hoặc Xét bảo vệ tốt nghiệp. Chỉ lấy kết quả đã chuyển sang công nhận (đã phê duyệt) với kết quả Đạt; mỗi SV + CTĐT + đợt xét lấy lần công nhận mới nhất. Không chọn loại = lấy cả hai.",
            "Đợt xét": "Kế hoạch (đợt) xét đã công nhận SV. Một SV đạt ở nhiều đợt thì có nhiều dòng.",
            "Học kỳ": "Học kỳ của đợt xét (dạng 2025_2026_1; có đợt thì thêm ,đợt). Lọc theo phạm vi thời gian chọn; không chọn = mọi học kỳ.",
            "Lớp": "Lớp quản lý hiện tại; ưu tiên lớp lúc xét nếu SV vẫn thuộc lớp đó."
        },
        "TK_PHODIEMTHEOKHOA": {
            "Số SV": "Số SV của khóa có điểm học phần (thang 10) trong thời gian chọn; mỗi SV lấy lần có ĐIỂM CAO NHẤT (có thể lọc thêm lần học/lần thi).",
            "0–<1 … 9–10 (Số lượng, Tỷ lệ)": "Số SV có điểm học phần (lần cao nhất) rơi vào khoảng; tỷ lệ = số lượng / Số SV × 100.",
            "Điểm TB": "Trung bình điểm học phần (lần cao nhất) của các SV được đếm, làm tròn 2 số.",
            "% đạt": "Số SV có kết quả Đạt / Số SV × 100.",
            "% không đạt": "Số SV Không đạt (trừ Miễn/Điều kiện) / Số SV × 100; SV chưa đánh giá vẫn nằm trong mẫu số nên tổng hai tỷ lệ có thể dưới 100%."
        },
        "TK_CHUONGTRINHDAOTAOBC": {
            "Khối kiến thức": "Khối bắt buộc/tự chọn chứa học phần trong CTĐT; chưa xếp thì ghi 'Chưa xếp khối kiến thức'.",
            "Bắt buộc/Tự chọn": "Bắt buộc: thuộc khối bắt buộc hoặc được đánh dấu bắt buộc trong khối tự chọn; Tự chọn: còn lại của khối tự chọn; trống: chưa xếp khối.",
            "Số TC": "Số tín chỉ học tập của học phần khai trong CTĐT.",
            "Số TC tính điểm": "Bằng Số TC nếu học phần được đánh dấu tính điểm trong CTĐT, ngược lại 0.",
            "Số TC tính học phí": "Số tín chỉ tính học phí khai cho học phần trong CTĐT.",
            "Phân bổ tiết": "Mỗi loại tiết (lý thuyết, thực hành, bài tập…) có số tiết > 0 trong CTĐT thành một cột.",
            "Học kỳ kế hoạch": "Học kỳ kế hoạch khai cho học phần trong CTĐT, dạng 2025_2026_1.",
            "Học kỳ dự kiến": "Học kỳ thực tế/dự kiến khai cho học phần trong CTĐT.",
            "Dòng \"Tổng <mã CTĐT>\"": "Bắt buộc = tổng TC học phần bắt buộc; Tự chọn = tổng TC quy định của các khối tự chọn cấp gốc; kèm số TC quy định của CTĐT."
        },
        "TK_KETQUATHIVONGDAU": {
            "Dự thi lần 1": "Số SV có kết quả lần thi 1 (bản mới nhất) được đánh giá Đạt hoặc Không đạt, trong thời gian chọn.",
            "Đạt lần 1": "Số SV đánh giá Đạt ngay ở lần thi 1.",
            "Không đạt": "Số SV đánh giá Không đạt ở lần thi 1 (không tính Miễn/Điều kiện).",
            "% đạt": "Đạt lần 1 / Dự thi lần 1 × 100.",
            "% không đạt": "Không đạt / Dự thi lần 1 × 100.",
            "Điểm TB": "Trung bình điểm lần thi 1 của các SV dự thi lần 1."
        },
        "TK_HOCPHANTYLEKHONGDAT": {
            "SV dự thi": "Số SV có kết quả cuối trong kỳ (lần thi cao nhất) được đánh giá Đạt/Không đạt.",
            "Không đạt": "Số SV có kết quả cuối Không đạt.",
            "% không đạt": "Không đạt / SV dự thi × 100; bảng xếp theo cột này giảm dần.",
            "Thi lại": "Số SV có đánh giá Thi lại hoặc đã thi từ lần 2 trở lên (kể cả đã đạt sau thi lại).",
            "Học lại": "Số SV không đạt có đánh giá Học lại.",
            "Điểm TB": "Trung bình điểm kết quả cuối của SV dự thi.",
            "So kỳ trước": "Chênh lệch % không đạt so với học kỳ chính liền trước (hoặc năm học trước), kèm % kỳ trước; chọn toàn khóa thì trống."
        },
        "TK_PHODIEMHOCKY": {
            "Số SV": "Số lượt SV–học phần–kỳ có điểm và đánh giá Đạt/Không đạt; mỗi lượt lấy kết quả cuối (lần thi cao nhất, bản mới nhất).",
            "Các khoảng <4 … 9–10": "Số lượt có điểm tổng kết học phần thang 10 rơi vào khoảng.",
            "Điểm TB": "Trung bình điểm các lượt; dòng tổng = tổng điểm / tổng số SV.",
            "% đạt": "Số lượt đánh giá Đạt / Số SV × 100."
        },
        "TK_KETQUAXULYHOCVU": {
            "Tổng SV": "Số SV được xét trong các đợt xử lý học vụ thuộc thời gian chọn (cả SV không bị xử lý); chỉ tính đợt có kết quả đã duyệt Đồng ý.",
            "Cảnh báo": "Số SV có kết quả duyệt Đồng ý (lần duyệt mới nhất), mức xử lý (ưu tiên mức đã điều chỉnh) thuộc nhóm Cảnh báo.",
            "Buộc thôi học": "Như trên, mức xử lý thuộc nhóm Buộc thôi học.",
            "Thôi học NV": "Như trên, mức xử lý có chữ Thôi học.",
            "Tạm/ngừng": "Như trên, mức xử lý thuộc nhóm Ngừng học / Tạm dừng.",
            "Bảo lưu": "Như trên, mức xử lý thuộc nhóm Bảo lưu.",
            "Khác": "Kết quả được duyệt ở các mức xử lý còn lại.",
            "Tổng xử lý": "Số SV khác nhau có ít nhất 1 kết quả được duyệt; SV bị xử lý ở nhiều đợt có thể nằm ở nhiều cột nên tổng các cột có thể lớn hơn cột này.",
            "%": "Tổng xử lý / Tổng SV × 100."
        },
        "TK_TOTNGHIEPDUNGHAN": {
            "Quy mô khóa": "Mọi SV (mọi trạng thái) có hồ sơ thuộc khóa; không chọn khóa thì lấy các khóa có SV được xét/công nhận trong thời gian chọn.",
            "Đủ ĐK nhận ĐATN": "Số SV có kết quả XÉT làm đồ án tốt nghiệp đạt trong thời gian chọn.",
            "Đã nhận": "Số SV có kết quả CÔNG NHẬN làm đồ án tốt nghiệp.",
            "% nhận": "Đã nhận / Đủ ĐK nhận ĐATN × 100.",
            "Đủ ĐK BV": "Số SV có kết quả xét bảo vệ tốt nghiệp đạt.",
            "Đã BV": "Số SV có kết quả công nhận bảo vệ tốt nghiệp.",
            "% BV đạt": "Đã BV / Đủ ĐK BV × 100.",
            "CN tốt nghiệp": "Số SV được công nhận tốt nghiệp trong thời gian chọn.",
            "TN đúng hạn": "SV tốt nghiệp có ngày QĐ văn bằng (không có thì ngày công nhận) ≤ ngày nhập trường + thời gian đào tạo thiết kế.",
            "% TN đúng hạn": "TN đúng hạn / Quy mô khóa × 100 (chia cho quy mô khóa, không chia cho số tốt nghiệp)."
        },
        "TK_SINHVIENCHAMTIENDO": {
            "SV theo dõi": "SV đang học, tạm dừng hoặc bảo lưu, chưa được công nhận tốt nghiệp; tính tại ngày chạy báo cáo.",
            "Trong TG thiết kế": "Ngày chạy báo cáo chưa vượt ngày nhập trường + thời gian thiết kế (gồm cả SV không xác định được thời gian thiết kế).",
            "Quá TG thiết kế còn TG tối đa": "Đã vượt thời gian thiết kế nhưng chưa vượt 2 lần thời gian thiết kế.",
            "Quá TG tối đa": "Đã vượt ngày nhập trường + 2 lần thời gian thiết kế.",
            "% chậm": "(Quá TG thiết kế còn TG tối đa + Quá TG tối đa) / SV theo dõi × 100."
        },
        "TK_TRANGTHAISINHVIEN": {
            "Tổng SV": "Mọi SV có hồ sơ học hiện tại; mỗi SV chỉ vào đúng 1 cột nên tổng các cột bằng Tổng SV.",
            "Đang học": "Trạng thái Đang học, chưa quá thời gian tối đa và không bị cảnh báo.",
            "Tạm dừng": "Trạng thái \"Tạm ngừng học\".",
            "Bảo lưu": "Trạng thái \"Nghỉ học tạm thời\".",
            "Cảnh báo": "SV đang học có kết quả xử lý học vụ mới nhất đã duyệt ở mức Cảnh báo, trong phạm vi chọn (không chọn = mới nhất).",
            "Buộc thôi học": "Trạng thái Buộc thôi học.",
            "Thôi học NV": "Trạng thái Thôi học (tự nguyện).",
            "Đã TN": "Trạng thái Đã tốt nghiệp.",
            "Quá TG tối đa": "SV đang học mà ngày chạy báo cáo > ngày nhập trường + 2 lần thời gian thiết kế; xếp vào đây trước Cảnh báo.",
            "Khác": "Các trạng thái còn lại."
        },
        "THONGKEPHODIEMMONHOC": {
            "Số sinh viên": "Số SV của khóa có điểm học phần; mỗi SV lấy bản ghi mới nhất trong thời gian chọn (lần học, lần thi cao nhất) — tức lần cuối, không phải điểm cao nhất.",
            "Mỗi mức điểm chữ (Số lượng, Tỷ lệ)": "Số SV có điểm chữ đó; danh sách mức lấy theo cấu hình quy đổi (CTĐT > khóa > hệ > chung). Tỷ lệ = SL / Số sinh viên × 100.",
            "Đạt / Không đạt": "Đếm theo đánh giá Đạt / Không đạt của lần cuối; tỷ lệ chia cho Số sinh viên.",
            "Chưa đánh giá": "SV chưa có đánh giá hoặc được đánh giá Miễn/Điều kiện.",
            "Chưa quy đổi": "SV có điểm nhưng chưa có điểm chữ.",
            "Điểm khác": "SV có điểm chữ không nằm trong danh sách cấu hình."
        },
        "GT1_ThongKeSoTCSinhVienDangKy": {
            "Số TC": "Tổng tín chỉ các học phần (mỗi học phần 1 lần) SV đăng ký lớp học phần trong thời gian chọn; chỉ liệt kê SV có tổng nằm trong khoảng Từ – Đến."
        },
        "TK_SVDANGKYKHACKHOA": {
            "Số TC tích lũy": "Tổng tín chỉ tích lũy toàn khóa (bản điểm TB tích lũy hệ 4 mới nhất) của SV.",
            "Số TC đăng ký toàn bộ": "Tổng TC (theo danh mục học phần, mỗi học phần 1 lần) mọi lớp SV đăng ký trong thời gian chọn. Chỉ gồm SV không thuộc khóa chọn mà có đăng ký lớp của khóa chọn.",
            "Số TC đăng ký cùng khóa đang chọn": "Phần tín chỉ của các lớp học phần thuộc CTĐT của khóa đang chọn."
        },
        "TK_DANGKYHOCVUOT": {
            "Số TC đăng ký trong kỳ": "Tổng TC (theo danh mục học phần, mỗi học phần 1 lần) SV đăng ký trong thời gian chọn; chỉ liệt kê SV có ít nhất 1 học phần học vượt.",
            "Số TC học vượt": "Tổng TC các học phần đăng ký sớm hơn học kỳ dự kiến trong CTĐT (học kỳ thực tế, không có thì học kỳ kế hoạch).",
            "Lớp học phần": "Các mã lớp (lý thuyết, thực hành…) SV đăng ký của học phần đó, gộp lại.",
            "Học kỳ dự kiến (CTĐT)": "Học kỳ thực tế (không có thì kế hoạch) sớm nhất của học phần trong CTĐT của SV."
        },
        "TK_DANGKYNGUYENVONG": {
            "Mỗi khóa một cột (số SV)": "Số SV khác nhau của khóa đó đăng ký nguyện vọng học phần trong thời gian chọn; khóa theo hồ sơ học ứng với CTĐT đã đăng ký. Cột Tổng = cộng các khóa."
        },
        "TK_SINHVIENDATHOCBONG": {
            "Đợt xét": "Tên kế hoạch xét học bổng của kết quả công nhận.",
            "Điểm TBC": "Điểm trung bình chung lần 1, hệ 4, của học kỳ được xét học bổng.",
            "Số tín chỉ đăng ký": "Số TC SV đăng ký trong học kỳ được xét (chỉ có khi đợt xét là học kỳ).",
            "Mức học bổng": "Số tiền mức học bổng theo quỹ và xếp loại; chỉ gồm SV được công nhận đạt chính thức (bản mới nhất)."
        },
        "TK_THONGKETOTNGHIEP": {
            "Số SV": "Mọi SV (mọi trạng thái) có hồ sơ học hiện tại thuộc khóa; không chọn khóa thì lấy các khóa có SV được công nhận trong thời gian chọn.",
            "Nhận ĐATN": "Số SV có kết quả công nhận làm đồ án tốt nghiệp đạt trong thời gian chọn.",
            "Đủ ĐK BVTN": "Số SV có kết quả công nhận bảo vệ tốt nghiệp đạt trong thời gian chọn.",
            "Tốt nghiệp": "Số SV được công nhận tốt nghiệp đạt trong thời gian chọn.",
            "TN đúng hạn": "Năm học của đợt xét tốt nghiệp + 1 ≤ năm kết thúc theo kế hoạch của khóa (không có thì năm nhập học + số năm đào tạo).",
            "Các cột Tỷ lệ": "Số tương ứng / Số SV của nhóm (khóa, ngành hoặc lớp) × 100."
        },
        "TK_SOTCDANGKY": {
            "Số SV": "Mọi SV có hồ sơ học hiện tại thuộc khóa; không chọn khóa thì lấy các khóa có SV đăng ký trong thời gian chọn.",
            "Số SV có đăng ký": "Số SV có ít nhất 1 lớp học phần đăng ký trong thời gian chọn.",
            "Tổng số TC đăng ký": "Tổng TC (theo danh mục học phần, mỗi học phần 1 lần/SV) đã đăng ký trong thời gian chọn.",
            "TC bình quân / SV đăng ký": "Tổng số TC đăng ký / Số SV có đăng ký.",
            "TC thấp nhất": "Tổng TC nhỏ nhất của một SV, chỉ xét SV có đăng ký.",
            "TC cao nhất": "Tổng TC lớn nhất của một SV, chỉ xét SV có đăng ký.",
            "Số học phần đăng ký": "(Sheet Chi tiết) số học phần khác nhau SV đăng ký trong thời gian chọn; không đăng ký ghi 0.",
            "Số TC đăng ký": "(Sheet Chi tiết) tổng TC của SV trong thời gian chọn; không đăng ký ghi 0."
        },
        "TK_SINHVIENTOTNGHIEP": {
            "Đợt xét": "Tên kế hoạch xét. Danh sách gồm SV có kết quả CÔNG NHẬN chính thức đạt (bản mới nhất) xét tốt nghiệp.",
            "Điểm TBC Tích lũy": "Điểm TB tích lũy toàn khóa hệ 4 đang lưu hiện tại (không phải tại thời điểm xét).",
            "Điểm TBC": "Điểm TB chung toàn khóa hệ 4 đang lưu hiện tại.",
            "Số tín chỉ tích lũy": "Tổng TC của bản điểm TB tích lũy toàn khóa đó."
        },
        "TK_SINHVIENDATBAOVETOTNGHIEP": {
            "Đợt xét": "Tên kế hoạch xét. Danh sách gồm SV có kết quả CÔNG NHẬN chính thức đạt (bản mới nhất) xét bảo vệ tốt nghiệp.",
            "Điểm TBC Tích lũy": "Điểm TB tích lũy toàn khóa hệ 4 đang lưu hiện tại (không phải tại thời điểm xét).",
            "Điểm TBC": "Điểm TB chung toàn khóa hệ 4 đang lưu hiện tại.",
            "Số tín chỉ tích lũy": "Tổng TC của bản điểm TB tích lũy toàn khóa đó."
        },
        "TK_SINHVIENDATDOANTOTNGHIEP": {
            "Đợt xét": "Tên kế hoạch xét. Danh sách gồm SV có kết quả CÔNG NHẬN chính thức đạt (bản mới nhất) xét làm đồ án tốt nghiệp.",
            "Điểm TBC Tích lũy": "Điểm TB tích lũy toàn khóa hệ 4 đang lưu hiện tại (không phải tại thời điểm xét).",
            "Điểm TBC": "Điểm TB chung toàn khóa hệ 4 đang lưu hiện tại.",
            "Số tín chỉ tích lũy": "Tổng TC của bản điểm TB tích lũy toàn khóa đó."
        },
        "TK_DIEMTBCVATBCTICHLUY": {
            "HK/Năm": "Phạm vi đang xem, dạng 2025_2026_1 (có đợt thì 2025_2026_1,2); toàn khóa ghi TOANKHOA.",
            "TC đăng ký": "Tổng TC (theo CTĐT, chỉ học phần tính điểm, mỗi học phần 1 lần) các lớp đăng ký trong kỳ, không tính lớp đã rút.",
            "TC đạt": "Số TC đạt ghi trong bản điểm trung bình của đúng kỳ/năm/toàn khóa (bản mới nhất).",
            "ĐTBC hệ 10 / hệ 4": "Điểm trung bình chung chính thức của phạm vi đã chọn (giá trị đã tổng hợp sẵn).",
            "ĐTBC TL hệ 10 / hệ 4": "Điểm trung bình tích lũy của phạm vi đó (đã tổng hợp sẵn); khoảng lọc điểm dùng hệ 10.",
            "Xếp loại": "Xếp loại học tập mới nhất ở phạm vi đó.",
            "Trạng thái": "Trạng thái hiện tại trong hồ sơ học của SV."
        }
    },
    dtBoMon_TK: null,

    /* Khung (item-search) của một id ô lọc */
    khungLoc_TK: function (id) {
        var $o = $("#" + id);
        return $o.hasClass("item-search") ? $o : $o.closest(".item-search");
    },
    /* Xóa giá trị ô lọc bị ẩn để không gửi nhầm điều kiện lên báo cáo */
    xoaGiaTriLoc_TK: function (khoa) {
        var me = this;
        if (khoa === "trangthai") return;
        if (khoa === "phamvi") {
            $("#dropPhanViTongHop").val("").trigger("change.select2");
            me.strPhamViMa = "";
            $(".zonePhamVi").hide();
            return;
        }
        me.dtLoc_TK[khoa].id.forEach(function (id) {
            var $o = $("#" + id);
            if ($o.is("select")) $o.val("").trigger("change.select2");
            else $o.val("");
        });
    },
    /* Chọn mẫu: chỉ hiện ô lọc mẫu đó dùng, và hiện tóm tắt dữ liệu + các cột Excel */
    anLocTheoMau_TK: function (strMa, strTen) {
        var me = this;
        var cfg = strMa ? me.dtMau_TK[strMa] : null;
        var arrHien = cfg ? cfg.loc : me.arrLocMacDinh_TK;
        for (var k in me.dtLoc_TK) {
            var bHien = arrHien.indexOf(k) >= 0;
            if (!bHien) me.xoaGiaTriLoc_TK(k);
            me.dtLoc_TK[k].id.forEach(function (id) { me.khungLoc_TK(id).toggle(bHien); });
        }
        if (arrHien.indexOf("bomon") >= 0) me.getList_BoMon_TK();
        me.genMoTaMau_TK(strMa, strTen, cfg);
    },
    genMoTaMau_TK: function (strMa, strTen, cfg) {
        var me = this;
        var $z = $("#zoneMoTaMau_TK");
        if (!strMa) { $z.hide().empty(); return; }
        var esc = function (s) { return $("<div>").text(s).html(); };
        var html = '<div class="tk-mota-head"><i class="fa fa-file-excel-o"></i> ' + esc(strTen || strMa) + '</div>';
        if (!cfg) {
            html += '<p class="tk-mota-text">Mẫu này chưa có mô tả. Các ô lọc hiển thị đầy đủ.</p>';
            $z.html(html).show();
            return;
        }
        var gt = me.dtGiaiThichCot_TK[strMa] || {};
        html += '<div class="tk-mota-row"><span class="tk-mota-lbl">Dữ liệu xuất ra</span><span class="tk-mota-text">' + esc(cfg.moTa) + '</span></div>';
        var arrSheet = Object.keys(cfg.sheet);
        arrSheet.forEach(function (s) {
            var lbl = arrSheet.length > 1 || s ? 'Cột Excel – sheet "' + esc(s) + '"' : "Các cột trong file Excel";
            html += '<div class="tk-mota-row"><span class="tk-mota-lbl">' + lbl + '</span><span class="tk-mota-chips">'
                + cfg.sheet[s].map(function (c) { return gt[c] ? '<span class="tk-chip tk-chip-gt" title="' + esc(gt[c]) + '">' + esc(c) + '</span>' : '<span class="tk-chip">' + esc(c) + '</span>'; }).join("")
                + '</span></div>';
        });
        var arrGT = Object.keys(gt);
        if (arrGT.length) {
            html += '<div class="tk-mota-row"><span class="tk-mota-lbl">Giải thích cột</span><dl class="tk-gt">'
                + arrGT.map(function (c) { return '<dt>' + esc(c) + '</dt><dd>' + esc(gt[c]) + '</dd>'; }).join("")
                + '</dl></div>';
        }
        html += '<div class="tk-mota-row"><span class="tk-mota-lbl">Điều kiện lọc</span><span class="tk-mota-chips">'
            + cfg.loc.map(function (k) { return '<span class="tk-chip tk-chip-loc">' + esc(me.dtLoc_TK[k].ten) + '</span>'; }).join("")
            + '</span></div>';
        $z.html(html).show();
    },
    /* BC08: Bộ môn (cơ cấu loại BM, lọc theo khoa quản lý nếu chọn) -> Học phần thuộc bộ môn */
    getList_BoMon_TK: function () {
        var me = this;
        if (me.dtBoMon_TK) { me.genCombo_BoMon_TK(); return; }
        edu.system.getList_CoCauToChuc({ strCCTC_Loai_Id: "", strCCTC_Cha_Id: "", iTrangThai: 1 }, "", "", function (data) {
            me.dtBoMon_TK = (data || []).filter(function (e) { return e.DAOTAO_LOAICOCAUTOCHUC_MA == "BM"; });
            me.genCombo_BoMon_TK();
        });
    },
    genCombo_BoMon_TK: function () {
        var me = this;
        var strKhoa = edu.util.getValCombo("dropSearch_KhoaQuanLy_QD") || "";
        var data = (me.dtBoMon_TK || []).filter(function (e) {
            return !strKhoa || strKhoa.split(",").indexOf(e.DAOTAO_COCAUTOCHUC_CHA_ID) >= 0;
        });
        edu.system.loadToCombo_data({
            data: data,
            renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
            renderPlace: ["dropSearch_BoMon_TK"],
            type: "",
            title: "Tất cả bộ môn",
        });
        me.getList_HocPhan_TK();
    },
    getList_HocPhan_TK: function () {
        var me = this;
        var strBoMon = edu.util.getValCombo("dropSearch_BoMon_TK") || "";
        if (!strBoMon) {
            edu.system.loadToCombo_data({ data: [], renderInfor: { id: "ID", parentId: "", name: "TEN", code: "MA", avatar: "" },
                renderPlace: ["dropSearch_HocPhan_TK"], type: "", title: "Tất cả học phần (chọn bộ môn để lọc)" });
            return;
        }
        var obj_list = {
            'action': 'KHCT_HocPhan/LayDanhSach',
            'type': 'GET',
            'strTuKhoa': '',
            'strDaoTao_MonHoc_Id': '',
            'strThuocBoMon_Id': strBoMon,
            'strThuocTinhHocPhan_Id': '',
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': 1,
            'pageSize': 100000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (!data.Success) { edu.system.alert(obj_list.action + " : " + data.Message, "w"); return; }
                edu.system.loadToCombo_data({
                    data: data.Data || [],
                    renderInfor: { id: "ID", parentId: "", name: "TEN", code: "MA", avatar: "" },
                    renderPlace: ["dropSearch_HocPhan_TK"],
                    type: "",
                    title: "Tất cả học phần",
                });
            },
            error: function (er) { edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w"); },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },

    /* Dựng ô chọn #dropBaoCao_TK từ các mục mẫu báo cáo trong #zonebtnSVQD (ẩn) */
    genCombo_BaoCaoTK: function () {
        var me = this;
        var $sel = $("#dropBaoCao_TK");
        if ($sel.length === 0) return;
        var arrA = $("#zonebtnSVQD li > a").not(".btnEdit_MauBaoCao").toArray();
        var strDangChon = "";
        var aCu = me.arrBaoCaoTK[$sel.val()];
        if (aCu) strDangChon = $(aCu).attr("name") || "";
        me.arrBaoCaoTK = arrA;
        var html = '<option value="">-- Chọn báo cáo, thống kê --</option>';
        var iChon = "";
        arrA.forEach(function (a, i) {
            var strTen = $(a).text().replace(/\s+/g, " ").replace(/\s*-\s*$/, "").trim();
            if (strDangChon && $(a).attr("name") === strDangChon) iChon = i;
            html += '<option value="' + i + '">' + $("<div>").text(strTen).html() + '</option>';
        });
        $sel.html(html).val(String(iChon));
        if ($.fn.select2 && !$sel.hasClass("select2-hidden-accessible")) $sel.select2();
        $sel.trigger("change");
    },

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        edu.system.page_load();
        edu.system.pageSize_default = 10;
        edu.system.loadToCombo_DanhMucDuLieu("QLSV.TRANGTHAI", "", "", me.genList_TrangThaiSV);
        edu.system.loadToCombo_DanhMucDuLieu("DIEM.PHAMVITONGHOPDIEM", "", "", function (data) {
            var obj = {
                data: data,
                renderInfor: {
                    id: "ID",
                    parentId: "",
                    name: "TEN",
                    code: "MA",
                    avatar: "MA"
                },
                renderPlace: ["dropPhanViTongHop"],
                type: "",
                title: "Chọn phạm vi",
            }
            edu.system.loadToCombo_data(obj);
        });

        //me.getList_SinhVien();
        me.getList_HeDaoTao();
        me.getList_KhoaDaoTao();
        //me.getList_ChuongTrinhDaoTao();
        //me.getList_LopQuanLy();
        me.getList_LoaiXet();
        me.getList_KeHoach();
        me.getList_ThoiGianDaoTao();
        me.getList_NamNhapHoc();
        //me.getList_HinhThuc();
        //me.getList_LoaiQuyetDinh();
        me.getList_KhoaQuanLy();
        me.getList_QuyHocBong();
        $("#btnSearch").click(function (e) {
            me.getList_SinhVien();
        });
        $("#txtSearch_QD").keypress(function (e) {
            if (e.which === 13) {
                me.getList_SinhVien();
            }
        });
        $(".btnClose").click(function () {
            me.toggle_form();
        });
        $(".btnAdd").click(function () {
            me.rewrite();
            me.toggle_edit();
        });
        $("#btnSave_QuyetDinh").click(function (e) {
            var valid = edu.util.validInputForm(me.arrValid);

            if (valid) {
                me.save_QuyetDinh();
            }
        });
        $("[id$=chkSelectAll_QuyetDinh]").on("click", function () {
            edu.util.checkedAll_BgRow(this, { table_id: "tblSinhVien" });
        });

        $("#tblSinhVien").delegate('.btnEdit', 'click', function (e) {
            var strId = this.id;
            me.toggle_edit()
            strId = edu.util.cutPrefixId(/edit/g, strId);
            edu.util.setOne_BgRow(strId, "tblQuyetDinh");
            if (edu.util.checkValue(strId)) {
                var data = edu.util.objGetDataInData(strId, me.dtQuyetDinh, "ID")[0];
                me.viewEdit_QuyetDinh(data);
            }
            else {
                edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"));
            }
        });
        $("#tblSinhVien").delegate('.btnViewBangDiem', 'click', function (e) {
            var strId = this.id;
            $("#myModal_Diem").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $("#lblSinhVienDiem").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_KetQuaHocTap(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });
        $("#tblSinhVien").delegate('.btnViewBangDiemTheoKhoi', 'click', function (e) {
            var strId = this.id;
            $("#myModal_TichLuyTheoKhoi").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            console.log('[ChungChi] === CLICK btnViewBangDiemTheoKhoi ===');
            console.log('[ChungChi] Row selected:', data);
            console.log('[ChungChi] QLSV_NGUOIHOC_ID:', data.QLSV_NGUOIHOC_ID);
            console.log('[ChungChi] DAOTAO_TOCHUCCHUONGTRINH_ID:', data.DAOTAO_TOCHUCCHUONGTRINH_ID);
            console.log('[ChungChi] DAOTAO_CHUONGTRINH_ID:', data.DAOTAO_CHUONGTRINH_ID);
            $("#lblSinhVienDiem2").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_TichLuyTheoKhoi(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);
            me.getList_HocPhanChuaQua(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);
            me.getList_KetQuaChungChi(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });
        $("#tblDiemSinhVien").delegate('.btnEdit', 'click', function (e) {
            var strId = this.id;
            $("#myModal").modal("show");
            me.getList_DiemThanhPhan(strId);
            
        });
        $("#tblSinhVien").delegate('.btnViewKetQuaDangKy', 'click', function (e) {
            var strId = this.id;
            $("#myModal_KetQuaDangKy").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            me.strSinhVien_Id = data.QLSV_NGUOIHOC_ID;
            $("#lblSinhVienDiem3").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_ThoiGianDangKy(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });
        $("#tblSinhVien").delegate('.btnViewKetQuaDangKyCaLop', 'click', function (e) {
            var strId = this.id;
            $("#modal_ketquadkcalop").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            //me.strSinhVien_Id = data.QLSV_NGUOIHOC_ID;
            $("#lblLopKetQua").html('Lớp ' + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_KHOADAOTAO_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_CHUONGTRINH_TEN))
            me.getList_KetQuaHocKy(data);
            $("#lblHocKyKetQua").html("");

        });
        $("#tblSinhVien").delegate('.btnDiemKetThuc', 'click', function (e) {
            var strId = this.id;
            $("#modal_diemketthuc").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            me.strSinhVien_Id = data.QLSV_NGUOIHOC_ID;
            $("#lblSinhVienDiem4").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_DiemKetThuc(data);

        });
        $('#dropSearch_HeDaoTao_QD').on('select2:select', function (e) {
            
            me.getList_KhoaDaoTao();
            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
            me.resetCombobox(this);
        });
        $('#dropSearch_KhoaDaoTao_QD').on('select2:select', function (e) {
            
            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
            me.resetCombobox(this);
        });
        $('#dropSearch_ChuongTrinh_QD').on('select2:select', function (e) {
            
            me.getList_LopQuanLy();
            me.resetCombobox(this);
        });
        $('#dropSearch_Lop_QD').on('select2:select', function (e) {
            
            var x = $(this).val();
            me.resetCombobox(this);
        });
        $('#dropSearch_ThoiGianDangKy').on('select2:select', function (e) {
            me.getList_KetQuaDangKy(me.strSinhVien_Id);
        });
        $('#dropSearch_LoaiXet').on('select2:select', function (e) {
            me.getList_KeHoach();
        });
        $("#MainContent").delegate(".ckbDSTrangThaiSV_QD_ALL", "click", function (e) {
            
            var checked_status = this.checked;
            $(".ckbDSTrangThaiSV_QD").each(function () {
                this.checked = checked_status;
            });
        });
        
        $("#dropPhanViTongHop").on("select2:select", function () {
            var strMa = $("#dropPhanViTongHop option:selected").attr("id");
            me.strPhamViMa = strMa;
            edu.util.toggle_overide("zonePhamVi", "zone_" + strMa);
        });
       edu.system.getList_MauImport("zonebtnSVQD", function (addKeyValue) {
        var arrChecked_Id = edu.util.getArrCheckedIds("tblSinhVien", "checkX");

        var obj_list = {
            'strTuKhoa': edu.util.getValById('txtSearch_QD'),
            'strNamNhapHoc': edu.util.getValById('txtAAAA'),
            'strKhoaQuanLy_Id': edu.util.getValCombo('dropSearch_KhoaQuanLy_QD'),
            'strHeDaoTao_Id': edu.util.getValCombo('dropSearch_HeDaoTao_QD'),
            'strKhoaDaoTao_Id': edu.util.getValCombo('dropSearch_KhoaDaoTao_QD'),
            'strChuongTrinh_Id': edu.util.getValCombo('dropSearch_ChuongTrinh_QD'),
            'strLopQuanLy_Id': edu.util.getValCombo('dropSearch_Lop_QD'),
            'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_QD').toString(),
            'strTN_KeHoach_Id': edu.util.getValCombo('dropSearch_KeHoachXet'),
            'strPhanLoaiXet_Ma': edu.util.getValCombo('dropSearch_LoaiXetDuyet_TK'),
            'strSoTinChi_Tu': edu.util.getValById('txtSearch_SoTCTuSo'),
            'strSoTinChi_Den': edu.util.getValById('txtSearch_SoTCDenSo'),
            'strLanHoc': edu.util.getValById('txtSearch_LanHoc'),
            'strLanThi': edu.util.getValById('txtSearch_LanThi'),
            'strDiemTBC_Tu': edu.util.getValById('txtSearch_DiemTB_Tu'),
            'strDiemTBC_Den': edu.util.getValById('txtSearch_DiemTB_Den'),
            'strDiemTBCTL_Tu': edu.util.getValById('txtSearch_DiemTBTL_Tu'),
            'strDiemTBCTL_Den': edu.util.getValById('txtSearch_DiemTBTL_Den'),
            'strBoMon_Id': edu.util.getValCombo('dropSearch_BoMon_TK'),
            'strHocPhan_Id': edu.util.getValCombo('dropSearch_HocPhan_TK'),
            'strLopHocPhan_TuKhoa': edu.util.getValById('txtSearch_LopHocPhan_TK'),
            'strPhanLoaiHocBong_Id': edu.util.getValById('dropSearch_QuyHocBong')
        };

        addKeyValue("strPhamViTongHopDiem_Id", edu.util.getValById('dropPhanViTongHop'));

        addKeyValue("strDaoTao_ThoiGianDaoTao_Id",
            me.strPhamViMa === 'TOANKHOA'
                ? ""
                : edu.util.getValCombo('dropPhanViTongHop_' + me.strPhamViMa));

        for (var x in obj_list) {
            addKeyValue(x, obj_list[x]);
        }

        arrChecked_Id.forEach(e => {
            addKeyValue('strQlsv_NguoiHoc_Id', e);
        });
    });
        // Ô "Chọn báo cáo, thống kê" + nút Xuất báo cáo: nguồn là danh sách mẫu (ẩn) mà
        // getList_MauImport dựng trong #zonebtnSVQD; bấm Xuất = bấm mục mẫu tương ứng.
        me.genCombo_BaoCaoTK();
        if (window.MutationObserver && document.getElementById("zonebtnSVQD")) {
            new MutationObserver(function () { me.genCombo_BaoCaoTK(); })
                .observe(document.getElementById("zonebtnSVQD"), { childList: true, subtree: true });
        }
        $("#dropBaoCao_TK").on("change", function () {
            var a = me.arrBaoCaoTK[$(this).val()];
            $("#btnSuaMau_TK").toggle(!!(a && $(a).siblings(".btnEdit_MauBaoCao").length));
            me.anLocTheoMau_TK(a ? $(a).attr("name") : "", a ? $(a).text().replace(/\s+/g, " ").replace(/\s*-\s*$/, "").trim() : "");
        });
        $("#btnXuatBaoCao_TK").click(function (e) {
            e.preventDefault();
            var a = me.arrBaoCaoTK[$("#dropBaoCao_TK").val()];
            if (!a) {
                edu.system.alert("Vui lòng chọn báo cáo, thống kê cần xuất!", "w");
                return;
            }
            $(a).trigger("click");
        });
        $("#btnSuaMau_TK").click(function (e) {
            e.preventDefault();
            var a = me.arrBaoCaoTK[$("#dropBaoCao_TK").val()];
            if (a) $(a).siblings(".btnEdit_MauBaoCao").first().trigger("click");
        });
        $("#tblHocKy_KetQua").delegate('.btnEdit', 'click', function (e) {
            var strId = this.id;
            me.toggle_edit()
            strId = edu.util.cutPrefixId(/edit/g, strId);
            edu.util.setOne_BgRow(strId, "tblHocKy_KetQua");
            if (edu.util.checkValue(strId)) {
                me.strDaoTao_ThoiGianDaoTao_Id = strId;
                //var data = edu.util.objGetDataInData(strId, me.dtQuyetDinh, "ID")[0];
                //me.viewEdit_QuyetDinh(data);
                me.getList_HocPhanDangKy();
                $("#lblHocKyKetQua").html($("#tblHocKy_KetQua tbody tr[id=" + strId + "] td:eq(1)").html());
            }
            else {
                edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"));
            }
        });


        $("#tblLop_KetQua").delegate('.btnDSBuoiHoc', 'click', function (e) {
            var strId = this.id;
            
        });
        $("#btnSave_DiemKetThuc").click(function () {
            var arrChecked_Id = [];
            var arrXoa = [];
            var x = $("#tblDiemKetThuc .select-opt");
            for (var i = 0; i < x.length; i++) {
                if ($(x[i]).val() != $(x[i]).attr("name")) arrChecked_Id.push(x[i].id.split('_')[1]);
            }
            edu.system.alert('<div id="zoneprocessXXXX"></div>');
            edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
            arrChecked_Id.forEach(e => me.save_DiemKetThuc(e));
        });
        $('#dropSearch_BoMon_TK').on('select2:select', function () {
            me.getList_HocPhan_TK();
        });
        $('#dropSearch_KhoaQuanLy_QD').on('select2:select', function (e) {
            if ($('#dropSearch_BoMon_TK').closest('.item-search').is(':visible')) me.genCombo_BoMon_TK();
            me.getList_ChuongTrinhDaoTao();
            setTimeout(function () {
                me.getList_LopQuanLy();
            }, 100);
            
            me.resetCombobox(this);
        });
    },
    rewrite: function () {
        //reset id
        var me = this;
        me.strQuyetDinh_Id = "";
        me.arrSinhVien_Id = [];
        me.arrSinhVien = [];
        var arrId = ["txtQuyetDinh_Ten", "dropQuyetDinh_Loai", "txtQuyetDinh_So",
            "txtQuyetDinh_Ngay", "txtQuyetDinh_NgayHieuLuc", "txtQuyetDinh_NgayKetThuc",
            "dropThoiGianDaoTao_QD", "txQuyetDinh_MoTa", "dropQuyetDinh_Cap",
            "txtQuyetDinh_NguoiKy", "txtQuyetDinh_ChuKy", "dropHinhThuc"];
        edu.util.resetValByArrId(arrId);
        edu.system.viewFiles("txtQuyetDinh_File", "");
        $("#tblInput_DTSV_SinhVien tbody").html("");
    },
    toggle_form: function () {
        edu.util.toggle_overide("zone-bus", "zonebatdau");
        this.getList_SinhVien();
    },
    toggle_edit: function () {
        edu.util.toggle_overide("zone-bus", "zoneEdit");
    },
    resetCombobox: function (point) {
        var x = $(point).val();
        if (x.length == 2) {
            if (x[0] == "") {
                $(point).val(x[1]).trigger("change");
            }
        }
    },

    getList_HeDaoTao: function () {
        var me = this;
        var objList = {
            strHinhThucDaoTao_Id: "",
            strBacDaoTao_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_HeDaoTao(objList, "", "", me.cbGenCombo_HeDaoTao);
    },
    getList_KhoaDaoTao: function () {
        var me = this;
        var objList = {
            strHeDaoTao_Id: edu.util.getValCombo("dropSearch_HeDaoTao_QD"),
            strCoSoDaoTao_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_KhoaDaoTao(objList, "", "", me.cbGenCombo_KhoaDaoTao);
    },
    getList_ChuongTrinhDaoTao: function () {
        var me = this;
        var objList = {
            strKhoaDaoTao_Id: edu.util.getValCombo("dropSearch_KhoaDaoTao_QD"),
            strN_CN_LOP_Id: "",
            strKhoaQuanLy_Id: edu.util.getValCombo("dropSearch_KhoaQuanLy_QD"),
            strToChucCT_Cha_Id: "",
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_ChuongTrinhDaoTao(objList, "", "", me.cbGenCombo_ChuongTrinhDaoTao);
    },
    getList_LopQuanLy: function () {
        var me = this;
        var objList = {
            strCoSoDaoTao_Id: "",
            strDaoTao_HeDaoTao_Id: edu.util.getValCombo("dropSearch_HeDaoTao_QD"),
            strKhoaDaoTao_Id: edu.util.getValCombo("dropSearch_KhoaDaoTao_QD"),
            strDaoTao_KhoaQuanLy_Id: edu.util.getValCombo("dropSearch_KhoaQuanLy_QD"),
            strNganh_Id: "",
            strLoaiLop_Id: "",
            strToChucCT_Id: edu.util.getValCombo("dropSearch_ChuongTrinh_QD"),
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_LopQuanLy(objList, "", "", me.cbGenCombo_LopQuanLy);
    },
    getList_ThoiGianDaoTao: function () {
        var me = this;
        var objList = {
            strNam_Id: "",
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 100000,
        };
        edu.system.getList_ThoiGianDaoTao(objList, "", "", me.cbGenCombo_ThoiGianDaoTao);
    },
    getList_NamNhapHoc: function () {
        var me = this;
        var obj_list = {
            'action': 'KHCT_NamNhapHoc/LayDanhSach',
            
            'strNguoiThucHien_Id': '',
        }
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_NamNhapHoc(json);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,            
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_KhoaQuanLy: function () {
        var me = this;
        var objList = {
        };
        edu.system.getList_KhoaQuanLy({}, "", "", me.cbGenCombo_KhoaQuanLy);
    },

    cbGenCombo_HeDaoTao: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENHEDAOTAO",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_HeDaoTao_QD"],
            type: "",
            title: "Tất cả hệ đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_HeDaoTao_QD").val("").trigger("change");
    },
    cbGenCombo_KhoaDaoTao: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENKHOA",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_KhoaDaoTao_QD"],
            type: "",
            title: "Tất cả khóa đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_KhoaDaoTao_QD").val("").trigger("change");
    },
    cbGenCombo_ChuongTrinhDaoTao: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENCHUONGTRINH",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_ChuongTrinh_QD"],
            type: "",
            title: "Tất cả chương trình đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_ChuongTrinh_QD").val("").trigger("change");
    },
    cbGenCombo_LopQuanLy: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_Lop_QD"],
            type: "",
            title: "Tất cả lớp",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_Lop_QD").val("").trigger("change");
    },
    cbGenCombo_ThoiGianDaoTao: function (data) {
        var me = main_doc.thongke;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "DAOTAO_THOIGIANDAOTAO",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_ThoiGianDaoTao_QD"],
            type: "",
            title: "Tất cả học kỳ",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_ThoiGianDaoTao_QD").val("").trigger("change");
        me.cbGenCombo_ThoiGianDaoTao_input(data);
    },
    cbGenCombo_ThoiGianDaoTao_input: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "DAOTAO_THOIGIANDAOTAO",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropThoiGianDaoTao_QD", "dropPhanViTongHop_HOCKY", "dropPhanViTongHop_NHIEUKY", "dropPhanViTongHop_DOTHOC"],
            type: "",
            title: "Chọn học kỳ",
        }
        edu.system.loadToCombo_data(obj);
    },

    genList_TrangThaiSV: function (data) {
        var me = this;
        main_doc.thongke.dtTrangThai = data;
        var row = '';
        row += '<div class="col-lg-3 checkbox-inline user-check-print">';
        row += '<input type="checkbox" class="ckbDSTrangThaiSV_QD_ALL" style="float: left;"  checked="checked"/>';
        row += '<span><b>Tất cả</b></p></span>';
        row += '</div>';
        for (var i = 0; i < data.length; i++) {
            var strcheck = "";
            row += '<div class="col-lg-3 checkbox-inline user-check-print">';
            row += '<input checked="checked" type="checkbox" style="float: left;"  id="' + data[i].ID + '" class="ckbDSTrangThaiSV_QD" title="' + data[i].TEN + '"' + strcheck + '/>';
            row += '<span><p>' + data[i].TEN + '</p></span>';
            row += '</div>';
        }
        $("#DSTrangThaiSV_QD").html(row);
    },
    cbGenCombo_NamNhapHoc: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "NAMNHAPHOC",
                parentId: "",
                name: "NAMNHAPHOC",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_NamNhapHoc_QD", "dropPhanViTongHop_NAMHOC"],
            type: "",
            title: "Tất cả năm nhập học",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_NguoiThu_QD").val("").trigger("change");
    },
    getList_QuyHocBong: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'pkg_hocbong_thongtin.LayDSHB_QuyHocBong',
            'iM': edu.system.iM,
            'action': 'XLHV_HB_ThongTin_MH/DSA4BRIJAx4QNDgJLiIDLi8m',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strNguoiTao_Id': edu.util.getValById('dropAAAA'),
            'pageIndex': 1,
            'pageSize': 1000000,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_QuyHocBong(json);
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    cbGenCombo_QuyHocBong: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_QuyHocBong", "dropQuyHocBong"],
            type: "",
            title: "Chọn quỹ học bổng",
        }
        edu.system.loadToCombo_data(obj);
    },
    cbGenCombo_KhoaQuanLy: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_KhoaQuanLy_QD"],
            type: "",
            title: "Tất cả khoa quản lý",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_NguoiThu_QD").val("").trigger("change");
    },
    getList_MauImport: function () {
        var me = this;
        var obj_list = {
            'action': 'CM_Import_PhanQuyen/LayDanhSach',            

            'strTuKhoa': '',
            'strNguoiTao_Id': '',
            'strUngDung_Id': edu.system.strApp_Id,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strNguoiDung_Id': edu.system.userId,
            'strMauImport_Id': '',
            'pageIndex': 1,
            'pageSize': 100000,
        };        
        edu.system.makeRequest({
            success: function (data) {
                if (edu.util.checkValue(data.Message)) {
                    edu.system.alert(data.Message);
                    return;
                }
                if (data.Success) {
                    me.cbGenCombo_MauImport(data.Data);
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }                
            },
            error: function (er) {                
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,            
            contentType: true,            
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_MauImport: function (data) {
        var me = this;
        var row = "";
        for (var i = 0; i < data.length; i++) {
            row += '<li><a class="btnBaoCao_LHD" name="' + data[i].MAUIMPORT_MA + '" href="#"> ' + (i + 1) + '. ' + data[i].MAUIMPORT_TENFILEMAU + '</a></li>';
        }
        $("#zonebtnBaoCao_LHD").html(row);
    },

    getList_SinhVien: function (strDanhSach_Id) {
        var me = this;
        var obj_list = {
            'action': 'D_BaoCao/LayDanhSachHoSoNhieuNganh',
            'type': 'GET',
            'strTuKhoa': edu.util.getValById('txtSearch_QD'),
            'strNamNhapHoc': edu.util.getValById('txtAAAA'),
            'strKhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy_QD'),
            'strHeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
            'strKhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao_QD'),
            'strChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh_QD'),
            'strLopQuanLy_Id': edu.util.getValById('dropSearch_Lop_QD'),
            'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_QD').toString(),
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strTN_KeHoach_Id': edu.util.getValById('dropSearch_KeHoachXet'),
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.dtQuyetDinh = dtReRult;
                    me.genTable_QuyetDinh(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {                
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,            
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_QuyetDinh: function (data, iPager) {
        var me = this;
        $("#lblSinhVien_Tong").html(iPager);
        var jsonForm = {
            strTable_Id: "tblSinhVien",
            bPaginate: {
                strFuntionName: "main_doc.thongke.getList_SinhVien()",
                iDataRow: iPager,
            },
            aaData: data,
            colPos: {
                center: [0, 1, 2, 3, 4, 5, 9, 10, 15],
                right: [11]
            },
            aoColumns: [
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnEdit" id="' + aData.ID + '" title="Sửa">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewBangDiem" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewBangDiemTheoKhoi" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewKetQuaDangKy" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                }, {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewKetQuaDangKyCaLop" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                }, {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnDiemKetThuc" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_MASO"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_HODEM",
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_TEN"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_NGAYSINH"
                },
                {
                    "mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
                },
                {
                    //"mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.TONGNOPHI);
                    }
                },
                {
                    "mDataProp": "DAOTAO_LOPQUANLY_TEN"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
                },
                {
                    "mDataProp": "DAOTAO_KHOADAOTAO_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HEDAOTAO_TEN"
                }, {
                    "mDataProp": "DTBTICHLUYHE4TOANKHOA"
                },
                {
                    "mDataProp": "DTBTICHLUYHE10TOANKHOA"
                },
                {
                    "mDataProp": "SOTCTICHLUYTOANKHOA"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<input type="checkbox" id="checkX' + aData.ID + '"/>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },
    viewEdit_QuyetDinh: function (data) {
        var me = this;
        $("#lblSinhVien").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN));
        me.strQuyetDinh_Id = data.QLSV_NGUOIHOC_ID;
        me.getList_DiemSinhVien();
    },

    getList_DiemSinhVien: function () {
        var me = this;
        var obj_list = {
            'action': 'D_BaoCao/LayDSDiemKetThucCaNhan',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': me.strQuyetDinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me["dtDiemSinhVien"] = dtResult;
                    me.genTable_DiemSinhVien(dtResult);
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }                
            },
            error: function (er) {
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");                
            },
            type: "GET",
            action: obj_list.action,            
            contentType: true,            
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_DiemSinhVien: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblDiemSinhVien",
           
            aaData: data,
            colPos: {
                center: [0, 5, 3, 4, 6, 7, 8, 9,10],
            },
            aoColumns: [
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN",
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_SOTC",
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "LANHOC"
                },
                {
                    "mDataProp": "LANTHI"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "DIEMQUYDOI"
                },
                {
                    "mDataProp": "DIEMQUYDOI_TEN"
                },
                {
                    "mDataProp": "THOIGIAN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnEdit" id="' + aData.ID + '" title="Sửa">Xem</a></span>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },


    getList_DiemThanhPhan: function (strDaoTao_HocPhan_Id) {
        var me = this;
        var aData = me.dtDiemSinhVien.find(e => e.ID == strDaoTao_HocPhan_Id)
        var obj_list = {
            'action': 'D_BaoCao/LayDSDiemThanhPhanCaNhan',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': me.strQuyetDinh_Id,
            'strDaoTao_HocPhan_Id': aData.DAOTAO_HOCPHAN_ID,
            'dLanHoc': aData.LANHOC,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me.genTable_DiemThanhPhan(dtResult);
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_DiemThanhPhan: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblThanhPhan",

            aaData: data,
            colPos: {
                center: [0, 2, 3, 4],
            },
            aoColumns: [
                {
                    "mDataProp": "TEN"
                },
                {
                    "mDataProp": "DIEM",
                },
                {
                    "mDataProp": "LANHOC"
                },
                {
                    "mDataProp": "LANTHI"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },

    getList_LoaiXet: function () {
        var me = this;
        var obj_list = {
            'action': 'TN_KeHoach/LayDSPhanLoaiXetTheoND1',
            'strNguoiDung_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_LoaiXet(json);
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_LoaiXet: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_LoaiXet"],
            type: "",
            title: "Chọn loại xét",
        }
        edu.system.loadToCombo_data(obj);
    },

    getList_KeHoach: function () {
        var me = this;
        var obj_list = {
            'action': 'TN_ThongTin/LayDSTN_KeHoach',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strPhanLoai_Id': edu.util.getValById('dropSearch_LoaiXet'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropAAAA'),
            'strNguoiDung_Id': edu.util.getValById('dropAAAA'),
            'strNguoiTao_Id': edu.util.getValById('dropAAAA'),
            'pageIndex': 1,
            'pageSize': 100000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_KeHoach(json);
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_KeHoach: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_KeHoachXet"],
            type: "",
            title: "Chọn kế hoạch",
        }
        edu.system.loadToCombo_data(obj);
    },

    getList_KetQuaHocTap: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/KetQuaHocTapCaNhan',
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me["dtKetQua"] = dtResult;
                    var arrThanhPhan = [];
                    me.dtKetQua.rsDiemThanhPhan.forEach(element => {
                        if (arrThanhPhan.indexOf(element.DIEM_THANHPHANDIEM_TEN) === -1) arrThanhPhan.push(element.DIEM_THANHPHANDIEM_TEN);
                    });
                    me.genHtml_BangDiem();
                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genHtml_BangDiem: function () {
        var me = this;
        var data = me.dtKetQua.rsDiemKetThucHocPhan;

        var arrHocKy = [];
        data.forEach(element => {
            var strHocKy = element.NAMHOC + "_" + element.HOCKY;
            if (arrHocKy.indexOf(strHocKy) === -1) arrHocKy.push(strHocKy);
        });

        var htmlBangDiem = "";
        var check = true;
        arrHocKy.forEach(element => {
            var strNamHoc = element.substring(0, element.lastIndexOf('_'));
            var strHocKy = element.substring(element.lastIndexOf('_') + 1);
            var jsonDiem = data.filter(element => element.NAMHOC === strNamHoc && element.HOCKY == strHocKy);

            htmlBangDiem += '<a class="color-active poiter" data-toggle="collapse" data-target="#hocky_' + element + '"> + Năm học ' + strNamHoc + ' - Học kỳ ' + strHocKy + '</a><br />';
            htmlBangDiem += '<div id="hocky_' + element + '" class="collapse ';
            htmlBangDiem += check ? "in" : 'in'; check = false;
            htmlBangDiem += '">';
            htmlBangDiem += '<div class="zone-content scroll-table-x">';
            htmlBangDiem += '<table class="table">';
            htmlBangDiem += '<thead>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<th class="td-center td-fixed">Stt</th>';
            htmlBangDiem += '<th class="td-left">Mã học phần</th>';
            htmlBangDiem += '<th class="td-left">Tên học phần</th>';
            htmlBangDiem += '<th class="td-center">Số tín chỉ</th>';
            htmlBangDiem += '<th class="td-center">Lần học</th>';
            htmlBangDiem += '<th class="td-center">Lần thi</th>';
            htmlBangDiem += '<th class="td-center">Điểm hệ 10</th>';
            htmlBangDiem += '<th class="td-center">Điểm hệ 4</th>';
            htmlBangDiem += '<th class="td-center">Điểm chữ</th>';
            htmlBangDiem += '<th class="td-center">Đánh giá</th>';
            htmlBangDiem += '<th class="td-center">Ghi chú</th>';
            //htmlBangDiem += '<th class="td-center">Chi tiết</th>';
            htmlBangDiem += '</tr>';
            htmlBangDiem += '</thead>';
            htmlBangDiem += '<tbody>';

            for (var i = 0; i < jsonDiem.length; i++) {
                htmlBangDiem += '<tr>';
                htmlBangDiem += '<td class="td-center td-fixed">' + (i + 1) + '</td>';
                htmlBangDiem += '<td class="td-left">' + edu.util.returnEmpty(jsonDiem[i].DAOTAO_HOCPHAN_MA) + '</td>';
                htmlBangDiem += '<td class="td-left">' + edu.util.returnEmpty(jsonDiem[i].DAOTAO_HOCPHAN_TEN) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].DAOTAO_HOCPHAN_HOCTRINH) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].LANHOC) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].LANTHI) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].DIEM) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].DIEMQUYDOI) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].DIEMQUYDOI_TEN) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].DANHGIA_TEN) + '</td>';
                htmlBangDiem += '<td class="td-center">' + edu.util.returnEmpty(jsonDiem[i].GHICHU) + '</td>';
                //htmlBangDiem += '<td class="td-center"><span><a class="btn btn-default btnXemDiemThanhPhan" id="' + jsonDiem[i].ID + '" title="Chi tiết"> Chi tiết</a></span></td>';
                htmlBangDiem += '</tr>';
            }

            htmlBangDiem += '</tbody>';
            htmlBangDiem += '</table>';



            htmlBangDiem += '<table class="table table-noborder">';
            htmlBangDiem += '<tbody>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<td class="td-right italic" colspan="5">Tổng số tín chỉ:</td>';

            htmlBangDiem += '<td class="td-right italic">';
            var temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHCHUNG' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '10' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            //console.log(temp);
            htmlBangDiem += temp !== undefined ? edu.util.returnEmpty(temp.TONGSOTINCHI) : "...";
            htmlBangDiem += '</td>';

            htmlBangDiem += '</tr>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<td class="td-right italic" colspan="5">Điểm trung bình hệ 10:</td>';

            htmlBangDiem += '<td class="td-right italic">';
            //temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHCHUNG' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '10' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null);
            htmlBangDiem += temp !== undefined ? edu.util.returnEmpty(temp.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '</td>';

            htmlBangDiem += '</tr>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<td class="td-right italic" colspan="5">Điểm trung bình hệ 4:</td>';

            htmlBangDiem += '<td class="td-right italic">';
            temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHCHUNG' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '4' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            htmlBangDiem += temp !== undefined ? edu.util.returnEmpty(temp.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '</td>';

            htmlBangDiem += '</tr>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<td class="td-right italic" colspan="5">Tổng số tín chỉ tích lũy:</td>';

            htmlBangDiem += '<td class="td-right italic">';
            temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHTICHLUY' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '10' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            htmlBangDiem += temp !== undefined ? edu.util.returnEmpty(temp.TONGSOTINCHI) : "...";
            htmlBangDiem += '</td>';

            htmlBangDiem += '</tr>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<td class="td-right italic" colspan="5">Điểm trung bình tích lũy hệ 10:</td>';

            htmlBangDiem += '<td class="td-right italic">';
            //temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHTICHLUY' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '10' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null);
            htmlBangDiem += temp !== undefined ? edu.util.returnEmpty(temp.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '</td>';

            htmlBangDiem += '</tr>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<td class="td-right italic" colspan="5">Điểm trung bình tĩnh lũy hệ 4:</td>';

            htmlBangDiem += '<td class="td-right italic">';
            temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHTICHLUY' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '4' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            htmlBangDiem += temp !== undefined ? edu.util.returnEmpty(temp.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '</td>';

            htmlBangDiem += '</tr>';
            htmlBangDiem += '</tbody>';

            htmlBangDiem += '</table>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';

        });
        $("#zone_bangdiem").html(htmlBangDiem);
    },

    getList_TichLuyTheoKhoi: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayKetQuaTichLuyTheoKhoi',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = data.Data;
                    me.genTable_TongHopDiem(dtResult.rsTongHop);
                    me.genTable_TongHopDiemHP(dtResult.rsChiTiet);
                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_TongHopDiem: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblTongHopDiem",

            aaData: data,
            colPos: {
                center: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "MAKHOI"
                },
                {
                    "mDataProp": "TENKHOI"
                },
                {
                    "mDataProp": "TONGSOTINCHICUAKHOI"
                },
                {
                    "mDataProp": "SOBATBUOC"
                },
                {
                    "mDataProp": "SODATICHLUY"
                },
                {
                    "mRender": function (nRow, aData) {
                        return parseInt(edu.util.returnZero(aData.SOBATBUOC)) - parseInt(edu.util.returnZero(aData.SODATICHLUY));
                    }
                },
                {
                    "mDataProp": "SOTINCHINO"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.insertSumAfterTable("tblTongHopDiem", [5,3,4, 6, 7])
    },
    genTable_TongHopDiemHP: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblTongHopDiemHP",

            aaData: data,
            colPos: {
                center: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "MAKHOI"
                },
                {
                    "mDataProp": "TENKHOI",
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_HOCTRINH"
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "DIEMQUYDOI"
                },
                {
                    "mDataProp": "DIEMQUYDOI_TEN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return aData.KETQUA == 1 ? "Hoàn thành": "";
                    }
                }
                ,
                {
                    "mRender": function (nRow, aData) {
                        return aData.HOCPHANTHUA == 1 ? "Thừa " + edu.util.returnEmpty(aData.HOCPHANTHUA_LOAIXULY) : "";
                    }
                },
                {
                    "mDataProp": "GHICHU"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.actionRowSpan("tblTongHopDiemHP", [1, [2]])
    },
    
    getList_HocPhanChuaQua: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayDSHocPhanChuHoanThanh',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = data.Data;
                    me.genTable_HocPhanChuaQua(dtResult);
                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_HocPhanChuaQua: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblHocPhanChuaQua",

            aaData: data,
            colPos: {
                center: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_HOCTRINH"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "DIEMQUYDOI"
                },
                {
                    "mDataProp": "LANHOC"
                },
                {
                    "mDataProp": "LANTHI"
                },
                {
                    "mDataProp": "THOIGIAN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },

    getList_KetQuaChungChi: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayDSKetQuaChungChi',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        console.log('[ChungChi] === REQUEST ===');
        console.log('[ChungChi] Action:', obj_list.action);
        console.log('[ChungChi] Params:', JSON.parse(JSON.stringify(obj_list)));

        edu.system.makeRequest({
            success: function (data) {
                console.log('[ChungChi] === RESPONSE ===');
                console.log('[ChungChi] Full data:', data);
                console.log('[ChungChi] Success:', data.Success);
                console.log('[ChungChi] Message:', data.Message);
                console.log('[ChungChi] Data:', data.Data);
                console.log('[ChungChi] Data length:', data.Data ? data.Data.length : 'null/undefined');
                if (data.Data && data.Data.length > 0) {
                    console.log('[ChungChi] First row keys:', Object.keys(data.Data[0]));
                    console.log('[ChungChi] First row:', data.Data[0]);
                }
                if (data.Success) {
                    var dtResult = data.Data;
                    me.genTable_KetQuaChungChi(dtResult);
                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                console.log('[ChungChi] === ERROR ===');
                console.log('[ChungChi] Error:', er);
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_KetQuaChungChi: function (data) {
        var me = this;
        console.log('[ChungChi] === genTable ===');
        console.log('[ChungChi] Rows to render:', data ? data.length : 0, data);
        var jsonForm = {
            strTable_Id: "tblKetQuaChungChi",

            aaData: data,
            colPos: {
                center: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "PHANLOAI_TEN"
                },
                {
                    "mDataProp": "XEPLOAI_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },
    
    getList_KetQuaDangKy: function (strQLSV_NguoiHoc_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayKetQuaDangKyHocCaNhan',
            'type': 'GET',
            'strNguoiThucHien_Id': edu.system.userId,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDangKy'),
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = data.Data;
                    me.genTable_KetQuaDangKy(dtResult.rsKetQuaDangKy);
                    me.genTable_LichSuDangKy(dtResult.rsLichSuDangKy);
                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_KetQuaDangKy: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblKetQuaDangKy",

            aaData: data,
            colPos: {
                center: [0, 3],
            },
            aoColumns: [
                {
                    "mDataProp": "DANGKY_LOPHOCPHAN_MA"
                },
                {
                    "mDataProp": "DANGKY_LOPHOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_KHOAMOLOPHP_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_HOCTRINH"
                },
                {
                    "mDataProp": "THONGTINGIANGVIEN",
                    //mRender: function (nRow, aData) {
                    //    return edu.util.returnEmpty(aData.QLSV_NGUOIHOC_HODEM) + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_MASO)
                    //}
                },
                {
                    "mDataProp": "KIEUHOC_TEN"
                },
                {
                    "mDataProp": "NGAYTAO_DD_MM_YYYY_HHMMSS"
                },
                {
                    "mDataProp": "NGUOITAO_TAIKHOAN"
                },
                {
                    "mDataProp": "THOIGIAN"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        //edu.system.insertSumAfterTable("tblKetQuaDangKy", [3])
        var arrHocPhan = [];
        var iTongTinChi = 0;
        data.forEach(e => { if (arrHocPhan.indexOf(e.DAOTAO_HOCPHAN_MA) == -1) { arrHocPhan.push(e.DAOTAO_HOCPHAN_MA); iTongTinChi += e.DAOTAO_HOCPHAN_HOCTRINH } })
        $("#tblKetQuaDangKy tfoot").html('<tr><td></td><td></td><td></td><td></td><td>' + iTongTinChi + '</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>'); 
    },
    genTable_LichSuDangKy: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblLichSu",
            aaData: data,
            colPos: {
                center: [0],
                //right: [5]
            },
            aoColumns: [
                {
                    "mDataProp": "NGUOITHUCHIEN_TAIKHOAN"
                },
                {
                    "mDataProp": "HANHDONG"
                },
                {
                    "mDataProp": "KETQUA"
                },
                {
                    "mDataProp": "THOIGIANTHUCHIEN"
                },
                {
                    "mDataProp": "MAHOCPHAN"
                },
                {
                    "mDataProp": "TENHOCPHAN"
                },
                {
                    "mDataProp": "DSLOPHOCPHAN"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_MA"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },

    getList_ThoiGianDangKy: function (strQLSV_NguoiHoc_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayDSThoiGianLichHoc',
            'type': 'GET',
            'strNguoiThucHien_Id': edu.system.userId,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_ThoiGianDangKy(json);
                    me.getList_KetQuaDangKy(strQLSV_NguoiHoc_Id)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_ThoiGianDangKy: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "THOIGIAN",
                code: "",
                avatar: "",
                selectFirst: true,
            },
            renderPlace: ["dropSearch_ThoiGianDangKy"],
            type: "",
            title: "Chọn thời gian",
        }
        edu.system.loadToCombo_data(obj);
    },
    getList_KetQuaHocKy: function (aData) {
        var me = this;
        me.strDaoTao_LopQuanLy_Id = aData.DAOTAO_LOPQUANLY_ID;
        var obj_list = {
            'action': 'NS_ThongTinCanBo/LayDSThoiGianDKTheoLopQL',
            'type': 'GET',
            'strDaoTao_LopQuanLy_Id': aData.DAOTAO_LOPQUANLY_ID,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.genTable_KetQuaHocKy(json)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_KetQuaHocKy: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblHocKy_KetQua",
            aaData: data,
            colPos: {
                center: [0, 1]
            },
            arrClassName: ["btnEdit"],
            aoColumns: [
                {
                    "mDataProp": "TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        if (data.length > 0) {
            $("#tblHocKy_KetQua tbody tr[id=" + data[0].ID + "]").trigger("click");
        }
    },


    getList_HocPhanDangKy: function () {
        var me = this;
        var obj_list = {
            'action': 'NS_ThongTinCanBo/LayDSHocPhanDKTheoLop',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': me.strDaoTao_ThoiGianDaoTao_Id,
            'strDaoTao_LopQuanLy_Id': me.strDaoTao_LopQuanLy_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me["dtHocPhanDangKy"] = json;
                    me.genTable_HocPhanDangKy(json);
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_HocPhanDangKy: function (data) {
        var me = this;
        var html = '';
        html += '<th class="text-center fw-normal border-left bg-white">Học đi</th>';
        html += '<th class="text-center fw-normal border-left bg-white">Học lại</th>';
        html += '<th class="text-center fw-normal border-left bg-white">Học nâng điểm</th>';
        data.forEach(e => html += '<th class="text-center fw-normal border-left bg-white" style="width: 70px">' + edu.util.returnEmpty(e.TEN) + '</th>');
        $("#tblLop_KetQua thead tr:eq(1)").html(html);
        document.getElementById("lblHocPhanDangKy_KetQua").colSpan = data.length;
        me.getList_NguoiHocTheoLop();
        //var jsonForm = {
        //    strTable_Id: "tblHocKy_KetQua",
        //    aaData: data,
        //    colPos: {
        //        center: [0, 1]
        //    },
        //    arrClassName: ["btnEdit"],
        //    aoColumns: [
        //        {
        //            "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
        //        }
        //    ]
        //};
        //edu.system.loadToTable_data(jsonForm);
        //if (data.length > 0) {
        //    $("#tblHocKy_KetQua tbody tr[id=" + data[0].ID + "]").trigger("click");
        //}
    },

    getList_NguoiHocTheoLop: function () {
        var me = this;
        var obj_list = {
            'action': 'NS_ThongTinCanBo/LayDSNguoiHocTheoLopQL',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': me.strDaoTao_ThoiGianDaoTao_Id,
            'strDaoTao_LopQuanLy_Id': me.strDaoTao_LopQuanLy_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me["dtNguoiHocTheoLop"] = json;
                    me.genTable_NguoiHocTheoLop(json)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_NguoiHocTheoLop: function (data) {
        var me = this;
        //var jsonForm = {
        //    strTable_Id: "tblLop_KetQua",

        //    aaData: data,
        //    colPos: {
        //        center: [0, 3, 4, 5,6,7,8],
        //    },
        //    aoColumns: [
        //        {
        //            "mDataProp": "QLSV_NGUOIHOC_MASO"
        //        },
        //        {
        //            "mDataP": "TEN",
        //            "mRender": function (nRow, aData) {
        //                return edu.util.returnEmpty(aData.QLSV_NGUOIHOC_HODEM) + ' - ' + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_TEN);
        //            }
        //        },
        //        {
        //            "mDataProp": "QLSV_NGUOIHOC_NGAYSINH"
        //        },
        //        {
        //            "mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
        //        },
        //        {
        //            "mDataProp": "TONGNOPHI"
        //        },
        //        {
        //            "mDataProp": "SOTINHOCDI"
        //        },
        //        {
        //            "mDataProp": "SOTINHOCLAI"
        //        },
        //        {
        //            "mDataProp": "SOTINHOCNANGDIEM"
        //        }
        //    ]
        //};
        //me.dtHocPhanDangKy.forEach((e, index) => {
        //    jsonForm.aoColumns.push(
        //        {
        //            "mRender": function (nRow, aData) {
        //                var iThuTu = edu.system.icolumn++;
        //                return '<span style="width: 70px" id="lblketqua_' + aData.ID + '_' + main_doc.thongke.dtHocPhanDangKy[iThuTu].ID + '"></span>';
        //            }
        //        });
        //    jsonForm.colPos.center.push(9 + index);
        //});
        //edu.system.loadToTable_data(jsonForm);
        var html = '';
        data.forEach((e, index) => {
            html += '<tr>';
            html += '<td class="text-center" scope="row">' + (index + 1) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_MASO) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_HODEM) + ' - ' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_TEN) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_NGAYSINH) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_TRANGTHAINGUOIHOC_TEN) + '</td>';
            html += '<td  class="text-center border-left">' + edu.util.returnEmpty(e.TONGNOPHI) + '</td>';
            html += '<td class="text-center border-left" id="chuyencan' + e.ID + '"></td>';
            html += '<td  class="text-center border-left">' + edu.util.returnEmpty(e.SOTINHOCDI) + '</td>';
            html += '<td  class="text-center border-left">' + edu.util.returnEmpty(e.SOTINHOCLAI) + '</td>';
            html += '<td   class="text-center border-left">' + edu.util.returnEmpty(e.SOTINHOCNANGDIEM) + '</td>';
            me.dtHocPhanDangKy.forEach((ele, index) => {
                html += '<td  class="text-center border-left sv' + e.ID + '" style="width: 70px"><span style="width: 70px;" class="btnDSBuoiHoc" id="lblketqua_' + e.ID + '_' + ele.ID + '"></span></td>';
            });
            html += '</tr>';
        });
        $("#tblLop_KetQua tbody").html(html);
        edu.system.genHTML_Progress("zoneprocessDiem", (data.length * me.dtHocPhanDangKy.length));
        data.forEach(e => {
            me.dtHocPhanDangKy.forEach(ele => me.getList_KetQua(e, ele.ID, ele.TEN));
        });
    },
    getList_KetQua: function (objHang, strTenCot_Id, strTenCot) {
        var me = this;
        var obj_list = {
            'action': 'DKH_Chung/KiemTraNguoiHocDangKyHocPhan',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': objHang.ID,
            'strDaoTao_HocPhan_Id': strTenCot_Id,
            'strDaoTao_ThoiGianDaoTao_Id': me.strDaoTao_ThoiGianDaoTao_Id,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    dtResult = data.Data;
                    if (dtResult.length > 0) {
                        for (var i = 0; i < dtResult.length; i++) {
                            var strKetQua = ""
                            if (dtResult[i].KETQUA == 1) {
                                strKetQua = 'X';
                                var point = $("#lblketqua_" + objHang.ID + '_' + strTenCot_Id);
                                if ((dtResult[i].SOTIETVANGMAT + dtResult[i].SOBUOIVANGMAT) > 0) {
                                    strKetQua += '(' + edu.util.returnEmpty(dtResult[i].SOTIETVANGMAT) + '/' + edu.util.returnEmpty(dtResult[i].SOBUOIVANGMAT) + ')';
                                    if (dtResult[i].TYLEVANG) strKetQua += ' + ' + edu.util.returnEmpty(dtResult[i].TYLEVANG);
                                    point.attr("tietvang", edu.util.returnEmpty(dtResult[i].SOTIETVANGMAT))
                                    point.attr("buoivang", edu.util.returnEmpty(dtResult[i].SOBUOIVANGMAT))
                                    point.css('color', 'orange')
                                }
                                point.html(strKetQua);
                            }
                        }
                    }
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessDiem", function () {
                    main_doc.thongke.dtNguoiHocTheoLop.forEach(e => {
                        var iTietVang = 0;
                        var iBuoiVang = 0;
                        main_doc.thongke.dtHocPhanDangKy.forEach(ele => {
                            var pointSV = $('#lblketqua_' + e.ID + '_' + ele.ID);
                            if ($(pointSV).attr("tietvang")) {
                                iTietVang += parseInt($(pointSV).attr("tietvang"));
                                iBuoiVang += parseInt($(pointSV).attr("buoivang"));
                            }
                        })
                        //var pointNH = $(".sv" + e.ID);
                        //console.log(pointNH)
                        //var iTietVang = 0;
                        //var iBuoiVang = 0;
                        //pointNH.each(function () {
                        //    //var pointSV = this;
                        //    console.log(this.id)
                        //    console.log($(this).attr("tietvang"))
                        //    if ($(this).attr("tietvang")) {
                        //        iTietVang += parseInt($(this).attr("tietvang"));
                        //        iBuoiVang += parseInt($(this).attr("buoivang"));
                        //    }
                        //});
                        if (iTietVang + iBuoiVang) {
                            $("#chuyencan" + e.ID).html("" + iTietVang + '/' + iBuoiVang);
                        }
                    });
                    
                });
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    
    getList_DiemKetThuc: function (aData) {
        var me = this;
        var obj_save = {
            'action': 'SV_ThongTin_MH/DSA1CiQ1EDQgBSgkLAokNRUpNCIJLiIRKSAv',
            'func': 'pkg_congthongtin_hssv_thongtin.LatKetQuaDiemKetThucHocPhan',
            'iM': edu.system.iM,
            'strQLSV_NguoiHoc_Id': aData.QLSV_NGUOIHOC_ID,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me["dtDiemKetThuc"] = json;
                    me.genTable_DiemKetThuc(json)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_DiemKetThuc: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblDiemKetThuc",

            aaData: data,
            colPos: {
                center: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.QLSV_NGUOIHOC_HODEM) + ' - ' + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_TEN);
                    }
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "LANHOC"
                },
                {
                    "mDataProp": "LANTHI"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "DIEMQUYDOI"
                },
                {
                    "mDataProp": "DIEMQUYDOI_TEN"
                },
                {
                    "mDataProp": "DIEM_DANHSACHHOC_TEN"
                },
                {
                    "mDataProp": "THOIGIAN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<select id="dropKhongTinh_' + aData.ID + '" name="' + edu.util.returnEmpty(aData.KHONGTINHDIEM) + '" class="select-opt" style="width: 100%"><option value="0">Tính điểm</option><option value="1">Không tính điểm</option></select>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        data.forEach(e => $("#dropKhongTinh_" + e.ID).val(e.KHONGTINHDIEM).trigger("change"))
    },

    save_DiemKetThuc: function (strId) {
        var me = this;

        //--Edit
        var obj_save = {
            'action': 'D_TongHop_XuLy_MH/GTQNOAopLi8mFSgvKQUoJCwP',
            'func': 'pkg_diem_tonghop_xuly.XuLyKhongTinhDiem',
            'iM': edu.system.iM,
            'strId': strId,
            'strNguoiThucHien_Id': edu.system.userId,
            'dKhongTinhDiem': edu.util.getValById('dropKhongTinh_' + strId),
        };
        //default

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var strKeHoachXuLy_Id = "";
                    edu.system.alert("Thành công");
                }
                else {
                    edu.system.alert("Không thành công: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("(er): " + JSON.stringify(er), "w");

            },
            type: 'POST',
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_DiemKetThuc();
                });
            },
            contentType: true,

            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    
}