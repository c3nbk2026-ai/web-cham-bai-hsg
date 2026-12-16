import os,shutil,subprocess,time,tempfile,sys
A=os.path.expanduser('~/mnt/4. UNG DUNG WEB (WEPAPP-HSG)/nextjs-webapp-hsg')
W={9:['NEGADIV','TUYENLAM'],11:['RLECOMP','XECHO'],12:['FIBONUM','TAITRONG'],13:['LUONGMUA','THUNGDAU'],15:['VEMAYMAN','BAUOC'],17:['DOICHE','VUONDAU'],18:['TUKHOA','DENLONG']}
for w,ps in W.items():
  for p in ps:
    ok=0;mx=0;bad=[]
    for i in range(1,21):
        d=tempfile.mkdtemp(); shutil.copy(f"{A}/public/data/TUAN {w}/DE_THI/TestCases/TEST_{p}/Test{i:02d}/{p}.INP",d)
        t=time.time(); subprocess.run(['python3',os.path.expanduser(f'~/lg18/{p}.py')],cwd=d,check=True); mx=max(mx,time.time()-t)
        if open(f"{d}/{p}.OUT").read().split()==open(f"{A}/private-data/TUAN {w}/DE_THI/TestCases/TEST_{p}/Test{i:02d}/{p}.OUT").read().split(): ok+=1
        else: bad.append(i)
        shutil.rmtree(d)
    print(w,p,f"{ok}/20 max {mx:.2f}s",bad,flush=True)
