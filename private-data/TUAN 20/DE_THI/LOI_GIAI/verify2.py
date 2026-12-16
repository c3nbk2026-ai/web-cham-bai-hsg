# Kiểm định độc lập: (1) validator ràng buộc từng test, (2) lời giải thứ hai viết theo cách khác
import os, glob, bisect, heapq
from itertools import accumulate
from collections import Counter
B=os.path.expanduser('~/w1920/data')
def rd(w,p,i,k): return open(f"{B}/{k}/TUAN {w}/DE_THI/TestCases/TEST_{p}/Test{i:02d}/{p}.{'INP' if k=='public' else 'OUT'}").read()
def alt(p, t):
    T=t.split()
    if p=='DAYSAP':   # chặt nhị phân độ dài + cửa sổ cố định (cách khác)
        n,k=int(T[0]),int(T[1]); a=T[2:2+n]
        def first(L):
            c=Counter(a[:L])
            if len(c)<=k: return 1
            for i in range(L,n):
                c[a[i]]+=1; c[a[i-L]]-=1
                if c[a[i-L]]==0: del c[a[i-L]]
                if len(c)<=k: return i-L+2
            return 0
        lo,hi=1,n
        while lo<hi:
            m=(lo+hi+1)//2
            if first(m): lo=m
            else: hi=m-1
        return f"{lo} {first(lo)}"
    if p=='CATVAI':   # chặt nhị phân trên mảng đã sắp (không dùng Counter)
        n,k=int(T[0]),int(T[1]); a=sorted(map(int,T[2:2+n]))
        if sum(a)<k: return "0"
        lo,hi=1,a[-1]
        while lo<hi:
            m=(lo+hi+1)//2
            if sum(x//m for x in a)>=k: lo=m
            else: hi=m-1
        return str(lo)
    if p=='NHIETDO':  # nhảy theo chuỗi ấm đã tính (con trỏ nhảy)
        n=int(T[0]); t=list(map(int,T[1:1+n])); res=[0]*n
        for i in range(n):
            j=i-1
            while j>=0 and t[j]<=t[i]: j-=res[j]
            res[i]=i-j
        return ' '.join(map(str,res))+'\n'+str(max(res))
    if p=='HANGCAY':  # mảng vị trí đầu tiên (dịch chỉ số +n) thay cho dict
        s=T[0]; n=len(s); first=[-1]*(2*n+1); first[n]=0; q=n; best=(0,0)
        for r,ch in enumerate(s,1):
            q+=1 if ch=='A' else -1
            if first[q]<0: first[q]=r
            elif r-first[q]>best[0]: best=(r-first[q],first[q]+1)
        return f"{best[0]} {best[1]}"
    if p=='SANKHAU':  # QHĐ + chặt nhị phân (lập lịch có trọng số = 1)
        n=int(T[0]); seg=sorted((int(T[2+2*i]),int(T[1+2*i])) for i in range(n)); E=[e for e,s in seg]
        f=[0]*(n+1)
        for i,(e,s) in enumerate(seg,1):
            j=bisect.bisect_right(E,s,0,i-1); f[i]=max(f[i-1],f[j]+1)
        return str(f[n])
    if p=='HAIDAU':   # QHĐ 2 trạng thái (hái / không hái)
        n=int(T[0]); a=list(map(int,T[1:1+n])); h,k=0,0
        for x in a: h,k=k+x,max(h,k)
        return str(max(h,k))
def valid(p,t):
    T=t.split()
    if p=='DAYSAP': n,k=int(T[0]),int(T[1]); a=list(map(int,T[2:])); return len(a)==n and 1<=k<=n<=2*10**5 and all(1<=x<=10**9 for x in a)
    if p=='CATVAI': n,k=int(T[0]),int(T[1]); a=list(map(int,T[2:])); return len(a)==n and n<=10**5 and 1<=k<=10**9 and all(1<=x<=10**9 for x in a)
    if p=='NHIETDO': n=int(T[0]); a=list(map(int,T[1:])); return len(a)==n and 1<=n<=10**5 and all(abs(x)<=10**9 for x in a)
    if p=='HANGCAY': return len(T)==1 and 1<=len(T[0])<=10**6 and set(T[0])<=set('AB')
    if p=='SANKHAU': n=int(T[0]); v=list(map(int,T[1:])); return len(v)==2*n and n<=10**5 and all(0<=v[2*i]<v[2*i+1]<=10**9 for i in range(n))
    if p=='HAIDAU': n=int(T[0]); a=list(map(int,T[1:])); return len(a)==n and 1<=n<=10**5 and all(0<=x<=10**9 for x in a)
SUB1={'DAYSAP':lambda T:int(T[0])<=1000,'CATVAI':lambda T:int(T[0])<=100 and max(map(int,T[2:]))<=1000,'NHIETDO':lambda T:int(T[0])<=1000,
      'HANGCAY':lambda T:len(T[0])<=1000,'SANKHAU':lambda T:int(T[0])<=15,'HAIDAU':lambda T:int(T[0])<=20}
for w,ps in ((19,['DAYSAP','CATVAI','NHIETDO']),(20,['HANGCAY','SANKHAU','HAIDAU'])):
    for p in ps:
        bad=[]
        for i in range(1,21):
            t=rd(w,p,i,'public'); o=rd(w,p,i,'private')
            if not valid(p,t): bad.append(f"T{i}:invalid")
            if i<=10 and not SUB1[p](t.split()): bad.append(f"T{i}:vượt subtask1")
            if alt(p,t).split()!=o.split(): bad.append(f"T{i}:alt khác")
        print(w,p,'OK' if not bad else bad)
