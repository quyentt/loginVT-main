-- [2026-12-15] Vung du lieu rieng cho dashboard (theo kien truc cache anh Tuan chot):
--   dashboard KHONG tinh truc tiep moi lan mo trang; so lieu tinh san va luu o 3 bang duoi,
--   lam tuoi dinh ky (job AICREATE_DB_LAMTUOI: 04:00, 12:15, 19:00) + nut "Lam moi" cua nguoi dung.
-- Chay 1 lan tren moi DB (moi lenh rieng). Bang AICREATE_* chi dung cho dashboard, khong thuoc ban thiet ke.

-- 1 dong / 1 khoi + 1 bo tham so
CREATE TABLE AICREATE_DB_CACHE
(
    KHOA        VARCHAR2(40)   NOT NULL,   -- SHA1(mang.khoi|hocky|namhoc|donvi|he|tungay|denngay|thamso|nguoidung)
    MANG        VARCHAR2(30)   NOT NULL,
    KHOI        VARCHAR2(150)  NOT NULL,
    HOCKY_ID    VARCHAR2(200),
    NAMHOC      VARCHAR2(200),
    DONVI_ID    VARCHAR2(4000),
    HE_ID       VARCHAR2(4000),
    TUNGAY      VARCHAR2(50),
    DENNGAY     VARCHAR2(50),
    THAMSO      VARCHAR2(4000),
    NGUOIDUNG_ID VARCHAR2(100),            -- chi mang CANBO (so lieu ca nhan giang vien)
    TRANGTHAI   VARCHAR2(20)   DEFAULT 'MOI' NOT NULL,   -- MOI | XONG
    TINH_LUC    DATE,                      -- lan tinh thanh cong gan nhat
    TINH_GIAY   NUMBER,
    SO_DONG     NUMBER,
    SO_COT      NUMBER,
    LOI         VARCHAR2(4000),            -- loi lan tinh gan nhat (van giu so lieu cu)
    LOI_LUC     DATE,
    LUOT_DOC    NUMBER DEFAULT 0,          -- so gio co nguoi xem (dem toi da 1 lan / gio)
    DOC_CUOI    DATE,
    TAO_LUC     DATE DEFAULT SYSDATE,
    CONSTRAINT PK_AICREATE_DB_CACHE PRIMARY KEY (KHOA)
);

CREATE TABLE AICREATE_DB_CACHE_COT
(
    KHOA  VARCHAR2(40)  NOT NULL,
    COT   NUMBER        NOT NULL,
    TEN   VARCHAR2(128) NOT NULL,
    KIEU  VARCHAR2(1)   NOT NULL,   -- N so | D ngay | S chuoi
    CONSTRAINT PK_AICREATE_DB_CACHE_COT PRIMARY KEY (KHOA, COT)
) ORGANIZATION INDEX;

-- 1 dong / 1 o khac NULL
CREATE TABLE AICREATE_DB_CACHE_DONG
(
    KHOA    VARCHAR2(40)   NOT NULL,
    DONG    NUMBER         NOT NULL,
    COT     NUMBER         NOT NULL,
    GTSO    NUMBER,
    GTNGAY  DATE,
    GT      VARCHAR2(4000),
    CONSTRAINT PK_AICREATE_DB_CACHE_DONG PRIMARY KEY (KHOA, DONG, COT)
) ORGANIZATION INDEX OVERFLOW;
