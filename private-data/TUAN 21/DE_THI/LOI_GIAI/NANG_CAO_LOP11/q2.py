# -*- coding: utf-8 -*-
# Nâng cao lớp 11 – GĐ2 (buổi 9–16): kỹ thuật Dạng 2. sol/alt đọc stdin; học sinh nộp bản đọc/ghi tệp.
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)
def day(R,n,lo,hi): return ' '.join(str(ri(R,lo,hi)) for _ in range(n))
RD = 'import sys\ndata = sys.stdin.read().split()\n'
def nsize(i, small, big): return small if i <= 5 else big
L = lambda xs: ' '.join(map(str, xs))

# ---- Buổi 9: hai con trỏ, cửa sổ trượt ----
add(w=9, ma='DOANNGAN', altmax=5, ten='Đoạn ngắn nhất đủ tổng',
 de='Cho dãy N số nguyên dương và số S. Tìm độ dài ngắn nhất của một đoạn con liên tiếp có tổng không nhỏ hơn S. Nếu không có đoạn nào thỏa mãn, in 0.',
 vao='Dòng 1: N, S (1 ≤ N ≤ 10^5; 1 ≤ S ≤ 10^9). Dòng 2: N số nguyên a_i (1 ≤ a_i ≤ 10^4).', ra='Một số nguyên là độ dài ngắn nhất (hoặc 0).',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n, s = int(data[0]), int(data[1])\na = list(map(int, data[2:2+n]))\nkq = n + 1\nl = t = 0\nfor r in range(n):\n    t += a[r]\n    while t - a[l] >= s:\n        t -= a[l]; l += 1\n    if t >= s: kq = min(kq, r - l + 1)\nprint(kq if kq <= n else 0)\n',
 alt='n,s=map(int,input().split()); a=list(map(int,input().split()))\nb=0\nfor i in range(n):\n    t=0\n    for j in range(i,n):\n        t+=a[j]\n        if t>=s:\n            if b==0 or j-i+1<b: b=j-i+1\n            break\nprint(b)\n',
 gen=lambda i,R: '6 15\n2 3 7 1 8 4' if i==1 else (lambda n: (lambda a: f'{n} {ri(R,1,sum(a)+(5 if i==4 else 0))}\n'+L(a))([ri(R,1,10 if i<4 else 10**4) for _ in range(n)]))(nsize(i,ri(R,1,1000),10**5)))
add(w=9, ma='KHACBIET', altmax=5, ten='Đoạn dài nhất không lặp',
 de='Cho dãy N số nguyên. Tìm độ dài lớn nhất của một đoạn con liên tiếp mà các phần tử trong đoạn đôi một khác nhau.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là độ dài lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\na = data[1:1+n]\ncuoi = {}\nl = kq = 0\nfor r in range(n):\n    x = a[r]\n    if x in cuoi and cuoi[x] >= l: l = cuoi[x] + 1\n    cuoi[x] = r\n    kq = max(kq, r - l + 1)\nprint(kq)\n',
 alt='n=int(input()); a=input().split()\nb=0\nfor i in range(n):\n    s=set()\n    for j in range(i,n):\n        if a[j] in s: break\n        s.add(a[j])\n    b=max(b,len(s))\nprint(b)\n',
 gen=lambda i,R: '8\n1 2 3 1 4 5 3 2' if i==1 else (lambda n: f'{n}\n'+day(R,n,1,[0,0,5,30,1,200,10,1000,50000,10**9,10**5][i]))(nsize(i,ri(R,1,1000),10**5)))
add(w=9, ma='DEMDOANK', altmax=5, ten='Đếm đoạn ít giá trị',
 de='Cho dãy N số nguyên và số K. Đếm số đoạn con liên tiếp [l, r] mà trong đoạn có không quá K giá trị khác nhau.',
 vao='Dòng 1: N, K (1 ≤ K ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là số đoạn thỏa mãn.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n, k = int(data[0]), int(data[1])\na = data[2:2+n]\ndem = {}\nl = kq = 0\nfor r in range(n):\n    dem[a[r]] = dem.get(a[r], 0) + 1\n    while len(dem) > k:\n        dem[a[l]] -= 1\n        if dem[a[l]] == 0: del dem[a[l]]\n        l += 1\n    kq += r - l + 1\nprint(kq)\n',
 alt='n,k=map(int,input().split()); a=input().split()\nc=0\nfor i in range(n):\n    s=set()\n    for j in range(i,n):\n        s.add(a[j])\n        if len(s)>k: break\n        c+=1\nprint(c)\n',
 gen=lambda i,R: '5 2\n1 2 1 3 3' if i==1 else (lambda n: f'{n} {ri(R,1,min(n,[0,0,3,5,1,8,5,20,3,100,1][i]))}\n'+day(R,n,1,[0,0,4,10,3,30,10,50,5,1000,10**9][i]))(nsize(i,ri(R,1,1000),10**5)))

# ---- Buổi 10: chặt nhị phân theo đáp án ----
add(w=10, ma='CATGO', altmax=5, ten='Cắt gỗ',
 de='Có N khúc gỗ, khúc thứ i dài a_i. Cần cắt ra ít nhất K đoạn có cùng độ dài nguyên L (phần thừa bỏ đi, không được nối các khúc). Tìm L lớn nhất. Nếu không cắt được (kể cả với L = 1) thì in 0.',
 vao='Dòng 1: N, K (1 ≤ N ≤ 10^5; 1 ≤ K ≤ 10^9). Dòng 2: N số nguyên a_i (1 ≤ a_i ≤ 10^9).', ra='Một số nguyên là L lớn nhất (hoặc 0).',
 st='Subtask 1 (5 điểm): N ≤ 100, a_i ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5, a_i ≤ 10^9.',
 sol=RD+'n, k = int(data[0]), int(data[1])\na = list(map(int, data[2:2+n]))\ndef du(L):\n    return sum(x // L for x in a) >= k\nlo, hi = 0, max(a)\nwhile lo < hi:\n    m = (lo + hi + 1) // 2\n    if du(m): lo = m\n    else: hi = m - 1\nprint(lo)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nb=0\nfor L in range(max(a),0,-1):\n    if sum(x//L for x in a)>=k: b=L; break\nprint(b)\n',
 gen=lambda i,R: '3 7\n10 15 12' if i==1 else (lambda n,hi: (lambda a: f'{n} {ri(R,1,sum(a)+(3 if i==4 else 0))}\n'+L(a))([ri(R,1,hi) for _ in range(n)]))(nsize(i,ri(R,1,100),10**5), 1000 if i<=5 else 10**9))
add(w=10, ma='CHIADAY', altmax=5, ten='Chia dãy thành K phần',
 de='Cho dãy N số nguyên không âm. Chia dãy thành đúng K đoạn liên tiếp khác rỗng sao cho tổng lớn nhất trong các đoạn là nhỏ nhất. In giá trị nhỏ nhất đó.',
 vao='Dòng 1: N, K (1 ≤ K ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (0 ≤ a_i ≤ 10^9).', ra='Một số nguyên là giá trị nhỏ nhất của tổng đoạn lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 50. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n, k = int(data[0]), int(data[1])\na = list(map(int, data[2:2+n]))\ndef duoc(X):\n    # chia tham lam: mỗi đoạn có tổng không vượt quá X, đếm số đoạn cần dùng\n    so, t = 1, 0\n    for x in a:\n        if t + x > X: so += 1; t = x\n        else: t += x\n    return so <= k\nlo, hi = max(a), sum(a)\nwhile lo < hi:\n    m = (lo + hi) // 2\n    if duoc(m): hi = m\n    else: lo = m + 1\nprint(lo)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nINF=float("inf"); p=[0]\nfor x in a: p.append(p[-1]+x)\nf=[[INF]*(n+1) for _ in range(k+1)]; f[0][0]=0\nfor j in range(1,k+1):\n    for i in range(1,n+1):\n        f[j][i]=min(max(f[j-1][t],p[i]-p[t]) for t in range(i))\nprint(f[k][n])\n',
 gen=lambda i,R: '5 2\n7 2 5 10 8' if i==1 else (lambda n: f'{n} {ri(R,1,n) if i!=4 else n}\n'+day(R,n,0,[0,0,10,100,5,1000,10**9,10**4,10**9,10**9,10**9][i]))(nsize(i,ri(R,1,50),10**5)))
add(w=10, ma='MAYIN', altmax=5, ten='Phòng máy in',
 de='Phòng có N máy in chạy song song; máy thứ i in xong một trang mất đúng t_i giây. Cần in M trang (mỗi trang chỉ in một lần). Hỏi ít nhất bao nhiêu giây thì in xong cả M trang?',
 vao='Dòng 1: N, M (1 ≤ N ≤ 10^5; 1 ≤ M ≤ 10^9). Dòng 2: N số nguyên t_i (1 ≤ t_i ≤ 10^9).', ra='Một số nguyên là thời gian ít nhất.',
 st='Subtask 1 (5 điểm): N ≤ 100, M ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5, M ≤ 10^9.',
 sol=RD+'n, m = int(data[0]), int(data[1])\nt = list(map(int, data[2:2+n]))\nlo, hi = 1, min(t) * m\nwhile lo < hi:\n    T = (lo + hi) // 2\n    if sum(T // x for x in t) >= m: hi = T\n    else: lo = T + 1\nprint(lo)\n',
 alt='import heapq\nn,m=map(int,input().split()); t=list(map(int,input().split()))\nh=[(x,x) for x in t]; heapq.heapify(h)\nfor _ in range(m):\n    a,x=heapq.heappop(h); heapq.heappush(h,(a+x,x))\nprint(a)\n',
 gen=lambda i,R: '3 10\n2 3 7' if i==1 else (lambda n: f'{n} {ri(R,1,1000) if i<=5 else ri(R,10**8,10**9)}\n'+day(R,n,1,10 if i<=5 else 10**9))(nsize(i,ri(R,1,100),10**5)))

# ---- Buổi 11: tham lam ----
add(w=11, ma='LICHHOP', altmax=5, ten='Xếp lịch họp',
 de='Hội trường nhận N đăng ký họp, cuộc họp thứ i bắt đầu lúc s_i và kết thúc lúc e_i (s_i < e_i). Hai cuộc họp xếp được cùng hội trường nếu cuộc sau bắt đầu không sớm hơn lúc cuộc trước kết thúc. Chọn nhiều cuộc họp nhất.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp: s_i, e_i (0 ≤ s_i < e_i ≤ 10^9).', ra='Một số nguyên là số cuộc họp nhiều nhất.',
 st='Subtask 1 (5 điểm): N ≤ 15. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nhop = sorted((int(data[2+2*i]), int(data[1+2*i])) for i in range(n))  # (kết thúc, bắt đầu)\nkq, cuoi = 0, -1\nfor e, s in hop:\n    if s >= cuoi: kq += 1; cuoi = e\nprint(kq)\n',
 alt='n=int(input()); H=[tuple(map(int,input().split())) for _ in range(n)]\nb=0\nfor m in range(1<<n):\n    c=sorted(H[i] for i in range(n) if m>>i&1)\n    if all(c[j][0]>=c[j-1][1] for j in range(1,len(c))): b=max(b,len(c))\nprint(b)\n',
 gen=lambda i,R: '5\n1 4\n3 5\n0 6\n5 7\n8 9' if i==1 else (lambda n,hi: f'{n}\n'+'\n'.join((lambda s: f'{s} {s+ri(R,1,max(1,hi//5))}')(ri(R,0,hi)) for _ in range(n)))(nsize(i,ri(R,1,15),10**5), 30 if i<=5 else 10**8))
def g_th(i,R):
    if i==1: return '5 100\n60 40 70 30 90'
    n=nsize(i,ri(R,1,12),10**5); W=ri(R,10,100) if i<=5 else 10**9
    return f'{n} {W}\n'+day(R,n,1,W)
add(w=11, ma='THUYEN', altmax=5, ten='Qua sông',
 de='N người cần qua sông, người thứ i nặng w_i. Mỗi thuyền chở tối đa 2 người với tổng khối lượng không vượt quá W. Hỏi cần ít nhất bao nhiêu chuyến thuyền?',
 vao='Dòng 1: N, W (1 ≤ N ≤ 10^5; 1 ≤ W ≤ 10^9). Dòng 2: N số w_i (1 ≤ w_i ≤ W).', ra='Một số nguyên là số chuyến ít nhất.',
 st='Subtask 1 (5 điểm): N ≤ 12. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n, W = int(data[0]), int(data[1])\nw = sorted(map(int, data[2:2+n]))\ni, j, kq = 0, n - 1, 0\nwhile i <= j:\n    if i < j and w[i] + w[j] <= W: i += 1\n    j -= 1; kq += 1\nprint(kq)\n',
 alt='n,W=map(int,input().split()); w=list(map(int,input().split()))\nF=[0]*(1<<n)\nfor m in range(1,1<<n):\n    i=(m&-m).bit_length()-1; r=m^(1<<i); b=F[r]+1\n    for j in range(n):\n        if r>>j&1 and w[i]+w[j]<=W: b=min(b,F[r^(1<<j)]+1)\n    F[m]=b\nprint(F[-1])\n',
 gen=g_th)
add(w=11, ma='CHOXEP', altmax=5, ten='Thứ tự phục vụ',
 de='Một quầy phục vụ lần lượt N khách, khách thứ i cần t_i phút. Thời điểm hoàn thành của một khách là tổng thời gian phục vụ của các khách được phục vụ trước và chính khách đó. Hãy sắp thứ tự phục vụ để tổng thời điểm hoàn thành của N khách nhỏ nhất và in tổng đó.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). Dòng 2: N số t_i (1 ≤ t_i ≤ 10^6).', ra='Một số nguyên là tổng nhỏ nhất.',
 st='Subtask 1 (5 điểm): N ≤ 7. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nt = sorted(map(int, data[1:1+n]))\nkq = s = 0\nfor x in t:\n    s += x\n    kq += s\nprint(kq)\n',
 alt='from itertools import permutations\nn=int(input()); t=list(map(int,input().split()))\nb=None\nfor p in permutations(t):\n    s=c=0\n    for x in p: s+=x; c+=s\n    b=c if b is None else min(b,c)\nprint(b)\n',
 gen=lambda i,R: '3\n5 1 3' if i==1 else (lambda n: f'{n}\n'+day(R,n,1,20 if i<=5 else 10**6))(nsize(i,ri(R,1,7),10**5)))

# ---- Buổi 12: ngăn xếp ----
add(w=12, ma='PHAILON', altmax=5, ten='Phần tử lớn hơn bên phải',
 de='Cho dãy N số nguyên. Với mỗi vị trí i, tìm vị trí j nhỏ nhất sao cho j > i và a_j > a_i. Nếu không có, ghi 0. Các vị trí đánh số từ 1.',
 vao='Dòng 1: N (1 ≤ N ≤ 2·10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một dòng gồm N số là kết quả cho từng vị trí.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 2·10^5.',
 sol=RD+'n = int(data[0])\na = list(map(int, data[1:1+n]))\nkq = [0] * n\nst = []                      # chứa chỉ số các phần tử chưa tìm được kết quả\nfor j in range(n):\n    while st and a[st[-1]] < a[j]:\n        kq[st.pop()] = j + 1\n    st.append(j)\nprint(*kq)\n',
 alt='n=int(input()); a=list(map(int,input().split()))\nr=[]\nfor i in range(n):\n    r.append(next((j+1 for j in range(i+1,n) if a[j]>a[i]),0))\nprint(*r)\n',
 gen=lambda i,R: '6\n3 1 4 1 5 2' if i==1 else (lambda n: f'{n}\n'+(L(range(n,0,-1)) if i==7 else L(range(1,n+1)) if i==8 else day(R,n,1 if i%2 else -10**9,5 if i%2 else 10**9)))(nsize(i,ri(R,1,1000),2*10**5)))
add(w=12, ma='HCNMAX', altmax=5, ten='Hình chữ nhật lớn nhất',
 de='Biểu đồ cột gồm N cột liền nhau, mỗi cột rộng 1, cột thứ i cao h_i. Tìm diện tích lớn nhất của một hình chữ nhật nằm trọn trong biểu đồ (cạnh song song với các trục).',
 vao='Dòng 1: N (1 ≤ N ≤ 2·10^5). Dòng 2: N số h_i (0 ≤ h_i ≤ 10^9).', ra='Một số nguyên là diện tích lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 2·10^5.',
 sol=RD+'n = int(data[0])\nh = list(map(int, data[1:1+n])) + [0]\nst = []\nkq = 0\nfor i in range(n + 1):\n    bd = i\n    while st and st[-1][1] >= h[i]:\n        bd, c = st.pop()\n        kq = max(kq, c * (i - bd))\n    st.append((bd, h[i]))\nprint(kq)\n',
 alt='n=int(input()); h=list(map(int,input().split()))\nb=0\nfor i in range(n):\n    m=h[i]\n    for j in range(i,n):\n        m=min(m,h[j]); b=max(b,m*(j-i+1))\nprint(b)\n',
 gen=lambda i,R: '7\n2 1 5 6 2 3 1' if i==1 else (lambda n: f'{n}\n'+(L(range(1,n+1)) if i==8 else day(R,n,0,[0,0,5,10,0,100,10**9,10,10,1000,10**9][i])))(nsize(i,ri(R,1,1000),2*10**5)))
def g_ht(i,R):
    if i==1: return '7\n3 4 + 2 * 7 -'
    n=nsize(i,ri(R,1,50),10**5) if i!=4 else 1
    toks=[]; c=0; so=0; mx=(n+1)//2
    while so<mx:
        if c>=2 and R.random()<0.45: toks.append(R.choice('+-*')); c-=1
        else: toks.append(str(ri(R,0,1000))); c+=1; so+=1
    while c>1: toks.append(R.choice('+-*')); c-=1
    return f'{len(toks)}\n'+' '.join(toks)
add(w=12, ma='HAUTO', altmax=5, ten='Biểu thức hậu tố',
 de='Biểu thức hậu tố (ký pháp Ba Lan ngược) viết toán tử sau hai toán hạng, ví dụ (3 + 4) * 2 − 7 viết là 3 4 + 2 * 7 −. Cho một biểu thức hậu tố đúng gồm các số nguyên không âm và các phép toán + − *. Tính giá trị biểu thức và in số dư khi chia cho 10^9 + 7 (số dư không âm).',
 vao='Dòng 1: số phần tử T của biểu thức (1 ≤ T ≤ 10^5). Dòng 2: T phần tử cách nhau dấu cách (số từ 0 đến 1000, hoặc một trong các ký tự + - *).', ra='Một số nguyên là giá trị biểu thức chia lấy dư cho 10^9 + 7.',
 st='Subtask 1 (5 điểm): T ≤ 100. Subtask 2 (5 điểm): T ≤ 10^5.',
 sol=RD+'M = 10**9 + 7\nt = int(data[0])\nst = []\nfor x in data[1:1+t]:\n    if x in "+-*":\n        b = st.pop(); a = st.pop()\n        if x == "+": st.append((a + b) % M)\n        elif x == "-": st.append((a - b) % M)\n        else: st.append(a * b % M)\n    else:\n        st.append(int(x))\nprint(st[-1] % M)\n',
 alt='t=int(input()); s=[]\nfor x in input().split():\n    if x in "+-*": b=s.pop(); a=s.pop(); s.append("("+a+x+b+")")\n    else: s.append(x)\nprint(eval(s[0])%(10**9+7))\n',
 gen=g_ht)

# ---- Buổi 13: hàng đợi, deque ----
add(w=13, ma='CUASOMIN', altmax=5, ten='Nhỏ nhất trên cửa sổ',
 de='Cho dãy N số nguyên và số K. Với mỗi đoạn K phần tử liên tiếp (cửa sổ) từ trái sang phải, in giá trị nhỏ nhất của đoạn đó.',
 vao='Dòng 1: N, K (1 ≤ K ≤ N ≤ 2·10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một dòng gồm N − K + 1 số.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 2·10^5.',
 sol=RD+'from collections import deque\nn, k = int(data[0]), int(data[1])\na = list(map(int, data[2:2+n]))\ndq = deque()      # chỉ số, giá trị tăng dần từ đầu đến cuối\nkq = []\nfor i in range(n):\n    while dq and a[dq[-1]] >= a[i]: dq.pop()\n    dq.append(i)\n    if dq[0] <= i - k: dq.popleft()\n    if i >= k - 1: kq.append(a[dq[0]])\nprint(*kq)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nprint(*[min(a[i:i+k]) for i in range(n-k+1)])\n',
 gen=lambda i,R: '8 3\n4 2 12 3 1 7 8 5' if i==1 else (lambda n: f'{n} {ri(R,1,n) if i not in (7,8) else (1 if i==7 else ri(R,n//3,n//2))}\n'+day(R,n,-10**9,10**9))(nsize(i,ri(R,1,1000),2*10**5)))
def g_lv(i,R):
    if i==1: return '7 3'
    if i<=5: return f'{ri(R,1,100)} {ri(R,1,100)}'
    n=5000 if i==6 else ri(R,4000,5000)
    k={6:1,7:2,8:10**9,9:ri(R,1,10**9),10:4999}[i]
    return f'{n} {k}'
add(w=13, ma='LOAIVONG', altmax=5, ten='Trò chơi vòng tròn',
 de='N bạn đứng thành vòng tròn, đánh số từ 1 đến N theo chiều kim đồng hồ. Bắt đầu đếm từ bạn số 1, đếm đến K thì bạn đó ra khỏi vòng; việc đếm tiếp tục từ bạn đứng ngay sau. Cứ thế đến khi hết người. In số hiệu các bạn theo thứ tự ra khỏi vòng.',
 vao='Một dòng gồm N, K (1 ≤ N ≤ 5000; 1 ≤ K ≤ 10^9).', ra='Một dòng gồm N số theo thứ tự ra khỏi vòng.',
 st='Subtask 1 (5 điểm): N, K ≤ 100. Subtask 2 (5 điểm): N ≤ 5000, K ≤ 10^9.',
 sol=RD+'from collections import deque\nn, k = int(data[0]), int(data[1])\nq = deque(range(1, n + 1))\nkq = []\nwhile q:\n    q.rotate(-((k - 1) % len(q)))   # đưa K − 1 bạn đầu xuống cuối hàng\n    kq.append(q.popleft())\nprint(*kq)\n',
 alt='n,k=map(int,input().split()); a=list(range(1,n+1)); i=0; r=[]\nwhile a:\n    i=(i+k-1)%len(a); r.append(a.pop(i))\nprint(*r)\n',
 gen=lambda i,R: g_lv(i,R))
def g_cq(i,R):
    if i==1: return '4\n0 5\n2 3\n10 2\n11 4'
    n=nsize(i,ri(R,1,50),10**5); t=0; r=[]
    for _ in range(n): t+=ri(R,0,[0,0,5,0,20,5,1000,10,10**4,3,10][i]); r.append(f'{t} {ri(R,1,[0,0,5,9,5,10,1000,10,10**4,10**4,10][i])}')
    return f'{n}\n'+'\n'.join(r)
add(w=13, ma='CHOQUAY', altmax=5, ten='Xếp hàng ở quầy',
 de='Một quầy giao dịch phục vụ khách theo thứ tự đến (ai đến trước phục vụ trước). Khách thứ i đến lúc t_i và cần d_i phút. Nếu quầy đang bận, khách phải chờ. Tính tổng thời gian chờ của mọi khách và thời điểm quầy phục vụ xong khách cuối cùng.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp: t_i, d_i (0 ≤ t_i ≤ 10^9, các t_i không giảm; 1 ≤ d_i ≤ 10^4).', ra='Một dòng gồm hai số: tổng thời gian chờ và thời điểm xong.',
 st='Subtask 1 (5 điểm): N ≤ 50. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nranh = 0      # thời điểm quầy rảnh\ncho = 0\nfor i in range(n):\n    t, d = int(data[1+2*i]), int(data[2+2*i])\n    bd = max(t, ranh)\n    cho += bd - t\n    ranh = bd + d\nprint(cho, ranh)\n',
 alt='n=int(input()); K=[tuple(map(int,input().split())) for _ in range(n)]\nE=[]\nfor i,(t,d) in enumerate(K):\n    s=t if i==0 else max(t,E[-1]); E.append(s+d)\nprint(sum(E[i]-K[i][1]-K[i][0] for i in range(n)),E[-1])\n',
 gen=g_cq)

# ---- Buổi 14: mảng hiệu, từ điển ----
def g_cd(i,R):
    if i==1: return '6 3\n1 3 2\n2 5 3\n6 6 1'
    m=nsize(i,ri(R,1,50),2*10**5); q=nsize(i,ri(R,1,50),2*10**5)
    r=[]
    for _ in range(q):
        l=ri(R,1,m); rr=ri(R,l,m); r.append(f'{l} {rr} {ri(R,-10**4,10**4)}')
    return f'{m} {q}\n'+'\n'.join(r)
add(w=14, ma='CONGDOAN', altmax=5, ten='Cộng trên đoạn',
 de='Dãy M phần tử ban đầu đều bằng 0. Thực hiện Q thao tác, mỗi thao tác gồm l, r, v: cộng v vào mọi phần tử từ vị trí l đến vị trí r. In dãy sau khi thực hiện hết các thao tác.',
 vao='Dòng 1: M, Q (1 ≤ M, Q ≤ 2·10^5). Q dòng tiếp: l, r, v (1 ≤ l ≤ r ≤ M; |v| ≤ 10^4).', ra='Một dòng gồm M số của dãy cuối cùng.',
 st='Subtask 1 (5 điểm): M, Q ≤ 50. Subtask 2 (5 điểm): M, Q ≤ 2·10^5.',
 sol=RD+'m, q = int(data[0]), int(data[1])\nd = [0] * (m + 2)\nfor i in range(q):\n    l, r, v = int(data[2+3*i]), int(data[3+3*i]), int(data[4+3*i])\n    d[l] += v; d[r + 1] -= v\nkq = []; s = 0\nfor i in range(1, m + 1):\n    s += d[i]; kq.append(s)\nprint(*kq)\n',
 alt='m,q=map(int,input().split()); a=[0]*(m+1)\nfor _ in range(q):\n    l,r,v=map(int,input().split())\n    for i in range(l,r+1): a[i]+=v\nprint(*a[1:])\n',
 gen=g_cd)
add(w=14, ma='PHUNHIEU', altmax=5, ten='Điểm được phủ nhiều nhất',
 de='Trên trục số có N đoạn [l_i, r_i] (tọa độ nguyên, tính cả hai đầu mút). Tìm số đoạn lớn nhất cùng chứa một điểm nguyên, và điểm nguyên nhỏ nhất đạt được số đó.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp: l_i, r_i (0 ≤ l_i ≤ r_i ≤ 10^9).', ra='Một dòng gồm hai số: số đoạn lớn nhất và điểm nhỏ nhất.',
 st='Subtask 1 (5 điểm): N ≤ 100, tọa độ ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5, tọa độ ≤ 10^9.',
 sol=RD+'n = int(data[0])\nd = {}\nfor i in range(n):\n    l, r = int(data[1+2*i]), int(data[2+2*i])\n    d[l] = d.get(l, 0) + 1\n    d[r + 1] = d.get(r + 1, 0) - 1\nbest, diem, s = 0, 0, 0\nfor x in sorted(d):\n    s += d[x]\n    if s > best: best, diem = s, x\nprint(best, diem)\n',
 alt='n=int(input()); S=[tuple(map(int,input().split())) for _ in range(n)]\nc=[0]*1002\nfor l,r in S:\n    for x in range(l,r+1): c[x]+=1\nm=max(c); print(m,c.index(m))\n',
 gen=lambda i,R: '4\n1 5\n3 8\n4 4\n7 9' if i==1 else (lambda n,hi: f'{n}\n'+'\n'.join((lambda l: f'{l} {min(hi,l+ri(R,0,hi//4))}')(ri(R,0,hi)) for _ in range(n)))(nsize(i,ri(R,1,100),10**5), 1000 if i<=5 else 10**9))
add(w=14, ma='TRUNGBINH', altmax=5, ten='Đoạn có trung bình K',
 de='Cho dãy N số nguyên và số nguyên K. Đếm số đoạn con liên tiếp có trung bình cộng các phần tử đúng bằng K.',
 vao='Dòng 1: N, K (1 ≤ N ≤ 2·10^5; |K| ≤ 10^9). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là số đoạn thỏa mãn.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 2·10^5.',
 sol=RD+'n, k = int(data[0]), int(data[1])\ndem = {0: 1}\npre = kq = 0\nfor x in map(int, data[2:2+n]):\n    pre += x - k           # trung bình bằng K  <=>  tổng (a_i − K) bằng 0\n    kq += dem.get(pre, 0)\n    dem[pre] = dem.get(pre, 0) + 1\nprint(kq)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nc=0\nfor i in range(n):\n    s=0\n    for j in range(i,n):\n        s+=a[j]\n        if s==k*(j-i+1): c+=1\nprint(c)\n',
 gen=lambda i,R: '5 3\n3 1 5 3 4' if i==1 else (lambda n,k: f'{n} {k}\n'+day(R,n,k-3,k+3) if i not in (5,9) else f'{n} {k}\n'+day(R,n,-10**9,10**9))(nsize(i,ri(R,1,1000),2*10**5), ri(R,-10**8,10**8)))

# ---- Buổi 15: quay lui ----
add(w=15, ma='LIETKEK', altmax=5, ten='Liệt kê tổ hợp',
 de='Liệt kê tất cả các cách chọn K số khác nhau từ các số 1, 2, ..., N. Mỗi cách in trên một dòng, các số trong một cách xếp tăng dần, các cách được in theo thứ tự từ điển.',
 vao='Một dòng gồm N, K (1 ≤ K ≤ N ≤ 16).', ra='Mỗi dòng một tổ hợp.',
 st='Subtask 1 (5 điểm): N ≤ 8. Subtask 2 (5 điểm): N ≤ 16.',
 sol=RD+'n, k = int(data[0]), int(data[1])\nx = []\nkq = []\ndef thu(bd):\n    if len(x) == k:\n        kq.append(" ".join(map(str, x))); return\n    for v in range(bd, n - (k - len(x)) + 2):\n        x.append(v); thu(v + 1); x.pop()\nthu(1)\nprint("\\n".join(kq))\n',
 alt='from itertools import combinations\nn,k=map(int,input().split())\nfor c in combinations(range(1,n+1),k): print(*c)\n',
 gen=lambda i,R: '4 2' if i==1 else (lambda n: f'{n} {ri(R,1,n)}')(ri(R,1,8) if i<=5 else [0,0,0,0,0,0,16,16,15,16,14][i]) if i not in (7,8) else ('16 8' if i==7 else '16 1'))
add(w=15, ma='TAPTONG', altmax=5, ten='Tập con có tổng S',
 de='Cho N số nguyên dương và số S. Đếm số tập con khác rỗng (chọn một số phần tử ở các vị trí khác nhau) có tổng đúng bằng S.',
 vao='Dòng 1: N, S (1 ≤ N ≤ 20; 1 ≤ S ≤ 10^9). Dòng 2: N số a_i (1 ≤ a_i ≤ 10^8).', ra='Một số nguyên là số tập con thỏa mãn.',
 st='Subtask 1 (5 điểm): N ≤ 10. Subtask 2 (5 điểm): N ≤ 20.',
 sol=RD+'n, s = int(data[0]), int(data[1])\na = sorted(map(int, data[2:2+n]), reverse=True)\ncon = [0] * (n + 1)      # con[i] = tổng a[i..n-1]\nfor i in range(n - 1, -1, -1): con[i] = con[i + 1] + a[i]\ndef dem(i, t):\n    if t == s: return 1          # số dương: thêm phần tử nữa sẽ vượt S\n    if i == n or t + con[i] < s: return 0\n    kq = dem(i + 1, t)\n    if t + a[i] <= s: kq += dem(i + 1, t + a[i])\n    return kq\nprint(dem(0, 0))\n',
 alt='n,s=map(int,input().split()); a=list(map(int,input().split()))\nprint(sum(1 for m in range(1,1<<n) if sum(a[i] for i in range(n) if m>>i&1)==s))\n',
 gen=lambda i,R: '5 10\n2 3 5 7 8' if i==1 else (lambda n: (lambda a: f'{n} {sum(R.sample(a,ri(R,1,n)))}\n'+L(a))([ri(R,1,[0,0,10,10,5,1000,5,20,10**8,100,3][i]) for _ in range(n)]))(ri(R,1,10) if i<=5 else 20))
add(w=15, ma='QUANHAU', altmax=5, ten='Xếp quân hậu',
 de='Đếm số cách đặt N quân hậu lên bàn cờ N × N sao cho không có hai quân nào ăn được nhau (không cùng hàng, cùng cột hay cùng đường chéo). Đồng thời in cách xếp nhỏ nhất theo thứ tự từ điển, ghi dưới dạng N số: số thứ i là cột (từ 1) của quân hậu ở hàng i; nếu không có cách nào thì dòng 2 ghi 0.',
 vao='Một dòng gồm N (1 ≤ N ≤ 11).', ra='Dòng 1: số cách. Dòng 2: cách xếp nhỏ nhất (hoặc 0).',
 st='Subtask 1 (5 điểm): N ≤ 8. Subtask 2 (5 điểm): N ≤ 11.',
 sol=RD+'n = int(data[0])\ncot, c1, c2 = [False]*n, [False]*(2*n), [False]*(2*n)\nx = []; dau = []\ndef thu(i):\n    global dau\n    if i == n:\n        if not dau: dau = x[:]\n        return 1\n    kq = 0\n    for j in range(n):\n        if not cot[j] and not c1[i+j] and not c2[i-j+n]:\n            cot[j] = c1[i+j] = c2[i-j+n] = True; x.append(j + 1)\n            kq += thu(i + 1)\n            cot[j] = c1[i+j] = c2[i-j+n] = False; x.pop()\n    return kq\nprint(thu(0))\nprint(*dau if dau else [0])\n',
 alt='from itertools import permutations\nn=int(input()); c=0; f=None\nfor p in permutations(range(1,n+1)):\n    if len({p[i]+i for i in range(n)})==n and len({p[i]-i for i in range(n)})==n:\n        c+=1\n        if f is None: f=p\nprint(c); print(*f if f else [0])\n',
 gen=lambda i,R: '4' if i==1 else str([0,0,1,2,3,8,9,10,11,6,7][i]))

# ---- Buổi 16: hàng đợi ưu tiên (heap) ----
add(w=16, ma='NOIDAY', altmax=5, ten='Nối dây',
 de='Có N đoạn dây với độ dài a_i. Mỗi lần nối hai đoạn dây độ dài x và y thành một đoạn độ dài x + y tốn x + y đồng. Hỏi nối tất cả thành một đoạn dây tốn ít nhất bao nhiêu đồng?',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). Dòng 2: N số a_i (1 ≤ a_i ≤ 10^9).', ra='Một số nguyên là chi phí ít nhất.',
 st='Subtask 1 (5 điểm): N ≤ 8. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'import heapq\nn = int(data[0])\nh = list(map(int, data[1:1+n]))\nheapq.heapify(h)\nkq = 0\nwhile len(h) > 1:\n    x = heapq.heappop(h); y = heapq.heappop(h)     # luôn nối hai đoạn ngắn nhất\n    kq += x + y\n    heapq.heappush(h, x + y)\nprint(kq)\n',
 alt='import sys\nfrom functools import lru_cache\nn=int(input()); a=tuple(sorted(map(int,input().split())))\n@lru_cache(None)\ndef f(t):\n    if len(t)==1: return 0\n    b=None\n    for i in range(len(t)):\n        for j in range(i+1,len(t)):\n            r=list(t); x=r[i]+r[j]; del r[j]; del r[i]; r.append(x)\n            v=x+f(tuple(sorted(r)))\n            b=v if b is None else min(b,v)\n    return b\nprint(f(a))\n',
 gen=lambda i,R: '4\n4 3 2 6' if i==1 else (lambda n: f'{n}\n'+day(R,n,1,20 if i<=5 else 10**9))(ri(R,1,8) if i<=5 else 10**5))
add(w=16, ma='LONTHUK', altmax=5, ten='Lớn thứ K',
 de='Các bài thi được chấm lần lượt, bài thứ i được a_i điểm. Sau mỗi bài được chấm, ban tổ chức cần biết điểm lớn thứ K trong các bài đã chấm (tính cả các điểm bằng nhau); nếu chưa đủ K bài thì ghi −1.',
 vao='Dòng 1: N, K (1 ≤ K ≤ N ≤ 2·10^5). Dòng 2: N số a_i (0 ≤ a_i ≤ 10^9).', ra='Một dòng gồm N số.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 2·10^5.',
 sol=RD+'import heapq\nn, k = int(data[0]), int(data[1])\nh = []          # heap nhỏ nhất chứa K điểm lớn nhất đã gặp\nkq = []\nfor x in map(int, data[2:2+n]):\n    if len(h) < k: heapq.heappush(h, x)\n    elif x > h[0]: heapq.heapreplace(h, x)\n    kq.append(h[0] if len(h) == k else -1)\nprint(*kq)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split())); r=[]\nfor i in range(n):\n    b=sorted(a[:i+1],reverse=True); r.append(b[k-1] if i+1>=k else -1)\nprint(*r)\n',
 gen=lambda i,R: '6 3\n5 1 9 3 7 2' if i==1 else (lambda n: f'{n} {ri(R,1,n) if i not in (7,8) else (1 if i==7 else n)}\n'+day(R,n,0,10 if i%2 else 10**9))(nsize(i,ri(R,1,1000),2*10**5)))
add(w=16, ma='TRUNGVI', altmax=5, ten='Trung vị liên tục',
 de='Lần lượt nhận N số. Sau mỗi lần nhận, in trung vị của các số đã nhận: sắp xếp tăng dần m số đã nhận, trung vị là số ở vị trí thứ (m + 1) / 2 làm tròn xuống (đánh số từ 1), tức số đứng giữa, hoặc số nhỏ hơn trong hai số giữa khi m chẵn.',
 vao='Dòng 1: N (1 ≤ N ≤ 2·10^5). Dòng 2: N số nguyên (|a_i| ≤ 10^9).', ra='Một dòng gồm N số.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 2·10^5.',
 sol=RD+'import heapq\nn = int(data[0])\nduoi = []   # heap lớn nhất (lưu số đối) chứa nửa nhỏ, nhiều hơn hoặc bằng nửa lớn\ntren = []   # heap nhỏ nhất chứa nửa lớn\nkq = []\nfor x in map(int, data[1:1+n]):\n    if duoi and x > -duoi[0]: heapq.heappush(tren, x)\n    else: heapq.heappush(duoi, -x)\n    if len(duoi) > len(tren) + 1: heapq.heappush(tren, -heapq.heappop(duoi))\n    if len(tren) > len(duoi): heapq.heappush(duoi, -heapq.heappop(tren))\n    kq.append(-duoi[0])\nprint(*kq)\n',
 alt='from bisect import insort\nn=int(input()); b=[]; r=[]\nfor x in map(int,input().split()):\n    insort(b,x); r.append(b[(len(b)+1)//2-1])\nprint(*r)\n',
 gen=lambda i,R: '5\n5 2 8 1 9' if i==1 else (lambda n: f'{n}\n'+(L(range(n)) if i==7 else day(R,n,-10 if i%2 else -10**9,10 if i%2 else 10**9)))(nsize(i,ri(R,1,1000),2*10**5)))

# ---- Buổi 16: đề kiểm tra GĐ2 (3 bài, 120 phút) ----
add(w=16, kt=True, ma='NHIETKE', altmax=5, ten='Chờ ngày ấm hơn',
 de='Trạm khí tượng ghi nhiệt độ của N ngày liên tiếp. Với mỗi ngày, hỏi phải chờ thêm bao nhiêu ngày nữa mới có một ngày nóng hơn hẳn ngày đó. Nếu không có ngày nào như vậy thì ghi 0.',
 vao='Dòng 1: N (1 ≤ N ≤ 2·10^5). Dòng 2: N số nguyên là nhiệt độ (−50 ≤ t_i ≤ 50).', ra='Một dòng gồm N số.',
 st='Subtask 1 (4 điểm): N ≤ 1000. Subtask 2 (6 điểm): N ≤ 2·10^5.',
 sol=RD+'n = int(data[0])\nt = list(map(int, data[1:1+n]))\nkq = [0] * n\nst = []\nfor j in range(n):\n    while st and t[st[-1]] < t[j]:\n        i = st.pop(); kq[i] = j - i\n    st.append(j)\nprint(*kq)\n',
 alt='n=int(input()); t=list(map(int,input().split()))\nprint(*[next((j-i for j in range(i+1,n) if t[j]>t[i]),0) for i in range(n)])\n',
 gen=lambda i,R: '8\n23 24 25 21 19 22 26 23' if i==1 else (lambda n: f'{n}\n'+(L([50-k%101 for k in range(n)]) if i==8 else day(R,n,-50,50)))(nsize(i,ri(R,1,1000),2*10**5)))
add(w=16, kt=True, ma='CATCAY', altmax=5, ten='Khai thác gỗ',
 de='Có N cây cao h_1, h_2, ..., h_N. Máy cưa được đặt ở độ cao nguyên H: mọi cây cao hơn H bị cắt phần phía trên độ cao H, phần cắt ra được thu về. Cần thu được ít nhất M mét gỗ nhưng muốn chặt ít nhất có thể, nên chọn H lớn nhất. In H.',
 vao='Dòng 1: N, M (1 ≤ N ≤ 2·10^5; 1 ≤ M ≤ 2·10^9). Dòng 2: N số h_i (1 ≤ h_i ≤ 10^9). Dữ liệu bảo đảm tổng các h_i ≥ M.', ra='Một số nguyên là H lớn nhất.',
 st='Subtask 1 (4 điểm): N ≤ 100, h_i ≤ 1000. Subtask 2 (6 điểm): N ≤ 2·10^5, h_i ≤ 10^9.',
 sol=RD+'n, m = int(data[0]), int(data[1])\nh = list(map(int, data[2:2+n]))\nlo, hi = 0, max(h)\nwhile lo < hi:\n    H = (lo + hi + 1) // 2\n    if sum(x - H for x in h if x > H) >= m: lo = H\n    else: hi = H - 1\nprint(lo)\n',
 alt='n,m=map(int,input().split()); h=list(map(int,input().split()))\nH=max(h)\nwhile sum(max(0,x-H) for x in h)<m: H-=1\nprint(H)\n',
 gen=lambda i,R: '4 7\n20 15 10 17' if i==1 else (lambda n,hi: (lambda a: f'{n} {ri(R,1,min(2*10**9,sum(a)))}\n'+L(a))([ri(R,1,hi) for _ in range(n)]))(nsize(i,ri(R,1,100),2*10**5), 1000 if i<=5 else 10**9))
def g_dd(i,R):
    if i==1: return '20 3\n2 2\n9 3\n17 1'
    Lm=ri(R,10,1000) if i<=5 else 10**9; n=nsize(i,ri(R,1,50),10**5)
    return f'{Lm} {n}\n'+'\n'.join(f'{ri(R,0,Lm)} {ri(R,0,max(1,Lm//max(1,n)*(3 if i%2 else 1)))}' for _ in range(n))
add(w=16, kt=True, ma='DENDUONG', altmax=5, ten='Đèn đường',
 de='Con đường thẳng được đánh dấu các điểm nguyên từ 0 đến L. Có N cột đèn, đèn thứ i đặt ở điểm p_i và chiếu sáng mọi điểm có khoảng cách tới p_i không quá r_i. Đếm số điểm nguyên trên đoạn [0, L] không được đèn nào chiếu sáng.',
 vao='Dòng 1: L, N (1 ≤ L ≤ 10^9; 1 ≤ N ≤ 10^5). N dòng tiếp: p_i, r_i (0 ≤ p_i ≤ L; 0 ≤ r_i ≤ 10^9).', ra='Một số nguyên là số điểm không được chiếu sáng.',
 st='Subtask 1 (4 điểm): L ≤ 1000. Subtask 2 (6 điểm): L ≤ 10^9, N ≤ 10^5.',
 sol=RD+'Lm, n = int(data[0]), int(data[1])\nds = sorted((max(0, int(data[2+2*i]) - int(data[3+2*i])), min(Lm, int(data[2+2*i]) + int(data[3+2*i]))) for i in range(n))\nsang = 0\nl, r = ds[0]\nfor a, b in ds[1:]:\n    if a <= r + 1: r = max(r, b)\n    else: sang += r - l + 1; l, r = a, b\nsang += r - l + 1\nprint(Lm + 1 - sang)\n',
 alt='Lm,n=map(int,input().split()); s=[0]*(Lm+1)\nfor _ in range(n):\n    p,r=map(int,input().split())\n    for x in range(max(0,p-r),min(Lm,p+r)+1): s[x]=1\nprint(s.count(0))\n',
 gen=g_dd)
