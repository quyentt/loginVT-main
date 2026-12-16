# bash build/all.sh <KH> [chi-bo-loi]  : bien dich ban build/<KH> (spec truoc, body sau)
KH=$1; B=$(cd $(dirname $0); pwd); D=$B/$KH
for f in 10_AICREATE_DB_CHUNG.sql $(cd $D; ls 20_*.sql) 00_AICREATE_DASHBOARD_spec.sql 11_AICREATE_DB_CHUNG_body.sql $(cd $D; ls 21_*.sql) 01_AICREATE_DASHBOARD_body.sql; do
  r=$(python -X utf8 $B/bd.py $D/$f --kh $KH 2>&1); echo "$r" | grep -q "TRANG THAI: VALID" && echo "OK $f" || { echo "== LOI $f"; echo "$r" | grep -v "^GUI OK" | head -10; }
done
