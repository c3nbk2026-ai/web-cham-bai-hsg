# Đưa bộ test Nâng cao lên web: INP -> public, OUT + subtasks.json -> private, thu_tu.txt có nhãn
import os, sys, shutil, importlib.util
A=os.path.expanduser('~/mnt/4. UNG DUNG WEB (WEPAPP-HSG)/nextjs-webapp-hsg')
BT=os.path.expanduser('~/nc/bt')
def load(f):
    sp=importlib.util.spec_from_file_location(f, os.path.expanduser(f'~/nc/{f}.py')); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m.P
P=sum((load(f) for f in sys.argv[1:]),[])
GD=lambda w: 'GĐ1' if w<=8 else ('GĐ2' if w<=16 else 'GĐ3')
tuan={}
for p in P: tuan.setdefault(p['w'],[]).append(p)
WS=set(map(int,os.environ.get('WS','').split())) if os.environ.get('WS') else None
for w,ps in sorted(tuan.items()):
    if WS and w not in WS: continue
    pub=f'{A}/public/data/TUAN {w}/NANG_CAO'; pri=f'{A}/private-data/TUAN {w}/NANG_CAO'
    lines=[]; dem={}
    for p in ps:
        ma=p['ma']; nh=p.get('nhom') or ('KT' if p.get('kt') else ''); dem[nh]=dem.get(nh,0)+1; k=dem[nh]; src=f'{BT}/{w}/TEST_{ma}'
        for t in sorted(os.listdir(src)):
            if not t.startswith('Test'): continue
            for base,ext in ((pub,'INP'),(pri,'OUT')):
                d=f'{base}/BO_TEST/TEST_{ma}/{t}'; os.makedirs(d,exist_ok=True)
                shutil.copyfile(f'{src}/{t}/{ma}.{ext}', f'{d}/{ma}.{ext}')
        shutil.copyfile(f'{src}/subtasks.json', f'{pri}/BO_TEST/TEST_{ma}/subtasks.json')
        if p.get('kt') or p.get('de_luyen'):
            nhan=f"{p.get('nhom') or 'Kiểm tra Giai đoạn '+GD(w)[-1]} – Bài {k}: {ma} ({p['ten']})"
        else: nhan=f"Bài {k} – {ma} ({p['ten']})"
        lines.append(f'TEST_{ma}|{nhan}')
    open(f'{pub}/thu_tu.txt','w').write('\n'.join(lines)+'\n')
    print(w, len(ps), 'bài')
