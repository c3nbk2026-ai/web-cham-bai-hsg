import sys, os, random, subprocess, time, hashlib, importlib.util, json
def load(f):
    sp=importlib.util.spec_from_file_location(f, os.path.expanduser(f'~/nc/{f}.py')); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m.P
files=[f for f in ('q1','q2','q3') if os.path.exists(os.path.expanduser(f'~/nc/{f}.py'))]
P=sum((load(f) for f in files),[])
only=set(sys.argv[1:]); OUT=os.path.expanduser('~/nc/bt'); os.makedirs('/tmp/ncsrc',exist_ok=True)
def run(code, inp, to=60):
    f=f'/tmp/ncsrc/{hashlib.md5(code.encode()).hexdigest()}.py'; open(f,'w').write(code)
    t=time.time(); r=subprocess.run(['python3',f],input=inp,capture_output=True,text=True,timeout=to); return r.stdout,time.time()-t,r.stderr
bad=0
for p in P:
    ma=p['ma']
    if only and ma not in only: continue
    R=random.Random(int(hashlib.md5(('nc'+ma).encode()).hexdigest()[:8],16)); mx=0; msg=[]
    for i in range(1,11):
        inp=p['gen'](i,R)
        if not inp.endswith('\n'): inp+='\n'
        out,t,err=run(p['sol'],inp); mx=max(mx,t)
        if err or not out.strip(): msg.append(f'T{i} sol ERR {err[-300:]}'); bad+=1; continue
        if i<=p.get('altmax',10):
            try:
                o2,_,e2=run(p['alt'],inp,to=120)
                if o2.split()!=out.split(): msg.append(f'T{i} MISMATCH {e2[-150:]}'); bad+=1
            except subprocess.TimeoutExpired: msg.append(f'T{i} altTO')
        d=f'{OUT}/{p["w"]}/TEST_{ma}/Test{i:02d}'; os.makedirs(d,exist_ok=True)
        open(f'{d}/{ma}.INP','w').write(inp); open(f'{d}/{ma}.OUT','w').write(out)
    # subtasks.json: test 1–5 là subtask 1, 6–10 là subtask 2
    d1 = 4.0 if p.get('kt') else 5.0
    json.dump({"_ghi_chu":"Gói Nâng cao lớp 11. Subtask 1: test 1-5, Subtask 2: test 6-10.","diemToiDa":10,"gioiHanThoiGianGiay":3,
               "subtasks":[{"ten":"Subtask 1","tests":"1-5","diem":d1},{"ten":"Subtask 2","tests":"6-10","diem":10-d1}]},
              open(f'{OUT}/{p["w"]}/TEST_{ma}/subtasks.json','w'),ensure_ascii=False,indent=2)
    print(p['w'],ma,f'max {mx:.2f}s',' '.join(msg) or 'OK',flush=True)
print('BAD',bad)
