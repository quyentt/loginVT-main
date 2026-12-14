<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="index.aspx.cs" Inherits="Apis.LoginVT.Index" ResponseEncoding="utf-8" ContentType="text/html" %>
<% Response.Charset = "utf-8"; Response.ContentEncoding = System.Text.Encoding.UTF8; %>
  <!DOCTYPE html>
  <html lang="en">

  <head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- Force light color scheme — chan browser tu dong invert / doi mau khi user OS o
         dark mode (gay ra vien do/hong la tren sidebar submenu, form controls...). -->
    <meta name="color-scheme" content="light only">
    <title>Education management</title>
    <link rel="stylesheet" href="assets/css/styles.css?v=601">
    <link href="assets/select2/css/select2.min.css" rel="stylesheet" />
    <link href="assets/pagination/simplePagination.min.css" rel="stylesheet" />
    <link href="App_Themes/Plugins/jstree/dist/themes/default/style.min.css" rel="stylesheet" /><!-- editor -->
    <link rel="shortcut icon" type="image/x-icon" href="assets/images/logo.ico" />

    <style>
      /* Force light color scheme — bao hiem tren nhung browser bo qua meta color-scheme.
         Ep form controls (input/select/scrollbar) render theo light theme + tat outline
         mac dinh mau do/hong tren dark OS. */
      html,
      :root {
        color-scheme: light only !important;
        forced-color-adjust: none;
      }

      /* Ap dung forced-color-adjust cho MOI element de chan Windows High Contrast Mode +
         Chrome dark theme adjustments tu do bien viet ve tren border/outline. */
      *,
      *::before,
      *::after {
        forced-color-adjust: none !important;
      }

      input,
      select,
      textarea,
      button {
        color-scheme: light !important;
      }

      *:focus,
      *:focus-visible {
        outline-color: #223771 !important;
      }

      /* Sidebar: bulletproof — chan MOI kha nang browser inject vien do (High Contrast
         Mode, Chrome dark focus outline, extensions, autofill highlight...). Force outline
         va box-shadow ve 0/tone chinh, khong cho browser tu quyet dinh mau focus. */
      .left-sidebar,
      .left-sidebar *,
      .sidebar-menu,
      .sidebar-menu *,
      .sidebar-menu-sub,
      .sidebar-menu-sub * {
        forced-color-adjust: none !important;
        -webkit-tap-highlight-color: transparent !important;
      }

      .left-sidebar *:focus,
      .left-sidebar *:focus-visible,
      .left-sidebar *:active,
      .sidebar-menu *:focus,
      .sidebar-menu *:focus-visible,
      .sidebar-menu *:active,
      .sidebar-menu-sub a:focus,
      .sidebar-menu-sub a:focus-visible,
      .sidebar-menu-sub a:active {
        outline: none !important;
        outline-color: transparent !important;
        outline-width: 0 !important;
        box-shadow: none !important;
        border-color: transparent !important;
      }

      /* Focus visible: khong dung outline vien cam (xau) — chi doi mau chu */
      .sidebar-menu-sub a:focus-visible {
        outline: none !important;
        color: #f8843d !important;
      }

      /* FCM header notifications: layout only (no new colors) */
      #fcm-noti-button {
        position: relative;
      }

      #fcm-noti-badge {
        position: absolute;
        top: -6px;
        right: -10px;
        line-height: 1;
      }

      #fcm-noti-menu {
        min-width: 340px;
        max-width: 420px;
        max-height: 420px;
        overflow: auto;
      }

      .fcm-noti-item-title {
        font-weight: 600;
      }

      .head-search-box {
        position: relative;
      }

      .search-suggestions {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: #fff;
        border: 1px solid #e3e6ef;
        border-radius: 6px;
        box-shadow: 0 6px 20px rgba(0, 0, 0, .12);
        margin-top: 4px;
        max-height: 360px;
        overflow-y: auto;
        z-index: 2050;
        display: none;
        padding: 4px 0;
        list-style: none;
      }

      .search-suggestions.show {
        display: block;
      }

      .search-suggestions li {
        padding: 8px 14px;
        cursor: pointer;
        color: #333;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .search-suggestions li:hover,
      .search-suggestions li.active {
        background: #f1f5ff;
        color: #1967d2;
      }

      .search-suggestions li i {
        color: #1967d2;
        width: 16px;
        text-align: center;
      }

      .search-suggestions li .parent {
        margin-left: auto;
        font-size: 12px;
        color: #8a8f99;
      }

      .search-suggestions .empty {
        padding: 10px 14px;
        color: #8a8f99;
        font-style: italic;
        cursor: default;
      }

      /* ─── Role picker (giao diện chọn vai trò kiểu mới) ─── */
      /* Reset background image + màu chữ của .quick-action cho gọn */
      .dashboard-content .quick-action {
        background: transparent !important;
        margin-top: 0 !important;
        padding: 20px 25px 25px;
      }

      .dashboard-content .quick-action .welcome {
        color: #64748b;
        font-style: italic;
        font-size: 14px;
        padding-top: 0;
      }

      .dashboard-content .quick-action .welcome strong {
        font-weight: 700;
        font-style: normal;
        color: #223771;
      }

      .dashboard-content .quick-action .quick-acction-title {
        color: #0f172a !important;
        font-size: 22px;
        font-weight: 700;
        margin: 6px 0 18px;
      }

      .role-picker-toolbar {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 12px;
      }

      .role-picker-search {
        position: relative;
        flex: 1;
        height: 42px;
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 999px;
        display: flex;
        align-items: center;
        transition: border-color .2s ease, box-shadow .2s ease;
      }

      .role-picker-search:focus-within {
        border-color: #cbd5e1;
      }

      /* Ghi đè global input:focus trong all.css/bootstrap để không vẽ viền màu quanh input */
      .role-picker-search input,
      .role-picker-search input:focus,
      .role-picker-search input:focus-visible,
      .role-picker-search input:active {
        border: 0 !important;
        outline: none !important;
        box-shadow: none !important;
        border-color: transparent !important;
      }

      .role-picker-search>.fa-search {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        color: #64748b;
        font-size: 14px;
        pointer-events: none;
      }

      .role-picker-search input {
        flex: 1;
        height: 100%;
        border: 0;
        outline: 0;
        background: transparent;
        padding: 0 40px 0 42px;
        font-size: 14px;
        color: #0f172a;
      }

      .role-picker-search input::placeholder {
        color: #94a3b8;
      }

      .role-picker-clear {
        position: absolute;
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 0;
        background: #f1f5f9;
        color: #64748b;
        display: none;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }

      .role-picker-clear.show {
        display: flex;
      }

      .role-picker-clear:hover {
        background: #e2e8f0;
        color: #0f172a;
      }

      .role-picker-counter {
        font-size: 13px;
        font-weight: 600;
        color: #475569;
        white-space: nowrap;
      }

      .role-picker-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 20px;
      }

      .role-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px 5px 10px;
        border: 1px solid #e2e8f0;
        background: #fff;
        color: #0f172a;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: all .15s ease;
      }

      .role-chip:hover {
        border-color: var(--color-blue);
        color: var(--color-blue);
      }

      .role-chip.active {
        background: var(--color-blue);
        border-color: var(--color-blue);
        color: #fff;
      }

      .role-chip-count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        padding: 0 6px;
        height: 18px;
        border-radius: 999px;
        background: #f1f5f9;
        color: #64748b;
        font-size: 10px;
        font-weight: 600;
        line-height: 1;
      }

      .role-chip.active .role-chip-count {
        background: rgba(255, 255, 255, .2);
        color: #fff;
      }

      /* Ghi đè .action-group flex mặc định để dùng grouped layout */
      #zonedashbroad.role-picker-grid {
        display: block !important;
        margin: 0 !important;
        gap: 0;
      }

      /* Ẩn cho tới khi role picker render xong (tránh flash tile cũ) */
      #zonedashbroad:not(.role-picker-ready) {
        visibility: hidden;
      }

      /* Gọn chiều cao để thấy hết các nhóm trong 1 màn hình (sếp: chữ to + không bị che nhóm cuối) */
      .role-group+.role-group {
        margin-top: 14px;
      }

      .role-group-title {
        font-family: Arial, Helvetica, sans-serif !important;
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0 0 8px;
        font-size: 16px;
        font-weight: 700;
        color: #0f172a;
      }

      /* Vạch màu theo tone nhóm trước tiêu đề — thay điểm nhấn màu của badge đã ẩn */
      .role-group-title::before {
        content: '';
        width: 4px;
        height: 16px;
        border-radius: 2px;
        background: var(--g, #94a3b8);
        margin-right: 2px;
      }

      .role-group-count {
        font-weight: 600;
        color: #64748b;
        font-size: 14px;
      }

      /* ─── Role grid: auto-fill min 200px → tự co số cột theo màn hình ─── */
      .role-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 10px;
      }

      /* ─── Role card: layout ngang chuyên nghiệp ─── */
      .role-card {
        display: flex !important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
        border: 1px solid #e8edf5;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 1px 4px rgba(15, 23, 42, .06), 0 0 0 0 transparent;
        transition: transform .22s cubic-bezier(.4,0,.2,1),
                    box-shadow .22s ease,
                    border-color .18s ease;
        min-height: 60px;
        width: auto !important;
        height: auto !important;
        cursor: pointer;
      }

      .role-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 10px 28px rgba(34, 55, 113, .13), 0 2px 6px rgba(15, 23, 42, .05);
        border-color: #c7d2fe;
      }

      .role-card-head {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
      }

      .role-card-icon {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        min-width: 42px;
        border-radius: 11px;
        font-size: 20px;
        flex-shrink: 0;
      }

      .role-card-icon i {
        font-size: 20px;
      }

      /* Vùng text bên phải icon */
      .role-card-right {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .role-card-badge {
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 600;
        white-space: nowrap;
        display: inline-block;
        width: fit-content;
      }

      .role-card-name {
        font-size: 15px;
        font-weight: 600;
        color: #1e293b;
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        margin: 0;
      }

      .role-empty {
        padding: 40px 20px;
        text-align: center;
        color: #64748b;
        font-size: 14px;
        font-style: italic;
        border: 1px dashed #e2e8f0;
        border-radius: 12px;
        background: #fff;
      }

      /* ─── Reskin header + sidebar theo tone NewUI (dask-blue #223771 + orange #f8843d) ─── */
      /* Header top nav dùng --color-link (#2563EB) mặc định → đổi sang dask-blue */
      .top-nav {
        background: #223771 !important;
      }

      /* Sidebar: nền dask-blue, chữ light-blue, active/hover accent orange */
      .left-sidebar {
        background: #223771 !important;
        box-shadow: none !important;
      }

      .left-sidebar a:hover {
        color: #ffffff !important;
        background: rgba(255, 255, 255, 0.1) !important;
      }

      .left-sidebar a:hover .item-icon {
        color: #ffffff !important;
      }

      /* [2026-11-04] Menu trái dài quá không cuộn được: div.sidebar-menu chính là khung cuộn
         (assets/css/main.css:4137 overflow-y:scroll), nhưng rule toàn cục styles-content.css:18207
         `.sidebar-menu:hover{overflow:hidden !important}` tắt cuộn ngay khi rê chuột vào menu.
         Vá scoped theo menu trái của shell (đặc hiệu 0,3,0 > 0,2,0 nên thắng dù cùng !important);
         không sửa rule toàn cục vì các module khác có thể đang dựa vào nó. */
      .left-sidebar .sidebar-menu:hover {
        overflow-y: scroll !important;
      }

      .sidebar-menu-header {
        color: #ffffff !important;
        background: transparent !important;
        font-weight: 500 !important;
      }

      .sidebar-menu-header .item-icon,
      .sidebar-menu-item.sidebar-menu-home .sidebar-menu-header i {
        color: #ffffff !important;
      }

      .sidebar-menu-item.sidebar-menu-home .sidebar-menu-header {
        color: #ffffff !important;
      }

      .sidebar-menu-header:not(.collapsed):hover,
      .sidebar-menu-item.sidebar-menu-home .sidebar-menu-header:hover {
        color: #ffffff !important;
        /* background: rgba(255, 255, 255, 0.1) !important; */
        background-color: var(--color-blue);
      }

      .sidebar-menu-header:not(.collapsed):hover i,
      .sidebar-menu-header:not(.collapsed):hover .item-icon {
        color: #ffffff !important;
      }

      .sidebar-menu-item.active .sidebar-menu-header {
        background-color: var(--color-blue);
        color: #fff !important;
        font-weight: 700 !important;
      }

      .sidebar-menu-item.active .sidebar-menu-header .item-icon,
      .sidebar-menu-item.active .sidebar-menu-header i {
        color: #fff !important;
      }

      /* Submenu (cấp con) — bullet + border-left theo tone dask-blue */
      /* Container submenu: ep TRANSPARENT background de blend voi sidebar toi.
         THU PHAM: App_Themes/Cms/Custom_V1/styles.css:2896 co rule
         `.sidebar-menu-item .sidebar-menu-sub.collapse { background:#f4f4f4 !important }`
         voi specificity cao hon. Can beat bang ID selector (#sidebar-menu) + full chain.
         Ngoai ra Windows High Contrast / Chrome dark theme cung co the dao mau -> them
         color-scheme + forced-color-adjust de khoa mau. */
      html body #sidebar-menu,
      html body #sidebar-menu * {
        color-scheme: light only !important;
        forced-color-adjust: none !important;
      }

      html body #sidebar-menu .sidebar-menu-item .sidebar-menu-sub,
      html body #sidebar-menu .sidebar-menu-item .sidebar-menu-sub.collapse,
      html body #sidebar-menu .sidebar-menu-item .sidebar-menu-sub.show,
      html body #sidebar-menu .sidebar-menu-item .sidebar-menu-sub.collapsing,
      #sidebar-menu .sidebar-menu-item .sidebar-menu-sub,
      #sidebar-menu .sidebar-menu-item .sidebar-menu-sub.collapse,
      #sidebar-menu .sidebar-menu-item .sidebar-menu-sub.show,
      .sidebar-menu .sidebar-menu-item .sidebar-menu-sub,
      .sidebar-menu .sidebar-menu-item .sidebar-menu-sub.collapse,
      .sidebar-menu .sidebar-menu-item .sidebar-menu-sub.show,
      html body .sidebar-menu-item .sidebar-menu-sub.collapse {
        background: #1a2b5c !important;
        background-color: #1a2b5c !important;
        background-image: none !important;
        border-radius: 0 0 12px 0 !important;
        padding: 4px 0 8px 0 !important;
        margin-top: 5px !important;
        box-shadow: none !important;
      }

      html body #sidebar-menu .sidebar-menu-sub a,
      html body #sidebar-menu .sidebar-menu-sub a:link,
      html body #sidebar-menu .sidebar-menu-sub a:visited,
      html body #sidebar-menu .sidebar-menu-sub a span,
      .sidebar-menu-sub a {
        color: #ffffff;
        font-weight: 500 !important;
        background: transparent !important;
        background-color: transparent !important;
        border-left-color: #5a7adb !important;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
      }

      .sidebar-menu-sub a:hover,
      .sidebar-menu-sub a.active {
        color: #f8843d !important;
        background: transparent !important;
        border-color: transparent;
        outline: none !important;
        box-shadow: none !important;
      }

      .sidebar-menu-sub a::before,
      .sidebar-menu-sub a::after {
        background-color: #5a7adb !important;
      }

      .sidebar-menu-sub a:hover::before,
      .sidebar-menu-sub a:hover::after,
      .sidebar-menu-sub a.active::before,
      .sidebar-menu-sub a.active::after {
        background-color: #f8843d !important;
      }

      /* Nền wrap = dask-blue để lộ được góc bo top-left của main-content
         (nếu không sẽ trùng màu với main-content nên không thấy round) */
      .main-wrap {
        background-color: #223771 !important;
      }

      /* Main content: nền light-gray + bo góc trái trên tiếp giáp sidebar.
         overflow-y auto để scroll dọc được (main-wrap = 100vh, content dài hơn thì scroll).
         overflow-x hidden để nội dung không tràn ra ngoài góc bo top-left 16px. */
      .main-content {
        background: #f0f3fd;
        border-top-left-radius: 16px;
        overflow-x: hidden;
        overflow-y: auto;
      }

      /* Header controls: chữ menu + bell trắng, tránh bị var(--color-*) đè */
      .top-nav .sidebar-bars,
      .top-nav .sidebar-bars span {
        color: #ffffff !important;
      }

      /* ─── [SPA-MODULE-TONE] Đồng bộ tone module SPA-native (load trong index.aspx)
         với reskin dask-blue + orange. Không đụng assets/css-new (file share). ─── */

      /* Card wrapper: border-#f5f5f5 gần như vô hình (css-new/main.css:304) → làm
         cho card trắng tinh trơ trên nền. Bump border rõ hơn + shadow rõ hơn. */
      #main-content-wrapper .card.today-card,
      #main-content-wrapper .today-card {
        border: 1px solid #e2e8f0 !important;
        border-radius: 10px !important;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06) !important;
        background: #ffffff !important;
      }

      /* Bỏ hiệu ứng "double layer" ::before của .today-card (nhìn dơ trên UI mới) */
      #main-content-wrapper .card.today-card::before,
      #main-content-wrapper .today-card::before {
        display: none !important;
      }

      /* Card body có padding rõ + tách khối với header */
      #main-content-wrapper .card.today-card>.card-body,
      #main-content-wrapper .today-card>.card-body {
        padding: 16px 18px !important;
        background: #ffffff !important;
        border-bottom-right-radius: 12px;
        border-bottom-left-radius: 12px;
      }

      /* Card header: css-new/main.css:329 set background: var(--color-link) = #2563EB xanh
         Bootstrap. Override về dask-blue để khớp header shell + reskin indexi. */
      #main-content-wrapper .card.today-card>.card-header,
      #main-content-wrapper .today-card-1>.card-header,
      #main-content-wrapper .today-card-2>.card-header,
      #main-content-wrapper .today-card-3>.card-header {
        background: #223771;
        border: 0 !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        padding: 0 18px !important;
        margin-bottom: -1px;
      }

      /* Card title (không phải tab) → trắng */
      #main-content-wrapper .today-card>.card-header .title .feature-name {
        color: #ffffff !important;
      }

      /* Tab inactive (chưa chọn): text trắng mờ trên nền dask-blue */
      #main-content-wrapper .today-card>.card-header .myTab-header-link,
      #main-content-wrapper .today-card>.card-header .myTab-header-link i {
        color: rgba(255, 255, 255, 0.85);
      }

      #main-content-wrapper .today-card>.card-header .myTab-header-link:hover,
      #main-content-wrapper .today-card>.card-header .myTab-header-link:hover i {
        color: #ffffff;
      }

      /* Tab active: pill trắng bg (giữ design gốc css-new/main.css:1650) + text
         dask-blue + icon cam accent */
      #main-content-wrapper .today-card>.card-header .myTab-header-link.active {
        background: #ffffff !important;
        color: #223771;
        font-weight: 700 !important;
      }

      #main-content-wrapper .today-card>.card-header .myTab-header-link.active i {
        color: #223771;
        font-weight: 700;
      }

      /* Icon frame trong card header (today-card-1 gradient xanh) → tone dask-blue */
      #main-content-wrapper .today-card-1>.card-header .icon,
      #main-content-wrapper .today-card>.card-header .title .icon {
        background: rgba(255, 255, 255, 0.18) !important;
        background-image: none !important;
        color: #ffffff !important;
      }

      /* Section title .color-blue (dùng cho "Danh sách học phần dự kiến..." v.v.) */
      #main-content-wrapper .color-blue,
      #main-content-wrapper .text-blue {
        color: var(--color-blue) !important;
      }

      /* Buttons SPA-native: .btn-view / .btn-link / .btn-save → dask-blue solid */
      #main-content-wrapper .btn.btn-view,
      #main-content-wrapper .btn.btn-link,
      #main-content-wrapper .btn.btn-save,
      #main-content-wrapper #btnSearch.btn.btn-view {
        background: #223771 !important;
        background-image: none !important;
        border: 1px solid #223771 !important;
        color: #ffffff !important;
        font-weight: 500 !important;
      }

      #main-content-wrapper .btn.btn-view:hover,
      #main-content-wrapper .btn.btn-link:hover,
      #main-content-wrapper .btn.btn-save:hover,
      #main-content-wrapper #btnSearch.btn.btn-view:hover {
        background: #1c2e5f !important;
        border-color: #1c2e5f !important;
        color: #ffffff !important;
      }

      /* Outline buttons — giữ semantic màu (success/danger/warning) nhưng đồng bộ
         .btn-outline-primary về dask-blue thay vì bright blue */
      #main-content-wrapper .btn.btn-outline-primary {
        color: #223771 !important;
        border-color: #223771 !important;
        background: transparent !important;
      }

      #main-content-wrapper .btn.btn-outline-primary:hover {
        background: #223771 !important;
        color: #ffffff !important;
        border-color: #223771 !important;
      }

      /* Table header .bg-th trong SPA-native → nền tím nhạt khớp indexi reskin */
      #main-content-wrapper .table>thead>tr>th.bg-th,
      #main-content-wrapper .table .bg-th {
        background: #f0f3fd !important;
        color: #222 !important;
        font-weight: 700 !important;
      }

      /* Breadcrumb SPA (.content-tab .nav-content-left .link) → tone xám khớp */
      #main-content-wrapper .content-tab .nav-content-left .link,
      #main-content-wrapper .content-tab .nav-content-left .link a {
        color: #64748b !important;
      }

      #main-content-wrapper .content-tab .nav-content-left .link i {
        color: #94a3b8 !important;
        margin: 5px 0px;
        font-size: 12px !important;
      }

      /* ═══ Select2 SPA — center dọc chuẩn + look xịn (border-radius + focus ring) ═══ */
      #main-content-wrapper .select2-container .select2-selection--single {
        height: 38px !important;
        min-height: 38px !important;
        border: 1px solid #c1c1c1 !important;
        border-radius: 8px !important;
        background: #ffffff !important;
        display: flex !important;
        align-items: center !important;
        padding: 0 !important;
        transition: border-color .15s ease, box-shadow .15s ease !important;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
      }

      /* Focus state: viền dask-blue + shadow ring xanh nhạt */
      #main-content-wrapper .select2-container--focus .select2-selection--single,
      #main-content-wrapper .select2-container--open .select2-selection--single {
        border-color: #d1d1d1 !important;
        box-shadow: 0 0 0 3px rgba(34, 55, 113, 0.12) !important;
      }

      /* Hover state: viền đậm hơn 1 chút */
      #main-content-wrapper .select2-container .select2-selection--single:hover {
        border-color: #94a3b8 !important;
      }

      /* Text render — center dọc bằng flex, KHÔNG dùng line-height (gây lệch) */
      #main-content-wrapper .select2-container--default .select2-selection--single .select2-selection__rendered {
        line-height: 1 !important;
        padding: 2px 32px 1px 12px !important;
        color: #0f172a !important;
        font-size: 14px !important;
        font-weight: 400 !important;
        width: 100% !important;
        display: flex !important;
        align-items: center !important;
        height: 100% !important;
        margin: 0 !important;
      }

      /* Placeholder select2 — đậm hơn cho dễ nhìn (user global request) */
      #main-content-wrapper .select2-container--default .select2-selection--single .select2-selection__placeholder {
        color: #64748b !important;
        font-weight: 500 !important;
        font-style: normal !important;
        opacity: 1 !important;
      }

      /* Placeholder input/textarea — global đậm hơn */
      #main-content-wrapper input.form-control::placeholder,
      #main-content-wrapper input::placeholder,
      #main-content-wrapper textarea::placeholder,
      #main-content-wrapper textarea.form-control::placeholder {
        color: #64748b !important;
        opacity: 1 !important;
      }

      /* Text đã nhập trong input/select đậm hơn */
      #main-content-wrapper input.form-control,
      #main-content-wrapper select.form-control,
      #main-content-wrapper textarea.form-control {
        color: #0f172a !important;
        font-weight: 500 !important;
      }

      /* Mũi tên: căn giữa dọc, cách viền phải 8px */
      #main-content-wrapper .select2-container--default .select2-selection--single .select2-selection__arrow {
        height: 100% !important;
        top: 0px;
        right: 8px !important;
        width: 20px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }

      #main-content-wrapper .select2-container--default .select2-selection--single .select2-selection__arrow b {
        border-color: #d1d1d1 transparent transparent transparent !important;
        border-width: 5px 5px 0 5px !important;
        position: static !important;
        margin: 0 !important;
      }

      #main-content-wrapper .select2-container--open .select2-selection__arrow b {
        border-color: transparent transparent #d1d1d1 transparent !important;
        border-width: 0 5px 6px 5px !important;
      }

      /* Dropdown khi mở — max spec + shadow to + border đậm để dropdown "nhảy ra"
         hoàn toàn khỏi container. Bố cục shadow 3 lớp cho depth chuẩn. */
      html body .select2-container,
      html body>.select2-container,
      html body .select2-container--default .select2-dropdown {
        z-index: 99999 !important;
      }

      html body .select2-container--default .select2-dropdown {
        border: 2px solid #223771 !important;
        border-radius: 10px !important;
        box-shadow:
          0 0 0 1px rgba(34, 55, 113, 0.05),
          0 4px 12px rgba(15, 23, 42, 0.12),
          0 20px 40px rgba(15, 23, 42, 0.25) !important;
        margin-top: 8px !important;
        background: #ffffff !important;
        padding: 6px 0 !important;
        overflow: hidden !important;
      }

      html body .select2-container--default .select2-dropdown--above {
        margin-top: 0 !important;
        margin-bottom: 8px !important;
        box-shadow:
          0 0 0 1px rgba(34, 55, 113, 0.05),
          0 -4px 12px rgba(15, 23, 42, 0.12),
          0 -20px 40px rgba(15, 23, 42, 0.25) !important;
      }

      .select2-container--default .select2-search--dropdown {
        padding: 6px 8px !important;
      }

      .select2-container--default .select2-search--dropdown .select2-search__field {
        border: 1px solid #cbd5e1 !important;
        border-radius: 6px !important;
        padding: 6px 10px !important;
        font-size: 13px !important;
        outline: none !important;
      }

      .select2-container--default .select2-search--dropdown .select2-search__field:focus {
        border-color: #223771 !important;
        box-shadow: 0 0 0 2px rgba(34, 55, 113, 0.1) !important;
      }

      .select2-container--default .select2-results__options {
        max-height: 250px !important;
      }

      .select2-container--default .select2-results__option {
        padding: 8px 14px !important;
        font-size: 14px !important;
        color: #0f172a !important;
        transition: background .1s ease;
      }

      .select2-container--default .select2-results__option--highlighted[aria-selected] {
        background: #223771 !important;
        color: #ffffff !important;
      }

      .select2-container--default .select2-results__option[aria-selected="true"] {
        background: #f0f3fd !important;
        color: #223771 !important;
        font-weight: 600 !important;
      }

      /* Floating label trong .box-search-hocphan (css-new/main.css:4010): mặc định
         12px + #888 → hơi bé + mờ. Bump lên 13px + color đậm hơn cho dễ đọc. */
      #main-content-wrapper .box-search-hocphan .input-label-left label,
      #main-content-wrapper .filter-4-item .input-label-left label {
        font-size: 14px !important;
        color: #888 !important;
        font-weight: 400 !important;
        padding: 0 8px !important;
        line-height: 38px !important;
        margin-top: 0 !important;
      }

      /* Filter row: button "Xem danh sách" / "Tìm kiếm" phải align cuối dòng với
         input row (tránh nằm lệch trên khi input wrap 2 dòng) */
      #main-content-wrapper .filter-4-item {
        align-items: flex-end !important;
      }

      #main-content-wrapper .filter-4-item .flex-shrink-0 {
        display: flex;
        align-items: flex-end;
        padding-bottom: 10px;
      }

      #main-content-wrapper .filter-4-item .flex-shrink-0 .btn {
        height: 38px !important;
        display: inline-flex !important;
        align-items: center !important;
        margin-top: 0 !important;
      }

      /* ─── [SPA-ALT] Pattern module SPA-native KHÔNG dùng .card.today-card
         (vd phieu.html khảo sát) — dùng .box-shadow.zone-bus / .register-wish /
         .group-title. Add card-like border + section title + button để đồng bộ. ─── */

      /* Wrapper container thay .card.today-card — LOẠI TRỪ .modal (nếu áp vào modal
         wrapper sẽ vỡ layout modal vì modal cần transparent frame ngoài) */
      #main-content-wrapper .box-shadow.zone-bus:not(.modal),
      #main-content-wrapper .register-wish:not(.modal),
      #main-content-wrapper .zone-bus.box-shadow:not(.modal) {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        border-radius: 10px !important;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06) !important;
        padding: 0 !important;
        margin-bottom: 16px !important;
      }

      /* Modal riêng — dùng cho .modal.register-wish, .modal.modaldangky, v.v...
         Ép proper Bootstrap 5 modal style + backdrop */
      #main-content-wrapper .modal,
      body>.modal {
        /* background: transparent !important; */
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        padding: 0 !important;
        margin: 0 !important;
      }

      #main-content-wrapper .modal .modal-content,
      body>.modal .modal-content {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        border-radius: 10px !important;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.2) !important;
      }

      #main-content-wrapper .modal .modal-header,
      body>.modal .modal-header {
        background: #223771 !important;
        color: #ffffff !important;
        border-bottom: 0 !important;
        border-top-left-radius: 10px !important;
        border-top-right-radius: 10px !important;
        padding: 12px 18px !important;
      }

      #main-content-wrapper .modal .modal-header .modal-title,
      #main-content-wrapper .modal .modal-header p,
      #main-content-wrapper .modal .modal-header i,
      body>.modal .modal-header .modal-title,
      body>.modal .modal-header p,
      body>.modal .modal-header i {
        color: #ffffff !important;
        font-weight: 500 !important;
      }

      #main-content-wrapper .modal .modal-header .btn-close,
      body>.modal .modal-header .btn-close {
        filter: invert(1) brightness(2) !important;
        opacity: 0.8 !important;
      }

      #main-content-wrapper .modal .modal-header .btn-close:hover,
      body>.modal .modal-header .btn-close:hover {
        opacity: 1 !important;
      }

      #main-content-wrapper .modal .modal-body,
      body>.modal .modal-body {
        padding: 16px 18px;
        background: #ffffff !important;
      }

      #main-content-wrapper .modal .modal-footer,
      body>.modal .modal-footer {
        padding: 15px 18px !important;
        border-top: 1px solid #e2e8f0 !important;
      }

      /* Form top (filter row đầu module) — spacing */
      #main-content-wrapper .form-top {
        margin-bottom: 15px;
      }

      #main-content-wrapper .form-top .form-item .form-control,
      #main-content-wrapper .form-top .input-group input.form-control {
        height: 38px !important;
        border: 1px solid #d1d1d1 !important;
        border-radius: 8px !important;
        font-size: 14px !important;
      }

      #main-content-wrapper .form-top .form-control:focus {
        border-color: #cbd5e1 !important;
        box-shadow: none !important;
      }

      /* Section title dùng .group-title (thay .color-blue) */
      #main-content-wrapper .group-title,
      #main-content-wrapper .group-title.pl0 {
        margin-bottom: 8px;
      }

      #main-content-wrapper .group-title p,
      #main-content-wrapper .group-title.pl0 p {
        color: var(--color-blue) !important;
        font-weight: 700 !important;
        font-size: 15px !important;
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        margin: 0 !important;
      }

      #main-content-wrapper .group-title p i,
      #main-content-wrapper .group-title.pl0 p i {
        color: var(--color-blue-dark) !important;
        font-size: 15px;
        margin-right: 5px !important;
      }

      /* Button search combo — .btn-search + .btn-default → dask-blue solid */
      #main-content-wrapper .btn.btn-search,
      #main-content-wrapper .btn.btn-search.btn-default,
      #main-content-wrapper div.btn.btn-search,
      #main-content-wrapper div.btn.btn-search.btn-default {
        background: #223771 !important;
        background-image: none !important;
        color: #ffffff !important;
        border: 1px solid #223771 !important;
        border-radius: 6px !important;
        height: 38px !important;
        display: inline-flex !important;
        align-items: center !important;
        padding: 0 14px !important;
        cursor: pointer !important;
        font-weight: 500 !important;
      }

      #main-content-wrapper .btn.btn-search:hover,
      #main-content-wrapper .btn.btn-search.btn-default:hover {
        background: #1c2e5f !important;
        border-color: #1c2e5f !important;
      }

      #main-content-wrapper .btn.btn-search i,
      #main-content-wrapper .btn.btn-search span,
      #main-content-wrapper .btn.btn-search .lang,
      #main-content-wrapper .btn.btn-search * {
        color: #ffffff !important;
      }

      /* Table plain trong SPA-alt module (không có .table-responsive wrapper) */
      #main-content-wrapper .table.tblPhieu,
      #main-content-wrapper .table.transcrip-table {
        /* margin-top: 4px !important; */
        /* border: 1px solid #e2e8f0 !important; */
        /* border-radius: 6px !important; */
      }

      /* Bump toàn bộ table header trong SPA scope — cover cả các bảng không có
         class .bg-th (vd tblPhieu). Nền tím nhạt + chữ đậm + border dày dưới. */
      #main-content-wrapper .table>thead>tr>th,
      #main-content-wrapper table.table>thead>tr>th {
        background: #f0f3fd !important;
        color: #0f172a !important;
        font-weight: 700 !important;
        font-size: 13px !important;
        padding: 10px 12px !important;
        border-bottom: 1px solid #d1d1d1 !important;
        vertical-align: middle !important;
      }

      /* Body row có border + hover nhẹ để tách khối */
      #main-content-wrapper .table>tbody>tr>td {
        padding: 10px !important;
        color: #0f172a;
        vertical-align: middle !important;
      }

      #main-content-wrapper .table-hover>tbody>tr:hover,
      #main-content-wrapper .table-hover>tbody>tr:hover>td {
        background: #f8fafc !important;
        color: #0f172a !important;
      }

      /* Bảng có class .table-noborder — bo góc + shadow nhẹ để thấy khối */
      #main-content-wrapper .table.table-noborder {
        border-collapse: separate !important;
        border-spacing: 0 !important;
        overflow: hidden !important;
        margin-bottom: 10px;
      }

      /* ─── [SPA-ADMINLTE-COMPAT] Cover module cu dung .box, .box-body, .box-header
         nhung load trong SPA shell (vd phancongphamvi.html cua Dang ky hoc).
         Add card-like style tuong tu compat trong indexi.aspx. ─── */
      #main-content-wrapper .box {
        position: relative;
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        border-top: 1px solid #e2e8f0 !important;
        border-radius: 8px !important;
        margin-bottom: 14px !important;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
      }

      #main-content-wrapper .box.box-solid {
        border-top: 1px solid #e2e8f0 !important;
      }

      #main-content-wrapper .box.box-shadow {
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06) !important;
      }

      #main-content-wrapper .box-header {
        padding: 10px 15px 5px 15px;
        /* border-bottom: 1px solid #e2e8f0 !important; */
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: wrap !important;
      }

      #main-content-wrapper .box-body {
        padding: 15px 0 !important;
        overflow: visible !important;
        max-height: none !important;
      }

      #main-content-wrapper .box-footer {
        padding: 12px 16px !important;
        border-top: 1px solid #e2e8f0 !important;
      }

      #main-content-wrapper .box-title {
        font-weight: 700 !important;
        /* font-size: 15px !important; */
        color: var(--color-blue) !important;
        margin: 0 !important;
      }

      #main-content-wrapper .box-title.color-blue {
        color: #223771 !important;
      }

      /* Badge dem so luong khi chua co du lieu -> an han, tranh "cuc xanh" trong
         nam canh tieu de box (vd "Danh sach [ ]"). */
      #main-content-wrapper .box-title .badge:empty {
        display: none !important;
      }

      /* Badge boc 1 span con rong (<span class="badge"><span id="..."></span></span>):
         badge khong match :empty vi con text node xuong dong -> dung :has().
         Tach rule rieng de browser khong ho tro :has() van giu duoc rule :empty o tren. */
      #main-content-wrapper .box-title .badge:has(> span:only-child:empty) {
        display: none !important;
      }

      /* Padding/margin helpers module AdminLTE */
      #main-content-wrapper .pd0 {
        padding: 0 !important;
      }

      #main-content-wrapper .pd10 {
        padding: 10px !important;
      }

      #main-content-wrapper .pd15 {
        padding: 15px !important;
      }

      #main-content-wrapper .pd20 {
        padding: 20px;
      }

      #main-content-wrapper .pt10 {
        padding-top: 10px !important;
      }

      #main-content-wrapper .pt15 {
        padding-top: 15px !important;
      }

      #main-content-wrapper .pt20 {
        padding-top: 20px !important;
      }

      #main-content-wrapper .pb10 {
        padding-bottom: 10px !important;
      }

      #main-content-wrapper .pb15 {
        padding-bottom: 15px !important;
      }

      #main-content-wrapper .pl0 {
        padding-left: 0 !important;
      }

      #main-content-wrapper .pl15 {
        padding-left: 15px !important;
      }

      #main-content-wrapper .pl20 {
        padding-left: 20px !important;
      }

      #main-content-wrapper .pr10 {
        padding-right: 10px !important;
      }

      #main-content-wrapper .pr20 {
        padding-right: 20px !important;
      }

      #main-content-wrapper .mt-10 {
        margin-top: 10px !important;
      }

      #main-content-wrapper .mt-20 {
        margin-top: 20px !important;
      }

      #main-content-wrapper .ml-10 {
        margin-left: 10px !important;
      }

      #main-content-wrapper .ml-20 {
        margin-left: 20px !important;
      }

      #main-content-wrapper .mb-10 {
        margin-bottom: 10px !important;
      }

      #main-content-wrapper .mb-20 {
        margin-bottom: 20px !important;
      }

      #main-content-wrapper .item-search {
        padding: 6px 10px;
      }

      #main-content-wrapper .table-noborder {
        border: 0 !important;
      }

      #main-content-wrapper .pull-right {
        float: right !important;
      }

      #main-content-wrapper .pull-left {
        float: left !important;
      }

      /* Multi-table float layout (vd phancongphamvi.html: 6 table float:left width:300px)
         → khi row counts khác nhau, table thấp/cao lệch. Align top + gap giữa các table. */
      #main-content-wrapper .scroll-table-x {
        display: flex !important;
        flex-wrap: wrap !important;
        /* gap: 12px !important; */
        align-items: flex-start !important;
        overflow-x: auto;
      }

      #main-content-wrapper .scroll-table-x>table {
        float: none !important;
        margin: 0 !important;
        vertical-align: top !important;
      }

      #main-content-wrapper .scroll-table-x>table td,
      #main-content-wrapper .scroll-table-x>table th {
        vertical-align: middle !important;
      }

      /* Button trong table cell (vd "Chi tiết", "Xem" của module Khảo sát render
         qua kehoach.js:1009 dùng .btn.btn-default) — .btn-default trong SPA shell
         không có bg/color → hover row làm chữ trắng invisible. Ép dask-blue solid +
         chữ trắng, kích thước nhỏ gọn khớp cell. */
      #main-content-wrapper .table td .btn.btn-default,
      #main-content-wrapper .table td a.btn.btn-default,
      #main-content-wrapper .table td span>a.btn.btn-default,
      #main-content-wrapper .table-hover>tbody>tr:hover>td .btn.btn-default,
      #main-content-wrapper .table-hover>tbody>tr:hover>td a.btn.btn-default {
        background: rgba(13, 110, 253, 0.1) !important;
        background-image: none !important;
        color: var(--color-blue) !important;
        border: 1px solid rgba(13, 110, 253, 0.3) !important;
        border-radius: 4px !important;
        padding: 6px 10px !important;
        font-size: 13px !important;
        font-weight: 500 !important;
        display: inline-block !important;
        min-width: auto !important;
        cursor: pointer !important;
        text-decoration: none !important;
        line-height: 18px !important;
      }

      #main-content-wrapper .table td .btn.btn-default:hover,
      #main-content-wrapper .table td a.btn.btn-default:hover {
        background: var(--color-blue) !important;
        border-color: var(--color-blue) !important;
        color: #ffffff !important;
      }

      /* Đảm bảo text/icon bên trong button trong cell luôn trắng — không bị inherit
         từ row hover color rule */
      #main-content-wrapper .table td .btn.btn-default *,
      #main-content-wrapper .table-hover>tbody>tr:hover>td .btn.btn-default * {
        color: var(--color-blue) !important;
        font-weight: 700;
      }

      /* ═══ [DISABLED 2026-08-12] FIX MODAL BLEED-THROUGH — khi modal mo, an TOAN BO
         #main-content-wrapper de khong container nao xuyen qua backdrop. ═══
         User feedback: an het main-content khien khong biet modal thong bao xuat hien
         tu form nao -> comment lai, giu backdrop opacity thap de van thay form phia sau. */
      /*
      body.modal-open #main-content-wrapper,
      body:has(.modal.show) #main-content-wrapper,
      body:has(.modal.in) #main-content-wrapper {
        visibility: hidden !important;
      }
      */
      /* Modal (o bat ky dau — body level via #alert hoac inline trong module) va backdrop
         luon hien khi mo. Child visibility:visible override parent's visibility:hidden. */
      body.modal-open .modal.show,
      body.modal-open .modal.in,
      body.modal-open .modal-backdrop,
      body:has(.modal.show) .modal.show,
      body:has(.modal.in) .modal.in,
      body:has(.modal.show) .modal-backdrop,
      body:has(.modal.in) .modal-backdrop {
        visibility: visible !important;
      }

      /* Select2 dropdown khi open (append vao body) — z-index cao hon modal (BS default 1055) */
      .select2-container--open {
        z-index: 20000 !important;
      }

      /* Modal & backdrop z-index cao de dam bao che het */
      .modal.show,
      .modal.in {
        z-index: 10055 !important;
      }

      .modal-backdrop.show,
      .modal-backdrop.in {
        z-index: 10050 !important;
        opacity: 0.5 !important;
        background-color: #0f172a !important;
      }

      /* ═══ [FIX 2026-08-12] Khi modal open, select2-container base (line 680) o
         z-index 99999 cao hon backdrop (10050) -> user van chon duoc dropdown xuyen
         qua modal. Reset ve auto khi modal open de backdrop chan pointer events. ═══ */
      body.modal-open .select2-container,
      body.modal-open>.select2-container,
      body:has(.modal.show) .select2-container,
      body:has(.modal.show)>.select2-container,
      body:has(.modal.in) .select2-container,
      body:has(.modal.in)>.select2-container,
      body:has(.cke_dialog_container) .select2-container,
      body:has(.cke_dialog_container)>.select2-container,
      body:has(.cke_dialog_background_cover) .select2-container,
      body:has(.cke_dialog_background_cover)>.select2-container {
        z-index: auto !important;
      }
    </style>
    <style id="menu-moi-index">
      /* 2026-12-10: menu trái kiểu cổng sinh viên mới (IUNEW) — giống indexi.aspx (#menu-moi-style).
         Chỉ mục đang chọn mới nổi (nền sáng + chữ đậm + chấm cam); rê chuột chỉ nền nhạt.
         :not(#nm) để thắng các rule cũ có #sidebar-menu + !important ở trên. */
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header{display:flex !important;align-items:center !important;gap:10px !important;margin:2px 8px !important;padding:7px 10px !important;border-radius:10px !important;border:0 !important;background:transparent !important;background-color:transparent !important;color:#dbe4ff !important;font-weight:500 !important;font-size:14px !important;line-height:1.35 !important;white-space:normal !important;text-shadow:none !important;transition:background .15s,color .15s}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header > .item-icon{flex:0 0 30px !important;width:30px !important;height:30px !important;margin:0 !important;border-radius:8px !important;background:rgba(255,255,255,.08) !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;font-size:14px !important;color:#c7d2f5 !important;transition:background .15s,color .15s}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header > span{flex:1 1 auto !important;min-width:0;color:inherit !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header > .item-arrow-icon{margin-left:auto !important;color:#8fa0d0 !important;font-size:12px !important;width:auto !important;border:0 !important;background:transparent !important;background-color:transparent !important;box-shadow:none !important;outline:none !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header:hover{background:rgba(255,255,255,.06) !important;background-color:rgba(255,255,255,.06) !important;color:#fff !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header:hover > .item-icon{color:#fff !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item.active > a.sidebar-menu-header,
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header:not(.collapsed)[data-bs-toggle]{color:#fff !important;font-weight:700 !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item.active > a.sidebar-menu-header > .item-icon,
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header:not(.collapsed)[data-bs-toggle] > .item-icon{background:rgba(248,132,61,.18) !important;color:#f8843d !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item.active > a.sidebar-menu-header:not([data-bs-toggle]){background:rgba(255,255,255,.12) !important;background-color:rgba(255,255,255,.12) !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > .sidebar-menu-sub,
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > .sidebar-menu-sub.collapse,
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > .sidebar-menu-sub.show,
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > .sidebar-menu-sub.collapsing{background:transparent !important;background-color:transparent !important;margin:2px 0 6px 32px !important;padding:2px 0 !important;border:0 !important;border-left:1px solid rgba(210,221,253,.2) !important;border-radius:0 !important;box-shadow:none !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub > a{position:relative !important;display:block !important;margin:1px 8px !important;padding:7px 10px 7px 14px !important;border:0 !important;border-radius:8px !important;background:transparent !important;background-color:transparent !important;color:#b8c4e6 !important;font-weight:500 !important;font-size:13.5px !important;line-height:1.35 !important;white-space:normal !important;text-shadow:none !important;transition:background .15s,color .15s}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub > a *{color:inherit !important;text-shadow:none !important;font-weight:inherit !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub > a::after{display:none !important;content:none !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub > a::before{content:"" !important;display:block !important;position:absolute !important;left:-12px !important;top:50% !important;width:7px !important;height:7px !important;margin:0 !important;border:0 !important;border-radius:50% !important;transform:translateY(-50%) !important;background:rgba(210,221,253,.35) !important;background-color:rgba(210,221,253,.35) !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub > a:hover{background:rgba(255,255,255,.06) !important;background-color:rgba(255,255,255,.06) !important;color:#fff !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub > a.active{background:rgba(255,255,255,.12) !important;background-color:rgba(255,255,255,.12) !important;color:#fff !important;font-weight:700 !important}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub > a.active::before{background:#f8843d !important;background-color:#f8843d !important;box-shadow:0 0 0 3px rgba(248,132,61,.22) !important}
      html body #sidebar-menu:not(#nm) a:focus,html body #sidebar-menu:not(#nm) a:active{outline:none !important}
      html body #sidebar-menu:not(#nm) a:focus-visible{outline:2px solid rgba(248,132,61,.7) !important;outline-offset:-2px !important}
    </style>
    <style id="trangchu-moi-css">
      /* Trang chủ — bổ sung 10/12/2026: tên vai trò đầu menu, gợi ý khi chưa chọn vai trò, thẻ đang chọn, tên mục 1 dòng, nút hỗ trợ gọn */
      html body .left-sidebar .tc-vaitro{display:flex;align-items:center;gap:10px;margin:10px 8px 6px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(210,221,253,.14);color:#fff}
      html body .left-sidebar .tc-vaitro[hidden]{display:none}
      html body .left-sidebar .tc-vaitro .tc-vaitro-icon{flex:0 0 32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:rgba(248,132,61,.18);color:#f8843d;font-size:15px}
      html body .left-sidebar .tc-vaitro .tc-vaitro-chu{min-width:0;flex:1}
      html body .left-sidebar .tc-vaitro small{display:block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#8fa0d0;line-height:1.2}
      html body .left-sidebar .tc-vaitro b{display:block;font-size:14px;font-weight:600;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      html body .left-sidebar .tc-goiy{margin:14px 12px;padding:14px;border-radius:12px;border:1px dashed rgba(210,221,253,.28);color:#c7d2f5;font-size:13px;line-height:1.5}
      html body .left-sidebar .tc-goiy[hidden]{display:none}
      html body .left-sidebar .tc-goiy > i{display:block;font-size:20px;color:#f8843d;margin-bottom:6px}
      html body .left-sidebar .tc-goiy h4{margin:14px 0 6px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8fa0d0}
      html body .left-sidebar .tc-goiy button{display:flex;align-items:center;gap:8px;width:100%;margin:2px 0;padding:7px 8px;border:0;border-radius:8px;background:transparent;color:#dbe4ff;font-size:13px;text-align:left;cursor:pointer}
      html body .left-sidebar .tc-goiy button:hover{background:rgba(255,255,255,.08);color:#fff}
      html body .left-sidebar .tc-goiy button i{color:#8fa0d0;width:14px;text-align:center}
      html body .left-sidebar .tc-goiy button span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      /* 14/12/2026: tên mục menu dài xuống tối đa 2 dòng thay vì cắt '…' */
      html body #sidebar-menu:not(#nm) .sidebar-menu-item > a.sidebar-menu-header > span{min-width:0;white-space:normal;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.3;word-break:break-word}
      html body #sidebar-menu:not(#nm) .sidebar-menu-sub a{white-space:normal !important;overflow:hidden !important;text-overflow:clip !important;line-height:1.3 !important;word-break:break-word}
      html body .role-card.tc-dangchon{border-color:#f8843d !important;box-shadow:0 0 0 2px rgba(248,132,61,.25),0 6px 16px rgba(15,23,42,.08) !important}
      html body .role-card.tc-dangchon .role-card-name::after{content:"Đang dùng";display:inline-block;margin-left:8px;padding:1px 7px;border-radius:999px;background:rgba(248,132,61,.14);color:#c2410c;font-size:11px;font-weight:600;vertical-align:middle}
      html body .dashboard-content .quick-action .welcome{font-style:normal !important;color:#475569 !important;font-size:14px}
      html body .yh-fab{width:44px;height:44px;padding:0 !important;justify-content:center;gap:0;overflow:hidden;white-space:nowrap;transition:width .2s ease,padding .2s ease,transform .15s ease}
      html body .yh-fab span{max-width:0;opacity:0;transition:max-width .2s ease,opacity .15s ease}
      html body .yh-fab:hover,html body .yh-fab:focus-visible{width:auto;padding:0 14px 0 12px !important;gap:8px}
      html body .yh-fab:hover span,html body .yh-fab:focus-visible span{max-width:160px;opacity:1}
      html body #global-search-suggestions li.tc-nhom{padding:6px 12px 2px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#64748b;cursor:default;pointer-events:none}
    </style>
    <script id="trangchu-moi-js">
      (function () {
        var KEY = 'tc_vaitro_gan_day';
        function cho(fn) { if (window.jQuery && document.readyState !== 'loading' && document.getElementById('sidebar-menu')) fn(window.jQuery); else setTimeout(function () { cho(fn); }, 100); }
        function boDau(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
        function sachTen(s) { return String(s || '').replace(/(\S)\(/g, '$1 (').replace(/\s+/g, ' ').trim(); }
        function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
        function dsVaiTro() { return (window.edu && edu.system && edu.system.dtUngDung) || []; }
        function dsChucNang() { return (window.edu && edu.system && edu.system.dtChucNang) || []; }
        function tenVaiTro(o) { return sachTen(o.TENUNGDUNG || o.TENVAITRO || o.MAUNGDUNG || ''); }
        function vaiTroHienTai() {
          var id = window.edu && edu.system && edu.system.appId;
          if (!id) { try { id = (JSON.parse(sessionStorage.getItem('strChucNang') || '{}') || {}).appId; } catch (e) { } }
          if (!id) return null;
          return dsVaiTro().find(function (x) { return x.ID === id; }) || null;
        }
        function docGanDay() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
        function ghiGanDay(id, ten) {
          var a = docGanDay().filter(function (x) { return x.id !== id; });
          a.unshift({ id: id, ten: ten });
          try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 5))); } catch (e) { }
        }
        function moVaiTro(id) {
          var el = document.getElementById(id);
          if (el && /\bungdung\b/.test(el.className)) { el.click(); return; }
          var o = dsVaiTro().find(function (x) { return x.ID === id; });
          if (o && o.CHOPHEPTHUVAI != 1 && edu.system.setUngDung) { ghiGanDay(o.ID, tenVaiTro(o)); edu.system.setUngDung(o); return; }
          sessionStorage.removeItem('strChucNang_Id'); location.href = 'index.aspx';
        }

        cho(function ($) {
          var $menu = $('#sidebar-menu');
          if (!$menu.length) return;
          var $tieuDe = $('<div class="tc-vaitro" hidden><span class="tc-vaitro-icon"><i class="fa fa-user-tie"></i></span><div class="tc-vaitro-chu"><small>Vai trò đang dùng</small><b></b></div></div>');
          var $goiY = $('<div class="tc-goiy" hidden></div>');
          $menu.before($tieuDe);
          $menu.after($goiY);

          function capNhat() {
            // 1. "Dashboads" -> "Trang chủ"
            $menu.find('.sidebar-menu-header > span').each(function () { if ($.trim(this.textContent) === 'Dashboads') this.textContent = 'Trang chủ'; });
            // 5. tên mục dài: 1 dòng + hiện đủ khi rê chuột
            $menu.find('.sidebar-menu-header > span, .sidebar-menu-sub a').each(function () {
              var t = $.trim(this.textContent);
              if (t && this.getAttribute('title') !== t) this.setAttribute('title', t);
            });
            // 6c. tên vai trò thiếu dấu cách trước ngoặc
            $('.role-card-name').each(function () { var t = this.textContent, s = sachTen(t); if (s !== t) { this.textContent = s; this.title = s; } });
            // 3. tên vai trò đầu menu + đánh dấu thẻ
            var vt = vaiTroHienTai();
            var coMenu = $menu.find('.sidebar-menu-item').length > 1;
            if (vt && coMenu) { $tieuDe.find('b').text(tenVaiTro(vt)).attr('title', tenVaiTro(vt)); $tieuDe.prop('hidden', false); }
            else $tieuDe.prop('hidden', true);
            $('.role-card.tc-dangchon').filter(function () { return !vt || this.id !== vt.ID; }).removeClass('tc-dangchon');
            if (vt) { var c = document.getElementById(vt.ID); if (c && /\brole-card\b/.test(c.className)) $(c).addClass('tc-dangchon'); }
            // 2. gợi ý khi chưa chọn vai trò
            if (!coMenu && $('#zonedashbroad').length) {
              var gd = docGanDay().filter(function (x) { return document.getElementById(x.id); });
              var html = '<i class="fa-light fa-hand-pointer"></i>Chọn một vai trò ở bên phải để hiện menu chức năng.';
              if (gd.length) html += '<h4>Dùng gần đây</h4>' + gd.map(function (x) { return '<button type="button" data-tc-vt="' + esc(x.id) + '"><i class="fa-light fa-clock-rotate-left"></i><span>' + esc(x.ten) + '</span></button>'; }).join('');
              if ($goiY.data('h') !== html) { $goiY.html(html).data('h', html); }
              $goiY.prop('hidden', false);
            } else $goiY.prop('hidden', true);
            // 4. chữ gợi ý ô tìm kiếm đầu trang
            $('#global-search-input').attr('placeholder', dsChucNang().length ? 'Tìm chức năng hoặc vai trò...' : 'Tìm vai trò...');
          }

          var hen = null;
          function henCapNhat() { clearTimeout(hen); hen = setTimeout(capNhat, 120); }
          if (window.MutationObserver) {
            new MutationObserver(henCapNhat).observe($menu[0], { childList: true, subtree: true });
            var z = document.getElementById('main-content-wrapper');
            if (z) new MutationObserver(henCapNhat).observe(z, { childList: true, subtree: true });
          }
          setInterval(capNhat, 3000);
          capNhat();

          $(document).on('click', '.role-card.ungdung', function () { ghiGanDay(this.id, sachTen($(this).find('.role-card-name').text())); henCapNhat(); });
          $goiY.on('click', 'button[data-tc-vt]', function () { moVaiTro($(this).attr('data-tc-vt')); });

          // 4. ô tìm kiếm đầu trang tìm cả vai trò
          var $o = $('#global-search-input'), $box = $('#global-search-suggestions');
          if ($o.length && $box.length) {
            $o.on('input focus', function () {
              var kw = $.trim($o.val()); setTimeout(function () {
                if (!kw || $.trim($o.val()) !== kw) return;
                var k = boDau(kw);
                var vt = dsVaiTro().filter(function (x) { return boDau(tenVaiTro(x) + ' ' + (x.MAUNGDUNG || '')).indexOf(k) >= 0; }).slice(0, dsChucNang().length ? 4 : 12);
                var li = vt.map(function (x) { return '<li data-tc-vt="' + esc(x.ID) + '"><i class="fa-light fa-user-tie"></i><span>' + esc(tenVaiTro(x)) + '</span></li>'; }).join('');
                if (!dsChucNang().length) {
                  $box.html(li || '<li class="empty">Không tìm thấy vai trò phù hợp với "' + esc(kw) + '"</li>').addClass('show');
                } else if (li) {
                  $box.find('li.tc-nhom, li[data-tc-vt]').remove();
                  if ($box.find('li[data-id]').length === 0) $box.empty();
                  $box.append('<li class="tc-nhom">Vai trò</li>' + li).addClass('show');
                }
              }, 30);
            });
            $o.on('keydown', function (ev) {
              if (ev.key !== 'Enter' || $box.find('li[data-id]').length) return;
              var $v = $box.find('li[data-tc-vt]'); if (!$v.length) return;
              ev.preventDefault(); var $a = $v.filter('.active'); ($a.length ? $a : $v.first()).trigger('click');
            });
            $box.on('click', 'li[data-tc-vt]', function () {
              var id = $(this).attr('data-tc-vt'); $box.removeClass('show'); $o.val('');
              moVaiTro(id);
            });
          }
        });
      })();
    </script>
      <style id="loading-moi">
      /* Hộp "Đang tải dữ liệu" kiểu mới (10/12/2026): nền mờ, vòng xoay 2 màu, thanh chạy dưới, chữ phụ — chỉ CSS, không đổi markup #overlay */
      html body #overlay{z-index:100100 !important;background-color:#fff !important;background-image:linear-gradient(90deg,rgba(248,132,61,0),#f8843d,rgba(248,132,61,0)) !important;background-size:45% 3px !important;background-repeat:no-repeat !important;background-position:-60% 100%;padding:28px 40px 26px !important;min-width:270px !important;border-radius:16px !important;border:1px solid rgba(34,55,113,.08) !important;box-shadow:0 0 0 100vmax rgba(15,23,42,.16),0 24px 60px rgba(15,23,42,.25) !important;text-align:center !important;animation:lm-hien .18s ease-out,lm-thanh 1.4s ease-in-out infinite}
      html body #overlay > i{display:none !important}
      html body #overlay::before{content:"";display:block;width:46px;height:46px;margin:0 auto;border-radius:50%;background:conic-gradient(from 0deg,rgba(34,55,113,0) 0deg,rgba(34,55,113,.25) 90deg,#223771 280deg,#f8843d 360deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));animation:lm-quay .75s linear infinite}
      html body #overlay h5{margin:18px 0 0 !important;font-size:15px !important;font-weight:600 !important;color:#1e293b !important;letter-spacing:.01em}
      html body #overlay::after{content:"Vui lòng chờ trong giây lát";display:block;margin-top:4px;font-size:12.5px;color:#64748b}
      @keyframes lm-quay{to{transform:rotate(360deg)}}
      @keyframes lm-thanh{0%{background-position:-60% 100%}100%{background-position:160% 100%}}
      @keyframes lm-hien{from{opacity:0}to{opacity:1}}
      @media (prefers-reduced-motion:reduce){html body #overlay::before{animation-duration:2s}html body #overlay{animation:none}}
    </style>
</head>

  <body>
    <div id="overlay"
      style="position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); z-index:100100; display:none; background:#fff; padding:30px 55px; border-radius:12px; box-shadow:0 8px 30px rgba(0,0,0,0.15); text-align:center; min-width:220px;">
      <i class="fas fa-spinner fa-spin fa-3x text-primary" style="color:#223771;"></i>
      <h5 style="margin:18px 0 0; color:#223771; font-weight:600; font-size:15px;">Đang tải dữ liệu...</h5>
    </div>
    <div class="header fixed-top">
      <div class="top-nav">
        <div class="sidebar-bars" style="display:flex;align-items:center;gap:8px;cursor:pointer">
          <i class="fa-light fa-bars-sort"></i>
          <span style="color:#fff;font-weight:600;font-size:14px">Menu</span>
        </div>
        <div class="head-logo refeshlogo">
          <a href="#">
            <img class="logo-icon" src="logo.png" title="QTDH" />
          </a>
        </div>
        <div class="head-search-form">
          <div class="head-search-toggle">
            <i class="fal fa-search"></i>
          </div>
          <div class="head-search-box">
            <div class="form">
              <input type="text" id="global-search-input" class="search-imput" placeholder="Tìm kiếm thông tin"
                autocomplete="off" />
              <button class="search-btn">
                <i class="fal fa-search"></i>
              </button>
            </div>
            <ul id="global-search-suggestions" class="search-suggestions"></ul>
          </div>
        </div>
        <div class="main-menu">
          <ul class="list-unstyled">
            <%--<li class="item active">
              <a class="menu-link" href="index.html">
                <i class="fal fa-home"></i>
                <span>Trang chủ</span>
              </a>
              </li>
              <li class="item">
                <a class="menu-link" href="dashboard.html">
                  <span>Dashboard</span>
                </a>
              </li>
              <li class="item">
                <a class="menu-link" href="modul.html">
                  <span>Modul</span>
                </a>
              </li>
              <li class="item">
                <a class="menu-link" href="chucnang-cuaban.html">
                  <span>Chức năng của bạn</span>
                </a>
              </li>
              <li class="item">
                <a class="menu-link" href="tintuc.html">
                  <span>Tin tức</span>
                </a>
              </li>--%>
          </ul>
          <div class="menu-toggle">
            <i class="fal fa-bars"></i>
          </div>
        </div>
        <div class="account-group">
          <%--<div class="dropdown">
            <div class="item" data-bs-toggle="dropdown">
              <i class="fal fa-circle-check"></i>
              <span>3</span>
            </div>
            <ul class="dropdown-menu">
              <li><a class="dropdown-item" href="#">Action</a></li>
              <li><a class="dropdown-item" href="#">Another action</a></li>
              <li><a class="dropdown-item" href="#">Something else here</a></li>
            </ul>
        </div>
        <div class="dropdown">
          <div class="item message" data-bs-toggle="dropdown">
            <i class="fal fa-messages"></i>
            <span>3</span>
          </div>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="#">Action</a></li>
            <li><a class="dropdown-item" href="#">Another action</a></li>
            <li><a class="dropdown-item" href="#">Something else here</a></li>
          </ul>
        </div>
        --%>

        <div class="dropdown box-notify">
          <div class="item noti" id="fcm-noti-button" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="fal fa-bell"></i>
            <span id="fcm-noti-badge" class="badge rounded-pill bg-danger" style="display:none">0</span>
          </div>
          <ul class="dropdown-menu dropdown-menu-end p-0" id="fcm-noti-menu">
            <li class="dropdown-header py-2 px-3">Thông báo</li>
            <li>
              <hr class="dropdown-divider my-0">
            </li>
            <li><a class="dropdown-item py-3 text-center" href="javascript:void(0)" id="fcm-noti-empty">Chưa có thông
                báo</a></li>
          </ul>
        </div>
        <div class="dropdown box-acc-user">
          <div class="item" data-bs-toggle="dropdown">
            <img src="assets/images/avata-user.png" class="avatar" />
            <span class="hidden-xs">
              <%=fullname %>
            </span>
            <span class="hidden-xs">
              <%=fullname %>
            </span>
          </div>
          <ul class="dropdown-menu user-action">
            <li>
              <a class="dropdown-item" href="#">
                <i class="fa-light fa-user"></i>
                <span>Thông tin cá nhân</span>
              </a>
            </li>
            <li>
              <a class="dropdown-item" href="#">
                <i class="fa-light fa-gear text-green"></i>
                <span>Cài đặt</span>
              </a>
            </li>
            <li>
              <a class="dropdown-item" href="#">
                <i class="fa-light fa-browser text-red"></i>
                <span>Theme Option</span>
              </a>
            </li>
            <li>
              <a class="dropdown-item" href="Logout.aspx">
                <i class="fa-light fa-right-from-bracket"></i>
                <span>Đăng xuất</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
    </div>

    <div class="main-wrap">
      <div class="left-sidebar">
        <div class="sidebar-menu">
          <div class="accordion" id="sidebar-menu">
            <div class="sidebar-menu-item active">
              <a class="sidebar-menu-header" href="">
                <i class="fa-light fa-house-window item-icon"></i>
                <span>Dashboads</span>
              </a>
            </div>
            <!-- siderbar menu  item -->

            <!-- end siderbar menu  item -->
          </div>
        </div>
      </div>
      <div class="main-content" id="main-content-wrapper">
        <div class="dashboard-content">
          <div class="quick-action">
            <div class="welcome"><span id="welcome-greeting">Chào mừng</span>, <strong id="welcome-name">
                <%=fullname %>
              </strong>!</div>
            <div class="quick-acction-title">Danh sách vai trò</div>
            <div class="role-picker-toolbar">
              <div class="role-picker-search">
                <i class="fal fa-search"></i>
                <input type="text" id="role-search-input" placeholder="Tìm vai trò theo tên hoặc mã..."
                  autocomplete="off" />
                <button type="button" class="role-picker-clear" id="role-search-clear" aria-label="Xoá tìm kiếm">
                  <i class="fal fa-times"></i>
                </button>
              </div>
              <div class="role-picker-counter" id="role-picker-counter">0 / 0 vai trò</div>
            </div>
            <div class="role-picker-chips" id="role-picker-chips"></div>
            <div class="action-group role-picker-grid" id="zonedashbroad">
            </div>
          </div>
          <div class="for-u-today" style="display: none">
            <div class="title-main">Thông tin chung</div>
            <div class="today-group">
              <div class="item">
                <div class="card today-card today-card-1">
                  <div class="card-header">
                    <div class="title">
                      <div class="icon">
                        <i class="fa-solid fa-newspaper"></i>
                      </div>
                      <div class="feature-name text-uppercase">
                        Bản tin nội bộ trường
                      </div>
                    </div>
                    <div class="dropdown">
                      <div class="dropdow-label" data-bs-toggle="dropdown">
                        <i class="fal fa-ellipsis"></i>
                      </div>
                      <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="#">Action</a></li>
                        <li>
                          <a class="dropdown-item" href="#">Another action</a>
                        </li>
                        <li>
                          <a class="dropdown-item" href="#">Something else here</a>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div class="card-body">
                    <div class="dashboard-tinnoibo">
                      <div class="item">
                        <a href="#" class="label label-sukien">Sự kiện</a>
                        <a href="#" class="title">
                          Ngày hội việc làm 2025 sẽ tổ chức tại sàn A-15/06
                        </a>
                      </div>
                      <div class="item">
                        <a href="#" class="label label-thongbao">Thông báo</a>
                        <a href="#" class="title">
                          Thay đổi thời khóa biểu học kỳ hè ( Khóa CNTT)
                        </a>
                      </div>
                      <div class="item">
                        <a href="#" class="label label-tingiangvien">Tin giảng viên</a>
                        <a href="#" class="title">
                          PGS,TS nguyễn Văn B nhận giải thưởng KHCN cấp bộ
                        </a>
                      </div>
                    </div>
                  </div>
                  <div class="card-footer">
                    <div class="line-1 bg-f1"></div>
                    <a href="#" class="view-all">Xem tất cả</a>
                  </div>
                </div>
              </div>
              <div class="item">
                <div class="card today-card today-card-2">
                  <div class="card-header">
                    <div class="title">
                      <div class="icon">
                        <i class="fas fa-users-gear"></i>
                      </div>
                      <div class="feature-name">NHÂN SỰ QUẢN LÝ</div>
                    </div>
                    <div class="dropdown">
                      <div class="dropdow-label" data-bs-toggle="dropdown">
                        <i class="fal fa-ellipsis"></i>
                      </div>
                      <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="#">Action</a></li>
                        <li>
                          <a class="dropdown-item" href="#">Another action</a>
                        </li>
                        <li>
                          <a class="dropdown-item" href="#">Something else here</a>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div class="card-body">
                    <div class="dashboard-nhansuquanly">
                      <div class="item">
                        <div class="left">
                          <div class="avatar">
                            <img src="assets/images/avatar.jpg" />
                          </div>
                          <div class="meta">
                            <a href="#" class="name" title="Nguyễn Thị Bích">Nguyễn Thị Bích</a>
                            <a href="#" class="link" title="b,nguyen@uviv.edu"><i class="fa-light fa-envelope-open"></i>
                              <span>b.nguyen@univ.edu</span>
                            </a>
                            <a href="tel:0123456789" class="link" title="0123456789"><i class="fa-light fa-phone"></i>
                              <span>0123456789</span>
                            </a>
                          </div>
                        </div>
                        <div class="right">
                          <div>
                            <div class="link" title="Khoa CNTT">
                              <i class="fa-light fa-chalkboard-user"></i>
                              <span>Khoa CNTT</span>
                            </div>
                            <div class="link" title="Ten VT">
                              <i class="fa-light fa-screen-users"></i>
                              <span>Tên VT</span>
                            </div>
                            <a href="#" class="link" title="Giao việc">
                              <i class="fa-light fa-briefcase"></i>
                              <span>Giao việc</span>
                            </a>
                          </div>
                          <button class="btn-detail">
                            <i class="fa-light fa-chevron-right"></i>
                          </button>
                        </div>
                      </div>
                      <div class="item">
                        <div class="left">
                          <div class="avatar">
                            <img src="assets/images/avatar.jpg" />
                          </div>
                          <div class="meta">
                            <a href="#" class="name" title="Nguyễn Thị Bích">Nguyễn Thị Bích</a>
                            <a href="#" class="link" title="b,nguyen@uviv.edu"><i class="fa-light fa-envelope-open"></i>
                              <span>b.nguyen@univ.edu</span>
                            </a>
                            <a href="tel:0123456789" class="link" title="0123456789"><i class="fa-light fa-phone"></i>
                              <span>0123456789</span>
                            </a>
                          </div>
                        </div>
                        <div class="right">
                          <div>
                            <div class="link" title="Khoa CNTT">
                              <i class="fa-light fa-chalkboard-user"></i>
                              <span>Khoa CNTT</span>
                            </div>
                            <div class="link" title="Ten VT">
                              <i class="fa-light fa-screen-users"></i>
                              <span>Tên VT</span>
                            </div>
                            <a href="#" class="link" title="Giao việc">
                              <i class="fa-light fa-briefcase"></i>
                              <span>Giao việc</span>
                            </a>
                          </div>
                          <button class="btn-detail">
                            <i class="fa-light fa-chevron-right"></i>
                          </button>
                        </div>
                      </div>
                      <div class="item">
                        <div class="left">
                          <div class="avatar">
                            <img src="assets/images/avatar.jpg" />
                          </div>
                          <div class="meta">
                            <a href="#" class="name" title="Nguyễn Thị Bích">Nguyễn Thị Bích</a>
                            <a href="#" class="link" title="b,nguyen@uviv.edu"><i class="fa-light fa-envelope-open"></i>
                              <span>b.nguyen@univ.edu</span>
                            </a>
                            <a href="tel:0123456789" class="link" title="0123456789"><i class="fa-light fa-phone"></i>
                              <span>0123456789</span>
                            </a>
                          </div>
                        </div>
                        <div class="right">
                          <div>
                            <div class="link" title="Khoa CNTT">
                              <i class="fa-light fa-chalkboard-user"></i>
                              <span>Khoa CNTT</span>
                            </div>
                            <div class="link" title="Ten VT">
                              <i class="fa-light fa-screen-users"></i>
                              <span>Tên VT</span>
                            </div>
                            <a href="#" class="link" title="Giao việc">
                              <i class="fa-light fa-briefcase"></i>
                              <span>Giao việc</span>
                            </a>
                          </div>
                          <button class="btn-detail">
                            <i class="fa-light fa-chevron-right"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="card-footer">
                    <div class="line-1 bg-f1"></div>
                    <a href="#" class="view-all">Xem tất cả</a>
                  </div>
                </div>
              </div>
              <!--  -->
            </div>
          </div>
        </div>
      </div>

      <script type="text/javascript">AXYZCLRVN = () => "<%= lblXYZCLRVN %>"</script>

      <div id="alert"></div>
    </div>
  </body>


  <script src="assets/js/bootstrap.bundle.min.js "></script>
  <script src="assets/js/jquery-2.2.0.min.js" type="text/javascript"></script>
  <script src="assets/js/jquery-ui.min.js" type="text/javascript"></script>
  <script src="assets/js/select2.min.js"></script>
  <script type="text/javascript">
      // [SELECT2-DROPDOWN-PARENT] Force mọi Select2 append dropdown vào <body>,
      // tránh bị clip bởi container cha có overflow hoặc positioning issues.
      // Set default NGAY khi library load, trước khi module JS gọi .select2().
      (function () {
        if (typeof $ !== 'undefined' && $.fn && $.fn.select2 && $.fn.select2.defaults) {
          try { $.fn.select2.defaults.set('dropdownParent', $(document.body)); } catch (e) { }
        }
      })();
  </script>
  <script src="assets/js/swiper-bundle.min.js"></script>
  <script src="assets/js/slick.js"></script>
  <script src="assets/js/tab.js"></script>
  <script src="assets/js/crypto-js.js?v=32"></script>
  <script src="assets/pagination/jquery.simplePagination.min.js?v=<%= Guid.NewGuid().ToString() %>"></script>
  <script src="assets/js/masonry.pkgd.min.js"></script>
  <script src="assets/js/custom.js"></script>
  <!-- <script src="assets/js/customs.js"></script> -->
  <script src="assets/js/cleave.min.js"></script>

  <!-- Firebase Web Push (FCM) -->
  <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js"></script>
  <script
    type="text/javascript">window.FCM_VAPID_KEY = "BAaMGqYzL8EbC8cBXgEPwzgTwtF-4fTJ2x7XyusAxZuEyrCGKpIuij6VanSwjLQWRetpgpM32y98zlUZo-ZVuEE";</script>
  <script src="assets/js/fcm-notify.js?v=<%= Guid.NewGuid().ToString() %>"></script>
  <script type="text/javascript" src="App_Themes/Plugins/jstree/dist/jstree.min.js"></script><!--Plugin jstree-->

  <script type="text/javascript" src="Core/constant.js?v=<%= Guid.NewGuid().ToString() %>"></script> <!--CORE JS-->
  <script type="text/javascript" src="Core/systemroot.js?v=<%= Guid.NewGuid().ToString() %>"></script> <!--CORE JS-->
  <script type="text/javascript" src="Core/util.js?v=<%= Guid.NewGuid().ToString() %>"></script> <!--CORE JS-->
  <script type="text/javascript" src="Core/systemextend.js?v=<%= Guid.NewGuid().ToString() %>"></script><!--CORE JS-->
  <script type="text/javascript" src="Config.js?v=<%= Guid.NewGuid().ToString() %>"></script>
  <script src="<%= Apis.CommonV1.Base.AppSetting.GetString("RootPathUpload")%>/Core/uploadfile.js?v=1.0.0.13"></script><!--CORE JS-->
  <script src="<%= Apis.CommonV1.Base.AppSetting.GetString("RootPathUpload")%>/Core/uploadavatar.js?v=1.0.0.13"></script><!--CORE JS-->
  <%--<script async type="text/javascript" src="https://api-apis.com/socket.io/socket.io.js"></script><!--CORE JS-->--%>
    <%--<script src="Scripts/MathJax/es5/tex-mml-chtml.js"></script>--%>

  <%-- Chatbot hỗ trợ — chỉ bật cho CMC: AppSetting DONVI == CMC hoặc tên miền *.cmcu.edu.vn --%>
  <% if (Apis.CommonV1.Base.AppSetting.GetString("DONVI") == "CMC" || Request.Url.Host.EndsWith("cmcu.edu.vn", StringComparison.OrdinalIgnoreCase)) { %>
  <script src="https://cmcu.edu.vn/wp-content/uploads/js-host/chatbot-iu.js"></script>
  <script>
    window.Chatbot.init({
      chatflowid: "widget-1768376656952-rrbpia",
      apiHost: "https://api-wa.cmcu.edu.vn",
      provider: "openai-stream"
    });
  </script>
  <% } %>

      <script type="text/javascript">

        var edu = window.edu || {};
        window.edu = edu;
        edu['system'] = new systemroot();
        edu['extend'] = new systemextend();
        edu['constant'] = new constant();
        edu['util'] = new util();
        $(document).ready(function () {
          edu.system.startApp();
          edu.extend.init();
          edu.constant.init();

          try {

            if (edu.fcm && typeof edu.fcm.init === 'function') {
              edu.fcm.init();
            }
          } catch (e) {
          }

          initHashDeepLink();
          initGlobalSearch();
          initRolePicker();
          initTimeGreeting();
        });

        // Chào theo giờ VN (UTC+7): sáng / trưa / chiều / tối / khuya
        function initTimeGreeting() {
          var $g = $('#welcome-greeting');
          if (!$g.length) return;
          var h = (new Date().getUTCHours() + 7) % 24;
          var text;
          if (h >= 5 && h < 11) text = 'Chào buổi sáng';
          else if (h >= 11 && h < 13) text = 'Chào buổi trưa';
          else if (h >= 13 && h < 18) text = 'Chào buổi chiều';
          else if (h >= 18 && h < 22) text = 'Chào buổi tối';
          else text = 'Chào buổi khuya';
          $g.text(text);
        }

        // Hash deep-link: mở URL dạng index.aspx#<duongdanhienthi> đúng màn hình khi đã đăng nhập.
        // 2 giai đoạn: (1) nếu đang ở trang chọn vai trò, tra hash -> ứng dụng (role) -> auto
        // setUngDung; (2) sau khi dtChucNang load xong, override strChucNang_Id để mở đúng màn.
        // Không đụng Core/systemroot.js.
        function initHashDeepLink() {
          var sys = edu.system;
          if (!sys) return;

          function normalizeHash() {
            var raw = (window.location.hash || '').replace(/^#/, '');
            try { raw = decodeURIComponent(raw); } catch (e) { }
            return raw;
          }
          function matchByHash(list, key) {
            if (!key || !list || !list.length) return null;
            return list.find(function (e) {
              if (!e) return false;
              var d = (e.DUONGDANHIENTHI || '').replace(/^#/, '');
              return d === key;
            }) || null;
          }

          // (2) Patch menu render: hash thắng sessionStorage khi chọn màn mặc định.
          if (!sys.__hashDeepLinkPatched) {
            sys.__hashDeepLinkPatched = true;
            var _origGenMenu = sys.genHTML_MenuVertical;
            if (typeof _origGenMenu === 'function') {
              sys.genHTML_MenuVertical = function (data) {
                var key = normalizeHash();
                var obj = matchByHash(data, key);
                if (obj) {
                  sys.strChucNang_Id = obj.ID;
                  try { sessionStorage.setItem('strChucNang_Id', obj.ID); } catch (e) { }
                }
                return _origGenMenu.call(this, data);
              };
            }
          }

          // (1) [2026-12-07] Bo tra hash -> ung dung o trang chon vai tro (khong goi CMS_ChucNang/LayDanhSach nua).
          //     Hash van mo dung man o buoc (2) sau khi nguoi dung chon ung dung va menu tai xong.

          // Nút/link dạng a[href="#"] trong các module (vd "Xem thông tin" ở Đăng ký công nhận
          // điểm) khi click sẽ đổi URL hash về rỗng -> listener hashchange bên dưới hiểu nhầm là
          // "back về state không hash" -> reset dashboard / location.reload() -> văng về trang chủ
          // (đang thủ vai thì mất luôn vai). Chặn default ở capture phase để hash không đổi;
          // handler click của module vẫn chạy bình thường.
          document.addEventListener('click', function (e) {
            var t = e.target;
            var a = t && t.closest ? t.closest('a') : null;
            if (!a) return;
            var href = a.getAttribute('href');
            if (href === '#' || href === '') e.preventDefault();
          }, true);

          // (3) Đổi hash khi đã trong app -> mở màn tương ứng.
          window.addEventListener('hashchange', function () {
            var key = normalizeHash();
            if (!key) {
              // Back về state không hash (vd browser back từ deep-link) -> reset về dashboard
              // của app đang chọn. Clear strChucNang_Id để triggerChucNang_Id fallback #dashboard.
              if (sys.strChucNang_Id) {
                try { sessionStorage.removeItem('strChucNang_Id'); } catch (e) { }
                sys.strChucNang_Id = '';
                var dash = (sys.dtChucNang || []).find(function (e) {
                  return e && e.DUONGDANHIENTHI === '#dashboard';
                });
                if (dash) {
                  try {
                    sys.initMain(dash.DUONGDANHIENTHI, dash.DUONGDANFILE, dash.ID);
                  } catch (e) { location.reload(); }
                } else {
                  location.reload();
                }
              }
              return;
            }
            var obj = matchByHash(sys.dtChucNang, key);
            if (!obj) return;
            if (sys.strChucNang_Id === obj.ID) return;
            try {
              sys.initMain(obj.DUONGDANHIENTHI, obj.DUONGDANFILE, obj.ID);
            } catch (e) { console.error('[deep-link] initMain error:', e); }
          });
        }

        function initGlobalSearch() {
          var $input = $('#global-search-input');
          var $box = $('#global-search-suggestions');
          if (!$input.length) return;

          var _allScreens = [];
          var _allScreensRaw = [];
          var _allApps = [];
          var _loading = false;

          function removeDiacritics(s) {
            return (s || '').toString().toLowerCase()
              .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
              .replace(/đ/g, 'd').replace(/Đ/g, 'd');
          }

          function loadAllApps() {
            if (_allApps.length) return;
            
          }

          function loadAllScreens(cb) {
            if (_loading) return;
            if (_allScreens.length) { cb && cb(); return; }
            _loading = true;
            
          }

          function resolveAppCode(obj) {
            if (obj.MAUNGDUNG) return obj.MAUNGDUNG;
            if (obj.MA_UNGDUNG) return obj.MA_UNGDUNG;
            var appId = obj.CHUNG_UNGDUNG_ID || obj.UNGDUNG_ID;
            if (appId && _allApps.length) {
              var app = _allApps.find(function (a) { return a.ID === appId; });
              if (app) return app.MAUNGDUNG || app.MA_UNGDUNG || app.MA || app.TENUNGDUNG;
            }
            var sysMatch = ((edu.system.dtChucNang) || []).find(function (e) { return e.ID === obj.ID; });
            if (sysMatch && sysMatch.MAUNGDUNG) return sysMatch.MAUNGDUNG;
            return null;
          }

          function getRaw() {
            if (_allScreens.length) return _allScreens;
            return ((edu && edu.system && edu.system.dtChucNang) || [])
              .filter(function (e) { return e && e.DUONGDANFILE; });
          }
          function getList() { return getRaw(); }

          function render(items, keyword) {
            if (!getRaw().length) {
              $box.html('<li class="empty">Đang tải danh sách màn hình, vui lòng thử lại sau giây lát...</li>').addClass('show');
              return;
            }
            if (!items.length) {
              $box.html('<li class="empty">Không tìm thấy màn hình phù hợp với "' + (keyword || '') + '"</li>').addClass('show');
              return;
            }
            var all = getList();
            var html = items.map(function (it) {
              var parent = all.find(function (x) { return x.ID === it.CHUCNANGCHA_ID; });
              var icon = it.TENANH && it.TENANH.indexOf('fa') === 0 ? it.TENANH : 'fal fa-file';
              return '<li data-id="' + it.ID + '" data-href="' + (it.DUONGDANHIENTHI || '#') + '" data-file="' + (it.DUONGDANFILE || '') + '">' +
                '<i class="' + icon + '"></i>' +
                '<span>' + highlight(it.TENCHUCNANG, keyword) + '</span>' +
                (parent ? '<span class="parent">' + parent.TENCHUCNANG + '</span>' : '') +
                '</li>';
            }).join('');
            $box.html(html).addClass('show');
          }

          function highlight(text, kw) {
            if (!kw) return text;
            var t = text || '';
            var normT = removeDiacritics(t);
            var normKw = removeDiacritics(kw);
            var idx = normT.indexOf(normKw);
            if (idx < 0) return t;
            return t.substring(0, idx) + '<mark>' + t.substring(idx, idx + kw.length) + '</mark>' + t.substring(idx + kw.length);
          }

          function search(kw) {
            var list = getList();
            var nKw = removeDiacritics(kw);
            if (!nKw) { $box.removeClass('show').empty(); return; }
            if (!list.length) {
              render([], kw);
              loadAllScreens(function () {
                if ($input.val().trim() === kw) search(kw);
              });
              return;
            }
            var matches = list.filter(function (e) {
              return removeDiacritics(e.TENCHUCNANG).indexOf(nKw) >= 0
                || removeDiacritics(e.MACHUCNANG).indexOf(nKw) >= 0;
            }).slice(0, 15);
            render(matches, kw);
          }

          loadAllScreens();
          loadAllApps();

          $input.on('input', function () { search($(this).val().trim()); });
          $input.on('focus', function () {
            loadAllScreens();
            var v = $(this).val().trim();
            if (v) search(v);
          });

          $input.on('keydown', function (ev) {
            var $items = $box.find('li[data-id]');
            if (!$items.length) return;
            var idx = $items.index($items.filter('.active'));
            if (ev.key === 'ArrowDown') {
              ev.preventDefault();
              idx = (idx + 1) % $items.length;
              $items.removeClass('active').eq(idx).addClass('active')[0].scrollIntoView({ block: 'nearest' });
            } else if (ev.key === 'ArrowUp') {
              ev.preventDefault();
              idx = idx <= 0 ? $items.length - 1 : idx - 1;
              $items.removeClass('active').eq(idx).addClass('active')[0].scrollIntoView({ block: 'nearest' });
            } else if (ev.key === 'Enter') {
              ev.preventDefault();
              var $chosen = idx >= 0 ? $items.eq(idx) : $items.first();
              $chosen.trigger('click');
            } else if (ev.key === 'Escape') {
              $box.removeClass('show');
            }
          });

          $box.on('click', 'li[data-id]', function () {
            var id = $(this).data('id');
            $box.removeClass('show');
            $input.val('');
            var obj = _allScreens.find(function (e) { return e.ID === id; });
            if (!obj) return;
            console.log('[global-search] click obj:', obj);
            try {
              var sys = edu.system;
              var appCode = resolveAppCode(obj);
              if (!appCode) {
                console.warn('[global-search] cannot resolve appCode for obj', obj, 'apps:', _allApps);
                edu.system.alert && edu.system.alert('Không xác định được ứng dụng cho chức năng này.', 'w');
                return;
              }
              var objFull = Object.assign({}, obj, { MAUNGDUNG: appCode });
              sys.dtChucNang = sys.dtChucNang || [];

              function upsert(item) {
                if (!item) return;
                var i = sys.dtChucNang.findIndex(function (e) { return e.ID === item.ID; });
                if (i < 0) sys.dtChucNang.push(item); else sys.dtChucNang[i] = item;
              }

              var parent = obj.CHUCNANGCHA_ID
                ? _allScreensRaw.find(function (e) { return e.ID === obj.CHUCNANGCHA_ID; })
                : null;
              var grandparent = parent && parent.CHUCNANGCHA_ID
                ? _allScreensRaw.find(function (e) { return e.ID === parent.CHUCNANGCHA_ID; })
                : null;
              upsert(grandparent);
              upsert(parent);
              upsert(objFull);

              sys.strChucNang_Id = obj.ID;
              sys.appCode = appCode;
              if (obj.TENFILEDINHKEM) sys.rootPathReport = obj.TENFILEDINHKEM;
              sessionStorage.setItem('strChucNang_Id', obj.ID);

              var _origInitMain = sys.initMain;
              sys.initMain = function () { };
              try {
                if (typeof sys.genHTML_MenuVertical === 'function') {
                  sys.genHTML_MenuVertical(sys.dtChucNang);
                }
              } finally {
                sys.initMain = _origInitMain;
              }

              $('#sidebar-menu .active').removeClass('active');
              var $menuItem = $('#chucnang' + obj.ID);
              if ($menuItem.length) {
                if (objFull.CHUCNANGCHA_ID) {
                  $menuItem.addClass('active');
                  var $parent = $('#chucnang' + objFull.CHUCNANGCHA_ID);
                  $parent.removeClass('collapsed').parent().addClass('active');
                  $('#collapse' + objFull.CHUCNANGCHA_ID).addClass('show');
                } else {
                  $menuItem.parent().addClass('active');
                }
              }

              if (obj.DUONGDANHIENTHI) {
                try { window.location.hash = obj.DUONGDANHIENTHI.replace(/^#/, ''); } catch (e) { }
              }
              if (typeof sys.loadFunctionPath === 'function') {
                sys.loadFunctionPath(obj.DUONGDANFILE);
              }
            } catch (e) { console.error('[global-search] click error:', e); }
          });

          $(document).on('click', function (ev) {
            if (!$(ev.target).closest('.head-search-box').length) {
              $box.removeClass('show');
            }
          });

          $('.search-btn').on('click', function (ev) {
            ev.preventDefault();
            search($input.val().trim());
            $input.focus();
          });
        }

        // ─── Role picker: render tile chọn vai trò theo tone nhóm + search + filter chip.
        // Nguồn dữ liệu: edu.system.dtUngDung (systemroot.js:checkChucNang nạp async).
        // Giữ class .ungdung + id=ROLE_ID để delegate click trong systemroot.js:190 vẫn chạy.
        function initRolePicker() {
          var $grid = $('#zonedashbroad');
          if (!$grid.length) return;
          var $counter = $('#role-picker-counter');
          var $chips = $('#role-picker-chips');
          var $input = $('#role-search-input');
          var $clear = $('#role-search-clear');

          // ════════════════════════════════════════════════════════════════════════
          // CẤU HÌNH NHÓM VAI TRÒ — CHỈNH TẠI ĐÂY
          // Chia theo Điều 2 "Biên bản thỏa thuận hợp tác EAUT-APIS" (13/03/2026):
          // 6 nhóm phân hệ của biên bản + 3 nhóm phụ (Nhân sự, Quản trị hệ thống, Khác).
          //
          //  Thứ tự ưu tiên khi xếp 1 vai trò vào nhóm (cao → thấp):
          //  1) Thẻ [nhom:mã] trong MOTA : admin chọn ở trang CMS "Cấu hình nhóm vai trò". Lưu ở DB nên toàn hệ
          //                            thống cùng thấy; thắng cả ROLE_GROUP + RULES bên dưới.
          //  2) ROLE_GROUP           : "Tên vai trò" -> mã nhóm (mặc định khi chưa có thẻ ở MOTA). 1 dòng / 1 vai trò.
          //                            Muốn chuyển vai trò sang nhóm khác: chỉ đổi mã nhóm cuối dòng.
          //                            Tên gõ đúng như hiển thị trên thẻ (không phân biệt hoa/thường/dấu).
          //  3) RULES                : luật DỰ PHÒNG theo TỪ KHÓA trong tên (dành cho vai trò mới chưa
          //                            có ở ROLE_GROUP) + chọn icon. Khớp từ trên xuống, luật đầu tiên thắng.
          //  Còn lại → nhóm "Khác".
          //  GROUPS + GROUP_ORDER: danh sách nhóm CÓ SẴN (tên, màu, thứ tự) — luôn dùng làm dự phòng. Danh mục dữ liệu
          //  "nhomvaitro" (CMS) ghi đè TÊN nhóm và thêm nhóm MỚI (xem NHOM_DM_MA bên dưới); mã có sẵn nên giữ nguyên.
          //
          //  Xem bảng "vai trò -> nhóm" hiện tại: mở F12 > Console, gõ  rolePickerDump()
          // ════════════════════════════════════════════════════════════════════════
          var GROUPS = {
            // Bảng màu: 8 màu nhóm cách xa nhau trên vòng màu (hồng / tím / tím hồng / cam / xanh lá / xanh dương / xanh lơ / xanh olive)
            // để nhận ra nhóm ngay khi lướt; "Khác" để xám. Màu nhóm do admin thêm ở danh mục lấy từ NEW_GROUP_COLORS.
            tuyensinh: { label: 'Quản lý tuyển sinh và sinh viên', bg: '#fce7f3', fg: '#be185d', chipBg: '#fdf2f8', chipFg: '#be185d' },
            daotao: { label: 'Quản lý đào tạo', bg: '#ede9fe', fg: '#6d28d9', chipBg: '#f5f3ff', chipFg: '#6d28d9' },
            khaothi: { label: 'Quản lý khảo thí', bg: '#ffedd5', fg: '#c2410c', chipBg: '#fff7ed', chipFg: '#c2410c' },
            taichinh: { label: 'Quản lý tài chính và học phí', bg: '#dcfce7', fg: '#15803d', chipBg: '#f0fdf4', chipFg: '#15803d' },
            cong: { label: 'Hệ thống cổng thông tin', bg: '#dbeafe', fg: '#1d4ed8', chipBg: '#eff6ff', chipFg: '#1d4ed8' },
            mobile: { label: 'Ứng dụng di động', bg: '#cffafe', fg: '#0e7490', chipBg: '#ecfeff', chipFg: '#0e7490' },
            nhansu: { label: 'Nhân sự', bg: '#fae8ff', fg: '#a21caf', chipBg: '#fdf4ff', chipFg: '#a21caf' },
            quantri: { label: 'Quản trị hệ thống', bg: '#ecfccb', fg: '#4d7c0f', chipBg: '#f7fee7', chipFg: '#4d7c0f' },
            khac: { label: 'Khác', bg: '#f3f4f6', fg: '#6b7280', chipBg: '#f9fafb', chipFg: '#6b7280' }
          };
          var GROUP_ORDER = ['tuyensinh', 'daotao', 'khaothi', 'taichinh', 'cong', 'mobile', 'nhansu', 'quantri', 'khac'];

          // Mã nhóm hợp lệ: tuyensinh | daotao | khaothi | taichinh | cong | mobile | nhansu | quantri | khac
          var ROLE_GROUP = {
            // 1. Quản lý tuyển sinh và sinh viên (tuyển sinh - nhập học, hồ sơ SV, học bổng, biến động SV, chuyên cần)
            'Quản lý Tuyển Sinh': 'tuyensinh',
            'Tạo kế hoạch tuyển sinh': 'tuyensinh',
            'Tạo kế hoạch nhập học': 'tuyensinh',
            'Thu hồ sơ nhập học': 'tuyensinh',
            'Nhập học': 'tuyensinh',
            'Thống kê nhập học': 'tuyensinh',
            'Sinh viên': 'tuyensinh',
            'Quản lý quyết định người học': 'tuyensinh',
            'Chuyên cần': 'tuyensinh',
            'Xét học bổng': 'tuyensinh',
            'Điểm rèn luyện': 'tuyensinh',
            'Ký túc xá': 'tuyensinh',

            // 2. Quản lý đào tạo (CTĐT, kế hoạch đào tạo, đăng ký học phần, học vụ, tốt nghiệp)
            'Kế hoạch chương trình': 'daotao',
            'Tra cứu chương trình đào tạo': 'daotao',
            'Chốt số lượng lớp đặc thù': 'daotao',
            'Đăng ký học': 'daotao',
            'Học lại Thi Lại': 'daotao',
            'Xử lý học vụ': 'daotao',
            'Xét tốt nghiệp': 'daotao',
            'In VBC-CC': 'daotao',
            'Luận Văn, Luận Án': 'daotao',
            'Nghiên cứu khoa học': 'daotao',

            // 3. Quản lý khảo thí (tổ chức thi, xếp lịch thi, điểm và kết quả học tập)
            'Quản lý thi trắc nghiệm': 'khaothi',
            'Thi phách': 'khaothi',
            'Quản lý điểm': 'khaothi',
            'Thống kê tiến độ nhập điểm': 'khaothi',
            'Đăng ký thi lại': 'khaothi',

            // 4. Quản lý tài chính và học phí (thu học phí, các khoản phí đào tạo)
            'Tài chính': 'taichinh',
            'Tài chính - tra cứu kết quả đăng ký học': 'taichinh',
            'Tạo các mức phí nhập học': 'taichinh',

            // 5. Hệ thống cổng thông tin (cổng SV / GV / cán bộ, dashboard)
            'Cổng cán bộ': 'cong',
            'Cổng cán bộ(admin)': 'cong',
            'Cổng sinh viên - thủ vai': 'cong',
            'Cổng thông tin khảo sát': 'cong',
            'Dashboard': 'cong',

            // 6. Ứng dụng di động
            'App Sinh viên': 'mobile',

            // Nhóm phụ (ngoài 6 nhóm của biên bản)
            'Nhân sự': 'nhansu',
            'Nhân sự 2026': 'nhansu',
            'Thống kê giờ giảng': 'nhansu'
          };

          function stripDiacritics(s) {
            return (s || '').toString().toLowerCase()
              .normalize('NFD').replace(/[̀-ͯ]/g, '')
              .replace(/đ/g, 'd').replace(/Đ/g, 'd');
          }
          function normName(s) {
            return stripDiacritics(s).replace(/\s+/g, ' ').trim();
          }
          // Chuẩn hóa khóa 1 lần để tra nhanh (không phân biệt hoa/thường/dấu/khoảng trắng thừa).
          var ROLE_GROUP_N = {};
          Object.keys(ROLE_GROUP).forEach(function (k) { ROLE_GROUP_N[normName(k)] = ROLE_GROUP[k]; });

          // Luật DỰ PHÒNG theo TÊN vai trò (đã bỏ dấu) — chỉ dùng khi tên chưa có trong ROLE_GROUP,
          // và để chọn icon. Luật cụ thể đặt trước luật chung (vd 'cong can bo(admin)' trước
          // 'cong can bo'; 'hoc lai' trước 'thi lai'). Duyệt tuần tự, hit đầu tiên thắng.
          var RULES = [
            // Ưu tiên đặc biệt (tránh bị luật chung bên dưới nuốt mất)
            { kw: 'phan quyen nhap diem', group: 'quantri', icon: 'fa-user-lock' },
            { kw: 'phan quyen', group: 'quantri', icon: 'fa-shield-halved' },
            { kw: 'quan ly doi tuong chinh sach', group: 'taichinh', icon: 'fa-users-gear' },
            { kw: 'tra cuu ket qua dang ky', group: 'taichinh', icon: 'fa-receipt' },
            { kw: 'tra cuu chuong trinh', group: 'daotao', icon: 'fa-magnifying-glass' },
            { kw: 'muc phi', group: 'taichinh', icon: 'fa-money-bill' },
            { kw: 'hoc lai', group: 'daotao', icon: 'fa-rotate-right' },

            // 6. Ứng dụng di động
            { kw: 'app sinh vien', group: 'mobile', icon: 'fa-mobile-screen' },
            { kw: 'di dong', group: 'mobile', icon: 'fa-mobile-screen' },
            { kw: 'mobile', group: 'mobile', icon: 'fa-mobile-screen' },

            // 5. Hệ thống cổng thông tin
            { kw: 'cong can bo(admin)', group: 'cong', icon: 'fa-user-shield' },
            { kw: 'cong can bo', group: 'cong', icon: 'fa-briefcase' },
            { kw: 'cong sinh vien', group: 'cong', icon: 'fa-circle-user' },
            { kw: 'cong giang vien', group: 'cong', icon: 'fa-circle-user' },
            { kw: 'cong thong tin', group: 'cong', icon: 'fa-globe' },
            { kw: 'dashboard', group: 'cong', icon: 'fa-gauge-high' },

            // 3. Quản lý khảo thí
            { kw: 'dang ky thi', group: 'khaothi', icon: 'fa-clipboard-list' },
            { kw: 'thi trac nghiem', group: 'khaothi', icon: 'fa-list-check' },
            { kw: 'thi phach', group: 'khaothi', icon: 'fa-hashtag' },
            { kw: 'lich thi', group: 'khaothi', icon: 'fa-calendar-days' },
            { kw: 'to chuc thi', group: 'khaothi', icon: 'fa-clipboard-list' },
            { kw: 'khao thi', group: 'khaothi', icon: 'fa-clipboard-list' },
            { kw: 'quan ly diem', group: 'khaothi', icon: 'fa-pen-to-square' },
            { kw: 'tien do nhap diem', group: 'khaothi', icon: 'fa-chart-line' },
            { kw: 'nhap diem', group: 'khaothi', icon: 'fa-pen-to-square' },
            { kw: 'thi lai', group: 'khaothi', icon: 'fa-rotate-right' },

            // 1. Quản lý tuyển sinh và sinh viên
            { kw: 'ke hoach nhap hoc', group: 'tuyensinh', icon: 'fa-calendar-plus' },
            { kw: 'ke hoach tuyen sinh', group: 'tuyensinh', icon: 'fa-calendar-days' },
            { kw: 'tuyen sinh', group: 'tuyensinh', icon: 'fa-graduation-cap' },
            { kw: 'thong ke nhap hoc', group: 'tuyensinh', icon: 'fa-chart-column' },
            { kw: 'ho so nhap hoc', group: 'tuyensinh', icon: 'fa-folder-open' },
            { kw: 'nhap hoc', group: 'tuyensinh', icon: 'fa-user-plus' },
            { kw: 'ho so sinh vien', group: 'tuyensinh', icon: 'fa-id-card' },
            { kw: 'bien dong', group: 'tuyensinh', icon: 'fa-right-left' },
            { kw: 'quyet dinh nguoi hoc', group: 'tuyensinh', icon: 'fa-file-signature' },
            { kw: 'chuyen can', group: 'tuyensinh', icon: 'fa-calendar-check' },
            { kw: 'hoc bong', group: 'tuyensinh', icon: 'fa-award' },
            { kw: 'ren luyen', group: 'tuyensinh', icon: 'fa-star' },
            { kw: 'ky tuc xa', group: 'tuyensinh', icon: 'fa-building' },
            { kw: 'danh hieu', group: 'tuyensinh', icon: 'fa-trophy' },
            { kw: 'khen thuong', group: 'tuyensinh', icon: 'fa-trophy' },
            { kw: 'sinh vien', group: 'tuyensinh', icon: 'fa-user-graduate' },

            // 2. Quản lý đào tạo
            { kw: 'ke hoach chuong trinh', group: 'daotao', icon: 'fa-calendar' },
            { kw: 'chuong trinh dao tao', group: 'daotao', icon: 'fa-book-open' },
            { kw: 'chuong trinh', group: 'daotao', icon: 'fa-book-open' },
            { kw: 'thoi khoa bieu', group: 'daotao', icon: 'fa-calendar-days' },
            { kw: 'lich giang', group: 'daotao', icon: 'fa-calendar-days' },
            { kw: 'dang ky hoc', group: 'daotao', icon: 'fa-pen-line' },
            { kw: 'xu ly hoc vu', group: 'daotao', icon: 'fa-triangle-exclamation' },
            { kw: 'hoc vu', group: 'daotao', icon: 'fa-triangle-exclamation' },
            { kw: 'tot nghiep', group: 'daotao', icon: 'fa-circle-check' },
            { kw: 'vbc', group: 'daotao', icon: 'fa-certificate' },
            { kw: 'chung chi', group: 'daotao', icon: 'fa-certificate' },
            { kw: 'bang cap', group: 'daotao', icon: 'fa-certificate' },
            { kw: 'chot so luong', group: 'daotao', icon: 'fa-clipboard-check' },
            { kw: 'luan van', group: 'daotao', icon: 'fa-scroll' },
            { kw: 'luan an', group: 'daotao', icon: 'fa-scroll' },
            { kw: 'nghien cuu khoa hoc', group: 'daotao', icon: 'fa-flask' },
            { kw: 'nckh', group: 'daotao', icon: 'fa-flask' },

            // 4. Quản lý tài chính và học phí
            { kw: 'hoc phi', group: 'taichinh', icon: 'fa-wallet' },
            { kw: 'tai chinh', group: 'taichinh', icon: 'fa-wallet' },
            { kw: 'thu phi', group: 'taichinh', icon: 'fa-money-bill' },
            { kw: 'thanh toan', group: 'taichinh', icon: 'fa-credit-card' },
            { kw: 'ke toan', group: 'taichinh', icon: 'fa-calculator' },
            { kw: 'mien giam', group: 'taichinh', icon: 'fa-percent' },

            // Nhân sự
            { kw: 'nhan su 2026', group: 'nhansu', icon: 'fa-id-badge' },
            { kw: 'nhan su', group: 'nhansu', icon: 'fa-users' },
            { kw: 'gio giang', group: 'nhansu', icon: 'fa-clock' },
            { kw: 'thong ke gio', group: 'nhansu', icon: 'fa-clock' },

            // Quản trị hệ thống
            { kw: 'khao sat', group: 'quantri', icon: 'fa-clipboard-question' },
            { kw: 'he thong thong tin', group: 'quantri', icon: 'fa-server' },
            { kw: 'quan tri he thong', group: 'quantri', icon: 'fa-user-gear' },
            { kw: 'he thong', group: 'quantri', icon: 'fa-server' },
            { kw: 'khoa quan ly', group: 'quantri', icon: 'fa-network-wired' },
            { kw: 'tin tuc', group: 'quantri', icon: 'fa-newspaper' },
            { kw: 'sms', group: 'quantri', icon: 'fa-comment-dots' },
            { kw: 'cms', group: 'quantri', icon: 'fa-gear' },
            { kw: 'chinh sach', group: 'quantri', icon: 'fa-scale-balanced' },
            { kw: 'doi tuong', group: 'quantri', icon: 'fa-user-tag' },

            // Tra cứu chung -> cổng thông tin (biên bản: "Tra cứu kết quả học tập" thuộc cổng thông tin)
            { kw: 'tra cuu', group: 'cong', icon: 'fa-magnifying-glass' }
          ];
          var FALLBACK = { group: 'khac', icon: 'fa-cube' };

          // Thẻ nhóm do admin chọn ở trang CMS "Cấu hình nhóm vai trò" (ApisCMS/Modules/vaitro/html/nhomvaitro.html),
          // lưu trong cột MOTA của vai trò dạng  "... [nhom:khaothi]"  → lưu ở DB nên toàn hệ thống cùng thấy.
          // Mã nhóm phải là 1 khóa của GROUPS (đồng bộ với danh sách nhóm trong nhomvaitro.js).
          function groupFromMoTa(moTa) {
            var m = /\[nhom:([a-z0-9_]+)\]/i.exec(moTa || '');
            return m ? m[1].toLowerCase() : '';
          }
          // Thứ tự trong nhóm: thẻ [stt:N] (số nguyên dương) trong MOTA, cũng do trang CMS "Cấu hình nhóm vai trò" ghi.
          // Số nhỏ đứng trước; không có thẻ → null (đứng sau các vai trò có số, giữ thứ tự API = theo tên).
          function sttFromMoTa(moTa) {
            var m = /\[stt:(\d+)\]/i.exec(moTa || '');
            var n = m ? parseInt(m[1], 10) : 0;
            return n > 0 ? n : null;
          }

          // Trả về { group, icon, matched }. Thứ tự ưu tiên nhóm:
          //   thẻ [nhom:..] trong MOTA (admin chọn) > ROLE_GROUP (tên chính xác) > RULES (từ khóa) > Khác.
          // Icon luôn lấy từ RULES (nếu có luật khớp tên) — không phụ thuộc nhóm.
          function classify(role) {
            var raw = (role && (role.TENVAITRO || role.TENUNGDUNG)) || '';
            var hay = stripDiacritics(raw);
            var rule = null;
            for (var i = 0; i < RULES.length; i++) {
              if (hay.indexOf(RULES[i].kw) >= 0) { rule = RULES[i]; break; }
            }
            var byTag = groupFromMoTa(role && role.MOTA);
            if (byTag && !GROUPS[byTag]) {
              console.warn('[role-picker] Thẻ [nhom:' + byTag + '] ở MOTA của "' + raw + '" không phải mã nhóm hợp lệ → bỏ qua.');
              byTag = '';
            }
            var byName = ROLE_GROUP_N[normName(raw)];
            var group = byTag || byName || (rule && rule.group) || FALLBACK.group;
            if (!GROUPS[group]) {
              console.warn('[role-picker] Mã nhóm không tồn tại "' + group + '" (vai trò: ' + raw + ') → chuyển về "khac".');
              group = FALLBACK.group;
            }
            return { group: group, icon: rule ? rule.icon : FALLBACK.icon, matched: !!(byTag || byName || rule) };
          }

          function escapeHtml(s) {
            return (s || '').replace(/[&<>"']/g, function (c) {
              return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
            });
          }

          function enrich(list) {
            var unmatched = [];
            var out = (list || []).map(function (r, idx) {
              var meta = classify(r);
              var iconClass = (r.TENANH && /^fa[-\s]/.test(r.TENANH))
                ? r.TENANH
                : ('fa-light ' + meta.icon);
              if (!meta.matched) unmatched.push(r.TENVAITRO || r.MAUNGDUNG);
              return {
                id: r.ID,
                name: r.TENVAITRO || r.TENUNGDUNG || 'Vai trò',
                code: r.MAVAITRO || r.MAUNGDUNG || '',
                group: meta.group,
                icon: iconClass,
                stt: sttFromMoTa(r.MOTA), // thứ tự trong nhóm (null = chưa đặt)
                idx: idx                  // vị trí gốc từ API, để giữ thứ tự ổn định khi bằng nhau / chưa đặt
              };
            });
            if (unmatched.length) console.warn('[role-picker] Chưa phân nhóm được:', unmatched);
            return out;
          }

          var state = { roles: [], query: '', filter: 'all', rendered: false };

          // Tiện ích chỉnh nhóm: F12 > Console > rolePickerDump() → bảng "Vai trò | Mã vai trò | Nhóm | Thứ tự" theo đúng
          // thứ tự đang hiển thị. Dùng để đối chiếu tên vai trò thật với ROLE_GROUP ở trên rồi chép tên vào đúng nhóm.
          window.rolePickerDump = function () {
            var list = state.roles.slice().sort(function (a, b) {
              return (GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group)) || byRoleOrder(a, b);
            });
            var rows = list.map(function (r) {
              return { 'Vai trò': r.name, 'Mã vai trò': r.code, 'Nhóm': GROUPS[r.group].label, 'Thứ tự': r.stt === null ? '' : r.stt };
            });
            if (console.table) console.table(rows);
            return rows.length + ' vai trò';
          };

          // ── Danh sách nhóm lấy từ danh mục dữ liệu "nhomvaitro" (CMS > Danh mục > Danh mục dữ liệu) ──
          // GROUPS ở đầu hàm là danh sách CÓ SẴN, luôn dùng làm dự phòng khi danh mục lỗi/trống. Quy tắc gộp:
          //  - Mã đã có sẵn: lấy TÊN trong danh mục làm nhãn (đổi tên nhóm không cần sửa code).
          //  - Mã mới: thêm nhóm mới, xếp trước "Khác", màu lấy lần lượt từ NEW_GROUP_COLORS.
          //  - Thứ tự nhóm: mặc định = nhóm có sẵn theo GROUP_ORDER, rồi nhóm mới (theo thứ tự danh mục trả về), rồi "Khác".
          //    Dòng nào ở danh mục có số thứ tự (cột HeSo1 > 0, hoặc thẻ [stt:N] ở ô Mô tả) thì xếp theo số đó và đứng
          //    TRƯỚC các dòng chưa có số. Thứ tự VAI TRÒ trong từng nhóm: thẻ [stt:N] ở MOTA của vai trò (xem byRoleOrder).
          //  - Không bao giờ XÓA nhóm có sẵn (vai trò gắn nhóm đó vẫn phải có chỗ hiển thị); nhóm không có vai trò thì tự ẩn.
          // Chờ danh mục đọc xong (tối đa 3s) rồi mới vẽ lần đầu để vai trò không nhảy nhóm; đến muộn thì vẽ lại.
          var NHOM_DM_MA = 'nhomvaitro';
          // Màu cho nhóm MỚI thêm ở danh mục: chọn các màu KHÁC 8 màu nhóm có sẵn (xem GROUPS)
          var NEW_GROUP_COLORS = ['#0f766e', '#4338ca', '#b91c1c', '#a16207', '#92400e', '#0369a1', '#9a3412', '#115e59'];
          var BASE_GROUP_ORDER = GROUP_ORDER.slice();
          var dmExtra = [];            // mã nhóm MỚI (chỉ có trong danh mục), theo thứ tự gặp
          var dm = { settled: false }; // true = đã đọc xong danh mục hoặc đã bỏ cuộc (lỗi/quá 3s) → được phép vẽ

          function hexToRgba(hex, a) {
            var n = parseInt(String(hex).replace('#', ''), 16);
            return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
          }
          // Số thứ tự của 1 dòng nhóm trong danh mục: cột HeSo1 (> 0) trước, không có thì thẻ [stt:N] ở ô Mô tả; không có = null
          function orderOfDm(r) {
            var h = parseFloat(r && r.HESO1);
            if (isFinite(h) && h > 0) return h;
            var m = /\[stt:(\d+)\]/i.exec((r && r.MOTA) || '');
            return m ? parseInt(m[1], 10) : null;
          }
          function mergeNhomDanhMuc(rows) {
            var dmOrder = {}, seen = {};
            (rows || []).forEach(function (r) {
              var code = String((r && r.MA) || '').trim().toLowerCase();
              var label = String((r && r.TEN) || '').trim();
              if (!code || !label || seen[code]) return;
              if (!/^[a-z0-9_]+$/.test(code)) {
                console.warn('[role-picker] Bỏ qua mã nhóm không hợp lệ trong danh mục "' + NHOM_DM_MA + '": "' + r.MA + '" (chỉ dùng a-z, 0-9, _).');
                return;
              }
              seen[code] = true;
              var o = orderOfDm(r);
              if (o !== null) dmOrder[code] = o;
              if (GROUPS[code]) { GROUPS[code].label = label; return; }
              var c = NEW_GROUP_COLORS[dmExtra.length % NEW_GROUP_COLORS.length];
              GROUPS[code] = { label: label, bg: hexToRgba(c, 0.16), fg: c, chipBg: hexToRgba(c, 0.08), chipFg: c };
              dmExtra.push(code);
            });
            // Thứ tự nhóm: mặc định = nhóm có sẵn rồi nhóm mới rồi "Khác". Dòng nào ở danh mục có số thứ tự thì xếp theo
            // số đó và đứng TRƯỚC các dòng chưa có số; bằng nhau / chưa có số giữ thứ tự mặc định.
            var list = BASE_GROUP_ORDER.filter(function (g) { return g !== 'khac'; }).concat(dmExtra, ['khac']);
            var pos = {};
            list.forEach(function (g, i) { pos[g] = i; });
            var has = function (g) { return Object.prototype.hasOwnProperty.call(dmOrder, g); };
            GROUP_ORDER = list.slice().sort(function (a, b) {
              if (has(a) && has(b)) return (dmOrder[a] - dmOrder[b]) || (pos[a] - pos[b]);
              if (has(a)) return -1;
              if (has(b)) return 1;
              return pos[a] - pos[b];
            });
          }
          function loadNhomDanhMuc() {
            if (!(window.edu && edu.system && typeof edu.system.makeRequest === 'function')) return false;
            edu.system.makeRequest({
              success: function (data) {
                var wasSettled = dm.settled; // đã vẽ bằng danh sách có sẵn (do quá 3s) thì phải vẽ lại
                try {
                  if (data && data.Success && Array.isArray(data.Data) && data.Data.length) mergeNhomDanhMuc(data.Data);
                  else console.warn('[role-picker] Danh mục nhóm "' + NHOM_DM_MA + '" trống/không đọc được → dùng danh sách mặc định.', data && data.Message);
                } catch (e) { console.error('[role-picker] Lỗi gộp danh mục nhóm:', e); }
                dm.settled = true;
                if (wasSettled && state.rendered) tryRender(true);
              },
              error: function (er) {
                console.warn('[role-picker] Không kết nối được danh mục nhóm "' + NHOM_DM_MA + '" → dùng danh sách mặc định.', er);
                dm.settled = true;
              },
              type: 'GET',
              action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',
              contentType: true,
              data: { 'strMaBangDanhMuc': NHOM_DM_MA, 'strTieuChiSapXep': '', 'dTrangThai': 1 },
              fakedb: []
            }, false, false, false, null);
            return true;
          }

          function countByGroup(items) {
            var counts = {};
            GROUP_ORDER.forEach(function (g) { counts[g] = 0; });
            items.forEach(function (it) { counts[it.group] = (counts[it.group] || 0) + 1; });
            return counts;
          }

          function chipHtml(key, label, count) {
            var active = state.filter === key;
            return '<button type="button" class="role-chip' + (active ? ' active' : '') + '" data-key="' + key + '">' +
              '<span>' + label + '</span>' +
              '<span class="role-chip-count">' + count + '</span>' +
              '</button>';
          }

          // Chip lọc dùng tên NGẮN để gọn 1 hàng: bỏ tiền tố "Quản lý " ("Quản lý khảo thí" → "Khảo thí").
          // Tiêu đề từng nhóm bên dưới vẫn hiện tên đầy đủ lấy từ danh mục.
          function chipLabel(label) {
            var s = String(label || '').replace(/^\s*quản lý\s+/i, '').trim();
            return s ? s.charAt(0).toUpperCase() + s.slice(1) : String(label || '');
          }

          function renderChips() {
            var counts = countByGroup(state.roles);
            var html = chipHtml('all', 'Tất cả', state.roles.length);
            GROUP_ORDER.forEach(function (g) {
              if (counts[g] > 0) html += chipHtml(g, escapeHtml(chipLabel(GROUPS[g].label)), counts[g]);
            });
            $chips.html(html);
          }

          function cardHtml(it) {
            var meta = GROUPS[it.group];
            return '<div class="role-card ungdung" id="' + it.id + '">' +
              '<div class="role-card-head">' +
              '<span class="role-card-icon" style="background:' + meta.bg + ';color:' + meta.fg + '">' +
              '<i class="' + it.icon + '"></i>' +
              '</span>' +
              '<div class="role-card-right">' +
              '<div class="role-card-name" title="' + escapeHtml(it.name) + '">' + escapeHtml(it.name) + '</div>' +
              // Ẩn badge nhóm (trùng với tiêu đề nhóm, tốn chiều cao card) — mở lại nếu cần
              // '<span class="role-card-badge" style="background:' + meta.chipBg + ';color:' + meta.chipFg + '">' + meta.label + '</span>' +
              '</div>' +
              '</div>' +

              '</div>';
          }

          // Thứ tự vai trò trong 1 nhóm: có [stt:N] thì theo N tăng dần và đứng TRƯỚC; chưa có thì đứng sau, giữ thứ tự gốc từ API
          function byRoleOrder(a, b) {
            if (a.stt !== null && b.stt !== null) return (a.stt - b.stt) || (a.idx - b.idx);
            if (a.stt !== null) return -1;
            if (b.stt !== null) return 1;
            return a.idx - b.idx;
          }

          function renderGrid(items) {
            if (!items.length) {
              $grid.html('<div class="role-empty">Không tìm thấy vai trò phù hợp.</div>').addClass('role-picker-ready');
              return;
            }
            var html;
            if (!state.query.trim()) {
              var byGroup = {};
              items.forEach(function (it) { (byGroup[it.group] = byGroup[it.group] || []).push(it); });
              html = '';
              GROUP_ORDER.forEach(function (g) {
                var arr = byGroup[g];
                if (!arr || !arr.length) return;
                arr = arr.slice().sort(byRoleOrder); // theo thứ tự admin đặt ([stt:N]); chưa đặt thì giữ thứ tự API
                html += '<section class="role-group">' +
                  '<h3 class="role-group-title" style="--g:' + GROUPS[g].fg + '"><span>' + escapeHtml(GROUPS[g].label) + '</span>' +
                  '<span class="role-group-count">(' + arr.length + ')</span></h3>' +
                  '<div class="role-grid">' + arr.map(cardHtml).join('') + '</div>' +
                  '</section>';
              });
            } else {
              html = '<div class="role-grid">' + items.map(cardHtml).join('') + '</div>';
            }
            $grid.html(html).addClass('role-picker-ready');
          }

          function apply() {
            var q = stripDiacritics(state.query.trim());
            var filtered = state.roles.filter(function (it) {
              if (state.filter !== 'all' && it.group !== state.filter) return false;
              if (!q) return true;
              return stripDiacritics(it.name + ' ' + it.code).indexOf(q) >= 0;
            });
            $counter.text(filtered.length + ' / ' + state.roles.length + ' vai trò');
            renderChips();
            renderGrid(filtered);
          }

          // Poll cho tới khi systemroot nạp xong dtUngDung, rồi render đè.
          // Vì systemroot có thể render tile cũ trước → dùng MutationObserver để render lại
          // mỗi khi #zonedashbroad bị systemroot ghi đè (vd: back về, đổi vai trò).
          function tryRender(force) {
            if (!dm.settled) return false; // chờ danh mục nhóm (tối đa 3s) để vẽ đúng nhóm ngay lần đầu
            var raw = (window.edu && edu.system && edu.system.dtUngDung) || null;
            if (!raw || !raw.length) return false;
            var same = state.rendered && state.roles.length === raw.length;
            if (same && !force) return true;
            state.rendered = true;
            state.roles = enrich(raw);
            apply();
            return true;
          }

          // Đọc danh mục nhóm ngay; không gọi được hoặc quá 3s thì bỏ cuộc, dùng danh sách có sẵn (trang chủ không bao giờ bị treo)
          if (!loadNhomDanhMuc()) dm.settled = true;
          setTimeout(function () { dm.settled = true; }, 3000);

          var tries = 0;
          var timer = setInterval(function () {
            tries++;
            if (tryRender(false) || tries > 200) clearInterval(timer);
          }, 100);

          if (window.MutationObserver) {
            var mo = new MutationObserver(function () {
              // Nếu bị systemroot ghi đè bằng tile cũ (.item.pointer.ungdung) → render lại
              if ($grid.find('.item.pointer.ungdung').length) tryRender(true);
            });
            mo.observe($grid[0], { childList: true });
          }

          $input.on('input', function () {
            state.query = $(this).val();
            $clear.toggleClass('show', !!state.query);
            apply();
          });
          $clear.on('click', function () {
            state.query = '';
            $input.val('').focus();
            $clear.removeClass('show');
            apply();
          });
          $chips.on('click', '.role-chip', function () {
            state.filter = $(this).data('key');
            apply();
          });
        }
      </script>

  </html>