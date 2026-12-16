# -*- coding: utf-8 -*-
# Buổi 23–24: luyện đề Dạng 1 số 3, số 4 (đề kể chuyện, không gợi ý)
from itertools import combinations
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)

# ---------- BUỔI 23: luyện đề Dạng 1 số 3 ----------
add(w=23, de1=True, ma='XEPHOP', ten='Xếp khối hộp',
 de='Bạn Minh có N khối lập phương nhỏ giống nhau. Minh muốn xếp tất cả thành một khối hộp chữ nhật đặc có kích thước a × b × c (a, b, c nguyên dương, a ≤ b ≤ c, a × b × c = N). Hỏi Minh có bao nhiêu cách chọn bộ kích thước (a, b, c)?',
 vao='Một số nguyên N (1 ≤ N ≤ 10^9). Có ít nhất 6 test với N ≤ 2000.',
 ra='Một số nguyên là số bộ (a, b, c) thỏa mãn.',
 sol='n = int(input())\ndem = 0\na = 1\nwhile a * a * a <= n:\n    if n % a == 0:\n        m = n // a\n        b = a\n        while b * b <= m:\n            if m % b == 0:\n                dem += 1\n            b += 1\n    a += 1\nprint(dem)\n',
 alt='n=int(input())\nprint(sum(1 for a in range(1,n+1) if n%a==0 for b in range(a,n//a+1) if (n//a)%b==0 and n//a//b>=b))\n',
 gen=lambda i,R: {1:'12',2:'1',3:'7',4:'64',5:'1680',6:'2000',7:'735134400',8:'1000000000',9:'999999937'}.get(i) or str(ri(R,10**8,10**9)), altmax=6)
add(w=23, de1=True, ma='TANGDAN', ten='Mã số tăng dần',
 de='Câu lạc bộ Tin học phát mã số cho thành viên. Một mã số được coi là đẹp nếu các chữ số của nó tăng dần nghiêm ngặt từ trái sang phải (ví dụ 7, 159, 2468; còn 112 và 321 không đẹp). Đếm số lượng mã số đẹp trong đoạn [A, B].',
 vao='Một dòng gồm hai số nguyên A, B (1 ≤ A ≤ B ≤ 10^18). Có ít nhất 6 test với B ≤ 10^5.',
 ra='Một số nguyên là số lượng mã số đẹp trong đoạn [A, B].',
 sol='a, b = map(int, input().split())\n# mỗi số đẹp ứng với một tập con khác rỗng của các chữ số 1..9: chỉ có 511 số\nds = []\nfor mask in range(1, 512):\n    s = "".join(str(d) for d in range(1, 10) if mask >> (d - 1) & 1)\n    ds.append(int(s))\nprint(sum(1 for x in ds if a <= x <= b))\n',
 alt='a,b=map(int,input().split())\nprint(sum(1 for x in range(a,b+1) if all(p<q for p,q in zip(str(x),str(x)[1:]))))\n',
 gen=lambda i,R: {1:'1 30',2:'1 1',3:'10 12',4:'1 100000',8:'1 1000000000000000000',9:'123456789 123456789'}.get(i) or ((lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**5),ri(R,1,10**5)))) if i<=6 else (lambda a,b: f'{a} {b}')(*sorted((ri(R,1,10**9),ri(R,1,10**18))))), altmax=6)
add(w=23, de1=True, ma='TONGKE', ten='Tổng các số liên tiếp',
 de='Trong giờ ra chơi, Lan đố Huy: số 15 có 4 cách viết thành tổng của một hay nhiều số nguyên dương liên tiếp: 15, 7 + 8, 4 + 5 + 6, 1 + 2 + 3 + 4 + 5. Cho số N, hỏi N có bao nhiêu cách viết như vậy?',
 vao='Một số nguyên N (1 ≤ N ≤ 10^12). Có ít nhất 6 test với N ≤ 3000.',
 ra='Một số nguyên là số cách viết.',
 sol='n = int(input())\nwhile n % 2 == 0:\n    n //= 2\n# số cách bằng số ước lẻ của N\nd = 0\ni = 1\nwhile i * i <= n:\n    if n % i == 0:\n        d += 1 if i * i == n else 2\n    i += 1\nprint(d)\n',
 alt='n=int(input())\nc=0\nfor l in range(1,n+1):\n    s=0\n    for r in range(l,n+1):\n        s+=r\n        if s>=n: break\n    if s==n: c+=1\nprint(c)\n',
 gen=lambda i,R: {1:'15',2:'1',3:'16',4:'945',5:'2048',6:'3000',7:'999999999989',8:'1000000000000',9:'963761198400',10:'549755813888'}[i], altmax=6)

# ---------- BUỔI 24: luyện đề Dạng 1 số 4 ----------
add(w=24, de1=True, ma='SOTRANG', ten='Đánh số trang sách',
 de='Xưởng in cần đánh số trang cho một cuốn sách dày N trang, các trang đánh số từ 1 đến N. Hỏi cần in tất cả bao nhiêu chữ số? Ví dụ sách 12 trang cần 9 + 3 × 2 = 15 chữ số.',
 vao='Một số nguyên N (1 ≤ N ≤ 10^18). Có ít nhất 6 test với N ≤ 10^5.',
 ra='Một số nguyên là tổng số chữ số cần in.',
 sol='n = int(input())\nkq = 0\nd, bd = 1, 1          # các số có d chữ số bắt đầu từ bd\nwhile bd <= n:\n    kt = min(n, bd * 10 - 1)\n    kq += (kt - bd + 1) * d\n    d, bd = d + 1, bd * 10\nprint(kq)\n',
 alt='n=int(input())\nprint(sum(len(str(i)) for i in range(1,n+1)))\n',
 gen=lambda i,R: {1:'12',2:'1',3:'9',4:'10',5:'99999',6:'100000',10:'1000000000000000000'}.get(i) or str(ri(R,10**(2*i),10**(2*i+1))), altmax=6)
add(w=24, de1=True, ma='UOCCHUNG', ten='Chia đội',
 de='Khối 10 có A bạn nam và B bạn nữ. Thầy muốn chia tất cả thành các đội có số đội bằng nhau sao cho đội nào cũng có số nam như nhau và số nữ như nhau. Hỏi thầy có bao nhiêu cách chọn số đội?',
 vao='Một dòng gồm hai số nguyên dương A, B (A, B ≤ 10^12). Có ít nhất 6 test với A, B ≤ 10^5.',
 ra='Một số nguyên là số cách chọn số đội.',
 sol='import math\na, b = map(int, input().split())\ng = math.gcd(a, b)\nd = 0\ni = 1\nwhile i * i <= g:\n    if g % i == 0:\n        d += 1 if i * i == g else 2\n    i += 1\nprint(d)\n',
 alt='a,b=map(int,input().split())\nprint(sum(1 for k in range(1,min(a,b)+1) if a%k==0 and b%k==0))\n',
 gen=lambda i,R: {1:'12 18',2:'1 1',3:'100000 100000',7:'963761198400 963761198400',8:'999999999989 999999999989'}.get(i) or ((lambda g: f'{g*ri(R,1,300)} {g*ri(R,1,300)}')(ri(R,1,300)) if i<=6 else (lambda g: f'{g*ri(R,1,1000)} {g*ri(R,1,1000)}')(ri(R,10**8,10**9))), altmax=6)
add(w=24, de1=True, ma='CUNGNHAU', ten='Ghế xoay vòng',
 de='Có N chiếc ghế xếp thành vòng tròn, đánh số từ 1 đến N. Một trò chơi chọn số bước k (1 ≤ k ≤ N): bắt đầu từ ghế 1, mỗi lượt nhảy k ghế theo chiều kim đồng hồ. Trò chơi được gọi là "trọn vẹn" nếu cứ nhảy mãi thì sẽ đi qua tất cả N ghế, và điều này xảy ra khi và chỉ khi k và N có ƯCLN bằng 1. Hỏi có bao nhiêu giá trị k làm trò chơi trọn vẹn?',
 vao='Một số nguyên N (1 ≤ N ≤ 10^12). Có ít nhất 6 test với N ≤ 10^5.',
 ra='Một số nguyên là số giá trị k thỏa mãn.',
 sol='n = int(input())\nkq = n\np = 2\nwhile p * p <= n:\n    if n % p == 0:\n        while n % p == 0:\n            n //= p\n        kq = kq // p * (p - 1)\n    p += 1\nif n > 1:\n    kq = kq // n * (n - 1)\nprint(kq)\n',
 alt='import math\nn=int(input())\nprint(sum(1 for k in range(1,n+1) if math.gcd(k,n)==1))\n',
 gen=lambda i,R: {1:'12',2:'1',3:'2',4:'97',5:'100000',6:'65536',7:'999999999989',8:'1000000000000',9:'963761198400',10:'999966000289'}[i], altmax=6)
