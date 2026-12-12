# Goi API he thong chinh Vinh Phuc qua ProxyLan. python vp.py get <path?query> | post <path> <file body json>
import json,os,sys,urllib.request
pin=open(os.path.expanduser('~/.rosetool/pin'),encoding='utf-8-sig').read().strip()
def goi(url, pt='GET', body='', ct='application/json'):
    b=json.dumps({'strB':pin,'strUrl':url,'strPhuongThuc':pt,'strBody':body,'strContentType':ct,'nTimeout':'280'}).encode()
    r=urllib.request.urlopen(urllib.request.Request('http://117.5.140.43:665/kehoachchuongtrinhapi/api/AICreateProxy/ProxyLan',b,{'Content-Type':'application/json'}),timeout=300)
    d=json.loads(r.read().decode('utf-8','replace'))
    if not d.get('Success'): raise SystemExit('Proxy loi: '+str(d.get('Message')))
    return d['Data']
if __name__=='__main__':
    if sys.argv[1]=='get': D=goi('http://127.0.0.1'+sys.argv[2])
    else: D=goi('http://127.0.0.1'+sys.argv[2],'POST',open(sys.argv[3],encoding='utf-8').read(), sys.argv[4] if len(sys.argv)>4 else 'application/json')
    sys.stdout.write(str(D.get('maHttp'))+'\n'+(D.get('noiDung') or ''))
