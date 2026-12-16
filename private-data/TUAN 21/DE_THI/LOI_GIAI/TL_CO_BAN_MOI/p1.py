# -*- coding: utf-8 -*-
# Tuần 1–6: vào/ra, rẽ nhánh, for, while, ước – nguyên tố, ƯCLN – BCNN
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)

# ---------- TUẦN 1 ----------
add(w=1, ma='CHIAKEO', ten='Chia kẹo',
 de='Cô giáo có N cái kẹo, chia đều cho K bạn, mỗi bạn nhận số kẹo như nhau và nhiều nhất có thể. Hỏi mỗi bạn được bao nhiêu cái và cô còn lại bao nhiêu cái?',
 vao='Một dòng gồm hai số nguyên N và K (0 ≤ N ≤ 10^18; 1 ≤ K ≤ 10^18).',
 ra='Dòng 1: số kẹo mỗi bạn nhận. Dòng 2: số kẹo còn lại.',
 sol='n, k = map(int, input().split())\nprint(n // k)\nprint(n % k)\n',
 alt='n, k = map(int, input().split())\nq, r = divmod(n, k)\nprint(q); print(r)\n',
 gen=lambda i,R: '23 5' if i==1 else (f'{ri(R,0,100)} {ri(R,1,20)}' if i<=5 else f'{ri(R,0,10**18)} {ri(R,1,10**(i+2))}'))
add(w=1, ma='HINHCN', ten='Mảnh vườn hình chữ nhật',
 de='Mảnh vườn hình chữ nhật có chiều dài a mét và chiều rộng b mét. Tính chu vi và diện tích của mảnh vườn.',
 vao='Một dòng gồm hai số nguyên dương a, b (1 ≤ a, b ≤ 10^9).',
 ra='Một dòng gồm hai số: chu vi và diện tích, cách nhau một dấu cách.',
 sol='a, b = map(int, input().split())\nprint(2 * (a + b), a * b)\n',
 alt='a,b=[int(x) for x in input().split()]\nprint(str(a+a+b+b)+" "+str(a*b))\n',
 gen=lambda i,R: '5 3' if i==1 else (f'{ri(R,1,50)} {ri(R,1,50)}' if i<=5 else f'{ri(R,1,10**9)} {ri(R,1,10**9)}'))
add(w=1, ma='XEBUYT', ten='Thuê xe đi tham quan',
 de='Trường tổ chức cho N học sinh đi tham quan, mỗi xe chở được tối đa K học sinh. Hỏi cần thuê ít nhất bao nhiêu xe?',
 vao='Một dòng gồm hai số nguyên N, K (0 ≤ N ≤ 10^18; 1 ≤ K ≤ 10^18).',
 ra='Một số nguyên là số xe ít nhất cần thuê.',
 sol='n, k = map(int, input().split())\nprint((n + k - 1) // k)\n',
 alt='n,k=map(int,input().split())\nx=n//k\nif n%k: x+=1\nprint(x)\n',
 gen=lambda i,R: '45 20' if i==1 else ('40 20' if i==2 else '0 7' if i==3 else (f'{ri(R,1,200)} {ri(R,1,30)}' if i<=5 else f'{ri(R,1,10**18)} {ri(R,1,10**(i+3))}')))

# ---------- TUẦN 2 ----------
add(w=2, ma='SOLON', ten='Số lớn nhất',
 de='Cho ba số nguyên a, b, c. Hãy tìm số lớn nhất trong ba số (không dùng hàm max).',
 vao='Một dòng gồm ba số nguyên a, b, c (|a|, |b|, |c| ≤ 10^18).',
 ra='Một số nguyên là số lớn nhất.',
 sol='a, b, c = map(int, input().split())\nm = a\nif b > m: m = b\nif c > m: m = c\nprint(m)\n',
 alt='print(max(map(int,input().split())))\n',
 gen=lambda i,R: '3 -7 5' if i==1 else ('-5 -5 -9' if i==2 else ' '.join(str(ri(R,-10**(2*i),10**(2*i))) for _ in range(3))))
def g_tg(i,R):
    fixed={1:'3 4 5',2:'2 2 2',3:'1 2 3',4:'5 5 8',5:'7 10 5',6:'1 1 1000000'}
    if i in fixed: return fixed[i]
    if i==7: return '20 20 28'   # gần vuông cân nhưng không vuông
    if i==8: k=ri(R,1,10**5); return f'{5*k} {3*k} {4*k}'
    if i==9: k=ri(R,1,10**6); return f'{k} {k} {k}'
    a=ri(R,1,10**6); b=ri(R,1,10**6); return f'{a} {b} {ri(R,1,10**6)}'
add(w=2, ma='TAMGIAC', ten='Nhận dạng tam giác',
 de='Cho ba số nguyên dương a, b, c là độ dài ba đoạn thẳng. Nếu ba đoạn không tạo thành tam giác, in KHONG. Ngược lại in loại tam giác theo thứ tự ưu tiên: DEU (ba cạnh bằng nhau), VUONG CAN, VUONG, CAN, THUONG.',
 vao='Một dòng gồm ba số nguyên dương a, b, c (1 ≤ a, b, c ≤ 10^6), theo thứ tự bất kỳ.',
 ra='Một dòng: KHONG, DEU, VUONG CAN, VUONG, CAN hoặc THUONG.',
 sol='a, b, c = sorted(map(int, input().split()))\nif a + b <= c:\n    print("KHONG")\nelif a == c:\n    print("DEU")\nelse:\n    vuong = a*a + b*b == c*c\n    can = a == b or b == c\n    if vuong and can: print("VUONG CAN")\n    elif vuong: print("VUONG")\n    elif can: print("CAN")\n    else: print("THUONG")\n',
 alt='x=list(map(int,input().split()))\nok=all(x[i]<x[(i+1)%3]+x[(i+2)%3] for i in range(3))\nif not ok: print("KHONG")\nelif len(set(x))==1: print("DEU")\nelse:\n    v=any(x[i]**2==x[(i+1)%3]**2+x[(i+2)%3]**2 for i in range(3)); c=len(set(x))==2\n    print("VUONG CAN" if v and c else "VUONG" if v else "CAN" if c else "THUONG")\n',
 gen=g_tg)
add(w=2, ma='TIENNUOC', ten='Tiền nước sinh hoạt',
 de='Giá nước tính theo bậc: 10 m³ đầu giá 6000 đồng/m³; từ m³ thứ 11 đến 20 giá 7000 đồng/m³; từ m³ thứ 21 đến 30 giá 8500 đồng/m³; từ m³ thứ 31 trở đi giá 10000 đồng/m³. Cho số m³ nước gia đình đã dùng, tính số tiền phải trả.',
 vao='Một số nguyên N (0 ≤ N ≤ 10^9) là số m³ nước.',
 ra='Một số nguyên là số tiền phải trả.',
 sol='n = int(input())\nif n <= 10: t = n * 6000\nelif n <= 20: t = 60000 + (n - 10) * 7000\nelif n <= 30: t = 130000 + (n - 20) * 8500\nelse: t = 215000 + (n - 30) * 10000\nprint(t)\n',
 alt='n=int(input())\nt=0\nfor gia,sl in ((6000,10),(7000,10),(8500,10),(10000,10**10)):\n    d=min(n,sl); t+=d*gia; n-=d\nprint(t)\n',
 gen=lambda i,R: {1:'25',2:'0',3:'10',4:'20',5:'30',6:'31',7:'7'}.get(i) or str(ri(R,11,10**(i)))) 

# ---------- TUẦN 3 ----------
add(w=3, ma='TONGCHAN', ten='Tổng các số chẵn',
 de='Cho số nguyên dương N. Tính tổng các số chẵn từ 1 đến N.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^6).',
 ra='Một số nguyên là tổng các số chẵn không vượt quá N.',
 sol='n = int(input())\ns = 0\nfor i in range(2, n + 1, 2):\n    s += i\nprint(s)\n',
 alt='n=int(input()); k=n//2\nprint(k*(k+1))\n',
 gen=lambda i,R: {1:'10',2:'1',3:'2',4:'7'}.get(i) or str(ri(R,10,10**(min(6,i)))))
add(w=3, ma='GIAITHUA', ten='Giai thừa',
 de='Cho số nguyên N. Tính N! = 1 × 2 × ... × N, chia lấy dư cho 1 000 000 007 (quy ước 0! = 1).',
 vao='Một số nguyên N (0 ≤ N ≤ 10^5).',
 ra='Một số nguyên là N! chia lấy dư cho 1000000007.',
 sol='n = int(input())\nM = 10**9 + 7\ngt = 1\nfor i in range(1, n + 1):\n    gt = gt * i % M\nprint(gt)\n',
 alt='import math\nprint(math.factorial(int(input()))%(10**9+7))\n',
 gen=lambda i,R: {1:'5',2:'0',3:'1',4:'12',5:'13'}.get(i) or (str(10**5) if i==10 else str(ri(R,1000,10**5))))
add(w=3, ma='DEMBOI', ten='Đếm bội số',
 de='Cho ba số nguyên dương A, B, K. Đếm xem trong đoạn [A, B] có bao nhiêu số chia hết cho K.',
 vao='Một dòng gồm ba số nguyên A, B, K (1 ≤ A ≤ B ≤ 10^18; 1 ≤ K ≤ 10^18). Có ít nhất 6 test với B ≤ 10^5.',
 ra='Một số nguyên là số lượng các số chia hết cho K trong đoạn [A, B].',
 sol='a, b, k = map(int, input().split())\nprint(b // k - (a - 1) // k)\n',
 alt='a,b,k=map(int,input().split())\nprint(sum(1 for x in range(a,b+1) if x%k==0))\n',
 gen=lambda i,R: '5 20 3' if i==1 else ((lambda a,b: f'{a} {b} {ri(R,1,50)}')(*sorted((ri(R,1,10**5),ri(R,1,10**5)))) if i<=6 else (lambda a,b: f'{a} {b} {ri(R,1,10**(i+2))}')(*sorted((ri(R,1,10**18),ri(R,1,10**18))))),
 altmax=6)

# ---------- TUẦN 4 ----------
add(w=4, ma='DEMCS', ten='Chữ số của một số',
 de='Cho số nguyên không âm N. Hãy đếm số chữ số của N và tính tổng các chữ số của N (dùng vòng lặp while với phép // và %).',
 vao='Một số nguyên N (0 ≤ N ≤ 10^18).',
 ra='Một dòng gồm hai số: số chữ số và tổng các chữ số của N.',
 sol='n = int(input())\ndem, tong = 0, 0\nif n == 0: dem = 1\nwhile n > 0:\n    dem += 1\n    tong += n % 10\n    n //= 10\nprint(dem, tong)\n',
 alt='s=input().strip()\nprint(len(s),sum(map(int,s)))\n',
 gen=lambda i,R: {1:'2026',2:'0',3:'7',4:'1000000000000000000'}.get(i) or str(ri(R,1,10**(2*i))))
add(w=4, ma='DAOSO', ten='Đảo ngược số',
 de='Cho số nguyên dương N. In ra số nhận được khi viết các chữ số của N theo thứ tự ngược lại (bỏ các chữ số 0 ở đầu, ví dụ 1200 thành 21).',
 vao='Một số nguyên N (1 ≤ N ≤ 10^18).',
 ra='Một số nguyên là số đảo ngược của N.',
 sol='n = int(input())\nd = 0\nwhile n > 0:\n    d = d * 10 + n % 10\n    n //= 10\nprint(d)\n',
 alt='print(int(input().strip()[::-1]))\n',
 gen=lambda i,R: {1:'1200',2:'5',3:'1000000000000000000',4:'987654321'}.get(i) or str(ri(R,1,10**(2*i-2))*(10**ri(R,0,2)) if i<10 else ri(R,10**17,10**18)))
add(w=4, ma='SODEP', ten='Đếm số đẹp',
 de='Một số nguyên dương được gọi là số đẹp nếu tổng các chữ số của nó chia hết cho 9. Đếm số lượng số đẹp trong đoạn [A, B].',
 vao='Một dòng gồm hai số nguyên A, B (1 ≤ A ≤ B ≤ 2·10^5).',
 ra='Một số nguyên là số lượng số đẹp trong đoạn [A, B].',
 sol='def tong_cs(x):\n    t = 0\n    while x > 0:\n        t += x % 10\n        x //= 10\n    return t\na, b = map(int, input().split())\nprint(sum(1 for x in range(a, b + 1) if tong_cs(x) % 9 == 0))\n',
 alt='a,b=map(int,input().split())\nprint(b//9-(a-1)//9)\n',
 gen=lambda i,R: '1 30' if i==1 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**min(i,5)*2),ri(R,1,10**min(i,5)*2)))) if i<10 else '1 200000')

# ---------- TUẦN 5 ----------
add(w=5, ma='KTNT', ten='Kiểm tra số nguyên tố',
 de='Cho số nguyên N. Kiểm tra N có phải là số nguyên tố hay không. Chú ý: chỉ cần thử chia đến căn bậc hai của N.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^12). Có ít nhất 6 test với N ≤ 10^6.',
 ra='YES nếu N là số nguyên tố, ngược lại NO.',
 sol='n = int(input())\nnt = n >= 2\ni = 2\nwhile i * i <= n:\n    if n % i == 0:\n        nt = False\n        break\n    i += 1\nprint("YES" if nt else "NO")\n',
 alt='n=int(input())\nprint("YES" if n>=2 and all(n%d for d in range(2,n)) else "NO")\n',
 gen=lambda i,R: {1:'97',2:'1',3:'2',4:'999983',5:'1000000',6:'994009',7:'999999999989',8:'999999000001',9:'1000000000000',10:'999966000289'}[i],
 altmax=6)
add(w=5, ma='DEMUOC', ten='Đếm ước',
 de='Cho số nguyên dương N. Đếm số ước dương của N. Gợi ý: các ước đi theo cặp (i, N/i) nên chỉ cần duyệt i đến căn bậc hai của N.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^12). Có ít nhất 6 test với N ≤ 10^6.',
 ra='Một số nguyên là số ước dương của N.',
 sol='n = int(input())\nd = 0\ni = 1\nwhile i * i <= n:\n    if n % i == 0:\n        d += 1 if i * i == n else 2\n    i += 1\nprint(d)\n',
 alt='n=int(input())\nprint(sum(1 for i in range(1,n+1) if n%i==0))\n',
 gen=lambda i,R: {1:'12',2:'1',3:'36',4:'997',5:'720720',6:'1000000',7:'963761198400',8:'999999999989',9:'1000000000000',10:'999966000289'}[i],
 altmax=6)
add(w=5, ma='NTGAN', ten='Số nguyên tố gần nhất',
 de='Cho số nguyên dương N. Tìm số nguyên tố nhỏ nhất lớn hơn hoặc bằng N.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^12). Có ít nhất 6 test với N ≤ 10^5.',
 ra='Một số nguyên là số nguyên tố nhỏ nhất không nhỏ hơn N.',
 sol='def la_nt(x):\n    if x < 2: return False\n    i = 2\n    while i * i <= x:\n        if x % i == 0: return False\n        i += 1\n    return True\nn = int(input())\nwhile not la_nt(n):\n    n += 1\nprint(n)\n',
 alt='n=int(input())\nwhile not (n>=2 and all(n%d for d in range(2,n))): n+=1\nprint(n)\n',
 gen=lambda i,R: {1:'90',2:'1',3:'2',4:'1328',5:'99990',6:'31398',7:'1000000000000',8:'999999999948',9:'370261',10:'304599508537'}[i],
 altmax=6)

# ---------- TUẦN 6 ----------
add(w=6, ma='UCBC', ten='Ước chung lớn nhất và bội chung nhỏ nhất',
 de='Cho hai số nguyên dương a, b. Tính ƯCLN(a, b) bằng thuật toán Euclid và BCNN(a, b).',
 vao='Một dòng gồm hai số nguyên dương a, b (1 ≤ a, b ≤ 10^18).',
 ra='Một dòng gồm hai số: ƯCLN và BCNN của a và b.',
 sol='a, b = map(int, input().split())\nx, y = a, b\nwhile y > 0:\n    x, y = y, x % y\nprint(x, a // x * b)\n',
 alt='import math\na,b=map(int,input().split())\ng=math.gcd(a,b)\nprint(g,a*b//g)\n',
 gen=lambda i,R: {1:'12 18',2:'7 7',3:'1 1000000000000000000',4:'17 19'}.get(i) or (lambda g: f'{g*ri(R,1,10**(i-1))} {g*ri(R,1,10**(i-1))}')(ri(R,1,10**(i-1))))
def g_rg(i,R):
    f={1:'12 -18',2:'0 5',3:'10 5',4:'-7 -21',5:'3 1'}
    if i in f: return f[i]
    g=ri(R,1,10**8); a=ri(R,-10**9,10**9)*g; b=ri(R,1,10**9)*g*R.choice((1,-1))
    return f'{a} {b}'
add(w=6, ma='RUTGON', ten='Rút gọn phân số',
 de='Cho phân số a/b. Hãy rút gọn về phân số tối giản p/q với mẫu q > 0. Nếu q = 1 thì chỉ in p.',
 vao='Một dòng gồm hai số nguyên a, b (|a|, |b| ≤ 10^18; b ≠ 0).',
 ra='Phân số tối giản dạng p/q (không có dấu cách), hoặc số nguyên p nếu q = 1.',
 sol='import math\na, b = map(int, input().split())\nif b < 0: a, b = -a, -b\ng = math.gcd(abs(a), b)\na, b = a // g, b // g\nprint(a if b == 1 else f"{a}/{b}")\n',
 alt='from fractions import Fraction\na,b=map(int,input().split())\nf=Fraction(a,b)\nprint(f.numerator if f.denominator==1 else f"{f.numerator}/{f.denominator}")\n',
 gen=g_rg)
def g_cg(i,R):
    if i==1: return '3\n12 18 30'
    if i<=5:
        n=ri(R,1,8); g=ri(R,1,50); return f'{n}\n' + ' '.join(str(g*ri(R,1,40)) for _ in range(n))
    n = 10**5 if i>=8 else ri(R,100,1000); g = ri(R,1,1000)
    return f'{n}\n' + ' '.join(str(g*ri(R,1,10**6)) for _ in range(n))
add(w=6, ma='CATGO', ten='Cắt thanh gỗ',
 de='Có N thanh gỗ, thanh thứ i dài a_i (cm). Cần cắt tất cả thành các đoạn có độ dài bằng nhau (số nguyên cm), không thừa mẩu nào, và độ dài mỗi đoạn lớn nhất có thể. Tìm độ dài mỗi đoạn và tổng số đoạn nhận được.',
 vao='Dòng 1: số nguyên N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^9).',
 ra='Một dòng gồm hai số: độ dài mỗi đoạn và tổng số đoạn.',
 sol='import math\nn = int(input())\na = list(map(int, input().split()))\ng = 0\nfor x in a:\n    g = math.gcd(g, x)\nprint(g, sum(a) // g)\n',
 alt='n=int(input()); a=list(map(int,input().split()))\nfor d in range(min(a),0,-1):\n    if all(x%d==0 for x in a): print(d,sum(x//d for x in a)); break\n',
 gen=g_cg, altmax=5)
