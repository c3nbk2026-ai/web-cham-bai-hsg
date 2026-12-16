# -*- coding: utf-8 -*-
# Bổ sung: buổi 19–20, đề kiểm tra giữa chặng (gắn TUAN 9), luyện đề Dạng 1 (buổi 21–22)
import string, datetime
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)
def day(R,n,lo,hi): return ' '.join(str(ri(R,lo,hi)) for _ in range(n))
SANG='def sang(n):\n    nt = [True] * (n + 1)\n    nt[0] = False\n    if n >= 1: nt[1] = False\n    i = 2\n    while i * i <= n:\n        if nt[i]:\n            for j in range(i * i, n + 1, i):\n                nt[j] = False\n        i += 1\n    return nt\n'
def soxau(R,n):
    return str(ri(R,1,9))+''.join(R.choice('0123456789') for _ in range(n-1))

# ---------- BUỔI 19: hệ cơ số, số lớn dạng xâu ----------
def g_cs(i,R):
    if i==1: return '2026 10 2'
    if i==2: return '0 7 3'
    if i==3: return 'FF 16 2'
    if i==4: return '11111111111111111111111111111111111111111111111111111111111 2 16'
    a=ri(R,2,16); b=ri(R,2,16); v=ri(R,0,10**(2*i))
    cs='0123456789ABCDEF'; t=''
    while v: t=cs[v%a]+t; v//=a
    return f"{t or '0'} {a} {b}"
add(w=19, ma='DOICOSO', ten='Chuyển hệ cơ số',
 de='Cho số N được viết trong hệ cơ số a. Hãy viết N trong hệ cơ số b. Các chữ số từ 10 đến 15 viết bằng A, B, C, D, E, F (chữ in hoa).',
 vao='Một dòng gồm xâu N (các chữ số hợp lệ của hệ a, không có chữ số 0 ở đầu trừ khi N = 0, giá trị không quá 10^18), và hai số nguyên a, b (2 ≤ a, b ≤ 16).',
 ra='Một dòng là biểu diễn của N trong hệ cơ số b (N = 0 thì in 0).',
 sol='s, a, b = input().split()\na, b = int(a), int(b)\ncs = "0123456789ABCDEF"\nn = 0\nfor c in s:                    # đổi từ hệ a sang hệ 10\n    n = n * a + cs.index(c)\nkq = ""\nwhile n > 0:                  # đổi từ hệ 10 sang hệ b\n    kq = cs[n % b] + kq\n    n //= b\nprint(kq if kq else "0")\n',
 alt='s,a,b=input().split(); n=int(s,int(a)); b=int(b)\ndef f(n):\n    return "" if n==0 else f(n//b)+"0123456789ABCDEF"[n%b]\nprint(f(n) or "0")\n',
 gen=g_cs)
def g_cx(i,R):
    f={1:'1234567890',2:'7',3:'121',4:'990'}
    if i in f: return f[i]
    n = ri(R,5,30) if i<=6 else 10**5
    s=soxau(R,n)
    if i in (6,9): s = s[:-2]+'00'
    return s
add(w=19, ma='CHIAXAU', ten='Dấu hiệu chia hết',
 de='Cho số nguyên dương N rất dài (tới 100 000 chữ số), không thể đổi sang kiểu số nguyên một cách thông thường. Hãy liệt kê những số trong 2, 3, 4, 5, 9, 11 mà N chia hết. Dùng dấu hiệu chia hết: chữ số tận cùng, hai chữ số tận cùng, tổng các chữ số, hiệu tổng chữ số ở vị trí lẻ và vị trí chẵn.',
 vao='Một dòng là số N (không có chữ số 0 ở đầu, độ dài không quá 10^5).',
 ra='Một dòng gồm các số trong 2, 3, 4, 5, 9, 11 mà N chia hết, theo thứ tự tăng dần, cách nhau một dấu cách; nếu không có số nào thì in 0.',
 sol='s = input().strip()\ntong = sum(int(c) for c in s)\nle = sum(int(c) for c in s[-1::-2])\nchan = sum(int(c) for c in s[-2::-2])\nkq = []\nif int(s[-1]) % 2 == 0: kq.append(2)\nif tong % 3 == 0: kq.append(3)\nif int(s[-2:]) % 4 == 0: kq.append(4)\nif s[-1] in "05": kq.append(5)\nif tong % 9 == 0: kq.append(9)\nif (le - chan) % 11 == 0: kq.append(11)\nprint(*kq if kq else [0])\n',
 alt='import sys\nsys.set_int_max_str_digits(0)\nn=int(input())\nk=[d for d in (2,3,4,5,9,11) if n%d==0]\nprint(" ".join(map(str,k)) if k else 0)\n',
 gen=g_cx)
add(w=19, ma='MODXAU', ten='Số dư của số rất lớn',
 de='Cho số nguyên dương N rất dài (tới 100 000 chữ số) và số nguyên dương M. Tính số dư khi chia N cho M. Gợi ý: đọc từng chữ số từ trái sang phải, r = (r × 10 + chữ số) mod M.',
 vao='Dòng 1: số N (không có chữ số 0 ở đầu, độ dài không quá 10^5). Dòng 2: số nguyên M (1 ≤ M ≤ 10^9).',
 ra='Một số nguyên là N mod M.',
 sol='s = input().strip()\nm = int(input())\nr = 0\nfor c in s:\n    r = (r * 10 + int(c)) % m\nprint(r)\n',
 alt='import sys\nsys.set_int_max_str_digits(0)\nn=int(input()); m=int(input())\nprint(n%m)\n',
 gen=lambda i,R: {1:'123456789\n1000'}.get(i) or f'{soxau(R, ri(R,1,20) if i<=6 else 10**5)}\n{ri(R,1,10**(min(9,i+2)))}')

# ---------- BUỔI 20: ngày tháng ----------
NGAY='def nhuan(y):\n    return y % 400 == 0 or (y % 4 == 0 and y % 100 != 0)\n\ndef so_ngay(m, y):\n    if m == 2:\n        return 29 if nhuan(y) else 28\n    return 30 if m in (4, 6, 9, 11) else 31\n'
def rd(R,lo=1,hi=9000):
    d=datetime.date(ri(R,lo,hi),1,1)+datetime.timedelta(days=ri(R,0,364)); return d
add(w=20, ma='THUTU', ten='Ngày thứ mấy trong năm',
 de='Cho một ngày hợp lệ (d tháng m năm y). Hỏi đó là ngày thứ mấy của năm y (ngày 1 tháng 1 là ngày thứ 1)?',
 vao='Một dòng gồm ba số nguyên d, m, y (ngày hợp lệ, 1 ≤ y ≤ 9999).',
 ra='Một số nguyên là thứ tự của ngày đó trong năm.',
 sol=NGAY+'d, m, y = map(int, input().split())\nt = d\nfor i in range(1, m):\n    t += so_ngay(i, y)\nprint(t)\n',
 alt='import datetime\nd,m,y=map(int,input().split())\nprint(datetime.date(y,m,d).timetuple().tm_yday)\n',
 gen=lambda i,R: {1:'1 3 2024',2:'1 1 2026',3:'31 12 2024',4:'31 12 1900',5:'1 3 2000'}.get(i) or (lambda x: f'{x.day} {x.month} {x.year}')(rd(R,1,9999)))
def g_kn(i,R):
    if i==1: return '2 9 2026\n1 1 2027'
    if i==2: return '5 5 2020\n5 5 2020'
    if i<=6:
        a=rd(R,1990,2030); b=a+datetime.timedelta(days=ri(R,-800,800))
    elif i==10: a=datetime.date(1,1,1); b=datetime.date(9999,12,31)
    else: a=rd(R,1,9999); b=rd(R,1,9999)
    return f'{a.day} {a.month} {a.year}\n{b.day} {b.month} {b.year}'
add(w=20, ma='KHOANGNGAY', ten='Khoảng cách hai ngày',
 de='Cho hai ngày hợp lệ. Tính số ngày chênh lệch giữa hai ngày đó (ví dụ từ ngày 1/1 đến ngày 3/1 là 2 ngày). Gợi ý: đếm số ngày tính từ ngày 1/1/1 đến mỗi ngày rồi lấy hiệu; đếm theo từng năm, đừng cộng từng ngày.',
 vao='Dòng 1: ba số d1, m1, y1. Dòng 2: ba số d2, m2, y2 (ngày hợp lệ, 1 ≤ y ≤ 9999). Ngày thứ nhất có thể sau ngày thứ hai. Có ít nhất 6 test hai ngày cách nhau không quá 800 ngày.',
 ra='Một số nguyên không âm là số ngày chênh lệch.',
 sol=NGAY+'def stt(d, m, y):\n    # số ngày từ 1/1/1 đến ngày d/m/y\n    y1 = y - 1\n    t = y1 * 365 + y1 // 4 - y1 // 100 + y1 // 400\n    for i in range(1, m):\n        t += so_ngay(i, y)\n    return t + d\n\nd1, m1, y1 = map(int, input().split())\nd2, m2, y2 = map(int, input().split())\nprint(abs(stt(d1, m1, y1) - stt(d2, m2, y2)))\n',
 alt='import datetime\na=list(map(int,input().split())); b=list(map(int,input().split()))\nprint(abs(datetime.date(a[2],a[1],a[0]).toordinal()-datetime.date(b[2],b[1],b[0]).toordinal()))\n',
 gen=g_kn)

add(w=20, ma='THUNGAY', ten='Thứ mấy trong tuần',
 de='Biết ngày 1 tháng 1 năm 1 là thứ Hai. Cho một ngày hợp lệ d tháng m năm y, hỏi ngày đó là thứ mấy? Năm nhuận là năm chia hết cho 400, hoặc chia hết cho 4 nhưng không chia hết cho 100.',
 vao='Một dòng gồm ba số nguyên d, m, y (ngày hợp lệ, 1 ≤ y ≤ 9999). Có ít nhất 6 test với 1990 ≤ y ≤ 2030.',
 ra='Một dòng: THU 2, THU 3, THU 4, THU 5, THU 6, THU 7 hoặc CHU NHAT.',
 sol=NGAY+'def stt(d, m, y):\n    y1 = y - 1\n    t = y1 * 365 + y1 // 4 - y1 // 100 + y1 // 400\n    for i in range(1, m):\n        t += so_ngay(i, y)\n    return t + d\n\nd, m, y = map(int, input().split())\nr = (stt(d, m, y) - 1) % 7      # 0 là thứ Hai\nprint("CHU NHAT" if r == 6 else f"THU {r + 2}")\n',
 alt='import datetime\nd,m,y=map(int,input().split())\nw=datetime.date(y,m,d).weekday()\nprint("CHU NHAT" if w==6 else "THU "+str(w+2))\n',
 gen=lambda i,R: {1:'16 12 2026',2:'1 1 1',3:'14 1 2027',4:'29 2 2000',5:'1 3 1900'}.get(i) or (lambda x: f'{x.day} {x.month} {x.year}')(rd(R,1990,2030) if i<=6 else rd(R,1,9999)))

# ---------- ĐỀ KIỂM TRA GIỮA CHẶNG (sau buổi 9, gắn TUAN 9) ----------
add(w=8, kt=True, ma='GIAVE', ten='Mua vé xem phim',
 de='Lớp 10A đi xem phim với a người lớn và b học sinh. Vé người lớn giá 80 000 đồng, vé học sinh giá 50 000 đồng. Nếu cả đoàn có từ 20 người trở lên thì được giảm 10% tổng số tiền. Hỏi cả đoàn phải trả bao nhiêu tiền?',
 vao='Một dòng gồm hai số nguyên a, b (0 ≤ a, b ≤ 10^9; a + b ≥ 1).',
 ra='Một số nguyên là số tiền cả đoàn phải trả.',
 sol='a, b = map(int, input().split())\nt = a * 80000 + b * 50000\nif a + b >= 20:\n    t = t * 9 // 10\nprint(t)\n',
 alt='a,b=map(int,input().split())\nt=a*80000+b*50000\nprint(t-t//10 if a+b>=20 else t)\n',
 gen=lambda i,R: {1:'3 17',2:'2 17',3:'0 1',4:'20 0',5:'19 0'}.get(i) or f'{ri(R,0,10**(i-1))} {ri(R,0,10**(i-1))}')
add(w=8, kt=True, ma='SOMAYMAN', ten='Số may mắn',
 de='Bạn An gọi một số nguyên dương là số may mắn nếu tổng các chữ số của nó là một số nguyên tố. Hãy đếm số lượng số may mắn trong đoạn [A, B].',
 vao='Một dòng gồm hai số nguyên A, B (1 ≤ A ≤ B ≤ 10^5).',
 ra='Một số nguyên là số lượng số may mắn.',
 sol='def la_nt(x):\n    if x < 2: return False\n    i = 2\n    while i * i <= x:\n        if x % i == 0: return False\n        i += 1\n    return True\n\ndef tong_cs(x):\n    t = 0\n    while x > 0:\n        t += x % 10\n        x //= 10\n    return t\n\na, b = map(int, input().split())\nprint(sum(1 for x in range(a, b + 1) if la_nt(tong_cs(x))))\n',
 alt='P={2,3,5,7,11,13,17,19,23,29,31,37,41,43}\na,b=map(int,input().split())\nprint(sum(1 for x in range(a,b+1) if sum(map(int,str(x))) in P))\n',
 gen=lambda i,R: {1:'10 30',2:'1 1',3:'1 100000'}.get(i) or (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**5),ri(R,1,10**5)))))
def g_vt(i,R):
    if i==1: return '  nguyen   thi  minh   KHAI '
    if i==2: return 'an'
    w=[''.join(R.choice(string.ascii_letters) for _ in range(ri(R,1,7))) for _ in range(ri(R,2,6) if i<8 else 20000)]
    return ' '*ri(R,0,3)+''.join(x+' '*ri(R,1,3) for x in w)
add(w=8, kt=True, ma='VIETTAT', ten='Viết tắt họ tên',
 de='Khi làm thẻ thư viện, cô thủ thư cần viết tắt họ tên học sinh bằng chữ cái đầu của mỗi từ, viết hoa. Họ tên được gõ lộn xộn: có thể thừa dấu cách và viết hoa, thường tùy ý. Hãy in tên viết tắt.',
 vao='Một dòng là họ tên S (chỉ gồm chữ cái tiếng Anh và dấu cách, có ít nhất một chữ cái, độ dài không quá 2·10^5).',
 ra='Một dòng là tên viết tắt.',
 sol='tu = input().split()\nprint("".join(t[0].upper() for t in tu))\n',
 alt='s=input()\nr=""; truoc=" "\nfor c in s:\n    if c!=" " and truoc==" ": r+=c.upper()\n    truoc=c\nprint(r)\n',
 gen=g_vt)
add(w=8, kt=True, ma='CHONDOI', ten='Nhìn thấy sân khấu',
 de='N bạn xếp thành một hàng dọc nhìn về sân khấu, bạn thứ 1 đứng đầu hàng. Một bạn nhìn thấy sân khấu nếu bạn đó cao hơn tất cả các bạn đứng trước mình (bạn đứng đầu luôn nhìn thấy). Đếm số bạn nhìn thấy sân khấu.',
 vao='Dòng 1: số nguyên N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên dương là chiều cao (cm) của các bạn từ đầu hàng đến cuối hàng (không quá 250).',
 ra='Một số nguyên là số bạn nhìn thấy sân khấu.',
 sol='n = int(input())\nh = list(map(int, input().split()))\ncao = 0\ndem = 0\nfor x in h:\n    if x > cao:\n        dem += 1\n        cao = x\nprint(dem)\n',
 alt='n=int(input()); h=list(map(int,input().split()))\nprint(sum(1 for i in range(n) if all(h[j]<h[i] for j in range(i))))\n',
 gen=lambda i,R: '6\n150 148 155 155 160 158' if i==1 else (lambda n: f'{n}\n'+(' '.join(map(str,sorted(R.sample(range(1,251),min(n,250))))) if i==10 else day(R,n,100,250)))(250 if i==10 else 10**5 if i>=8 else 10*i), altmax=7)

# ---------- BUỔI 21: luyện đề Dạng 1 số 1 ----------
add(w=21, de1=True, ma='CHIAQUA', ten='Chia quà Trung thu',
 de='Đoàn trường có A cái bánh nướng và B cái bánh dẻo. Thầy Tổng phụ trách muốn chia hết số bánh vào các túi quà sao cho túi nào cũng có số bánh nướng như nhau và số bánh dẻo như nhau, đồng thời số túi là nhiều nhất. Hỏi có bao nhiêu túi, mỗi túi có bao nhiêu bánh nướng và bao nhiêu bánh dẻo?',
 vao='Một dòng gồm hai số nguyên dương A, B (A, B ≤ 10^18).',
 ra='Một dòng gồm ba số: số túi, số bánh nướng mỗi túi, số bánh dẻo mỗi túi.',
 sol='import math\na, b = map(int, input().split())\ng = math.gcd(a, b)\nprint(g, a // g, b // g)\n',
 alt='a,b=map(int,input().split())\nx,y=a,b\nwhile y: x,y=y,x%y\nprint(x,a//x,b//x)\n',
 gen=lambda i,R: {1:'48 36',2:'7 7',3:'1 1000000000000000000'}.get(i) or (lambda g: f'{g*ri(R,1,10**(i-1))} {g*ri(R,1,10**(i-1))}')(ri(R,1,10**(i))))
add(w=21, de1=True, ma='DOIDAO', ten='Số dồi dào',
 de='Một số nguyên dương N được gọi là số dồi dào nếu tổng các ước dương của N (không tính chính N) lớn hơn N. Ví dụ 12 là số dồi dào vì 1 + 2 + 3 + 4 + 6 = 16 > 12. Đếm số lượng số dồi dào trong đoạn [A, B].',
 vao='Một dòng gồm hai số nguyên A, B (1 ≤ A ≤ B ≤ 2·10^5). Có ít nhất 6 test với B ≤ 3000.',
 ra='Một số nguyên là số lượng số dồi dào trong đoạn [A, B].',
 sol='a, b = map(int, input().split())\nt = [0] * (b + 1)\nfor i in range(1, b // 2 + 1):\n    for j in range(2 * i, b + 1, i):\n        t[j] += i\nprint(sum(1 for x in range(a, b + 1) if t[x] > x))\n',
 alt='a,b=map(int,input().split())\ndef s(n):\n    r=1 if n>1 else 0; i=2\n    while i*i<=n:\n        if n%i==0:\n            r+=i\n            if i*i!=n: r+=n//i\n        i+=1\n    return r\nprint(sum(1 for x in range(a,b+1) if s(x)>x))\n',
 gen=lambda i,R: {1:'1 30',2:'1 11',3:'12 12'}.get(i) or ((lambda a,b: f'{a} {b}')(*sorted((ri(R,1,3000),ri(R,1,3000)))) if i<=6 else '1 200000' if i==10 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,2*10**5),ri(R,1,2*10**5))))), altmax=7)
add(w=21, de1=True, ma='BATDEN', ten='Bật tắt đèn',
 de='Con đường trước cổng trường có N bóng đèn đánh số từ 1 đến N, ban đầu đều tắt. Có N bạn lần lượt đi qua: bạn thứ i bấm công tắc của tất cả các bóng đèn có số thứ tự chia hết cho i (đèn đang tắt thì bật, đang bật thì tắt). Sau khi N bạn đi qua, có bao nhiêu bóng đèn sáng?',
 vao='Một số nguyên N (1 ≤ N ≤ 10^18). Có ít nhất 6 test với N ≤ 1000.',
 ra='Một số nguyên là số bóng đèn sáng.',
 sol='import math\nn = int(input())\nprint(math.isqrt(n))\n',
 alt='n=int(input())\nd=[0]*(n+1)\nfor i in range(1,n+1):\n    for j in range(i,n+1,i): d[j]^=1\nprint(sum(d))\n',
 gen=lambda i,R: {1:'10',2:'1',3:'3',4:'4',5:'999',6:'1000',9:'1000000000000000000'}.get(i) or str(ri(R,10**(2*i),10**(2*i+1))), altmax=6)

# ---------- BUỔI 22: luyện đề Dạng 1 số 2 ----------
add(w=22, de1=True, ma='TRUCNHAT', ten='Lịch trực nhật',
 de='Tổ 1 cứ a ngày trực nhật một lần, tổ 2 cứ b ngày trực một lần. Hôm nay (ngày thứ 0) cả hai tổ cùng trực. Hãy cho biết: sau ít nhất bao nhiêu ngày nữa hai tổ lại cùng trực, và trong N ngày tới (từ ngày thứ 1 đến ngày thứ N) có bao nhiêu ngày có ít nhất một tổ trực.',
 vao='Một dòng gồm ba số nguyên a, b, N (1 ≤ a, b ≤ 10^9; 1 ≤ N ≤ 10^18). Có ít nhất 6 test với N ≤ 10^5.',
 ra='Một dòng gồm hai số: số ngày đến lần cùng trực tiếp theo, và số ngày có ít nhất một tổ trực.',
 sol='import math\na, b, n = map(int, input().split())\nl = a // math.gcd(a, b) * b\nprint(l, n // a + n // b - n // l)\n',
 alt='a,b,n=map(int,input().split())\nx=a\nwhile x%b: x+=a\nprint(x,sum(1 for d in range(1,n+1) if d%a==0 or d%b==0))\n',
 gen=lambda i,R: {1:'4 6 20',2:'1 1 1',3:'5 5 100'}.get(i) or (f'{ri(R,1,100)} {ri(R,1,100)} {ri(R,1,10**5)}' if i<=6 else f'{ri(R,1,10**9)} {ri(R,1,10**9)} {ri(R,10**17,10**18)}'), altmax=6)
add(w=22, de1=True, ma='BANNT', ten='Số bán nguyên tố',
 de='Số bán nguyên tố là số bằng tích của đúng hai số nguyên tố (hai số này có thể bằng nhau), ví dụ 4 = 2 × 2, 6 = 2 × 3, 49 = 7 × 7. Đếm số lượng số bán nguyên tố không vượt quá N.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^6). Có ít nhất 6 test với N ≤ 2000.',
 ra='Một số nguyên là số lượng số bán nguyên tố không vượt quá N.',
 sol=SANG+'n = int(input())\nnt = sang(n)\nps = [p for p in range(2, n + 1) if nt[p]]\ndem = 0\nj = len(ps) - 1\nfor i in range(len(ps)):\n    while j >= i and ps[i] * ps[j] > n:\n        j -= 1\n    if j < i:\n        break\n    dem += j - i + 1\nprint(dem)\n',
 alt='n=int(input())\ndef om(x):\n    c=0; p=2\n    while p*p<=x:\n        while x%p==0: x//=p; c+=1\n        p+=1\n    return c+(1 if x>1 else 0)\nprint(sum(1 for x in range(2,n+1) if om(x)==2))\n',
 gen=lambda i,R: {1:'30',2:'1',3:'4',4:'100',5:'1999',6:'2000',10:'1000000'}.get(i) or str(ri(R,10**4,10**6)), altmax=7)
def chuso_k(k):
    d,c,st=1,9,1
    while k>d*c: k-=d*c; d+=1; c*=10; st*=10
    return str(st+(k-1)//d)[(k-1)%d]
add(w=22, de1=True, ma='CHUSOK', ten='Chữ số thứ K',
 de='Viết liên tiếp các số nguyên dương 1, 2, 3, ... thành một dãy chữ số dài vô tận: 123456789101112131415... Hỏi chữ số thứ K của dãy là chữ số nào?',
 vao='Một số nguyên K (1 ≤ K ≤ 10^18). Có ít nhất 6 test với K ≤ 10^5.',
 ra='Một chữ số là chữ số thứ K của dãy.',
 sol='k = int(input())\nd, c, bd = 1, 9, 1          # nhóm số có d chữ số: c số, bắt đầu từ bd\nwhile k > d * c:\n    k -= d * c\n    d, c, bd = d + 1, c * 10, bd * 10\nso = bd + (k - 1) // d\nprint(str(so)[(k - 1) % d])\n',
 alt='k=int(input())\ns=""; i=1\nwhile len(s)<k: s+=str(i); i+=1\nprint(s[k-1])\n',
 gen=lambda i,R: {1:'15',2:'1',3:'9',4:'10',5:'189',6:'100000',9:'1000000000000000000'}.get(i) or str(ri(R,10**(2*i),10**(2*i+1))), altmax=6)
