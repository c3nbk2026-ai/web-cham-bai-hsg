# -*- coding: utf-8 -*-
# Tuần 13–18: lũy thừa – đồng dư, dict/set, cộng dồn, nhị phân – hai con trỏ, số học tổng hợp, đề tổng hợp
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)
def day(R,n,lo,hi): return ' '.join(str(ri(R,lo,hi)) for _ in range(n))
NHAP='n = int(input())\na = list(map(int, input().split()))\n'
SANG='def sang(n):\n    nt = [True] * (n + 1)\n    nt[0] = False\n    if n >= 1: nt[1] = False\n    i = 2\n    while i * i <= n:\n        if nt[i]:\n            for j in range(i * i, n + 1, i):\n                nt[j] = False\n        i += 1\n    return nt\n'

# ---------- TUẦN 13: lũy thừa, đồng dư ----------
add(w=13, ma='MODPOW', ten='Lũy thừa lấy dư',
 de='Cho ba số nguyên a, b, m. Tính a^b chia lấy dư cho m. Chú ý: b rất lớn nên không thể nhân b lần; dùng pow(a, b, m) hoặc thuật toán bình phương liên tiếp.',
 vao='Một dòng gồm ba số nguyên a, b, m (0 ≤ a ≤ 10^18; 0 ≤ b ≤ 10^18; 1 ≤ m ≤ 10^9). Có ít nhất 6 test với b ≤ 10^5.',
 ra='Một số nguyên là a^b mod m.',
 sol='a, b, m = map(int, input().split())\nprint(pow(a, b, m))\n',
 alt='a,b,m=map(int,input().split())\nr=1%m; a%=m\nwhile b:\n    if b&1: r=r*a%m\n    a=a*a%m; b>>=1\nprint(r)\n',
 gen=lambda i,R: {1:'2 10 1000',2:'0 0 7',3:'5 0 1',4:'7 1 13'}.get(i) or (f'{ri(R,0,10**18)} {ri(R,0,10**5)} {ri(R,1,10**9)}' if i<=6 else f'{ri(R,0,10**18)} {ri(R,10**17,10**18)} {ri(R,1,10**9)}'))
add(w=13, ma='CSCUOI', ten='Chữ số tận cùng',
 de='Cho hai số nguyên a, b. Tìm chữ số tận cùng của a^b (quy ước a^0 = 1). Gợi ý: chữ số tận cùng chính là a^b mod 10.',
 vao='Một dòng gồm hai số nguyên a, b (1 ≤ a ≤ 10^18; 0 ≤ b ≤ 10^18). Có ít nhất 6 test với b ≤ 1000.',
 ra='Một chữ số là chữ số tận cùng của a^b.',
 sol='a, b = map(int, input().split())\nprint(pow(a, b, 10))\n',
 alt='a,b=map(int,input().split())\nif b==0: print(1)\nelse:\n    c=a%10; chu=[c]\n    while True:\n        x=chu[-1]*c%10\n        if x==chu[0]: break\n        chu.append(x)\n    print(chu[(b-1)%len(chu)])\n',
 gen=lambda i,R: {1:'7 2026',2:'10 0',3:'5 999',4:'3 4'}.get(i) or (f'{ri(R,1,10**18)} {ri(R,0,1000)}' if i<=6 else f'{ri(R,1,10**18)} {ri(R,1,10**18)}'))
add(w=13, ma='TONGMU', ten='Tổng các lũy thừa',
 de='Cho hai số nguyên n, k. Tính S = 1^k + 2^k + ... + n^k, chia lấy dư cho 1 000 000 007.',
 vao='Một dòng gồm hai số nguyên n, k (1 ≤ n ≤ 2·10^5; 0 ≤ k ≤ 10^9). Có ít nhất 6 test với n, k ≤ 50.',
 ra='Một số nguyên là S mod 1000000007.',
 sol='n, k = map(int, input().split())\nM = 10**9 + 7\ns = 0\nfor i in range(1, n + 1):\n    s = (s + pow(i, k, M)) % M\nprint(s)\n',
 alt='n,k=map(int,input().split())\nprint(sum(i**k for i in range(1,n+1))%(10**9+7))\n',
 gen=lambda i,R: {1:'3 2',2:'1 0',3:'5 0',4:'50 50'}.get(i) or (f'{ri(R,1,50)} {ri(R,0,50)}' if i<=6 else f'{2*10**5 if i>=9 else ri(R,10**4,2*10**5)} {ri(R,10**8,10**9)}'), altmax=6)

# ---------- TUẦN 14: dict, set ----------
DV='Dòng 1: số nguyên N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9).'
def gd(R,i,lo,hi,small=8):
    n = 10**5 if i>=8 else 2000 if i==7 else small+i
    return f'{n}\n'+day(R,n,lo,hi)
add(w=14, ma='KHACNHAU', ten='Số giá trị khác nhau',
 de='Cho dãy N số nguyên. Đếm số giá trị khác nhau trong dãy.',
 vao=DV, ra='Một số nguyên là số giá trị khác nhau.',
 sol=NHAP+'print(len(set(a)))\n',
 alt=NHAP+'a.sort()\nprint(1+sum(1 for i in range(1,n) if a[i]!=a[i-1]))\n',
 gen=lambda i,R: '7\n3 1 3 2 1 3 5' if i==1 else gd(R,i,-10**(i//2+1),10**(i//2+1)))
add(w=14, ma='XUATHIEN', ten='Giá trị xuất hiện nhiều nhất',
 de='Cho dãy N số nguyên. Tìm giá trị xuất hiện nhiều lần nhất và số lần xuất hiện của nó. Nếu có nhiều giá trị cùng số lần lớn nhất, chọn giá trị nhỏ nhất.',
 vao=DV, ra='Một dòng gồm hai số: giá trị đó và số lần xuất hiện.',
 sol=NHAP+'dem = {}\nfor x in a:\n    dem[x] = dem.get(x, 0) + 1\nbest = min(dem, key=lambda x: (-dem[x], x))\nprint(best, dem[best])\n',
 alt=NHAP+'a.sort(); bv=a[0]; bc=0; i=0\nwhile i<n:\n    j=i\n    while j<n and a[j]==a[i]: j+=1\n    if j-i>bc: bc=j-i; bv=a[i]\n    i=j\nprint(bv,bc)\n',
 gen=lambda i,R: '7\n3 1 3 2 1 3 1' if i==1 else gd(R,i,-10**(i//2),10**(i//2)))
add(w=14, ma='CAPTONG', ten='Cặp có tổng bằng K',
 de='Cho dãy N số nguyên và số K. Đếm số cặp chỉ số (i, j) với i < j và a_i + a_j = K. Gợi ý: duyệt từ trái sang phải, dùng dict đếm số lần đã gặp mỗi giá trị.',
 vao='Dòng 1: hai số nguyên N, K (1 ≤ N ≤ 10^5; |K| ≤ 2·10^9). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9). Có ít nhất 6 test với N ≤ 1000.',
 ra='Một số nguyên là số cặp thỏa mãn.',
 sol='n, k = map(int, input().split())\na = list(map(int, input().split()))\ndem = {}\nkq = 0\nfor x in a:\n    kq += dem.get(k - x, 0)\n    dem[x] = dem.get(x, 0) + 1\nprint(kq)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nprint(sum(1 for i in range(n) for j in range(i+1,n) if a[i]+a[j]==k))\n',
 gen=lambda i,R: '6 7\n1 6 3 4 6 5' if i==1 else (lambda n,v: f'{n} {ri(R,-v,v)}\n'+day(R,n,-v,v))(10**5 if i>=8 else 1000 if i>=5 else 10, 10 if i in (2,3,5,8) else 10**9 if i==10 else 1000), altmax=7)

# ---------- TUẦN 15: cộng dồn ----------
def g_td(i,R):
    if i==1: return '5 3\n1 2 3 4 5\n1 3\n2 5\n4 4'
    n = 10**5 if i>=7 else 10*i; q = 10**5 if i>=7 else 10*i
    L=[f'{n} {q}', day(R,n,-10**9,10**9)]
    for _ in range(q):
        l=ri(R,1,n); r=ri(R,l,n); L.append(f'{l} {r}')
    return '\n'.join(L)
add(w=15, ma='TONGDOAN', ten='Tổng đoạn',
 de='Cho dãy N số nguyên và Q câu hỏi, mỗi câu hỏi gồm hai số l, r: tính tổng a_l + a_(l+1) + ... + a_r. Gợi ý: tạo mảng cộng dồn S[i] = a_1 + ... + a_i, khi đó tổng đoạn bằng S[r] − S[l−1].',
 vao='Dòng 1: hai số nguyên N, Q (1 ≤ N, Q ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9). Q dòng tiếp theo, mỗi dòng hai số l, r (1 ≤ l ≤ r ≤ N). Có ít nhất 6 test với N, Q ≤ 100.',
 ra='Q dòng, dòng thứ i là đáp số câu hỏi thứ i.',
 sol='import sys\ndata = sys.stdin.read().split()\nn, q = int(data[0]), int(data[1])\ns = [0] * (n + 1)\nfor i in range(n):\n    s[i + 1] = s[i] + int(data[2 + i])\nkq = []\nk = 2 + n\nfor _ in range(q):\n    l, r = int(data[k]), int(data[k + 1]); k += 2\n    kq.append(s[r] - s[l - 1])\nprint("\\n".join(map(str, kq)))\n',
 alt='n,q=map(int,input().split()); a=list(map(int,input().split()))\nfor _ in range(q):\n    l,r=map(int,input().split()); print(sum(a[l-1:r]))\n',
 gen=g_td, altmax=6)
add(w=15, ma='KLIENTIEP', ten='K ngày liên tiếp',
 de='Cho doanh thu của N ngày liên tiếp. Tìm tổng doanh thu lớn nhất của K ngày liên tiếp.',
 vao='Dòng 1: hai số nguyên N, K (1 ≤ K ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9). Có ít nhất 6 test với N ≤ 1000.',
 ra='Một số nguyên là tổng lớn nhất của K phần tử liên tiếp.',
 sol='n, k = map(int, input().split())\na = list(map(int, input().split()))\ns = [0] * (n + 1)\nfor i in range(n):\n    s[i + 1] = s[i] + a[i]\nprint(max(s[i + k] - s[i] for i in range(n - k + 1)))\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nprint(max(sum(a[i:i+k]) for i in range(n-k+1)))\n',
 gen=lambda i,R: '7 3\n2 -1 5 3 -2 4 1' if i==1 else (lambda n: f'{n} {ri(R,1,n)}\n'+day(R,n,-10**9,10**9))(10**5 if i>=8 else 1000 if i>=5 else ri(R,1,10)), altmax=7)
add(w=15, ma='DOANCHIA', ten='Đoạn có tổng chia hết',
 de='Cho dãy N số nguyên dương và số K. Đếm số đoạn con liên tiếp [l, r] có tổng chia hết cho K. Gợi ý: tổng đoạn S[r] − S[l−1] chia hết cho K khi và chỉ khi S[r] và S[l−1] có cùng số dư khi chia cho K.',
 vao='Dòng 1: hai số nguyên N, K (1 ≤ N ≤ 10^5; 1 ≤ K ≤ 10^9). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^9). Có ít nhất 6 test với N ≤ 300.',
 ra='Một số nguyên là số đoạn con có tổng chia hết cho K.',
 sol='n, k = map(int, input().split())\na = list(map(int, input().split()))\ndem = {0: 1}\ns = 0\nkq = 0\nfor x in a:\n    s = (s + x) % k\n    kq += dem.get(s, 0)\n    dem[s] = dem.get(s, 0) + 1\nprint(kq)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nc=0\nfor l in range(n):\n    t=0\n    for r in range(l,n):\n        t+=a[r]\n        if t%k==0: c+=1\nprint(c)\n',
 gen=lambda i,R: '5 3\n1 2 3 4 5' if i==1 else (lambda n,k: f'{n} {k}\n'+day(R,n,1,10**9))(10**5 if i>=8 else 300 if i>=5 else 10, ri(R,1,7) if i%2 else ri(R,1,10**4)), altmax=7)

# ---------- TUẦN 16: tìm kiếm nhị phân, hai con trỏ ----------
def g_tx(i,R):
    if i==1: return '6 4\n2 5 8 12 16 23\n8\n1\n23\n13'
    n = 10**5 if i>=7 else 10*i; q = 10**5 if i>=7 else 10*i
    a=sorted(R.sample(range(-10**9,10**9), n))
    qs=[R.choice(a) if R.random()<0.5 else ri(R,-10**9,10**9) for _ in range(q)]
    return f'{n} {q}\n'+' '.join(map(str,a))+'\n'+'\n'.join(map(str,qs))
add(w=16, ma='TIMX', ten='Tìm vị trí',
 de='Cho dãy N số nguyên đôi một khác nhau đã sắp xếp tăng dần và Q câu hỏi, mỗi câu hỏi là một số x: cho biết x nằm ở vị trí nào trong dãy (đánh số từ 1), hoặc -1 nếu không có. Dùng tìm kiếm nhị phân.',
 vao='Dòng 1: hai số nguyên N, Q (1 ≤ N, Q ≤ 10^5). Dòng 2: N số nguyên tăng dần (|a_i| ≤ 10^9). Q dòng tiếp theo, mỗi dòng một số x. Có ít nhất 6 test với N, Q ≤ 100.',
 ra='Q dòng, mỗi dòng là vị trí của x hoặc -1.',
 sol='import sys\ndata = sys.stdin.read().split()\nn, q = int(data[0]), int(data[1])\na = list(map(int, data[2:2 + n]))\nkq = []\nfor x in map(int, data[2 + n:2 + n + q]):\n    l, r, vt = 0, n - 1, -1\n    while l <= r:\n        g = (l + r) // 2\n        if a[g] == x: vt = g + 1; break\n        if a[g] < x: l = g + 1\n        else: r = g - 1\n    kq.append(vt)\nprint("\\n".join(map(str, kq)))\n',
 alt='import sys\nd=sys.stdin.read().split(); n,q=int(d[0]),int(d[1])\na=d[2:2+n]; pos={v:i+1 for i,v in enumerate(a)}\nprint("\\n".join(str(pos.get(x,-1)) for x in d[2+n:2+n+q]))\n',
 gen=g_tx)
def g_dn(i,R):
    if i==1: return '6 3\n5 1 8 3 8 2\n4\n8\n0'
    n = 10**5 if i>=7 else 10*i; q = 10**5 if i>=7 else 10*i
    return f'{n} {q}\n'+day(R,n,-10**9,10**9)+'\n'+'\n'.join(str(ri(R,-10**9,10**9)) for _ in range(q))
add(w=16, ma='DEMNHO', ten='Đếm số không lớn hơn x',
 de='Cho dãy N số nguyên và Q câu hỏi, mỗi câu hỏi là một số x: đếm số phần tử của dãy không lớn hơn x. Gợi ý: sắp xếp dãy rồi dùng tìm kiếm nhị phân (hoặc bisect_right).',
 vao='Dòng 1: hai số nguyên N, Q (1 ≤ N, Q ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9). Q dòng tiếp theo, mỗi dòng một số x. Có ít nhất 6 test với N, Q ≤ 100.',
 ra='Q dòng, mỗi dòng là số phần tử không lớn hơn x.',
 sol='import sys\nfrom bisect import bisect_right\ndata = sys.stdin.read().split()\nn, q = int(data[0]), int(data[1])\na = sorted(map(int, data[2:2 + n]))\nprint("\\n".join(str(bisect_right(a, int(x))) for x in data[2 + n:2 + n + q]))\n',
 alt='n,q=map(int,input().split()); a=list(map(int,input().split()))\nfor _ in range(q):\n    x=int(input()); print(sum(1 for v in a if v<=x))\n',
 gen=g_dn, altmax=6)
add(w=16, ma='CAPNHO', ten='Cặp có tổng không vượt quá S',
 de='Cho dãy N số nguyên dương và số S. Đếm số cặp (i, j) với i < j và a_i + a_j ≤ S. Gợi ý: sắp xếp dãy rồi dùng hai con trỏ ở hai đầu.',
 vao='Dòng 1: hai số nguyên N, S (2 ≤ N ≤ 10^5; 1 ≤ S ≤ 2·10^9). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^9). Có ít nhất 6 test với N ≤ 1000.',
 ra='Một số nguyên là số cặp thỏa mãn.',
 sol='n, s = map(int, input().split())\na = sorted(map(int, input().split()))\ni, j, kq = 0, n - 1, 0\nwhile i < j:\n    if a[i] + a[j] <= s:\n        kq += j - i\n        i += 1\n    else:\n        j -= 1\nprint(kq)\n',
 alt='n,s=map(int,input().split()); a=list(map(int,input().split()))\nprint(sum(1 for i in range(n) for j in range(i+1,n) if a[i]+a[j]<=s))\n',
 gen=lambda i,R: '5 10\n2 7 4 9 1' if i==1 else (lambda n: f'{n} {ri(R,1,2*10**9)}\n'+day(R,n,1,10**9))(10**5 if i>=8 else 1000 if i>=5 else 6), altmax=7)

# ---------- TUẦN 17: chính phương, Fibonacci, bao hàm – loại trừ ----------
add(w=17, ma='DEMCP', ten='Đếm số chính phương',
 de='Cho hai số nguyên A, B. Đếm số chính phương trong đoạn [A, B]. Gợi ý: số chính phương không vượt quá x là isqrt(x) + 1 số (tính cả 0); dùng math.isqrt để tránh sai số của sqrt.',
 vao='Một dòng gồm hai số nguyên A, B (0 ≤ A ≤ B ≤ 10^18). Có ít nhất 6 test với B ≤ 10^5.',
 ra='Một số nguyên là số lượng số chính phương trong đoạn [A, B].',
 sol='import math\na, b = map(int, input().split())\nkq = math.isqrt(b) - (math.isqrt(a - 1) if a > 0 else -1)\nprint(kq)\n',
 alt='a,b=map(int,input().split())\nimport math\nprint(sum(1 for x in range(a,b+1) if math.isqrt(x)**2==x))\n',
 gen=lambda i,R: {1:'10 50',2:'0 0',3:'16 16',4:'17 24',8:'999999999999999999 1000000000000000000',9:'0 1000000000000000000'}.get(i) or ((lambda a,b: f'{a} {b}')(*sorted((ri(R,0,10**5),ri(R,0,10**5)))) if i<=6 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,0,10**18),ri(R,0,10**18))))), altmax=6)
add(w=17, ma='FIBO', ten='Số Fibonacci',
 de='Dãy Fibonacci: F1 = F2 = 1, Fn = F(n−1) + F(n−2) với n ≥ 3. Cho n, tính Fn chia lấy dư cho 1 000 000 007.',
 vao='Một số nguyên n (1 ≤ n ≤ 10^6). Có ít nhất 6 test với n ≤ 80.',
 ra='Một số nguyên là Fn mod 1000000007.',
 sol='n = int(input())\nM = 10**9 + 7\na, b = 1, 1\nfor _ in range(n - 1):\n    a, b = b, (a + b) % M\nprint(a)\n',
 alt='M=10**9+7\ndef fd(n):\n    if n==0: return (0,1)\n    a,b=fd(n>>1); c=a*(2*b-a)%M; d=(a*a+b*b)%M\n    return (d,(c+d)%M) if n&1 else (c,d)\nprint(fd(int(input()))[0])\n',
 gen=lambda i,R: {1:'10',2:'1',3:'2',4:'3',5:'45',6:'80',10:'1000000'}.get(i) or str(ri(R,10**5,10**6)))
add(w=17, ma='BOIAB', ten='Bội của A hoặc B',
 de='Cho ba số nguyên N, A, B. Đếm số nguyên trong đoạn [1, N] chia hết cho A hoặc chia hết cho B. Gợi ý (bao hàm – loại trừ): N//A + N//B − N//BCNN(A, B).',
 vao='Một dòng gồm ba số nguyên N, A, B (1 ≤ N ≤ 10^18; 1 ≤ A, B ≤ 10^9). Có ít nhất 6 test với N ≤ 10^5.',
 ra='Một số nguyên là số lượng số thỏa mãn.',
 sol='import math\nn, a, b = map(int, input().split())\nl = a // math.gcd(a, b) * b\nprint(n // a + n // b - n // l)\n',
 alt='n,a,b=map(int,input().split())\nprint(sum(1 for x in range(1,n+1) if x%a==0 or x%b==0))\n',
 gen=lambda i,R: {1:'20 4 6',2:'1 1 1',3:'100 7 7'}.get(i) or (f'{ri(R,1,10**5)} {ri(R,1,100)} {ri(R,1,100)}' if i<=6 else f'{ri(R,10**17,10**18)} {ri(R,1,10**9)} {ri(R,1,10**9)}'), altmax=6)

# ---------- TUẦN 18: đề tổng hợp Dạng 1 ----------
add(w=18, ma='NTDX', ten='Số nguyên tố đối xứng',
 de='Đếm số lượng số trong đoạn [A, B] vừa là số nguyên tố vừa là số đối xứng (ví dụ 11, 101, 131).',
 vao='Một dòng gồm hai số nguyên A, B (1 ≤ A ≤ B ≤ 10^6). Có ít nhất 6 test với B ≤ 2000.',
 ra='Một số nguyên là số lượng số thỏa mãn.',
 sol=SANG+'a, b = map(int, input().split())\nnt = sang(b)\nprint(sum(1 for x in range(a, b + 1) if nt[x] and str(x) == str(x)[::-1]))\n',
 alt='a,b=map(int,input().split())\ndef nt(x):\n    return x>1 and all(x%d for d in range(2,int(x**0.5)+1))\nprint(sum(1 for x in range(a,b+1) if str(x)==str(x)[::-1] and nt(x)))\n',
 gen=lambda i,R: {1:'1 200',2:'1 1',3:'2 11'}.get(i) or ((lambda a,b: f'{a} {b}')(*sorted((ri(R,1,2000),ri(R,1,2000)))) if i<=6 else '1 1000000' if i==10 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**6),ri(R,1,10**6))))))
add(w=18, ma='GCDMAX', ten='Cặp có ƯCLN lớn nhất',
 de='Cho dãy N số nguyên dương. Chọn hai phần tử ở hai vị trí khác nhau sao cho ƯCLN của chúng lớn nhất. Gợi ý: duyệt d từ lớn xuống nhỏ, nếu trong dãy có ít nhất hai phần tử là bội của d thì d là đáp số.',
 vao='Dòng 1: số nguyên N (2 ≤ N ≤ 10^5). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^6). Có ít nhất 6 test với N ≤ 500.',
 ra='Một số nguyên là ƯCLN lớn nhất.',
 sol=NHAP+'M = max(a)\ncnt = [0] * (M + 1)\nfor x in a:\n    cnt[x] += 1\nfor d in range(M, 0, -1):\n    if sum(cnt[d::d]) >= 2:   # số phần tử là bội của d\n        print(d)\n        break\n',
 alt='import math\n'+NHAP+'print(max(math.gcd(a[i],a[j]) for i in range(n) for j in range(i+1,n)))\n',
 gen=lambda i,R: '5\n12 15 8 20 9' if i==1 else ('2\n7 7' if i==2 else (lambda n: f'{n}\n'+day(R,n,1,10**6 if i!=9 else 1000))(10**5 if i>=8 else 500 if i>=4 else 5)), altmax=7)
add(w=18, ma='TONGSOUOC', ten='Tổng số ước',
 de='Gọi d(i) là số ước dương của i. Cho N, tính T = d(1) + d(2) + ... + d(N). Gợi ý: số i có đúng N//i bội trong [1, N], nên T = N//1 + N//2 + ... + N//N.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^6). Có ít nhất 6 test với N ≤ 1000.',
 ra='Một số nguyên là T.',
 sol='n = int(input())\nprint(sum(n // i for i in range(1, n + 1)))\n',
 alt='n=int(input())\nt=0\nfor x in range(1,n+1):\n    i=1\n    while i*i<=x:\n        if x%i==0: t+= 1 if i*i==x else 2\n        i+=1\nprint(t)\n',
 gen=lambda i,R: {1:'6',2:'1',3:'2',4:'100',5:'999',6:'1000',10:'1000000'}.get(i) or str(ri(R,10**5,10**6)), altmax=6)
