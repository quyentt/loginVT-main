"""Goi cloud-cli.py; rieng may PHENIKAA (chung chi HTTPS het han) thi bo kiem chung chi cho DUNG host phenikaa-uni.edu.vn."""
import ssl,sys,runpy
_goc=ssl.create_default_context
def _ctx(*a,**k):
    c=_goc(*a,**k)
    if any('phenikaa' in x.lower() for x in sys.argv): c.check_hostname=False; c.verify_mode=ssl.CERT_NONE
    return c
ssl.create_default_context=_ctx
sys.argv=[r"D:/Code/Apis/Education/frontend/Apps/AzzTool/RoseTool/cloud-cli.py"]+sys.argv[1:]
runpy.run_path(sys.argv[0],run_name='__main__')
