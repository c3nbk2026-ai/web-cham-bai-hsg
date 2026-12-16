import sys, os, random, subprocess, time, hashlib, importlib.util
sys.setrecursionlimit(10000)
def load(f):
    sp=importlib.util.spec_from_file_location(f, os.path.expanduser(f'~/cb2/{f}.py')); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m.P
P = load('p1')+load('p2')+load('p3')+load('p4')+load('p5')+load('p6')
only = set(sys.argv[1:])
OUT = os.path.expanduser('~/cb2/bt'); os.makedirs('/tmp/cbsrc', exist_ok=True)
def run(code, inp, to=60):
    f=f'/tmp/cbsrc/{hashlib.md5(code.encode()).hexdigest()}.py'; open(f,'w').write(code)
    t=time.time(); r=subprocess.run(['python3',f],input=inp,capture_output=True,text=True,timeout=to); return r.stdout, time.time()-t, r.stderr
bad=0
for p in P:
    ma=p['ma']
    if only and ma not in only: continue
    R=random.Random(hash(ma)%10**9 if False else int(hashlib.md5(ma.encode()).hexdigest()[:8],16))
    mx=0; msg=[]
    for i in range(1,11):
        inp=p['gen'](i,R)
        if not inp.endswith('\n'): inp+='\n'
        out,t,err=run(p['sol'],inp)
        mx=max(mx,t)
        if err or not out.strip(): msg.append(f'T{i} sol ERR {err[-200:]}'); bad+=1; continue
        if i <= p.get('altmax',10):
            try:
                o2,t2,e2=run(p['alt'],inp,to=120)
                if o2.split()!=out.split(): msg.append(f'T{i} MISMATCH'); bad+=1
            except subprocess.TimeoutExpired: msg.append(f'T{i} alt TO')
        d=f'{OUT}/{p["w"]}/TEST_{ma}/Test{i:02d}'; os.makedirs(d,exist_ok=True)
        open(f'{d}/{ma}.INP','w').write(inp); open(f'{d}/{ma}.OUT','w').write(out)
    print(p['w'],ma,f'max {mx:.2f}s',' '.join(msg) or 'OK', flush=True)
print('BAD',bad)
