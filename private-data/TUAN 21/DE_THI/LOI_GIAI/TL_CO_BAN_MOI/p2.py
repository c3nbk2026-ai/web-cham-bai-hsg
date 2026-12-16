# -*- coding: utf-8 -*-
# Tuần 7–12: danh sách, xâu, hàm, sắp xếp, sàng, phân tích thừa số nguyên tố
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)
def day(R,n,lo,hi): return f'{n}\n' + ' '.join(str(ri(R,lo,hi)) for _ in range(n))
def nlon(i): return 10**5 if i>=8 else 1000 if i==7 else 5+i
LIST_VAO='Dòng 1: số nguyên N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên a_1, a_2, ..., a_N (|a_i| ≤ 10^9).'
NHAP='n = int(input())\na = list(map(int, input().split()))\n'

# ---------- TUẦN 7: danh sách ----------
add(w=7, ma='THONGKE', ten='Thống kê dãy số',
 de='Cho dãy N số nguyên. Tính tổng, giá trị lớn nhất và giá trị nhỏ nhất của dãy.',
 vao=LIST_VAO, ra='Một dòng gồm ba số: tổng, giá trị lớn nhất, giá trị nhỏ nhất.',
 sol=NHAP+'print(sum(a), max(a), min(a))\n',
 alt=NHAP+'t=0; mx=a[0]; mn=a[0]\nfor x in a:\n    t+=x\n    if x>mx: mx=x\n    if x<mn: mn=x\nprint(t,mx,mn)\n',
 gen=lambda i,R: '5\n4 -2 9 0 9' if i==1 else ('1\n-7' if i==2 else day(R,nlon(i),-10**9,10**9)))
add(w=7, ma='TRENTB', ten='Trên trung bình',
 de='Cho dãy N số nguyên. Đếm số phần tử lớn hơn trung bình cộng của cả dãy. Chú ý: so sánh a_i × N > tổng để tránh sai số số thực.',
 vao=LIST_VAO, ra='Một số nguyên là số phần tử lớn hơn trung bình cộng.',
 sol=NHAP+'s = sum(a)\nprint(sum(1 for x in a if x * n > s))\n',
 alt='from fractions import Fraction\n'+NHAP+'tb=Fraction(sum(a),n)\nprint(len([x for x in a if x>tb]))\n',
 gen=lambda i,R: '5\n1 2 3 4 10' if i==1 else ('4\n5 5 5 5' if i==2 else '3\n1 1 2' if i==3 else day(R,nlon(i),-10**9,10**9)))
add(w=7, ma='VITRIMAX', ten='Vị trí số lớn nhất',
 de='Cho dãy N số nguyên. Tìm vị trí xuất hiện đầu tiên và vị trí xuất hiện cuối cùng của giá trị lớn nhất (vị trí đánh số từ 1).',
 vao=LIST_VAO, ra='Một dòng gồm hai số: vị trí đầu tiên và vị trí cuối cùng của giá trị lớn nhất.',
 sol=NHAP+'m = max(a)\nprint(a.index(m) + 1, n - a[::-1].index(m))\n',
 alt=NHAP+'d=c=0\nfor i in range(n):\n    if a[i]>a[d]: d=i\n    if a[i]>=a[c]: c=i\nprint(d+1,c+1)\n',
 gen=lambda i,R: '6\n3 8 1 8 2 5' if i==1 else ('1\n4' if i==2 else day(R,nlon(i),-10**i,10**i) if i<9 else day(R,nlon(i),0,5)))

# ---------- TUẦN 8: xâu ----------
import string
def xau(R,n,chars): return ''.join(R.choice(chars) for _ in range(n))
add(w=8, ma='DEMKT', ten='Phân loại ký tự',
 de='Cho xâu S gồm các ký tự tiếng Anh, chữ số, dấu cách và dấu câu. Đếm số chữ cái in hoa, số chữ cái thường và số chữ số trong S.',
 vao='Một dòng là xâu S (độ dài không quá 10^5).',
 ra='Một dòng gồm ba số: số chữ hoa, số chữ thường, số chữ số.',
 sol='s = input()\nhoa = thuong = so = 0\nfor c in s:\n    if "A" <= c <= "Z": hoa += 1\n    elif "a" <= c <= "z": thuong += 1\n    elif "0" <= c <= "9": so += 1\nprint(hoa, thuong, so)\n',
 alt='s=input()\nprint(sum(c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" for c in s),sum(c in "abcdefghijklmnopqrstuvwxyz" for c in s),sum(c in "0123456789" for c in s))\n',
 gen=lambda i,R: 'Lop 10A1 co 42 Hoc Sinh!' if i==1 else xau(R, 10**(min(i,5)), string.ascii_letters+string.digits+' .,!?-'))
def g_ten(i,R):
    if i==1: return '   nGUYEN   van   aN  '
    if i==2: return 'le'
    w=[xau(R,ri(R,1,8),string.ascii_letters) for _ in range(ri(R,2,5) if i<7 else 15000)]
    return ' '*ri(R,0,3) + ''.join(x+' '*ri(R,1,4) for x in w)
add(w=8, ma='CHUANTEN', ten='Chuẩn hóa họ tên',
 de='Cho xâu S là họ tên (tiếng Việt không dấu) được gõ lộn xộn: thừa dấu cách ở đầu, cuối, giữa các từ và viết hoa, thường tùy ý. Hãy chuẩn hóa: các từ cách nhau đúng một dấu cách, mỗi từ viết hoa chữ cái đầu, các chữ còn lại viết thường.',
 vao='Một dòng là xâu S (chỉ gồm chữ cái tiếng Anh và dấu cách, có ít nhất một chữ cái, độ dài không quá 2·10^5).',
 ra='Xâu họ tên đã chuẩn hóa.',
 sol='tu = input().split()\nprint(" ".join(t[0].upper() + t[1:].lower() for t in tu))\n',
 alt='print(" ".join(w.capitalize() for w in input().split()))\n',
 gen=g_ten)
def g_dx(i,R):
    f={1:'Was it a car or a cat I saw?',2:'a',3:'Ab',4:'12321'}
    if i in f: return f[i]
    n=5 if i<7 else 50000
    h=xau(R,n,string.ascii_letters+'  ,.!')
    if i%2: 
        core=[c for c in h]; return h + xau(R,1,'xyz') + ''.join(reversed(core)).swapcase()
    return h+'Q'+h
add(w=8, ma='XAUDX', ten='Câu đối xứng',
 de='Một câu được gọi là đối xứng nếu sau khi bỏ hết các ký tự không phải chữ cái hoặc chữ số và không phân biệt chữ hoa, chữ thường, ta được một xâu đọc xuôi và đọc ngược như nhau. Kiểm tra câu S có đối xứng không.',
 vao='Một dòng là xâu S (độ dài không quá 2·10^5, có ít nhất một chữ cái hoặc chữ số).',
 ra='YES nếu S đối xứng, ngược lại NO.',
 sol='s = input()\nt = "".join(c.lower() for c in s if c.isalnum())\nprint("YES" if t == t[::-1] else "NO")\n',
 alt='s=[c.lower() for c in input() if c.isascii() and c.isalnum()]\ni,j=0,len(s)-1\nok=True\nwhile i<j:\n    if s[i]!=s[j]: ok=False; break\n    i+=1; j-=1\nprint("YES" if ok else "NO")\n',
 gen=g_dx)

# ---------- TUẦN 9: hàm ----------
add(w=9, ma='DEMNT', ten='Đếm số nguyên tố trong dãy',
 de='Viết hàm la_nt(x) trả về True nếu x là số nguyên tố. Dùng hàm đó để đếm số phần tử là số nguyên tố trong dãy N số nguyên dương.',
 vao='Dòng 1: số nguyên N (1 ≤ N ≤ 2000). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^6).',
 ra='Một số nguyên là số lượng số nguyên tố trong dãy.',
 sol='def la_nt(x):\n    if x < 2: return False\n    i = 2\n    while i * i <= x:\n        if x % i == 0: return False\n        i += 1\n    return True\n'+NHAP+'print(sum(1 for x in a if la_nt(x)))\n',
 alt=NHAP+'M=max(a)+1\nsg=[1]*M; sg[0]=0\nif M>1: sg[1]=0\nfor i in range(2,M):\n    if sg[i]:\n        for j in range(i*i,M,i): sg[j]=0\nprint(sum(sg[x] for x in a))\n',
 gen=lambda i,R: '6\n2 9 13 1 97 100' if i==1 else day(R, 2000 if i>=7 else 3*i, 1, 10**6 if i>=5 else 100))
def g_sodx(i,R):
    if i==1: return '5\n121 10 7 1331 1221'
    n=2*i if i<7 else 10**5
    a=[]
    for _ in range(n):
        if R.random()<0.4:
            h=str(ri(R,1,99999)); a.append(h+h[::-1][R.choice((0,1)):])
        else: a.append(str(ri(R,1,10**9)))
    return f'{n}\n'+' '.join(a)
add(w=9, ma='SODX', ten='Số đối xứng',
 de='Viết hàm doi_xung(x) kiểm tra số nguyên dương x có phải số đối xứng (đọc xuôi và ngược như nhau) không, rồi đếm số phần tử đối xứng trong dãy N số.',
 vao='Dòng 1: số nguyên N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^10).',
 ra='Một số nguyên là số lượng số đối xứng trong dãy.',
 sol='def doi_xung(x):\n    s = str(x)\n    return s == s[::-1]\n'+NHAP+'print(sum(1 for x in a if doi_xung(x)))\n',
 alt=NHAP+'def dao(x):\n    d=0\n    while x: d=d*10+x%10; x//=10\n    return d\nprint(sum(1 for x in a if dao(x)==x))\n',
 gen=g_sodx)
add(w=9, ma='SIEUNT', ten='Số siêu nguyên tố',
 de='Số N được gọi là siêu nguyên tố nếu mọi số nhận được khi lần lượt bỏ bớt chữ số cuối của N (kể cả chính N) đều là số nguyên tố. Ví dụ 2333 là siêu nguyên tố vì 2333, 233, 23, 2 đều nguyên tố. Kiểm tra N có phải là số siêu nguyên tố không.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^9).',
 ra='YES nếu N là số siêu nguyên tố, ngược lại NO.',
 sol='def la_nt(x):\n    if x < 2: return False\n    i = 2\n    while i * i <= x:\n        if x % i == 0: return False\n        i += 1\n    return True\nn = int(input())\nok = True\nwhile n > 0:\n    if not la_nt(n): ok = False\n    n //= 10\nprint("YES" if ok else "NO")\n',
 alt='def nt(x):\n    if x<2: return False\n    if x%2==0: return x==2\n    d=3\n    while d*d<=x:\n        if x%d==0: return False\n        d+=2\n    return True\ns=input().strip()\nprint("YES" if all(nt(int(s[:k])) for k in range(1,len(s)+1)) else "NO")\n',
 gen=lambda i,R: {1:'2333',2:'1',3:'2',4:'29',5:'23',6:'2339',7:'73939133',8:'73939139',9:'59393339',10:'999999937'}[i])

# ---------- TUẦN 10: sắp xếp ----------
add(w=10, ma='SAPXEP', ten='Sắp xếp dãy số',
 de='Cho dãy N số nguyên. In dãy theo thứ tự tăng dần, sau đó in dãy theo thứ tự giảm dần.',
 vao=LIST_VAO, ra='Dòng 1: dãy tăng dần. Dòng 2: dãy giảm dần (các số cách nhau một dấu cách).',
 sol=NHAP+'a.sort()\nprint(*a)\nprint(*a[::-1])\n',
 alt=NHAP+'b=sorted(a); c=sorted(a,reverse=True)\nprint(" ".join(map(str,b))); print(" ".join(map(str,c)))\n',
 gen=lambda i,R: '5\n3 -1 8 3 0' if i==1 else day(R,nlon(i),-10**9,10**9))
add(w=10, ma='CHENHLECH', ten='Chênh lệch nhỏ nhất',
 de='Cho dãy N số nguyên. Tìm giá trị nhỏ nhất của |a_i − a_j| với i ≠ j. Gợi ý: sau khi sắp xếp, hai số gần nhau nhất luôn đứng cạnh nhau.',
 vao='Dòng 1: số nguyên N (2 ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (|a_i| ≤ 10^9). Có ít nhất 6 test với N ≤ 1000.',
 ra='Một số nguyên là chênh lệch nhỏ nhất.',
 sol=NHAP+'a.sort()\nprint(min(a[i + 1] - a[i] for i in range(n - 1)))\n',
 alt=NHAP+'print(min(abs(a[i]-a[j]) for i in range(n) for j in range(i+1,n)))\n',
 gen=lambda i,R: '5\n10 3 25 7 18' if i==1 else ('2\n5 5' if i==2 else day(R, 10**5 if i>=8 else 1000 if i>=5 else 10, -10**9, 10**9)), altmax=7)
add(w=10, ma='MUAQUA', ten='Mua quà nhiều nhất',
 de='Lớp có M đồng để mua quà, cửa hàng có N món quà, món thứ i giá a_i đồng (mỗi món chỉ có một cái). Hỏi mua được nhiều nhất bao nhiêu món? Gợi ý: luôn ưu tiên món rẻ nhất (tham lam).',
 vao='Dòng 1: hai số nguyên N, M (1 ≤ N ≤ 10^5; 0 ≤ M ≤ 10^15). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^9). Có ít nhất 6 test với N ≤ 15.',
 ra='Một số nguyên là số món quà nhiều nhất mua được.',
 sol='n, m = map(int, input().split())\na = sorted(map(int, input().split()))\ndem = 0\nfor x in a:\n    if x > m: break\n    m -= x\n    dem += 1\nprint(dem)\n',
 alt='n,m=map(int,input().split()); a=list(map(int,input().split()))\nbest=0\nfor mask in range(1<<n):\n    s=sum(a[i] for i in range(n) if mask>>i&1)\n    if s<=m: best=max(best,bin(mask).count("1"))\nprint(best)\n',
 gen=lambda i,R: '5 100\n40 25 70 10 30' if i==1 else ((lambda n: f'{n} {ri(R,0,500)}\n'+' '.join(str(ri(R,1,100)) for _ in range(n)))(ri(R,1,15)) if i<=6 else (lambda n: f'{n} {ri(R,0,10**13)}\n'+' '.join(str(ri(R,1,10**9)) for _ in range(n)))(10**5)), altmax=6)

# ---------- TUẦN 11: sàng ----------
SANG='def sang(n):\n    nt = [True] * (n + 1)\n    nt[0] = False\n    if n >= 1: nt[1] = False\n    i = 2\n    while i * i <= n:\n        if nt[i]:\n            for j in range(i * i, n + 1, i):\n                nt[j] = False\n        i += 1\n    return nt\n'
NTCHK='def nt(x):\n    if x<2: return False\n    d=2\n    while d*d<=x:\n        if x%d==0: return False\n        d+=1\n    return True\n'
add(w=11, ma='TONGNT', ten='Tổng các số nguyên tố',
 de='Cho dãy N số nguyên dương. Tính tổng các phần tử là số nguyên tố. Vì N lớn, hãy dùng sàng Eratosthenes để kiểm tra nhanh.',
 vao='Dòng 1: số nguyên N (1 ≤ N ≤ 10^5). Dòng 2: N số nguyên dương a_i (a_i ≤ 10^6).',
 ra='Một số nguyên là tổng các số nguyên tố trong dãy (bằng 0 nếu không có).',
 sol=SANG+NHAP+'nt = sang(max(a))\nprint(sum(x for x in a if nt[x]))\n',
 alt=NTCHK+NHAP+'print(sum(x for x in a if nt(x)))\n',
 gen=lambda i,R: '6\n2 9 13 1 97 100' if i==1 else ('3\n1 4 6' if i==2 else day(R, 10**5 if i>=7 else 10*i, 1, 10**6)), altmax=6)
add(w=11, ma='NTDOAN', ten='Số nguyên tố trong đoạn',
 de='Cho hai số nguyên A, B. Đếm số lượng số nguyên tố trong đoạn [A, B].',
 vao='Một dòng gồm hai số nguyên A, B (1 ≤ A ≤ B ≤ 5·10^6). Có ít nhất 6 test với B ≤ 10^4.',
 ra='Một số nguyên là số lượng số nguyên tố trong đoạn [A, B].',
 sol=SANG+'a, b = map(int, input().split())\nnt = sang(b)\nprint(sum(nt[a:b + 1]))\n',
 alt=NTCHK+'a,b=map(int,input().split())\nprint(sum(1 for x in range(a,b+1) if nt(x)))\n',
 gen=lambda i,R: '10 30' if i==1 else ('1 2' if i==2 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**4),ri(R,1,10**4)))) if i<=6 else ('1 5000000' if i==10 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,5*10**6),ri(R,1,5*10**6)))))), altmax=6)
add(w=11, ma='GOLDBACH', ten='Giả thuyết Goldbach',
 de='Giả thuyết Goldbach: mọi số chẵn lớn hơn 2 đều viết được thành tổng hai số nguyên tố. Cho số chẵn N, đếm số cách viết N = p + q với p, q nguyên tố và p ≤ q.',
 vao='Một số nguyên chẵn N (4 ≤ N ≤ 10^6). Có ít nhất 6 test với N ≤ 1000.',
 ra='Một số nguyên là số cách viết.',
 sol=SANG+'n = int(input())\nnt = sang(n)\nprint(sum(1 for p in range(2, n // 2 + 1) if nt[p] and nt[n - p]))\n',
 alt=NTCHK+'n=int(input())\nprint(sum(1 for p in range(2,n//2+1) if nt(p) and nt(n-p)))\n',
 gen=lambda i,R: {1:'20',2:'4',3:'6',4:'100',5:'998',6:'1000',10:'1000000'}.get(i) or str(2*ri(R,10**4,5*10**5)), altmax=7)

# ---------- TUẦN 12: phân tích thừa số nguyên tố ----------
add(w=12, ma='PTTSNT', ten='Phân tích ra thừa số nguyên tố',
 de='Cho số nguyên N ≥ 2. Phân tích N ra thừa số nguyên tố, in theo thứ tự thừa số tăng dần dạng p1^k1*p2^k2*... (thừa số có số mũ 1 thì không ghi ^1).',
 vao='Một số nguyên N (2 ≤ N ≤ 10^12). Có ít nhất 6 test với N ≤ 10^6.',
 ra='Một dòng là dạng phân tích của N (không có dấu cách). Ví dụ 360 → 2^3*3^2*5.',
 sol='n = int(input())\nkq = []\np = 2\nwhile p * p <= n:\n    k = 0\n    while n % p == 0:\n        n //= p\n        k += 1\n    if k == 1: kq.append(str(p))\n    elif k > 1: kq.append(f"{p}^{k}")\n    p += 1\nif n > 1: kq.append(str(n))\nprint("*".join(kq))\n',
 alt='n=int(input())\nfrom collections import Counter\nc=Counter(); p=2\nwhile n>1:\n    if n%p==0: c[p]+=1; n//=p\n    else: p+=1\nprint("*".join(str(q)+("^"+str(e) if e>1 else "") for q,e in sorted(c.items())))\n',
 gen=lambda i,R: {1:'360',2:'2',3:'1024',4:'999983',5:'720720',6:'1000000',7:'999999999989',8:'1000000000000',9:'963761198400',10:'999966000289'}[i], altmax=6)
add(w=12, ma='UOCGT', ten='Số ước của giai thừa',
 de='Cho số nguyên N. Đếm số ước dương của N!, lấy dư cho 1 000 000 007. Gợi ý: nếu N! = p1^k1 × p2^k2 × ... thì số ước là (k1+1)(k2+1)...; số mũ của p trong N! bằng N//p + N//p² + N//p³ + ...',
 vao='Một số nguyên N (1 ≤ N ≤ 10^6). Có ít nhất 6 test với N ≤ 20.',
 ra='Một số nguyên là số ước của N! chia lấy dư cho 1000000007.',
 sol=SANG+'n = int(input())\nM = 10**9 + 7\nnt = sang(n)\nkq = 1\nfor p in range(2, n + 1):\n    if nt[p]:\n        k, q = 0, p\n        while q <= n:\n            k += n // q\n            q *= p\n        kq = kq * (k + 1) % M\nprint(kq)\n',
 alt='import math\nn=int(input()); f=math.factorial(n)\nprint(sum(1 for d in range(1,f+1) if f%d==0)%(10**9+7) if f<=10**7 else 0)\n',
 gen=lambda i,R: {1:'5',2:'1',3:'2',4:'7',5:'10',6:'9',7:'1000',8:'123456',9:'999999',10:'1000000'}[i], altmax=6)
add(w=12, ma='SOKHONG', ten='Chữ số 0 tận cùng của giai thừa',
 de='Cho số nguyên N. Hỏi N! có bao nhiêu chữ số 0 ở tận cùng? Gợi ý: mỗi chữ số 0 tận cùng do một cặp 2 × 5 tạo ra, mà thừa số 5 ít hơn thừa số 2, nên đáp số là N//5 + N//25 + N//125 + ...',
 vao='Một số nguyên N (0 ≤ N ≤ 10^18). Có ít nhất 6 test với N ≤ 2000.',
 ra='Một số nguyên là số chữ số 0 tận cùng của N!.',
 sol='n = int(input())\nd = 0\nq = 5\nwhile q <= n:\n    d += n // q\n    q *= 5\nprint(d)\n',
 alt='import math\nf=math.factorial(int(input())); d=0\nwhile f%10==0: f//=10; d+=1\nprint(d)\n',
 gen=lambda i,R: {1:'25',2:'0',3:'4',4:'125',5:'1999',6:'2000',10:'1000000000000000000'}.get(i) or str(ri(R,10**(2*i),min(10**18,10**(2*i+1)))), altmax=6)
