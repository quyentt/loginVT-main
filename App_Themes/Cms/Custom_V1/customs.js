$( document ).ready(function() {
    console.log('Ready!');
});

// [2026-12-07] Thanh hiển thị bảng dùng chung (Corei/tableview.js): cỡ chữ, mật độ, ẩn/hiện cột, kéo độ rộng cột.
// Tự gắn cho mọi bảng có từ 6 cột trở lên. Chỉ bật ở các tên miền trong danh sách (thêm trường thì thêm tên miền).
(function () {
    var hosts = ["qldt.eaut.edu.vn", "localhost", "127.0.0.1"];
    if (hosts.indexOf(location.hostname) === -1) return;
    var s = document.createElement("script");
    s.src = "Corei/tableview.js?v=1.2";
    s.onload = function () { if (window.edu && edu.tableView && edu.tableView.auto) edu.tableView.auto({ minCols: 6 }); };
    document.head.appendChild(s);
})();
