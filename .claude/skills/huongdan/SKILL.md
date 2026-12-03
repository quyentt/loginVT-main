---
name: huongdan
description: Hiện hướng dẫn dùng Claude cho dự án LoginVTGit (I. tra hàm DB từ ảnh chụp; II. sửa giao diện → tự test → đẩy lên khách hàng; III. cập nhật API theo tên package Oracle → publish → đẩy lên khách hàng; IV. phân quyền vai trò / chức năng / người dùng). Dùng khi người dùng gõ /huongdan, "help", "hướng dẫn", "dùng thế nào", "làm sao để...".
---

Người dùng cần xem hướng dẫn sử dụng. Làm như sau:

1. Đọc file `D:\Cloud\Dropbox\LoginVTGit\HUONG-DAN-DUNG-CLAUDE.md` (bằng công cụ Read). Lệnh /huongdan được phép trình bày đúng nội dung file này như bản gốc.
2. Nếu người dùng gõ kèm chủ đề (ví dụ `/huongdan db`, `/huongdan giao diện`, `/huongdan api`, `/huongdan lỗi`), chỉ trình bày phần tương ứng:
   - `db`, `database`, `hàm` → phần **I. Tìm các hàm gọi database**
   - `giao diện`, `ui`, `html` → phần **II. Sửa giao diện và đẩy lên khách hàng**
   - `api`, `package`, `pkg`, `controller`, `publish`, `zip`, `backend` → phần **III. Cập nhật API theo tên package Oracle và đẩy lên khách hàng**
   - `phân quyền`, `phan quyen`, `vai trò`, `vai tro`, `quyền`, `chức năng`, `người dùng` → phần **IV. Phân quyền: vai trò, chức năng, người dùng**
   - `lỗi`, `loi` → phần **V. Lỗi thường gặp**
   - `chuẩn bị`, `cài` → phần **Chuẩn bị**
   - `bảo mật`, `token` → phần **VI. Bảo mật**
3. Nếu không có chủ đề, hiện bản tóm tắt ngắn gọn bằng tiếng Việt.
   - MỞ ĐẦU bằng khung chào kiểu console: in **y nguyên** khối code dưới đây (giữ đúng từng ký tự, khoảng trắng), không thêm tiêu đề nào phía trên:
     ```
     ╔════════════════════════════════════════════════════════════╗
     ║                                                            ║
     ║  ███ █   █ █████ ████ ████  █   █    █   █ █   █ █   █     ║
     ║   █  ██  █   █   █    █   █ ██  █    █  █  █   █ ██  █     ║
     ║   █  █ █ █   █   ███  ████  █ █ █    ███   █   █ █ █ █     ║
     ║   █  █  ██   █   █    █  █  █  ██    █  █  █   █ █  ██     ║
     ║  ███ █   █   █   ████ █   █ █   █    █   █  ███  █   █     ║
     ║                                                            ║
     ║  > Tôi là intern kun. Hãy chỉ tôi nhiều hơn_               ║
     ╚════════════════════════════════════════════════════════════╝
     ```
   - Ngay sau đó là 3 bước đánh số: (1) chụp ảnh toàn màn hình thấy URL (`Win + Shift + S`), dán vào chat bằng `Ctrl + V`; ngay dưới bước (1), trước bước (2), chèn danh sách gạch đầu dòng đúng 3 dòng sau (giữ nguyên chữ): "tôi có thể tra log từ giao diện xuống db, sửa lại giao diện up lên khách hàng theo mô tả", "viết form mới, phân quyền theo vai trò", "cung cấp test case, t sẽ kiểm tra trên trình duyệt (yêu cầu cài AI Extensions trên trình duyệt)"; (2) nói bạn muốn làm gì bằng lời thường (ví dụ, mỗi câu một khối code: "màn này lấy dữ liệu từ hàm db nào?", "sửa form này cho đẹp, nút to rõ, rồi đẩy lên khách hàng", "package KHAOSAT_TAOPHIEU vừa thêm hàm, cập nhật API và up lên CN_GT", "chức năng này của vai trò nào? thêm user 01 vào vai trò Quản lý mẫu phôi In bằng", "tạo form theo file mô tả, tạo chức năng trên PHENIKAA và phân quyền để chức năng hiện ở chỗ như trong hình" — ví dụ cuối kèm giải thích ngắn: gửi kèm file mô tả và ảnh vị trí menu; Claude tạo html + js rồi đẩy lên trường, tạo chức năng đúng ứng dụng / chức năng cha như trong hình, thêm quyền và gán vai trò; các bước ghi DB đều hỏi trước); (3) Claude tự chọn cách làm phù hợp, chỗ nào chưa rõ (khách hàng nào, API nào...) sẽ hỏi lại.
   - **DỪNG ở đó.** Không tóm tắt các kỹ năng I, II, III, IV, không thêm đường kẻ, không thêm dòng cuối nào khác.
4. Chỉ trình bày, không chạy lệnh hay sửa file nào.
