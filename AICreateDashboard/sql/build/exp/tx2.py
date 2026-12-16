import sys,re; sys.path.insert(0,'.'); import q
s=open('exp/xh.sql',encoding='utf-8').read(); B=s[:s.rindex('select ds.ten ky')].rstrip().rstrip(',')
T="select t.mk, t.luot, s.so_sv from t join s on s.mk=t.mk"
V={
 'opt_gbp': T.replace('select ','select /*+ OPT_PARAM(\'_optimizer_group_by_placement\',\'false\') */ ',1),
 'cap_mat': B.replace('cap as (\n             select  tgs.mk','cap as (\n             select /*+ materialize */ tgs.mk'),
 'rownum_s': B.replace("s as (select mk, count(distinct qlsv_nguoihoc_id) so_sv from cap group by mk)","s as (select mk, count(distinct qlsv_nguoihoc_id) so_sv from cap where rownum>0 group by mk)"),
 'opt_11201': T.replace('select ','select /*+ OPTIMIZER_FEATURES_ENABLE(\'10.2.0.4\') */ ',1),
}
for k,v in V.items():
    sql=(B+'\n'+v) if not v.startswith('with') and 'cap as' not in v else v+'\n'+T
    try: d,ms=q.q(sql,sys.argv[1]); print('OK',k,len(d),ms)
    except SystemExit as e: print('LOI',k,str(e)[:70].replace('\n',' '))
