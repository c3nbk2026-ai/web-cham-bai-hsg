# -*- coding: utf-8 -*-
# Nâng cao lớp 11 – GĐ1 (buổi 1–8). sol/alt đọc stdin cho tiện kiểm thử; học sinh nộp bản đọc/ghi tệp.
import string
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)
def day(R,n,lo,hi): return ' '.join(str(ri(R,lo,hi)) for _ in range(n))
RD = 'import sys\ndata = sys.stdin.read().split()\n'
def nsize(i, small, big): return small if i <= 5 else big

# ---- Buổi 1: đọc/ghi tệp, cấu trúc bài thi ----
add(w=1, ma='SUMMAX', ten='Tổng và giá trị lớn nhất',
 de='Cho dãy N số nguyên. Tính tổng của dãy, giá trị lớn nhất và số lần giá trị lớn nhất xuất hiện.',
 vao='Dòng 1: N. Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một dòng gồm ba số: tổng, giá trị lớn nhất, số lần xuất hiện của nó.',
 st='Subtask 1 (5 điểm): N ≤ 100. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0]); a = list(map(int, data[1:1+n]))\nm = max(a)\nprint(sum(a), m, a.count(m))\n',
 alt='n=int(input()); a=list(map(int,input().split()))\nm=a[0];c=0;s=0\nfor x in a:\n    s+=x\n    if x>m: m=x;c=1\n    elif x==m: c+=1\nprint(s,m,c)\n',
 gen=lambda i,R: '6\n3 9 -2 9 0 1' if i==1 else (lambda n: f'{n}\n'+day(R,n,-5 if i%2 else -10**9,5 if i%2 else 10**9))(nsize(i,ri(R,1,100),10**5)))
def g_dt(i,R):
    if i==1: return '4\nAn 8 7 9\nBinh 4 5 6\nChi 9 1 10\nDung 5 5 5'
    n=nsize(i,ri(R,1,50),10**5)
    return f'{n}\n'+'\n'.join(''.join(R.choice(string.ascii_letters) for _ in range(ri(R,1,8)))+' '+day(R,3,0,10) for _ in range(n))
add(w=1, ma='DIEMTHI', ten='Xét học sinh đạt',
 de='Có N học sinh, mỗi học sinh có tên và điểm 3 môn (số nguyên từ 0 đến 10). Học sinh đạt nếu tổng 3 môn từ 15 trở lên và không có môn nào dưới 2. Đếm số học sinh đạt và in tên học sinh có tổng điểm cao nhất (nếu nhiều bạn bằng nhau, chọn bạn xuất hiện trước).',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp theo, mỗi dòng: tên (chữ cái tiếng Anh, không có dấu cách) và 3 số nguyên.', ra='Dòng 1: số học sinh đạt. Dòng 2: tên học sinh có tổng điểm cao nhất.',
 st='Subtask 1 (5 điểm): N ≤ 50. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\ndat, best, ten = 0, -1, ""\nfor i in range(n):\n    t = data[1 + 4*i]\n    d = list(map(int, data[2 + 4*i:5 + 4*i]))\n    s = sum(d)\n    if s >= 15 and min(d) >= 2: dat += 1\n    if s > best: best, ten = s, t\nprint(dat)\nprint(ten)\n',
 alt='n=int(input()); L=[input().split() for _ in range(n)]\nprint(sum(1 for r in L if sum(map(int,r[1:]))>=15 and min(map(int,r[1:]))>=2))\nb=max(sum(map(int,r[1:])) for r in L)\nprint(next(r[0] for r in L if sum(map(int,r[1:]))==b))\n',
 gen=g_dt)
add(w=1, ma='CAPCHIA', altmax=5, ten='Cặp chia hết',
 de='Cho dãy N số nguyên dương và số K. Đếm số cặp (i, j) với i < j sao cho a_i + a_j chia hết cho K.',
 vao='Dòng 1: N, K (1 ≤ N ≤ 10^5; 1 ≤ K ≤ 10^9). Dòng 2: N số nguyên dương a_i ≤ 10^9.', ra='Một số nguyên là số cặp.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n, k = int(data[0]), int(data[1])\ndem = {}\nkq = 0\nfor x in map(int, data[2:2+n]):\n    r = x % k\n    kq += dem.get((k - r) % k, 0)\n    dem[r] = dem.get(r, 0) + 1\nprint(kq)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nprint(sum(1 for i in range(n) for j in range(i+1,n) if (a[i]+a[j])%k==0))\n',
 gen=lambda i,R: '5 3\n1 2 3 4 5' if i==1 else (lambda n,k: f'{n} {k}\n'+day(R,n,1,10**9))(nsize(i,ri(R,2,1000),10**5), ri(R,1,10) if i%2 else ri(R,1,10**6)))

# ---- Buổi 2: độ phức tạp, tự sinh test ----
add(w=2, ma='DOANMAX', altmax=5, ten='Đoạn con có tổng lớn nhất',
 de='Cho dãy N số nguyên. Tìm tổng lớn nhất của một đoạn con liên tiếp khác rỗng.',
 vao='Dòng 1: N. Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là tổng lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nbest = cur = None\nfor x in map(int, data[1:1+n]):\n    cur = x if cur is None or cur < 0 else cur + x\n    if best is None or cur > best: best = cur\nprint(best)\n',
 alt='n=int(input()); a=list(map(int,input().split()))\nb=None\nfor i in range(n):\n    s=0\n    for j in range(i,n):\n        s+=a[j]\n        if b is None or s>b: b=s\nprint(b)\n',
 gen=lambda i,R: '7\n2 -5 3 4 -1 5 -9' if i==1 else ('3\n-4 -2 -7' if i==2 else (lambda n: f'{n}\n'+day(R,n,-10**9,10**9))(nsize(i,ri(R,1,1000),10**5))))
add(w=2, ma='TONGHIEU', altmax=5, ten='Tổng các hiệu',
 de='Cho dãy N số nguyên. Tính tổng |a_i − a_j| với mọi cặp i < j.',
 vao='Dòng 1: N. Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là tổng cần tìm.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\na = sorted(map(int, data[1:1+n]))\nkq = s = 0\nfor i, x in enumerate(a):\n    kq += x * i - s\n    s += x\nprint(kq)\n',
 alt='n=int(input()); a=list(map(int,input().split()))\nprint(sum(abs(a[i]-a[j]) for i in range(n) for j in range(i+1,n)))\n',
 gen=lambda i,R: '4\n1 5 3 3' if i==1 else (lambda n: f'{n}\n'+day(R,n,-10**9,10**9))(nsize(i,ri(R,1,1000),10**5)))
add(w=2, ma='TONGS', altmax=5, ten='Đoạn có tổng bằng S',
 de='Cho dãy N số nguyên (có thể âm) và số S. Đếm số đoạn con liên tiếp có tổng đúng bằng S.',
 vao='Dòng 1: N, S (|S| ≤ 10^14). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là số đoạn.',
 st='Subtask 1 (5 điểm): N ≤ 500. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n, s = int(data[0]), int(data[1])\ndem = {0: 1}\npre = kq = 0\nfor x in map(int, data[2:2+n]):\n    pre += x\n    kq += dem.get(pre - s, 0)\n    dem[pre] = dem.get(pre, 0) + 1\nprint(kq)\n',
 alt='n,s=map(int,input().split()); a=list(map(int,input().split()))\nc=0\nfor i in range(n):\n    t=0\n    for j in range(i,n):\n        t+=a[j]\n        if t==s: c+=1\nprint(c)\n',
 gen=lambda i,R: '6 3\n1 2 0 3 -3 3' if i==1 else (lambda n,v: f'{n} {ri(R,-2*v,2*v)}\n'+day(R,n,-v,v))(nsize(i,ri(R,1,500),10**5), 3 if i%2 else 10**4))

# ---- Buổi 3: số học nâng cao ----
SPF='def spf_sang(n):\n    p = list(range(n + 1))\n    i = 2\n    while i * i <= n:\n        if p[i] == i:\n            for j in range(i * i, n + 1, i):\n                if p[j] == j: p[j] = i\n        i += 1\n    return p\n'
add(w=3, ma='SOUOCQ', ten='Số ước của nhiều số',
 de='Cho Q số nguyên dương. Với mỗi số, in số ước dương của nó.',
 vao='Dòng 1: Q (1 ≤ Q ≤ 10^5). Dòng 2: Q số nguyên dương x_i ≤ 10^6.', ra='Một dòng gồm Q số, số thứ i là số ước của x_i.',
 st='Subtask 1 (5 điểm): Q ≤ 100. Subtask 2 (5 điểm): Q ≤ 10^5.',
 sol=SPF+RD+'q = int(data[0])\nxs = list(map(int, data[1:1+q]))\np = spf_sang(max(xs))\nkq = []\nfor x in xs:\n    d = 1\n    while x > 1:\n        f, k = p[x], 0\n        while x % f == 0:\n            x //= f; k += 1\n        d *= k + 1\n    kq.append(d)\nprint(*kq)\n',
 alt='q=int(input()); xs=list(map(int,input().split()))\ndef d(n):\n    c=0;i=1\n    while i*i<=n:\n        if n%i==0: c+= 1 if i*i==n else 2\n        i+=1\n    return c\nprint(*[d(x) for x in xs])\n',
 gen=lambda i,R: '5\n1 12 7 36 720720' if i==1 else (lambda n: f'{n}\n'+day(R,n,1,10**6))(nsize(i,ri(R,1,100),10**5)), altmax=5)
def g_ch(i,R):
    if i==1: return '30 2\n2 3'
    ps=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71]
    k=ri(R,1,4) if i<=5 else ri(R,5,10)
    return f"{ri(R,1,10**5) if i<=5 else ri(R,10**17,10**18)} {k}\n"+' '.join(map(str,sorted(R.sample(ps,k))))
add(w=3, ma='CHIANT', ten='Chia hết cho một trong các số nguyên tố',
 de='Cho số N và K số nguyên tố khác nhau p_1, ..., p_K. Đếm số nguyên trong đoạn [1, N] chia hết cho ít nhất một trong K số đó.',
 vao='Dòng 1: N, K (1 ≤ N ≤ 10^18; 1 ≤ K ≤ 10). Dòng 2: K số nguyên tố khác nhau, mỗi số < 100.', ra='Một số nguyên là kết quả.',
 st='Subtask 1 (5 điểm): N ≤ 10^5, K ≤ 4. Subtask 2 (5 điểm): N ≤ 10^18, K ≤ 10.',
 sol=RD+'n, k = int(data[0]), int(data[1])\np = list(map(int, data[2:2+k]))\nkq = 0\nfor mask in range(1, 1 << k):\n    tich, bit = 1, 0\n    for i in range(k):\n        if mask >> i & 1:\n            tich *= p[i]; bit += 1\n    kq += n // tich if bit % 2 == 1 else -(n // tich)\nprint(kq)\n',
 alt='n,k=map(int,input().split()); p=list(map(int,input().split()))\nprint(sum(1 for x in range(1,n+1) if any(x%q==0 for q in p)))\n',
 gen=g_ch, altmax=5)
def g_tm(i,R):
    if i==1: return '2 3 2 13'
    pr=[13,97,998244353,1000000007,1000000009,999999937]
    p=R.choice(pr[:2] if i<=3 else pr)
    a=ri(R,0,10**18) if i!=4 else p*ri(R,1,100)
    return f'{a} {ri(R,0,10**18 if i>5 else 50)} {ri(R,0,10**18 if i>5 else 3)} {p}'
add(w=3, ma='THAPMU', ten='Tháp lũy thừa',
 de='Cho các số a, b, c và số nguyên tố p. Tính a^(b^c) mod p (lũy thừa b^c tính trước). Quy ước 0^0 = 1.',
 vao='Một dòng gồm a, b, c, p (0 ≤ a, b, c ≤ 10^18; p là số nguyên tố, 13 ≤ p ≤ 2·10^9).', ra='Một số nguyên là a^(b^c) mod p.',
 st='Subtask 1 (5 điểm): b ≤ 50, c ≤ 3. Subtask 2 (5 điểm): không giới hạn thêm.',
 sol=RD+'a, b, c, p = map(int, data[:4])\nif a % p == 0:\n    # a chia hết cho p: kết quả 0, trừ khi số mũ b^c = 0\n    print(1 % p if (b == 0 and c > 0) else 0)\nelse:\n    # định lý Fermat nhỏ: a^(p-1) ≡ 1 (mod p)\n    e = pow(b, c, p - 1)\n    print(pow(a, e, p))\n',
 alt='a,b,c,p=map(int,input().split())\nprint(pow(a,b**c,p))\n',
 gen=g_tm, altmax=5)

# ---- Buổi 4: sắp xếp nhiều tiêu chí ----
def g_xh(i,R):
    if i==1: return '5\nAn 8\nBinh 9\nChi 8\nDung 10\nEm 9'
    n=nsize(i,ri(R,1,30),10**5)
    return f'{n}\n'+'\n'.join(''.join(R.choice(string.ascii_uppercase if k==0 else string.ascii_lowercase) for k in range(ri(R,1,6)))+f' {ri(R,0,10 if i%2 else 1000)}' for _ in range(n))
add(w=4, ma='XEPHANG', ten='Bảng xếp hạng',
 de='Có N học sinh, mỗi bạn có tên và điểm. Xếp hạng theo điểm giảm dần; bạn bằng điểm thì xếp theo tên tăng dần (so sánh xâu thông thường). Thứ hạng tính theo kiểu thi đấu: các bạn bằng điểm có cùng thứ hạng, bạn kế tiếp có thứ hạng bằng số bạn đứng trước cộng 1 (ví dụ 1, 2, 2, 4).',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp theo: tên (chữ cái tiếng Anh, không dấu cách) và điểm (số nguyên từ 0 đến 1000). Tên có thể trùng nhau.', ra='N dòng theo thứ tự xếp hạng, mỗi dòng: thứ hạng, tên, điểm.',
 st='Subtask 1 (5 điểm): N ≤ 30. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nds = [(data[1 + 2*i], int(data[2 + 2*i])) for i in range(n)]\nds.sort(key=lambda x: (-x[1], x[0]))\nout = []\nfor k, (t, d) in enumerate(ds):\n    if k == 0 or d != ds[k - 1][1]: hang = k + 1\n    out.append(f"{hang} {t} {d}")\nprint("\\n".join(out))\n',
 alt='n=int(input()); L=[input().split() for _ in range(n)]\nL=[(t,int(d)) for t,d in L]\nL=sorted(L,key=lambda x:x[0]); L=sorted(L,key=lambda x:x[1],reverse=True)\nfor t,d in L: print(1+sum(1 for _,e in L if e>d),t,d)\n',
 gen=g_xh, altmax=5)
def g_dp(i,R):
    if i==1: return '4\n1 3\n2 5\n7 8\n8 10'
    n=nsize(i,ri(R,1,50),10**5); V=10**3 if i<=5 else 10**9; L=[]
    for _ in range(n):
        a=ri(R,0,V); L.append(f'{a} {a+ri(R,0,V//(10 if i%2 else 1000)+1)}')
    return f'{n}\n'+'\n'.join(L)
add(w=4, ma='PHUDOAN', ten='Phủ đoạn',
 de='Trên trục số có N đoạn [l_i, r_i]. Hãy tính tổng độ dài phần trục số được phủ bởi ít nhất một đoạn, và số đoạn rời nhau còn lại sau khi gộp các đoạn có điểm chung (hai đoạn chạm nhau tại một điểm cũng được gộp).',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp theo: l_i, r_i (0 ≤ l_i ≤ r_i ≤ 2·10^9).', ra='Một dòng gồm hai số: tổng độ dài được phủ và số đoạn sau khi gộp.',
 st='Subtask 1 (5 điểm): N ≤ 50, tọa độ ≤ 2000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nds = sorted((int(data[1 + 2*i]), int(data[2 + 2*i])) for i in range(n))\ntong = dem = 0\nl, r = ds[0]\nfor a, b in ds[1:]:\n    if a <= r:\n        r = max(r, b)\n    else:\n        tong += r - l; dem += 1\n        l, r = a, b\ntong += r - l; dem += 1\nprint(tong, dem)\n',
 alt='n=int(input()); D=[tuple(map(int,input().split())) for _ in range(n)]\nM=max(b for a,b in D)+2\nc=[0]*(2*M+2)\nfor a,b in D:\n    for x in range(2*a,2*b+1): c[x]=1\ndl=sum(1 for x in range(0,2*M,2) if c[x] and c[x+1] and c[x+2])\nseg=sum(1 for x in range(len(c)) if c[x] and (x==0 or not c[x-1]))\nprint(dl,seg)\n',
 gen=g_dp, altmax=5)
add(w=4, ma='CAPGAN', altmax=5, ten='Hai điểm gần nhau nhất',
 de='Cho N điểm trên trục số (tọa độ nguyên, có thể trùng nhau). Tìm khoảng cách nhỏ nhất giữa hai điểm khác chỉ số, và đếm số cặp điểm đạt khoảng cách đó.',
 vao='Dòng 1: N (2 ≤ N ≤ 10^5). Dòng 2: N số nguyên x_i (|x_i| ≤ 10^9).', ra='Một dòng gồm hai số: khoảng cách nhỏ nhất và số cặp đạt.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\na = sorted(map(int, data[1:1+n]))\nd = min(a[i+1] - a[i] for i in range(n - 1))\nif d > 0:\n    print(d, sum(1 for i in range(n - 1) if a[i+1] - a[i] == d))\nelse:\n    # khoảng cách 0: đếm cặp trong từng nhóm giá trị bằng nhau\n    from collections import Counter\n    print(0, sum(c * (c - 1) // 2 for c in Counter(a).values()))\n',
 alt='n=int(input()); a=list(map(int,input().split()))\nd=min(abs(a[i]-a[j]) for i in range(n) for j in range(i+1,n))\nprint(d,sum(1 for i in range(n) for j in range(i+1,n) if abs(a[i]-a[j])==d))\n',
 gen=lambda i,R: '5\n10 3 7 14 6' if i==1 else (lambda n: f'{n}\n'+day(R,n,-(10**9 if i in (4,6,8) else 10**3),10**9 if i in (4,6,8) else 10**3))(nsize(i,ri(R,2,1000),10**5)))

# ---- Buổi 5: xâu nâng cao ----
def g_an(i,R):
    if i==1: return '6\nlisten\nsilent\nabc\nenlist\ncab\nz'
    n=nsize(i,ri(R,1,40),10**5); base=[''.join(R.choice('abcde') for _ in range(ri(R,1,5))) for _ in range(max(1,n//3))]
    L=[]
    for _ in range(n):
        w=list(R.choice(base)); R.shuffle(w); L.append(''.join(w))
    return f'{n}\n'+'\n'.join(L)
add(w=5, ma='DAOCHU', ten='Nhóm từ đảo chữ',
 de='Hai từ là đảo chữ của nhau nếu sắp xếp lại các chữ cái của từ này được từ kia (ví dụ listen và silent). Cho N từ, chia chúng thành các nhóm mà hai từ cùng nhóm là đảo chữ của nhau. Cho biết số nhóm và số từ của nhóm đông nhất.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp theo, mỗi dòng một từ gồm chữ cái thường, dài không quá 20.', ra='Một dòng gồm hai số: số nhóm và số từ của nhóm đông nhất.',
 st='Subtask 1 (5 điểm): N ≤ 40. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nnhom = {}\nfor w in data[1:1+n]:\n    k = "".join(sorted(w))\n    nhom[k] = nhom.get(k, 0) + 1\nprint(len(nhom), max(nhom.values()))\n',
 alt='from collections import Counter\nn=int(input()); W=[input().strip() for _ in range(n)]\ng=[]\nfor w in W:\n    for G in g:\n        if Counter(G[0])==Counter(w): G.append(w); break\n    else: g.append([w])\nprint(len(g),max(len(G) for G in g))\n',
 gen=g_an, altmax=5)
def g_xc(i,R):
    if i==1: return 'abababa\naba'
    n=nsize(i,ri(R,5,200),10**5); al='ab' if i%2 else 'abc'
    s=''.join(R.choice(al) for _ in range(n)); m=ri(R,1,min(5,n)) if i!=9 else 1000
    if i==10: s='a'*n; return s+'\n'+'a'*50
    return s+'\n'+''.join(R.choice(al) for _ in range(min(m,n)))
add(w=5, ma='TIMXAU', ten='Tìm xâu mẫu',
 de='Cho xâu S và xâu mẫu P. Đếm số lần P xuất hiện trong S (các lần xuất hiện được phép chồng lên nhau) và in vị trí bắt đầu của lần xuất hiện đầu tiên (đánh số từ 1), hoặc -1 nếu không có.',
 vao='Dòng 1: xâu S. Dòng 2: xâu P (1 ≤ |P| ≤ |S| ≤ 10^5, chỉ gồm chữ cái thường).', ra='Một dòng gồm hai số: số lần xuất hiện và vị trí đầu tiên.',
 st='Subtask 1 (5 điểm): |S| ≤ 200. Subtask 2 (5 điểm): |S| ≤ 10^5.',
 sol=RD+'s, p = data[0], data[1]\ndem, dau = 0, -1\nk = s.find(p)\nif k != -1: dau = k + 1\nwhile k != -1:\n    dem += 1\n    k = s.find(p, k + 1)\nprint(dem, dau)\n',
 alt='s=input().strip(); p=input().strip()\nv=[i+1 for i in range(len(s)-len(p)+1) if s[i:i+len(p)]==p]\nprint(len(v), v[0] if v else -1)\n',
 gen=g_xc, altmax=7)
add(w=5, ma='DOIXUNGDAI', ten='Xâu con đối xứng dài nhất',
 de='Cho xâu S. Tìm độ dài của xâu con liên tiếp dài nhất là xâu đối xứng (đọc xuôi và ngược như nhau).',
 vao='Một dòng là xâu S gồm chữ cái thường (1 ≤ |S| ≤ 1000).', ra='Một số nguyên là độ dài lớn nhất.',
 st='Subtask 1 (5 điểm): |S| ≤ 100. Subtask 2 (5 điểm): |S| ≤ 1000.',
 sol=RD+'s = data[0]\nn = len(s)\nbest = 1\nfor c in range(n):\n    for l, r in ((c, c), (c, c + 1)):     # tâm lẻ và tâm chẵn\n        while l >= 0 and r < n and s[l] == s[r]:\n            l -= 1; r += 1\n        best = max(best, r - l - 1)\nprint(best)\n',
 alt='s=input().strip(); n=len(s)\nprint(max(j-i for i in range(n) for j in range(i+1,n+1) if s[i:j]==s[i:j][::-1]))\n',
 gen=lambda i,R: 'abacdcaba' if i==1 else ('a'*1000 if i==10 else ''.join(R.choice('ab' if i%2 else 'abcd') for _ in range(nsize(i,ri(R,1,100),1000)))), altmax=5)

# ---- Buổi 6: mảng 2 chiều ----
def luoi(R,m,n,lo,hi): return '\n'.join(day(R,n,lo,hi) for _ in range(m))
def g_hcn(i,R):
    if i==1: return '3 4 2\n1 2 3 4\n5 6 7 8\n9 10 11 12\n1 1 2 2\n2 2 3 4'
    m,n=(ri(R,1,20),ri(R,1,20)) if i<=5 else (500,500); q=ri(R,1,50) if i<=5 else 10**5
    L=[f'{m} {n} {q}', luoi(R,m,n,-10**9,10**9)]
    for _ in range(q):
        a=ri(R,1,m); b=ri(R,1,n); L.append(f'{a} {b} {ri(R,a,m)} {ri(R,b,n)}')
    return '\n'.join(L)
add(w=6, ma='TONGHCN', ten='Tổng hình chữ nhật',
 de='Cho bảng số M hàng N cột và Q câu hỏi. Mỗi câu hỏi gồm x1, y1, x2, y2: tính tổng các ô từ hàng x1 đến x2, từ cột y1 đến y2.',
 vao='Dòng 1: M, N, Q. M dòng tiếp theo, mỗi dòng N số nguyên (|a| ≤ 10^9). Q dòng tiếp theo: x1 y1 x2 y2 (1 ≤ x1 ≤ x2 ≤ M; 1 ≤ y1 ≤ y2 ≤ N).', ra='Q dòng, mỗi dòng một tổng.',
 st='Subtask 1 (5 điểm): M, N ≤ 20; Q ≤ 50. Subtask 2 (5 điểm): M, N ≤ 500; Q ≤ 10^5.',
 sol=RD+'m, n, q = int(data[0]), int(data[1]), int(data[2])\nk = 3\ns = [[0] * (n + 1) for _ in range(m + 1)]\nfor i in range(1, m + 1):\n    hang, si, st = 0, s[i], s[i - 1]\n    for j in range(1, n + 1):\n        hang += int(data[k]); k += 1\n        si[j] = st[j] + hang\nout = []\nfor _ in range(q):\n    a, b, c, d = int(data[k]), int(data[k+1]), int(data[k+2]), int(data[k+3]); k += 4\n    out.append(s[c][d] - s[a-1][d] - s[c][b-1] + s[a-1][b-1])\nprint("\\n".join(map(str, out)))\n',
 alt='m,n,q=map(int,input().split()); A=[list(map(int,input().split())) for _ in range(m)]\nfor _ in range(q):\n    a,b,c,d=map(int,input().split())\n    print(sum(A[i][j] for i in range(a-1,c) for j in range(b-1,d)))\n',
 gen=g_hcn, altmax=5)
def g_vm(i,R):
    if i==1: return '3 4 2\n1 2 3 4\n5 6 7 8\n9 1 1 1'
    m,n=(ri(R,1,15),ri(R,1,15)) if i<=5 else (500,500)
    return f'{m} {n} {ri(R,1,min(m,n))}\n'+luoi(R,m,n,-10**6,10**6)
add(w=6, ma='VUONGMAX', ten='Mảnh vườn vuông tốt nhất',
 de='Một khu đất chia thành bảng M × N ô, mỗi ô có giá trị (có thể âm). Chọn một hình vuông K × K ô liền nhau sao cho tổng giá trị lớn nhất.',
 vao='Dòng 1: M, N, K (1 ≤ K ≤ min(M, N)). M dòng tiếp theo, mỗi dòng N số nguyên (|a| ≤ 10^6).', ra='Một số nguyên là tổng lớn nhất.',
 st='Subtask 1 (5 điểm): M, N ≤ 15. Subtask 2 (5 điểm): M, N ≤ 500.',
 sol=RD+'m, n, kk = int(data[0]), int(data[1]), int(data[2])\nk = 3\ns = [[0] * (n + 1) for _ in range(m + 1)]\nfor i in range(1, m + 1):\n    hang, si, st = 0, s[i], s[i - 1]\n    for j in range(1, n + 1):\n        hang += int(data[k]); k += 1\n        si[j] = st[j] + hang\nbest = None\nfor i in range(kk, m + 1):\n    a, b = s[i], s[i - kk]\n    for j in range(kk, n + 1):\n        t = a[j] - b[j] - a[j - kk] + b[j - kk]\n        if best is None or t > best: best = t\nprint(best)\n',
 alt='m,n,k=map(int,input().split()); A=[list(map(int,input().split())) for _ in range(m)]\nprint(max(sum(A[x][y] for x in range(i,i+k) for y in range(j,j+k)) for i in range(m-k+1) for j in range(n-k+1)))\n',
 gen=g_vm, altmax=5)
add(w=6, ma='XOANOC', ten='Duyệt xoắn ốc',
 de='Cho bảng số M hàng N cột. In các phần tử theo thứ tự xoắn ốc: bắt đầu từ ô (1, 1), đi sang phải hết hàng đầu, xuống dưới hết cột cuối, sang trái hết hàng cuối, lên trên, rồi tiếp tục với phần bảng bên trong.',
 vao='Dòng 1: M, N (1 ≤ M, N ≤ 300). M dòng tiếp theo, mỗi dòng N số nguyên.', ra='Một dòng gồm M × N số theo thứ tự xoắn ốc.',
 st='Subtask 1 (5 điểm): M, N ≤ 10. Subtask 2 (5 điểm): M, N ≤ 300.',
 sol=RD+'m, n = int(data[0]), int(data[1])\na = [data[2 + i*n: 2 + (i+1)*n] for i in range(m)]\nkq = []\ntr, dg, tr2, ph = 0, m - 1, 0, n - 1   # hàng trên, hàng dưới, cột trái, cột phải\nwhile tr <= dg and tr2 <= ph:\n    for j in range(tr2, ph + 1): kq.append(a[tr][j])\n    for i in range(tr + 1, dg + 1): kq.append(a[i][ph])\n    if tr < dg:\n        for j in range(ph - 1, tr2 - 1, -1): kq.append(a[dg][j])\n    if tr2 < ph:\n        for i in range(dg - 1, tr, -1): kq.append(a[i][tr2])\n    tr += 1; dg -= 1; tr2 += 1; ph -= 1\nprint(" ".join(kq))\n',
 alt='m,n=map(int,input().split()); A=[input().split() for _ in range(m)]\nseen=[[0]*n for _ in range(m)]; r=c=0; dr,dc=0,1; out=[]\nfor _ in range(m*n):\n    out.append(A[r][c]); seen[r][c]=1\n    nr,nc=r+dr,c+dc\n    if not(0<=nr<m and 0<=nc<n) or seen[nr][nc]:\n        dr,dc=dc,-dr; nr,nc=r+dr,c+dc\n    r,c=nr,nc\nprint(" ".join(out))\n',
 gen=lambda i,R: '3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12' if i==1 else (lambda m,n: f'{m} {n}\n'+luoi(R,m,n,-99,99))(*( (ri(R,1,10),ri(R,1,10)) if i<=5 else ((300,300) if i>=9 else (ri(R,1,300),ri(R,1,300))) )))

# ---- Buổi 7: đệ quy ----
add(w=7, ma='NHIPHAN', ten='Xâu nhị phân không có hai số 1 liền nhau',
 de='Liệt kê theo thứ tự từ điển tất cả các xâu nhị phân độ dài N không có hai chữ số 1 đứng liền nhau.',
 vao='Một số nguyên N (1 ≤ N ≤ 18).', ra='Dòng 1: số lượng xâu. Các dòng tiếp theo: các xâu theo thứ tự từ điển.',
 st='Subtask 1 (5 điểm): N ≤ 8. Subtask 2 (5 điểm): N ≤ 18.',
 sol='import sys\nsys.setrecursionlimit(1000)\nn = int(input())\nkq = []\ndef sinh(s):\n    if len(s) == n:\n        kq.append(s); return\n    sinh(s + "0")\n    if not s or s[-1] == "0":\n        sinh(s + "1")\nsinh("")\nprint(len(kq))\nprint("\\n".join(kq))\n',
 alt='n=int(input())\nL=[format(x,"0%db"%n) for x in range(1<<n) if "11" not in format(x,"0%db"%n)]\nprint(len(L)); print("\\n".join(L))\n',
 gen=lambda i,R: {1:'3',2:'1',3:'2',4:'5',5:'8',6:'10',7:'13',8:'15',9:'17',10:'18'}[i])
def g_hn(i,R):
    if i==1: return '3 4'
    n=ri(R,1,10) if i<=5 else ri(R,40,60)
    return f'{n} {ri(R,1,2**n-1)}'
add(w=7, ma='THAPHN', ten='Tháp Hà Nội',
 de='Có 3 cọc A, B, C và N đĩa ở cọc A (đĩa to dưới, đĩa nhỏ trên, đánh số 1 là đĩa nhỏ nhất). Cần chuyển cả N đĩa sang cọc C, mỗi lần chuyển một đĩa trên cùng, không đặt đĩa to lên đĩa nhỏ, với số lần chuyển ít nhất theo cách quen thuộc: chuyển N − 1 đĩa từ A sang B (qua C), chuyển đĩa N từ A sang C, rồi chuyển N − 1 đĩa từ B sang C (qua A). Cho biết số lần chuyển ít nhất và lần chuyển thứ K là chuyển đĩa nào, từ cọc nào sang cọc nào.',
 vao='Một dòng gồm N, K (1 ≤ N ≤ 60; 1 ≤ K ≤ 2^N − 1).', ra='Dòng 1: số lần chuyển ít nhất. Dòng 2: số hiệu đĩa, cọc đi, cọc đến của lần chuyển thứ K (cách nhau dấu cách).',
 st='Subtask 1 (5 điểm): N ≤ 10. Subtask 2 (5 điểm): N ≤ 60.',
 sol='n, k = map(int, input().split())\ndef tim(n, k, tu, qua, den):\n    giua = 1 << (n - 1)          # lần chuyển đĩa n là lần thứ 2^(n-1)\n    if k == giua: return (n, tu, den)\n    if k < giua: return tim(n - 1, k, tu, den, qua)\n    return tim(n - 1, k - giua, qua, tu, den)\nprint((1 << n) - 1)\nprint(*tim(n, k, "A", "B", "C"))\n',
 alt='n,k=map(int,input().split())\nL=[]\ndef h(n,a,b,c):\n    if n==0: return\n    h(n-1,a,c,b); L.append((n,a,c)); h(n-1,b,a,c)\nh(n,"A","B","C")\nprint(len(L)); print(*L[k-1])\n',
 gen=g_hn, altmax=5)
add(w=7, ma='PHANTICH', ten='Phân tích thành tổng',
 de='Đếm số cách viết số nguyên dương N thành tổng các số nguyên dương, không tính thứ tự các số hạng (ví dụ 4 = 4 = 3+1 = 2+2 = 2+1+1 = 1+1+1+1: có 5 cách).',
 vao='Một số nguyên N (1 ≤ N ≤ 120).', ra='Một số nguyên là số cách.',
 st='Subtask 1 (5 điểm): N ≤ 25. Subtask 2 (5 điểm): N ≤ 120.',
 sol='import sys\nsys.setrecursionlimit(1000)   # giống giới hạn của máy chấm trên web\nfrom functools import lru_cache\nn = int(input())\n@lru_cache(maxsize=None)\ndef dem(n, m):\n    # số cách viết n thành tổng các số hạng không vượt quá m\n    if n == 0: return 1\n    if m == 0: return 0\n    if m > n: return dem(n, n)\n    return dem(n, m - 1) + dem(n - m, m)\nprint(dem(n, n))\n',
 alt='n=int(input())\nf=[1]+[0]*n\nfor k in range(1,n+1):\n    for s in range(k,n+1): f[s]+=f[s-k]\nprint(f[n])\n',
 gen=lambda i,R: {1:'4',2:'1',3:'7',4:'20',5:'25',6:'60',7:'85',8:'100',9:'115',10:'120'}[i])

# ---- Buổi 8: tìm kiếm nhị phân và bisect ----
add(w=8, ma='DEMKHOANG', altmax=5, ten='Đếm số trong khoảng',
 de='Cho dãy N số nguyên và Q câu hỏi, mỗi câu hỏi gồm hai số L, R (L ≤ R): đếm số phần tử của dãy có giá trị nằm trong đoạn [L, R].',
 vao='Dòng 1: N, Q (1 ≤ N, Q ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9). Q dòng tiếp: L, R.', ra='Q dòng, mỗi dòng một kết quả.',
 st='Subtask 1 (5 điểm): N, Q ≤ 1000. Subtask 2 (5 điểm): N, Q ≤ 10^5.',
 sol=RD+'from bisect import bisect_left, bisect_right\nn, q = int(data[0]), int(data[1])\na = sorted(map(int, data[2:2+n]))\nkq = []\nfor i in range(q):\n    l, r = int(data[2+n+2*i]), int(data[3+n+2*i])\n    kq.append(bisect_right(a, r) - bisect_left(a, l))\nprint("\\n".join(map(str, kq)))\n',
 alt='n,q=map(int,input().split()); a=list(map(int,input().split()))\nfor _ in range(q):\n    l,r=map(int,input().split()); print(sum(1 for x in a if l<=x<=r))\n',
 gen=lambda i,R: '6 3\n5 1 9 3 5 7\n3 5\n6 6\n0 100' if i==1 else (lambda n,q,hi: f'{n} {q}\n'+day(R,n,-hi,hi)+'\n'+'\n'.join((lambda l: f'{l} {l+ri(R,0,hi)}')(ri(R,-hi,hi)) for _ in range(q)))(nsize(i,ri(R,1,1000),10**5),nsize(i,ri(R,1,1000),10**5),20 if i<=3 else 10**9))
add(w=8, ma='GIATRIGAN', altmax=5, ten='Giá trị gần nhất',
 de='Cho dãy N số nguyên và Q số x. Với mỗi x, tìm phần tử của dãy có giá trị gần x nhất (|a_i − x| nhỏ nhất); nếu có hai giá trị cách đều thì chọn giá trị nhỏ hơn.',
 vao='Dòng 1: N, Q (1 ≤ N, Q ≤ 10^5). Dòng 2: N số nguyên a_i. Dòng 3: Q số nguyên x (mọi số có trị tuyệt đối ≤ 10^9).', ra='Một dòng gồm Q số là kết quả cho từng x.',
 st='Subtask 1 (5 điểm): N, Q ≤ 1000. Subtask 2 (5 điểm): N, Q ≤ 10^5.',
 sol=RD+'from bisect import bisect_left\nn, q = int(data[0]), int(data[1])\na = sorted(map(int, data[2:2+n]))\nkq = []\nfor x in map(int, data[2+n:2+n+q]):\n    k = bisect_left(a, x)          # a[k] là phần tử nhỏ nhất ≥ x\n    ung = []\n    if k < n: ung.append(a[k])\n    if k > 0: ung.append(a[k-1])\n    kq.append(min(ung, key=lambda v: (abs(v - x), v)))\nprint(*kq)\n',
 alt='n,q=map(int,input().split()); a=list(map(int,input().split()))\nprint(*[min(a,key=lambda v:(abs(v-x),v)) for x in map(int,input().split())])\n',
 gen=lambda i,R: '5 4\n10 3 7 20 15\n8 5 17 100' if i==1 else (lambda n,q,hi: f'{n} {q}\n'+day(R,n,-hi,hi)+'\n'+day(R,q,-hi-5,hi+5))(nsize(i,ri(R,1,1000),10**5),nsize(i,ri(R,1,1000),10**5),30 if i<=3 else 10**9))
add(w=8, ma='CAPCHENH', altmax=5, ten='Cặp chênh lệch nhỏ',
 de='Cho dãy N số nguyên và số D. Đếm số cặp (i, j) với i < j mà |a_i − a_j| ≤ D.',
 vao='Dòng 1: N, D (1 ≤ N ≤ 10^5; 0 ≤ D ≤ 10^9). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là số cặp.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'from bisect import bisect_right\nn, d = int(data[0]), int(data[1])\na = sorted(map(int, data[2:2+n]))\nkq = 0\nfor i in range(n):\n    # các phần tử đứng sau i có giá trị ≤ a[i] + d\n    kq += bisect_right(a, a[i] + d) - i - 1\nprint(kq)\n',
 alt='n,d=map(int,input().split()); a=list(map(int,input().split()))\nprint(sum(1 for i in range(n) for j in range(i+1,n) if abs(a[i]-a[j])<=d))\n',
 gen=lambda i,R: '5 2\n1 4 2 8 3' if i==1 else (lambda n: f'{n} {ri(R,0,[0,0,3,0,10,100,10,10**6,0,10**9,1000][i])}\n'+day(R,n,-[0,0,10,10,100,10**4,10**4,10**9,5,10**9,10**6][i],[0,0,10,10,100,10**4,10**4,10**9,5,10**9,10**6][i]))(nsize(i,ri(R,1,1000),10**5)))

# ---- Buổi 8: đề kiểm tra GĐ1 (3 bài, 120 phút) ----
SANG='def sang(n):\n    nt = bytearray([1]) * (n + 1)\n    nt[0] = 0\n    if n >= 1: nt[1] = 0\n    i = 2\n    while i * i <= n:\n        if nt[i]:\n            nt[i*i::i] = bytearray(len(range(i*i, n + 1, i)))\n        i += 1\n    return nt\n'
add(w=8, kt=True, ma='BAUOC', ten='Số có đúng ba ước',
 de='Đếm số lượng số nguyên trong đoạn [A, B] có đúng 3 ước dương.',
 vao='Một dòng gồm A, B (1 ≤ A ≤ B ≤ 10^12).', ra='Một số nguyên là số lượng.',
 st='Subtask 1 (4 điểm): B ≤ 10^4. Subtask 2 (6 điểm): B ≤ 10^12.',
 sol=SANG+'import math\na, b = map(int, input().split())\nnt = sang(math.isqrt(b))\n# số có đúng 3 ước là bình phương của một số nguyên tố\nlo, hi = math.isqrt(a - 1), math.isqrt(b)\nprint(sum(nt[lo + 1:hi + 1]))\n',
 alt='a,b=map(int,input().split())\ndef d(n):\n    c=0;i=1\n    while i*i<=n:\n        if n%i==0: c+= 1 if i*i==n else 2\n        i+=1\n    return c\nprint(sum(1 for x in range(a,b+1) if d(x)==3))\n',
 gen=lambda i,R: {1:'1 50',2:'1 1',3:'4 4'}.get(i) or ((lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**4),ri(R,1,10**4)))) if i<=5 else ('1 1000000000000' if i==10 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**12),ri(R,1,10**12)))))), altmax=5)
add(w=8, kt=True, ma='CHONHOP', ten='Chọn hộp quà',
 de='Có N hộp quà với khối lượng a_i. Cần chọn K hộp sao cho chênh lệch giữa hộp nặng nhất và hộp nhẹ nhất trong K hộp được chọn là nhỏ nhất. In chênh lệch đó.',
 vao='Dòng 1: N, K (1 ≤ K ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (1 ≤ a_i ≤ 10^9).', ra='Một số nguyên là chênh lệch nhỏ nhất.',
 st='Subtask 1 (4 điểm): N ≤ 15. Subtask 2 (6 điểm): N ≤ 10^5.',
 sol=RD+'n, k = int(data[0]), int(data[1])\na = sorted(map(int, data[2:2+n]))\nprint(min(a[i + k - 1] - a[i] for i in range(n - k + 1)))\n',
 alt='from itertools import combinations\nn,k=map(int,input().split()); a=list(map(int,input().split()))\nprint(min(max(c)-min(c) for c in combinations(a,k)))\n',
 gen=lambda i,R: '6 3\n10 4 7 20 5 13' if i==1 else (lambda n: f'{n} {ri(R,1,n)}\n'+day(R,n,1,10**9))(nsize(i,ri(R,1,15),10**5)), altmax=5)
def g_ct(i,R):
    if i==1: return '3 3\n1 2 3\n4 5 6\n7 8 9'
    m,n=(ri(R,1,10),ri(R,1,10)) if i<=5 else (ri(R,500,1000),ri(R,500,1000))
    return f'{m} {n}\n'+luoi(R,m,n,-10**6,10**6)
add(w=8, kt=True, ma='CHUTHAP', ten='Đặt trạm phát sóng',
 de='Một thành phố là bảng M × N ô, mỗi ô có số dân (có thể âm nếu là vùng cấm, coi như bị trừ điểm). Đặt một trạm phát sóng tại một ô; trạm phủ toàn bộ hàng và toàn bộ cột chứa ô đó. Hãy chọn ô đặt trạm để tổng giá trị các ô được phủ (ô đặt trạm chỉ tính một lần) là lớn nhất.',
 vao='Dòng 1: M, N (1 ≤ M, N ≤ 1000). M dòng tiếp theo, mỗi dòng N số nguyên (|a| ≤ 10^6).', ra='Một số nguyên là tổng lớn nhất.',
 st='Subtask 1 (4 điểm): M, N ≤ 10. Subtask 2 (6 điểm): M, N ≤ 1000.',
 sol=RD+'m, n = int(data[0]), int(data[1])\na = [list(map(int, data[2 + i*n: 2 + (i+1)*n])) for i in range(m)]\nhang = [sum(r) for r in a]\ncot = [sum(c) for c in zip(*a)]\nprint(max(hang[i] + cot[j] - a[i][j] for i in range(m) for j in range(n)))\n',
 alt='m,n=map(int,input().split()); A=[list(map(int,input().split())) for _ in range(m)]\nb=None\nfor i in range(m):\n    for j in range(n):\n        t=sum(A[i])+sum(A[x][j] for x in range(m))-A[i][j]\n        if b is None or t>b: b=t\nprint(b)\n',
 gen=g_ct, altmax=5)
