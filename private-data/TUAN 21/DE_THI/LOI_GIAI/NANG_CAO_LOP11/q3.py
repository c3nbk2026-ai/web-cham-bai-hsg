# -*- coding: utf-8 -*-
# Nâng cao lớp 11 – GĐ3 (buổi 17–24): tiếp cận Dạng 3. sol/alt đọc stdin; học sinh nộp bản đọc/ghi tệp.
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)
def day(R,n,lo,hi): return ' '.join(str(ri(R,lo,hi)) for _ in range(n))
RD = 'import sys\ndata = sys.stdin.read().split()\n'
def nsize(i, small, big): return small if i <= 5 else big
L = lambda xs: ' '.join(map(str, xs))
def xau(R,n,ab='abc'): return ''.join(R.choice(ab) for _ in range(n))
def luoi(R,m,n,p,ch='#'):
    return '\n'.join(''.join(ch if R.random()<p else '.' for _ in range(n)) for _ in range(m))

# ---- Buổi 17: QHĐ một chiều ----
add(w=17, ma='LEOTHANG', altmax=5, ten='Leo cầu thang',
 de='Cầu thang có N bậc. Mỗi bước có thể leo 1, 2 hoặc 3 bậc, nhưng có M bậc bị hỏng không được đặt chân lên. Đếm số cách leo từ mặt đất (bậc 0) lên đúng bậc N, chia lấy dư cho 10^9 + 7.',
 vao='Dòng 1: N, M (1 ≤ N ≤ 10^5; 0 ≤ M < N). Dòng 2 (nếu M > 0): M số hiệu bậc hỏng khác nhau, mỗi số trong [1, N − 1].', ra='Một số nguyên là số cách leo chia lấy dư cho 10^9 + 7.',
 st='Subtask 1 (5 điểm): N ≤ 20. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n, m = int(data[0]), int(data[1])\nhong = [False] * (n + 1)\nfor x in data[2:2+m]: hong[int(x)] = True\nM = 10**9 + 7\nf = [0] * (n + 1)\nf[0] = 1\nfor i in range(1, n + 1):\n    if hong[i]: continue\n    f[i] = (f[i-1] + (f[i-2] if i >= 2 else 0) + (f[i-3] if i >= 3 else 0)) % M\nprint(f[n])\n',
 alt='import sys\nsys.setrecursionlimit(10000)\nn,m=map(int,input().split()); H=set(map(int,input().split())) if m else set()\ndef d(i):\n    if i==n: return 1\n    if i>n or i in H: return 0\n    return d(i+1)+d(i+2)+d(i+3)\nprint(d(0)%(10**9+7))\n',
 gen=lambda i,R: '5 1\n2' if i==1 else (lambda n: (lambda m: f'{n} {m}'+(('\n'+L(R.sample(range(1,n),m))) if m else ''))(ri(R,0,min(n-1,[0,0,3,0,5,4,10,1000,10**5,0,50][i]))))(ri(R,1,20) if i<=5 else 10**5))
add(w=17, ma='DAYTANG', altmax=5, ten='Dãy con tăng dài nhất',
 de='Cho dãy N số nguyên. Tìm độ dài lớn nhất của một dãy con (giữ nguyên thứ tự, không cần liên tiếp) tăng ngặt.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là độ dài lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 1000 (QHĐ O(N²) là đủ). Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'from bisect import bisect_left\nn = int(data[0])\nd = []          # d[k] = số cuối nhỏ nhất của dãy con tăng độ dài k + 1\nfor x in map(int, data[1:1+n]):\n    k = bisect_left(d, x)\n    if k == len(d): d.append(x)\n    else: d[k] = x\nprint(len(d))\n',
 alt='n=int(input()); a=list(map(int,input().split())); f=[1]*n\nfor i in range(n):\n    for j in range(i):\n        if a[j]<a[i] and f[j]+1>f[i]: f[i]=f[j]+1\nprint(max(f))\n',
 gen=lambda i,R: '8\n3 1 4 1 5 9 2 6' if i==1 else (lambda n: f'{n}\n'+(L(range(n)) if i==7 else L(range(n,0,-1)) if i==8 else day(R,n,-10**9 if i%2 else 1,10**9 if i%2 else 50)))(nsize(i,ri(R,1,1000),10**5)))
add(w=17, ma='TROMNHA', altmax=5, ten='Thu hoạch không liền kề',
 de='Dọc con đường có N mảnh ruộng, mảnh thứ i cho sản lượng a_i. Do máy gặt cần lối đi, không được thu hoạch hai mảnh kề nhau. Tìm tổng sản lượng lớn nhất thu được.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (0 ≤ a_i ≤ 10^9).', ra='Một số nguyên là tổng lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 15. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nlay = khong = 0      # tốt nhất khi mảnh đang xét được lấy / không lấy\nfor x in map(int, data[1:1+n]):\n    lay, khong = khong + x, max(lay, khong)\nprint(max(lay, khong))\n',
 alt='n=int(input()); a=list(map(int,input().split())); b=0\nfor m in range(1<<n):\n    if m&(m>>1)==0: b=max(b,sum(a[i] for i in range(n) if m>>i&1))\nprint(b)\n',
 gen=lambda i,R: '6\n5 1 2 9 3 4' if i==1 else (lambda n: f'{n}\n'+day(R,n,0,10 if i<=5 else 10**9))(ri(R,1,15) if i<=5 else 10**5))

# ---- Buổi 18: QHĐ cái túi, đổi tiền ----
def g_tui(i,R):
    if i==1: return '4 10\n5 10\n4 40\n6 30\n3 50'
    n=ri(R,1,15) if i<=5 else 100; W=ri(R,1,50) if i<=5 else 10**4
    return f'{n} {W}\n'+'\n'.join(f'{ri(R,1,W if i!=7 else W//10)} {ri(R,1,10**6)}' for _ in range(n))
add(w=18, ma='TUIDO', altmax=5, ten='Chuẩn bị ba lô',
 de='Có N món đồ, món thứ i nặng w_i và có giá trị v_i. Ba lô chịu được tổng khối lượng tối đa W. Chọn một số món (mỗi món lấy tối đa một lần) để tổng giá trị lớn nhất.',
 vao='Dòng 1: N, W (1 ≤ N ≤ 100; 1 ≤ W ≤ 10^4). N dòng tiếp: w_i, v_i (1 ≤ w_i ≤ W; 1 ≤ v_i ≤ 10^6).', ra='Một số nguyên là tổng giá trị lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 15. Subtask 2 (5 điểm): N ≤ 100, W ≤ 10^4.',
 sol=RD+'n, W = int(data[0]), int(data[1])\nf = [0] * (W + 1)       # f[c] = giá trị lớn nhất với sức chứa c\nfor i in range(n):\n    w, v = int(data[2+2*i]), int(data[3+2*i])\n    for c in range(W, w - 1, -1):      # duyệt ngược để mỗi món dùng một lần\n        if f[c - w] + v > f[c]: f[c] = f[c - w] + v\nprint(f[W])\n',
 alt='n,W=map(int,input().split()); A=[tuple(map(int,input().split())) for _ in range(n)]; b=0\nfor m in range(1<<n):\n    w=sum(A[i][0] for i in range(n) if m>>i&1)\n    if w<=W: b=max(b,sum(A[i][1] for i in range(n) if m>>i&1))\nprint(b)\n',
 gen=g_tui)
def g_dt(i,R):
    if i==1: return '3 11\n1 5 6'
    k=ri(R,1,5) if i<=5 else ri(R,50,100); S=ri(R,1,60) if i<=5 else 10**4
    lo=1 if i not in (3,8) else 7
    return f'{k} {S}\n'+L(sorted(R.sample(range(lo,max(lo+k,S+1 if i<=5 else 2000)),k)))
add(w=18, ma='DOITIEN', altmax=5, ten='Đổi tiền ít tờ nhất',
 de='Có K loại tiền với mệnh giá c_1, c_2, ..., c_K (mỗi loại có không giới hạn số tờ). Cần trả đúng số tiền S với ít tờ nhất. In số tờ ít nhất, hoặc −1 nếu không trả được.',
 vao='Dòng 1: K, S (1 ≤ K ≤ 100; 1 ≤ S ≤ 10^4). Dòng 2: K mệnh giá khác nhau (1 ≤ c_i ≤ 10^4).', ra='Một số nguyên là số tờ ít nhất (hoặc −1).',
 st='Subtask 1 (5 điểm): S ≤ 60, K ≤ 5. Subtask 2 (5 điểm): S ≤ 10^4, K ≤ 100.',
 sol=RD+'k, s = int(data[0]), int(data[1])\nc = list(map(int, data[2:2+k]))\nINF = s + 1\nf = [0] + [INF] * s\nfor x in range(1, s + 1):\n    for v in c:\n        if v <= x and f[x - v] + 1 < f[x]: f[x] = f[x - v] + 1\nprint(f[s] if f[s] <= s else -1)\n',
 alt='from collections import deque\nk,s=map(int,input().split()); c=list(map(int,input().split()))\nd={0:0}; q=deque([0])\nwhile q:\n    x=q.popleft()\n    for v in c:\n        y=x+v\n        if y<=s and y not in d: d[y]=d[x]+1; q.append(y)\nprint(d.get(s,-1))\n',
 gen=g_dt)
add(w=18, ma='DEMCACH', altmax=5, ten='Đếm cách đổi tiền',
 de='Có K loại tiền mệnh giá c_1, ..., c_K (không giới hạn số tờ). Đếm số cách trả đúng S đồng, hai cách chỉ khác thứ tự các tờ được coi là một. In kết quả chia lấy dư cho 10^9 + 7.',
 vao='Dòng 1: K, S (1 ≤ K ≤ 100; 1 ≤ S ≤ 10^4). Dòng 2: K mệnh giá khác nhau (1 ≤ c_i ≤ 10^4).', ra='Một số nguyên là số cách chia lấy dư cho 10^9 + 7.',
 st='Subtask 1 (5 điểm): S ≤ 50, K ≤ 5. Subtask 2 (5 điểm): S ≤ 10^4, K ≤ 100.',
 sol=RD+'k, s = int(data[0]), int(data[1])\nM = 10**9 + 7\nf = [1] + [0] * s\nfor v in map(int, data[2:2+k]):          # xét lần lượt từng loại tiền: không tính trùng thứ tự\n    for x in range(v, s + 1):\n        f[x] = (f[x] + f[x - v]) % M\nprint(f[s])\n',
 alt='import sys\nfrom functools import lru_cache\nsys.setrecursionlimit(10000)\nk,s=map(int,input().split()); c=sorted(map(int,input().split()))\n@lru_cache(None)\ndef g(i,x):\n    if x==0: return 1\n    if i==k: return 0\n    return sum(g(i+1,x-j*c[i]) for j in range(x//c[i]+1))\nprint(g(0,s)%(10**9+7))\n',
 gen=lambda i,R: '3 5\n1 2 5' if i==1 else (lambda k,S: f'{k} {S}\n'+L(R.sample(range(1,max(k+1,min(S,2000)+1)),k)))(ri(R,1,5) if i<=5 else [0,0,0,0,0,0,100,50,10,100,80][i], ri(R,1,50) if i<=5 else 10**4))

# ---- Buổi 19: QHĐ trên xâu ----
def g_hx(i,R,ab='abc'):
    if i<=5: return xau(R,ri(R,1,12),ab)+'\n'+xau(R,ri(R,1,12),ab)
    n=1000; return xau(R,n,ab if i%2 else 'abcdefghijklmnopqrstuvwxyz')+'\n'+xau(R,ri(R,900,1000),ab if i%2 else 'abcdefghijklmnopqrstuvwxyz')
add(w=19, ma='XAUCHUNG', altmax=5, ten='Xâu con chung dài nhất',
 de='Cho hai xâu A và B gồm chữ cái thường. Tìm độ dài lớn nhất của một xâu là xâu con (giữ thứ tự, không cần liên tiếp) của cả A và B.',
 vao='Dòng 1: xâu A. Dòng 2: xâu B (1 ≤ |A|, |B| ≤ 1000).', ra='Một số nguyên là độ dài xâu con chung dài nhất.',
 st='Subtask 1 (5 điểm): |A|, |B| ≤ 12. Subtask 2 (5 điểm): |A|, |B| ≤ 1000.',
 sol=RD+'a, b = data[0], data[1]\nm = len(b)\ntruoc = [0] * (m + 1)\nfor x in a:\n    sau = [0] * (m + 1)\n    for j in range(m):\n        sau[j+1] = truoc[j] + 1 if x == b[j] else max(truoc[j+1], sau[j])\n    truoc = sau\nprint(truoc[m])\n',
 alt='from itertools import combinations\na=input().strip(); b=input().strip()\ndef la_con(s,t):\n    it=iter(t); return all(c in it for c in s)\nbest=0\nfor k in range(len(a),0,-1):\n    if any(la_con(s,b) for s in set(combinations(a,k))): best=k; break\nprint(best)\n',
 gen=lambda i,R: 'abcbdab\nbdcaba' if i==1 else g_hx(i,R))
add(w=22, de_luyen=True, nhom='Đề luyện số 2', ma='SUAXAU', altmax=5, ten='Sửa xâu',
 de='Cho hai xâu A và B. Mỗi thao tác được chèn một ký tự, xóa một ký tự hoặc thay một ký tự của A bằng ký tự khác. Tìm số thao tác ít nhất để biến A thành B.',
 vao='Dòng 1: xâu A. Dòng 2: xâu B (gồm chữ cái thường, 1 ≤ |A|, |B| ≤ 1000).', ra='Một số nguyên là số thao tác ít nhất.',
 st='Subtask 1 (5 điểm): |A|, |B| ≤ 12. Subtask 2 (5 điểm): |A|, |B| ≤ 1000.',
 sol=RD+'a, b = data[0], data[1]\nm = len(b)\ntruoc = list(range(m + 1))\nfor i, x in enumerate(a, 1):\n    sau = [i] + [0] * m\n    for j in range(1, m + 1):\n        sau[j] = truoc[j-1] if x == b[j-1] else 1 + min(truoc[j-1], truoc[j], sau[j-1])\n    truoc = sau\nprint(truoc[m])\n',
 alt='import sys\nfrom functools import lru_cache\nsys.setrecursionlimit(10000)\na=input().strip(); b=input().strip()\n@lru_cache(None)\ndef d(i,j):\n    if i==len(a): return len(b)-j\n    if j==len(b): return len(a)-i\n    if a[i]==b[j]: return d(i+1,j+1)\n    return 1+min(d(i+1,j),d(i,j+1),d(i+1,j+1))\nprint(d(0,0))\n',
 gen=lambda i,R: 'kitten\nsitting' if i==1 else g_hx(i,R))

# ---- Buổi 20: QHĐ trên lưới ----
def g_bang(i,R,lo,hi):
    m,n=(ri(R,1,6),ri(R,1,6)) if i<=5 else (500,500)
    return f'{m} {n}\n'+'\n'.join(day(R,n,lo,hi) for _ in range(m))
add(w=21, de_luyen=True, nhom='Đề luyện số 1', ma='TONGDUONG', altmax=5, ten='Đường đi nhiều quà nhất',
 de='Bảng M × N, ô (i, j) có a_ij món quà (có thể âm nếu là ô bị phạt). Robot đi từ ô (1, 1) đến ô (M, N), mỗi bước chỉ sang phải hoặc xuống dưới, nhặt quà ở mọi ô đi qua (kể cả ô đầu và ô cuối). Tìm tổng lớn nhất.',
 vao='Dòng 1: M, N (1 ≤ M, N ≤ 500). M dòng tiếp, mỗi dòng N số nguyên (|a_ij| ≤ 10^6).', ra='Một số nguyên là tổng lớn nhất.',
 st='Subtask 1 (5 điểm): M, N ≤ 6. Subtask 2 (5 điểm): M, N ≤ 500.',
 sol=RD+'m, n = int(data[0]), int(data[1])\nf = [None] * n\nk = 2\nfor i in range(m):\n    hang = list(map(int, data[k:k+n])); k += n\n    for j in range(n):\n        if i == 0 and j == 0: f[j] = hang[0]\n        elif i == 0: f[j] = f[j-1] + hang[j]\n        elif j == 0: f[j] = f[j] + hang[j]\n        else: f[j] = max(f[j], f[j-1]) + hang[j]\nprint(f[n-1])\n',
 alt='m,n=map(int,input().split()); a=[list(map(int,input().split())) for _ in range(m)]; b=None\ndef di(i,j,s):\n    global b\n    s+=a[i][j]\n    if i==m-1 and j==n-1:\n        b=s if b is None else max(b,s); return\n    if i+1<m: di(i+1,j,s)\n    if j+1<n: di(i,j+1,s)\ndi(0,0,0); print(b)\n',
 gen=lambda i,R: '3 4\n1 3 -2 4\n2 -5 6 1\n0 4 1 -3' if i==1 else g_bang(i,R,-10**6 if i%2 else 0,10**6))
def g_dd(i,R):
    if i==1: return '3 4\n....\n.#..\n...#'
    m,n=(ri(R,1,7),ri(R,1,7)) if i<=5 else (500,500)
    g=[list(''.join('#' if R.random()<[0,0,.2,.1,.3,.15,.0,.05,.2,.02,.1][i] else '.' for _ in range(n))) for _ in range(m)]
    g[0][0]='.'
    if i!=8: g[m-1][n-1]='.'
    return f'{m} {n}\n'+'\n'.join(''.join(r) for r in g)
add(w=19, ma='DEMDUONG', altmax=5, ten='Đếm đường đi trên lưới',
 de='Bảng M × N gồm ô trống (.) và ô chướng ngại (#). Đếm số đường đi từ ô góc trên trái đến ô góc dưới phải, mỗi bước sang phải hoặc xuống dưới, không đi vào ô chướng ngại. In kết quả chia lấy dư cho 10^9 + 7.',
 vao='Dòng 1: M, N (1 ≤ M, N ≤ 500). M dòng tiếp, mỗi dòng N ký tự . hoặc #. Ô góc trên trái luôn trống.', ra='Một số nguyên là số đường đi chia lấy dư cho 10^9 + 7.',
 st='Subtask 1 (5 điểm): M, N ≤ 7. Subtask 2 (5 điểm): M, N ≤ 500.',
 sol=RD+'m, n = int(data[0]), int(data[1])\nM = 10**9 + 7\nf = [0] * n\nf[0] = 1\nfor i in range(m):\n    hang = data[2 + i]\n    for j in range(n):\n        if hang[j] == "#": f[j] = 0\n        elif j > 0: f[j] = (f[j] + f[j-1]) % M\nprint(f[n-1])\n',
 alt='m,n=map(int,input().split()); g=[input().strip() for _ in range(m)]\ndef d(i,j):\n    if i>=m or j>=n or g[i][j]==\"#\": return 0\n    if i==m-1 and j==n-1: return 1\n    return d(i+1,j)+d(i,j+1)\nprint(d(0,0)%(10**9+7))\n',
 gen=g_dd)
def g_vl(i,R):
    if i==1: return '4 5\n10100\n10111\n11111\n10010'
    m,n=(ri(R,1,8),ri(R,1,8)) if i<=5 else (500,500)
    p=[0,0,.7,.9,.5,.8,1,.95,.99,.6,.85][i]
    return f'{m} {n}\n'+'\n'.join(''.join('1' if R.random()<p else '0' for _ in range(n)) for _ in range(m))
add(w=19, ma='VUONGLON', altmax=5, ten='Hình vuông toàn số 1',
 de='Cho bảng M × N gồm các chữ số 0 và 1. Tìm cạnh của hình vuông lớn nhất chỉ gồm các ô chữ số 1.',
 vao='Dòng 1: M, N (1 ≤ M, N ≤ 500). M dòng tiếp, mỗi dòng một xâu N ký tự 0/1.', ra='Một số nguyên là cạnh lớn nhất (0 nếu bảng không có chữ số 1).',
 st='Subtask 1 (5 điểm): M, N ≤ 8. Subtask 2 (5 điểm): M, N ≤ 500.',
 sol=RD+'m, n = int(data[0]), int(data[1])\nf = [0] * (n + 1)\nkq = 0\nfor i in range(m):\n    hang = data[2 + i]\n    cheo = 0          # f[j] của hàng trước tại cột j − 1\n    for j in range(1, n + 1):\n        tam = f[j]\n        if hang[j-1] == "1":\n            f[j] = min(f[j], f[j-1], cheo) + 1\n            if f[j] > kq: kq = f[j]\n        else: f[j] = 0\n        cheo = tam\nprint(kq)\n',
 alt='m,n=map(int,input().split()); g=[input().strip() for _ in range(m)]; b=0\nfor i in range(m):\n    for j in range(n):\n        k=1\n        while i+k<=m and j+k<=n and all(g[x][j:j+k]==\"1\"*k for x in range(i,i+k)): b=max(b,k); k+=1\nprint(b)\n',
 gen=g_vl)

# ---- Buổi 21: BFS trên lưới ----
def g_mc(i,R):
    if i==1: return '4 5\nS..#.\n.#...\n.#.#.\n...#T'
    m,n=(ri(R,2,8),ri(R,2,8)) if i<=5 else (500,500)
    p=[0,0,.2,.3,.35,.25,.1,.3,.4,.0,.25][i]
    g=[['#' if R.random()<p else '.' for _ in range(n)] for _ in range(m)]
    a=(ri(R,0,m-1),ri(R,0,n-1)); b=(ri(R,0,m-1),ri(R,0,n-1))
    while b==a: b=(ri(R,0,m-1),ri(R,0,n-1))
    if i>=6: a,b=(0,0),(m-1,n-1)
    g[a[0]][a[1]]='S'; g[b[0]][b[1]]='T'
    return f'{m} {n}\n'+'\n'.join(''.join(r) for r in g)
add(w=20, ma='MECUNG', altmax=5, ten='Thoát mê cung',
 de='Mê cung là bảng M × N gồm ô trống (.), tường (#), một ô xuất phát S và một ô đích T. Mỗi bước đi sang một ô trống chung cạnh (S và T cũng là ô trống). Tìm số bước ít nhất từ S đến T, hoặc −1 nếu không đến được.',
 vao='Dòng 1: M, N (2 ≤ M, N ≤ 500). M dòng tiếp, mỗi dòng N ký tự.', ra='Một số nguyên là số bước ít nhất (hoặc −1).',
 st='Subtask 1 (5 điểm): M, N ≤ 8. Subtask 2 (5 điểm): M, N ≤ 500.',
 sol=RD+'from collections import deque\nm, n = int(data[0]), int(data[1])\ng = data[2:2+m]\nfor i in range(m):\n    for j in range(n):\n        if g[i][j] == "S": s = (i, j)\n        if g[i][j] == "T": t = (i, j)\nd = [[-1] * n for _ in range(m)]\nd[s[0]][s[1]] = 0\nq = deque([s])\nwhile q:\n    x, y = q.popleft()\n    for u, v in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):\n        if 0 <= u < m and 0 <= v < n and g[u][v] != "#" and d[u][v] < 0:\n            d[u][v] = d[x][y] + 1\n            q.append((u, v))\nprint(d[t[0]][t[1]])\n',
 alt='m,n=map(int,input().split()); g=[input().strip() for _ in range(m)]\nINF=10**9; d=[[INF]*n for _ in range(m)]\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]==\"S\": d[i][j]=0\n        if g[i][j]==\"T\": t=(i,j)\nch=True\nwhile ch:\n    ch=False\n    for i in range(m):\n        for j in range(n):\n            if g[i][j]==\"#\": continue\n            for u,v in ((i+1,j),(i-1,j),(i,j+1),(i,j-1)):\n                if 0<=u<m and 0<=v<n and d[u][v]+1<d[i][j]: d[i][j]=d[u][v]+1; ch=True\nprint(d[t[0]][t[1]] if d[t[0]][t[1]]<INF else -1)\n',
 gen=g_mc)
add(w=22, de_luyen=True, nhom='Đề luyện số 2', ma='DEMVUNG', altmax=5, ten='Đếm hồ nước',
 de='Ảnh vệ tinh là bảng M × N, ô W là nước, ô . là đất. Hai ô nước chung cạnh thuộc cùng một hồ. Đếm số hồ và diện tích (số ô) của hồ lớn nhất (0 nếu không có hồ).',
 vao='Dòng 1: M, N (1 ≤ M, N ≤ 500). M dòng tiếp, mỗi dòng N ký tự W hoặc .', ra='Một dòng gồm hai số: số hồ và diện tích hồ lớn nhất.',
 st='Subtask 1 (5 điểm): M, N ≤ 10. Subtask 2 (5 điểm): M, N ≤ 500.',
 sol=RD+'from collections import deque\nm, n = int(data[0]), int(data[1])\ng = data[2:2+m]\nda = [[False] * n for _ in range(m)]\nso = lon = 0\nfor i in range(m):\n    for j in range(n):\n        if g[i][j] == "W" and not da[i][j]:\n            so += 1; dt = 0\n            da[i][j] = True; q = deque([(i, j)])\n            while q:\n                x, y = q.popleft(); dt += 1\n                for u, v in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):\n                    if 0 <= u < m and 0 <= v < n and g[u][v] == "W" and not da[u][v]:\n                        da[u][v] = True; q.append((u, v))\n            lon = max(lon, dt)\nprint(so, lon)\n',
 alt='m,n=map(int,input().split()); g=[input().strip() for _ in range(m)]\np=list(range(m*n))\ndef f(x):\n    while p[x]!=x: p[x]=p[p[x]]; x=p[x]\n    return x\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]==\"W\":\n            if i+1<m and g[i+1][j]==\"W\": p[f(i*n+j)]=f((i+1)*n+j)\n            if j+1<n and g[i][j+1]==\"W\": p[f(i*n+j)]=f(i*n+j+1)\nc={}\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]==\"W\": r=f(i*n+j); c[r]=c.get(r,0)+1\nprint(len(c),max(c.values()) if c else 0)\n',
 gen=lambda i,R: '4 6\nWW..W.\nW...WW\n..W...\n.WWW..' if i==1 else (lambda m,n: f'{m} {n}\n'+luoi(R,m,n,[0,0,.4,.6,.0,.5,.45,.55,.3,.7,.95][i],'W'))(*((ri(R,1,10),ri(R,1,10)) if i<=5 else (500,500))))
def g_lc(i,R):
    if i==1: return '3 4\nF...\n.#..\n...F'
    m,n=(ri(R,1,8),ri(R,1,8)) if i<=5 else (500,500)
    g=[['#' if R.random()<[0,0,.2,.3,.1,.4,.1,.3,.0,.2,.45][i] else '.' for _ in range(n)] for _ in range(m)]
    for _ in range([0,0,1,2,1,2,1,5,1,30,3][i]): g[ri(R,0,m-1)][ri(R,0,n-1)]='F'
    return f'{m} {n}\n'+'\n'.join(''.join(r) for r in g)
add(w=20, ma='LANCHAY', altmax=5, ten='Đám cháy lan',
 de='Khu rừng là bảng M × N gồm ô cây (.), ô đá (#) và các ô đang cháy (F). Mỗi phút, lửa lan từ mỗi ô đang cháy sang các ô cây chung cạnh. Đá không cháy và chặn lửa. Hỏi sau bao nhiêu phút thì không còn ô cây nào có thể bị cháy thêm, và lúc đó còn bao nhiêu ô cây không bị cháy?',
 vao='Dòng 1: M, N (1 ≤ M, N ≤ 500). M dòng tiếp, mỗi dòng N ký tự. Có ít nhất một ô F.', ra='Một dòng gồm hai số: số phút (thời điểm ô cây cuối cùng bắt lửa; 0 nếu không ô nào bắt lửa) và số ô cây còn nguyên.',
 st='Subtask 1 (5 điểm): M, N ≤ 8. Subtask 2 (5 điểm): M, N ≤ 500.',
 sol=RD+'from collections import deque\nm, n = int(data[0]), int(data[1])\ng = data[2:2+m]\nd = [[-1] * n for _ in range(m)]\nq = deque()\nfor i in range(m):\n    for j in range(n):\n        if g[i][j] == "F": d[i][j] = 0; q.append((i, j))     # BFS nhiều nguồn\nphut = 0\nwhile q:\n    x, y = q.popleft()\n    for u, v in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):\n        if 0 <= u < m and 0 <= v < n and g[u][v] == "." and d[u][v] < 0:\n            d[u][v] = d[x][y] + 1; phut = d[u][v]\n            q.append((u, v))\ncon = sum(1 for i in range(m) for j in range(n) if g[i][j] == "." and d[i][j] < 0)\nprint(phut, con)\n',
 alt='m,n=map(int,input().split()); g=[list(input().strip()) for _ in range(m)]; t=0\nwhile True:\n    moi=[(u,v) for i in range(m) for j in range(n) if g[i][j]==\"F\" for u,v in ((i+1,j),(i-1,j),(i,j+1),(i,j-1)) if 0<=u<m and 0<=v<n and g[u][v]==\".\"]\n    if not moi: break\n    for u,v in moi: g[u][v]=\"F\"\n    t+=1\nprint(t,sum(r.count(\".\") for r in g))\n',
 gen=g_lc)

# ---- Buổi 22: chia để trị, nhánh cận ----
add(w=20, ma='NGHICHTHE', altmax=5, ten='Đếm nghịch thế',
 de='Cho dãy N số nguyên. Cặp (i, j) gọi là nghịch thế nếu i < j và a_i > a_j. Đếm số nghịch thế của dãy.',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).', ra='Một số nguyên là số nghịch thế.',
 st='Subtask 1 (5 điểm): N ≤ 1000. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\na = list(map(int, data[1:1+n]))\ndef tron(a):\n    # trả về (dãy đã sắp xếp, số nghịch thế) – chia đôi, trị hai nửa, trộn lại\n    if len(a) <= 1: return a, 0\n    g = len(a) // 2\n    l, x = tron(a[:g]); r, y = tron(a[g:])\n    kq, i, j, dem = [], 0, 0, x + y\n    while i < len(l) and j < len(r):\n        if l[i] <= r[j]: kq.append(l[i]); i += 1\n        else: kq.append(r[j]); j += 1; dem += len(l) - i\n    kq += l[i:]; kq += r[j:]\n    return kq, dem\nprint(tron(a)[1])\n',
 alt='n=int(input()); a=list(map(int,input().split()))\nprint(sum(1 for i in range(n) for j in range(i+1,n) if a[i]>a[j]))\n',
 gen=lambda i,R: '5\n2 4 1 3 5' if i==1 else (lambda n: f'{n}\n'+(L(range(n,0,-1)) if i==7 else day(R,n,1 if i%2 else -10**9,10 if i%2 else 10**9)))(nsize(i,ri(R,1,1000),10**5)))
add(w=22, de_luyen=True, nhom='Đề luyện số 2', ma='FIBOLON', ten='Fibonacci chỉ số lớn',
 de='Dãy Fibonacci: F(0) = 0, F(1) = 1, F(n) = F(n − 1) + F(n − 2). Cho Q số n, với mỗi số in F(n) chia lấy dư cho 10^9 + 7.',
 vao='Dòng 1: Q (1 ≤ Q ≤ 1000). Dòng 2: Q số nguyên n (0 ≤ n ≤ 10^18).', ra='Q dòng, mỗi dòng một kết quả.',
 st='Subtask 1 (5 điểm): n ≤ 10^6. Subtask 2 (5 điểm): n ≤ 10^18.',
 sol=RD+'M = 10**9 + 7\ndef fib(n):\n    # trả về (F(n), F(n+1)) – công thức nhân đôi: chia n cho 2\n    if n == 0: return 0, 1\n    a, b = fib(n // 2)\n    c = a * (2 * b - a) % M\n    d = (a * a + b * b) % M\n    return (d, (c + d) % M) if n % 2 else (c, d)\nq = int(data[0])\nprint("\\n".join(str(fib(int(x))[0]) for x in data[1:1+q]))\n',
 alt='M=10**9+7\ndef mul(A,B): return [[(A[0][0]*B[0][0]+A[0][1]*B[1][0])%M,(A[0][0]*B[0][1]+A[0][1]*B[1][1])%M],[(A[1][0]*B[0][0]+A[1][1]*B[1][0])%M,(A[1][0]*B[0][1]+A[1][1]*B[1][1])%M]]\ndef f(n):\n    R=[[1,0],[0,1]]; A=[[1,1],[1,0]]\n    while n:\n        if n&1: R=mul(R,A)\n        A=mul(A,A); n>>=1\n    return R[0][1]\nq=int(input())\nfor x in map(int,input().split()): print(f(x))\n',
 gen=lambda i,R: '4\n0 1 10 50' if i==1 else (lambda q: f'{q}\n'+day(R,q,0,10**6 if i<=5 else 10**18))(ri(R,1,1000)))
def g_tb(i,R):
    if i==1: return '4\n0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0'
    n=ri(R,2,6) if i<=5 else (9 if i!=6 else 8)
    d=[[0]*n for _ in range(n)]
    for a in range(n):
        for b in range(a+1,n): d[a][b]=d[b][a]=ri(R,1,[0,0,10,100,5,1000,1000,10**6,50,10**6,3][i])
    return f'{n}\n'+'\n'.join(L(r) for r in d)
add(w=21, de_luyen=True, nhom='Đề luyện số 1', ma='THAMBAN', altmax=5, ten='Đi thăm các bạn',
 de='Có N địa điểm, An ở địa điểm 1. An muốn đi thăm nhà N − 1 bạn ở các địa điểm còn lại, mỗi nhà đúng một lần, rồi quay về địa điểm 1. Biết khoảng cách d_ij giữa mọi cặp địa điểm. Tìm tổng quãng đường ngắn nhất.',
 vao='Dòng 1: N (2 ≤ N ≤ 9). N dòng tiếp, mỗi dòng N số: d_ij (d_ii = 0, d_ij = d_ji, 1 ≤ d_ij ≤ 10^6 khi i ≠ j).', ra='Một số nguyên là tổng quãng đường ngắn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 6. Subtask 2 (5 điểm): N ≤ 9.',
 sol=RD+'n = int(data[0])\nd = [list(map(int, data[1+i*n:1+(i+1)*n])) for i in range(n)]\nnho = min(d[i][j] for i in range(n) for j in range(n) if i != j)\nda = [False] * n; da[0] = True\nbest = float("inf")\ndef thu(u, dem, tong):\n    global best\n    if tong + nho * (n - dem + 1) >= best: return      # nhánh cận: còn n − dem + 1 cạnh, mỗi cạnh ≥ nho\n    if dem == n:\n        best = min(best, tong + d[u][0]); return\n    for v in range(1, n):\n        if not da[v]:\n            da[v] = True; thu(v, dem + 1, tong + d[u][v]); da[v] = False\nthu(0, 1, 0)\nprint(best)\n',
 alt='from itertools import permutations\nn=int(input()); d=[list(map(int,input().split())) for _ in range(n)]\nprint(min(sum(d[a][b] for a,b in zip((0,)+p,p+(0,))) for p in permutations(range(1,n))))\n',
 gen=g_tb)

# ---- Buổi 23: đề luyện tổng hợp số 1 (3 bài, 135 phút) ----
add(w=23, de_luyen=True, nhom='Đề luyện số 3', ma='TONGUOC', altmax=5, ten='Tổng các ước',
 de='Gọi σ(k) là tổng các ước dương của k (ví dụ σ(6) = 1 + 2 + 3 + 6 = 12). Cho N, tính T = σ(1) + σ(2) + ... + σ(N), chia lấy dư cho 10^9 + 7.',
 vao='Một dòng gồm số nguyên N (1 ≤ N ≤ 10^10).', ra='Một số nguyên là T chia lấy dư cho 10^9 + 7.',
 st='Subtask 1 (5 điểm): N ≤ 10^6. Subtask 2 (5 điểm): N ≤ 10^10.',
 sol=RD+'n = int(data[0])\nM = 10**9 + 7\n# T = tổng d × (n // d); các d cùng giá trị q = n // d nằm thành một khối liền nhau\nkq = 0\nd = 1\nwhile d <= n:\n    q = n // d\n    e = n // q                      # khối d..e có cùng n // d\n    kq += q * (d + e) * (e - d + 1) // 2\n    d = e + 1\nprint(kq % M)\n',
 alt='n=int(input())\nprint(sum(d*(n//d) for d in range(1,n+1))%(10**9+7))\n',
 gen=lambda i,R: '6' if i==1 else str([0,0,1,2,10**6,ri(R,1,10**6),ri(R,10**9,10**10),10**10,ri(R,10**7,10**9),10**10-1,ri(R,10**9,10**10)][i]))
def g_dg(i,R):
    if i==1: return '4\n1 3\n2 5\n4 6\n7 8'
    n=nsize(i,ri(R,1,10),10**5); hi=30 if i<=5 else 10**9
    return f'{n}\n'+'\n'.join((lambda l: f'{l} {min(hi,l+ri(R,0,max(1,hi//[1,1,5,5,5,5,10,1000,100,10**5,3][i])))}')(ri(R,0,hi)) for _ in range(n))
add(w=23, de_luyen=True, nhom='Đề luyện số 3', ma='DONGDINH', altmax=5, ten='Đóng đinh các thanh gỗ',
 de='Trên trục số có N thanh gỗ, thanh thứ i phủ đoạn [l_i, r_i]. Một chiếc đinh đóng tại điểm nguyên x giữ được mọi thanh có l_i ≤ x ≤ r_i. Cần ít nhất bao nhiêu chiếc đinh để thanh nào cũng được giữ?',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp: l_i, r_i (0 ≤ l_i ≤ r_i ≤ 10^9).', ra='Một số nguyên là số đinh ít nhất.',
 st='Subtask 1 (5 điểm): N ≤ 10. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nthanh = sorted((int(data[2+2*i]), int(data[1+2*i])) for i in range(n))   # (r, l)\ndinh, cuoi = 0, -1\nfor r, l in thanh:\n    if l > cuoi:          # thanh chưa được giữ: đóng đinh ở đầu mút phải của nó\n        dinh += 1; cuoi = r\nprint(dinh)\n',
 alt='from itertools import combinations\nn=int(input()); T=[tuple(map(int,input().split())) for _ in range(n)]\nC=sorted({r for l,r in T})\nfor k in range(1,n+1):\n    if any(all(any(l<=x<=r for x in c) for l,r in T) for c in combinations(C,k)): print(k); break\n',
 gen=g_dg)
def g_nd(i,R):
    if i==1: return '5 2\n10 30 40 50 20'
    n=nsize(i,ri(R,2,12),10**5); k=ri(R,1,min(n-1,[0,0,3,2,1,4,10,1,10,5,7][i]))
    return f'{n} {k}\n'+day(R,n,1,10**4 if i%2 else 10**9)
add(w=23, de_luyen=True, nhom='Đề luyện số 3', ma='NHAYDA', altmax=5, ten='Ếch nhảy đá',
 de='Có N hòn đá xếp thành hàng, hòn thứ i cao h_i. Chú ếch đứng ở hòn 1 và muốn tới hòn N. Từ hòn i ếch nhảy được tới một trong các hòn i + 1, i + 2, ..., i + K, mỗi lần nhảy từ hòn i tới hòn j tốn |h_i − h_j| sức. Tìm tổng sức ít nhất.',
 vao='Dòng 1: N, K (2 ≤ N ≤ 10^5; 1 ≤ K ≤ 10; K < N). Dòng 2: N số h_i (1 ≤ h_i ≤ 10^9).', ra='Một số nguyên là tổng sức ít nhất.',
 st='Subtask 1 (5 điểm): N ≤ 12. Subtask 2 (5 điểm): N ≤ 10^5, K ≤ 10.',
 sol=RD+'n, k = int(data[0]), int(data[1])\nh = list(map(int, data[2:2+n]))\nf = [0] * n\nfor i in range(1, n):\n    hi = h[i]\n    f[i] = min(f[j] + abs(hi - h[j]) for j in range(max(0, i - k), i))\nprint(f[n-1])\n',
 alt='n,k=map(int,input().split()); h=list(map(int,input().split())); b=None\ndef di(i,s):\n    global b\n    if i==n-1: b=s if b is None else min(b,s); return\n    for j in range(i+1,min(n,i+k+1)): di(j,s+abs(h[i]-h[j]))\ndi(0,0); print(b)\n',
 gen=g_nd)

# ---- Buổi 24: đề luyện tổng hợp số 2 (3 bài, 135 phút) ----
add(w=24, de_luyen=True, nhom='Đề luyện số 4', ma='KHONGBOI', altmax=5, ten='Không chia hết',
 de='Cho đoạn [A, B] và K số nguyên dương c_1, ..., c_K (không nhất thiết nguyên tố). Đếm số nguyên trong [A, B] không chia hết cho số nào trong K số đó.',
 vao='Dòng 1: A, B, K (1 ≤ A ≤ B ≤ 10^18; 1 ≤ K ≤ 10). Dòng 2: K số c_i (2 ≤ c_i ≤ 10^9).', ra='Một số nguyên là kết quả.',
 st='Subtask 1 (5 điểm): B ≤ 10^5. Subtask 2 (5 điểm): B ≤ 10^18.',
 sol=RD+'from math import gcd\na, b, k = int(data[0]), int(data[1]), int(data[2])\nc = list(map(int, data[3:3+k]))\ndef dem(x):\n    # số nguyên trong [1, x] chia hết cho ít nhất một c_i (bao hàm – loại trừ với BCNN)\n    tong = 0\n    for m in range(1, 1 << k):\n        l, bit = 1, 0\n        for i in range(k):\n            if m >> i & 1:\n                bit += 1\n                l = l * c[i] // gcd(l, c[i])\n                if l > x: break\n        if l > x: continue\n        tong += x // l if bit % 2 else -(x // l)\n    return tong\nprint((b - a + 1) - (dem(b) - dem(a - 1)))\n',
 alt='a,b,k=map(int,input().split()); c=list(map(int,input().split()))\nprint(sum(1 for x in range(a,b+1) if all(x%v for v in c)))\n',
 gen=lambda i,R: '1 20 2\n4 6' if i==1 else (lambda B,k: f'{ri(R,1,B)} {B} {k}\n'+day(R,k,2,[0,0,10,30,6,100,10**9,12,10**6,40,10**4][i]))(ri(R,1,10**5) if i<=5 else ri(R,10**17,10**18), ri(R,1,4) if i<=5 else 10))
def g_ph(i,R):
    if i==1: return '4\n1 4\n2 5\n4 7\n6 8'
    n=nsize(i,ri(R,1,50),10**5); hi=50 if i<=5 else 10**9
    return f'{n}\n'+'\n'.join((lambda s: f'{s} {s+ri(R,1,max(1,hi//[1,1,5,3,5,10,10,1000,3,10**5,50][i]))}')(ri(R,0,hi)) for _ in range(n))
add(w=24, de_luyen=True, nhom='Đề luyện số 4', ma='PHONGHOP', altmax=5, ten='Số phòng họp',
 de='Có N cuộc họp, cuộc thứ i diễn ra trong khoảng thời gian [s_i, e_i) (bắt đầu lúc s_i, kết thúc lúc e_i). Một phòng không thể có hai cuộc họp cùng lúc; cuộc họp kết thúc lúc t thì phòng dùng được ngay cho cuộc bắt đầu lúc t. Cần ít nhất bao nhiêu phòng?',
 vao='Dòng 1: N (1 ≤ N ≤ 10^5). N dòng tiếp: s_i, e_i (0 ≤ s_i < e_i ≤ 2·10^9).', ra='Một số nguyên là số phòng ít nhất.',
 st='Subtask 1 (5 điểm): N ≤ 50. Subtask 2 (5 điểm): N ≤ 10^5.',
 sol=RD+'n = int(data[0])\nsk = []\nfor i in range(n):\n    sk.append((int(data[1+2*i]), 1)); sk.append((int(data[2+2*i]), -1))\nsk.sort()            # cùng thời điểm: −1 (kết thúc) xếp trước +1 (bắt đầu)\ndang = kq = 0\nfor t, v in sk:\n    dang += v\n    kq = max(kq, dang)\nprint(kq)\n',
 alt='import heapq\nn=int(input()); H=sorted(tuple(map(int,input().split())) for _ in range(n)); p=[]\nfor s,e in H:\n    if p and p[0]<=s: heapq.heapreplace(p,e)\n    else: heapq.heappush(p,e)\nprint(len(p))\n',
 gen=g_ph)
add(w=24, de_luyen=True, nhom='Đề luyện số 4', ma='CHIANHOM', altmax=5, ten='Chia hai đội',
 de='Có N bạn, bạn thứ i có điểm năng lực a_i. Cần chia N bạn thành hai đội (đội có thể không có ai) sao cho chênh lệch tổng năng lực hai đội nhỏ nhất. In chênh lệch đó.',
 vao='Dòng 1: N (1 ≤ N ≤ 200). Dòng 2: N số a_i (1 ≤ a_i ≤ 1000).', ra='Một số nguyên là chênh lệch nhỏ nhất.',
 st='Subtask 1 (5 điểm): N ≤ 15. Subtask 2 (5 điểm): N ≤ 200.',
 sol=RD+'n = int(data[0])\na = list(map(int, data[1:1+n]))\nS = sum(a)\n# bit thứ t của co bằng 1 nếu chọn được nhóm có tổng t (dùng số nguyên lớn làm dãy bit)\nco = 1\nfor x in a:\n    co |= co << x\nprint(min(abs(S - 2 * t) for t in range(S + 1) if co >> t & 1))\n',
 alt='n=int(input()); a=list(map(int,input().split())); S=sum(a)\nprint(min(abs(S-2*sum(a[i] for i in range(n) if m>>i&1)) for m in range(1<<n)))\n',
 gen=lambda i,R: '5\n3 1 4 2 2' if i==1 else (lambda n: f'{n}\n'+day(R,n,1,[0,0,10,1000,1,100,1000,1000,2,1000,500][i]))(ri(R,1,15) if i<=5 else 200))

# ---- Đề luyện số 1 – Bài 1 (Dạng 1) ----
add(w=21, de_luyen=True, nhom='Đề luyện số 1', ma='HAIBA', altmax=5, ten='Số chỉ có ước nguyên tố 2 và 3',
 de='Số đẹp là số nguyên dương có dạng 2^a × 3^b với a, b là các số nguyên không âm (ví dụ 1, 2, 3, 4, 6, 8, 9, 12...). Cho N, đếm số lượng số đẹp không vượt quá N và in số đẹp lớn nhất không vượt quá N.',
 vao='Một dòng gồm số nguyên N (1 ≤ N ≤ 10^18).', ra='Một dòng gồm hai số: số lượng số đẹp và số đẹp lớn nhất.',
 st='Subtask 1 (5 điểm): N ≤ 10^6. Subtask 2 (5 điểm): N ≤ 10^18.',
 sol=RD+'n = int(data[0])\ndem, lon = 0, 1\np2 = 1\nwhile p2 <= n:                # duyệt lũy thừa của 2 (khoảng 60 giá trị)\n    x = p2\n    while x <= n:             # nhân dần với 3 (khoảng 38 giá trị)\n        dem += 1; lon = max(lon, x)\n        x *= 3\n    p2 *= 2\nprint(dem, lon)\n',
 alt='n=int(input()); d=0; b=1\nfor x in range(1,n+1):\n    y=x\n    while y%2==0: y//=2\n    while y%3==0: y//=3\n    if y==1: d+=1; b=x\nprint(d,b)\n',
 gen=lambda i,R: '20' if i==1 else str([0,0,1,5,10**6,ri(R,1,10**6),10**18,ri(R,10**12,10**18),2**40*3**10,3**37,ri(R,10**17,10**18)][i]))

# Thứ tự bài trong từng buổi (đề luyện: Dạng 1 – 2 – 3)
THU_TU = ['LEOTHANG','DAYTANG','TROMNHA','TUIDO','DOITIEN','DEMCACH','XAUCHUNG','DEMDUONG','VUONGLON','MECUNG','LANCHAY','NGHICHTHE',
          'HAIBA','THAMBAN','TONGDUONG','FIBOLON','DEMVUNG','SUAXAU','TONGUOC','DONGDINH','NHAYDA','KHONGBOI','PHONGHOP','CHIANHOM']
P.sort(key=lambda p: THU_TU.index(p['ma']))
