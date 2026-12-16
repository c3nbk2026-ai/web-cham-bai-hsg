# Kiểm tra chéo bằng cách giải khác (độc lập với lời giải chuẩn)
import os
B=os.path.expanduser('~/w22/data'); M=10**9+7
def rd(p,i,k): return open(f"{B}/{k}/TUAN 22/DE_THI/TestCases/TEST_{p}/Test{i:02d}/{p}.{'INP' if k=='public' else 'OUT'}").read()
def ngoac(t):
    s=t.strip()
    if len(s)%2: return 'NO'
    if s.count('(')*2==len(s): return 'YES' if s=='('*(len(s)//2)+')'*(len(s)//2) else ngoac2(s)
    return ngoac2(s)
def ngoac2(s):
    while True:
        u=s.replace('()','').replace('[]','').replace('{}','')
        if u==s: return 'YES' if not s else 'NO'
        s=u
def gannhat(t):  # duyệt từ phải sang trái
    d=list(map(int,t.split())); n=d[0]; a=d[1:]; st=[]; r=[0]*n
    for i in range(n-1,-1,-1):
        while st and st[-1]<=a[i]: st.pop()
        r[i]=st[-1] if st else -1; st.append(a[i])
    return ' '.join(map(str,r))
def tonglt(t):
    a,n=map(int,t.split())
    if a%M==1: return str(n%M)
    if a%M==0: return '0'
    x=pow(a,n+1,(a-1)*M); return str(((x-a)//(a-1))%M)
def caitui(t):
    d=list(map(int,t.split())); n,W=d[0],d[1]; f=[[0]*(W+1) for _ in range(n+1)]
    for i in range(1,n+1):
        w,v=d[2*i],d[2*i+1]; a=f[i-1]; b=f[i]
        for c in range(W+1): b[c]=max(a[c], a[c-w]+v if c>=w else -1)
    return str(f[n][W])
def luoi(t):
    d=list(map(int,t.split())); n,m=d[0],d[1]; A=[d[2+i*m:2+(i+1)*m] for i in range(n)]; f=[[0]*m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            if i==0 and j==0: f[i][j]=A[0][0]
            elif i==0: f[i][j]=f[i][j-1]+A[i][j]
            elif j==0: f[i][j]=f[i-1][j]+A[i][j]
            else: f[i][j]=max(f[i-1][j],f[i][j-1])+A[i][j]
    return str(f[n-1][m-1])
for p,fn in (('NGOAC',ngoac),('GANNHAT',gannhat),('TONGLT',tonglt),('CAITUI',caitui),('LUOI',luoi)):
    ok=sum(fn(rd(p,i,'public')).split()==rd(p,i,'private').split() for i in range(1,21)); print(p,ok,'/20')
