# -*- coding: utf-8 -*-
# Đề kiểm tra Giai đoạn 2 lớp Cơ bản (sau buổi 16, gắn TUAN 16) – 4 bài, không gợi ý trong đề
P = []
def add(**k): P.append(k)
def ri(R,a,b): return R.randint(a,b)
def day(R,n,lo,hi): return ' '.join(str(ri(R,lo,hi)) for _ in range(n))
def g_dc(i,R):
    if i==1: return '7 4\n8 6 9 6 10 5 6'
    n=[0,0,5,6,1,30,1000,10**5,10**5,10**5,10**5][i]
    k=ri(R,1,n) if i!=4 else 1
    hi=10 if i in (2,3,6,8) else 10**9
    return f'{n} {k}\n'+day(R,n,0,hi)
add(w=16, kt2=True, ma='DIEMCHUAN', ten='Điểm chuẩn',
 de='Có N thí sinh dự thi vào lớp chuyên, thí sinh thứ i được a_i điểm. Nhà trường dự kiến lấy K thí sinh. Điểm chuẩn là điểm của thí sinh xếp thứ K khi sắp xếp điểm giảm dần. Mọi thí sinh có điểm không thấp hơn điểm chuẩn đều trúng tuyển (vì vậy số thí sinh trúng tuyển có thể nhiều hơn K). Hãy cho biết điểm chuẩn và số thí sinh trúng tuyển.',
 vao='Dòng 1: hai số nguyên N, K (1 ≤ K ≤ N ≤ 10^5). Dòng 2: N số nguyên a_i (0 ≤ a_i ≤ 10^9).',
 ra='Một dòng gồm hai số: điểm chuẩn và số thí sinh trúng tuyển.',
 sol='n, k = map(int, input().split())\na = list(map(int, input().split()))\na.sort(reverse=True)\nc = a[k - 1]\ndem = 0\nfor x in a:\n    if x >= c:\n        dem += 1\nprint(c, dem)\n',
 alt='n,k=map(int,input().split()); a=list(map(int,input().split()))\nfor c in sorted(set(a),reverse=True):\n    if sum(1 for x in a if x>=c)>=k: break\nprint(c,sum(1 for x in a if x>=c))\n',
 altmax=6, gen=g_dc)
def g_nt(i,R):
    if i==1: return '4\n1 10 13 24'
    q=[0,0,5,10,1,50,1000,10**5,10**5,10**5,10**5][i]
    hi=100 if i<=3 else 10**6
    xs=[ri(R,1,hi) for _ in range(q)]
    if i==4: xs=[10**6]
    if i==10: xs=[10**6-ri(R,0,200) for _ in range(q)]
    return f'{q}\n'+' '.join(map(str,xs))
add(w=16, kt2=True, ma='NTKETIEP', ten='Số nguyên tố kế tiếp',
 de='Cho Q số nguyên dương x. Với mỗi số x, hãy tìm số nguyên tố nhỏ nhất không nhỏ hơn x.',
 vao='Dòng 1: số nguyên Q (1 ≤ Q ≤ 10^5). Dòng 2: Q số nguyên x (1 ≤ x ≤ 10^6).',
 ra='Q dòng, dòng thứ i là số nguyên tố nhỏ nhất không nhỏ hơn số x thứ i.',
 sol='import sys\ndata = sys.stdin.read().split()\nq = int(data[0])\nM = 10**6 + 100\nnt = [True] * (M + 1)\nnt[0] = nt[1] = False\ni = 2\nwhile i * i <= M:\n    if nt[i]:\n        for j in range(i * i, M + 1, i):\n            nt[j] = False\n    i += 1\nke = [0] * (M + 2)\nke[M + 1] = -1\nfor v in range(M, -1, -1):\n    ke[v] = v if nt[v] else ke[v + 1]\nprint("\\n".join(str(ke[int(x)]) for x in data[1:1 + q]))\n',
 alt='def nt(x):\n    if x<2: return False\n    i=2\n    while i*i<=x:\n        if x%i==0: return False\n        i+=1\n    return True\nq=int(input())\nfor x in map(int,input().split()):\n    while not nt(x): x+=1\n    print(x)\n',
 altmax=6, gen=g_nt)
def g_vk(i,R):
    if i==1: return '3 2 4'
    if i==2: return '5 7 0'
    if i==3: return '1 1 1000000000000000000'
    if i==4: return '1000000000 1000000000 10'
    if i==5: return f'{ri(R,1,100)} {ri(R,1,10)} {ri(R,1,30)}'
    return f'{ri(R,1,10**9)} {ri(R,1,10**9)} {ri(R,10**(i+6),10**18)}'
add(w=16, kt2=True, ma='VIKHUAN', ten='Nuôi cấy vi khuẩn',
 de='Trong phòng thí nghiệm, một ống nghiệm ban đầu có a con vi khuẩn. Cứ sau mỗi giờ, số vi khuẩn tăng gấp k lần. Hỏi sau N giờ ống nghiệm có bao nhiêu con vi khuẩn? Vì số rất lớn, chỉ cần in số dư khi chia cho 1 000 000 007.',
 vao='Một dòng gồm ba số nguyên a, k, N (1 ≤ a, k ≤ 10^9; 0 ≤ N ≤ 10^18).',
 ra='Một số nguyên là số vi khuẩn sau N giờ, chia lấy dư cho 1 000 000 007.',
 sol='a, k, n = map(int, input().split())\nM = 10**9 + 7\nprint(a * pow(k, n, M) % M)\n',
 alt='a,k,n=map(int,input().split())\nM=10**9+7\nr=1;b=k%M\nwhile n:\n    if n&1: r=r*b%M\n    b=b*b%M; n>>=1\nprint(a%M*r%M)\n',
 gen=g_vk)
def g_dm(i,R):
    if i==1: return '5 3\n4 1 3 2 5\n6 15 16'
    n=[0,0,5,8,1,40,1000,10**5,10**5,10**5,10**5][i]; q=[0,0,5,8,3,40,1000,10**5,10**5,10**5,10**5][i]
    hi=10 if i<6 else 10**4
    a=[ri(R,1,hi) for _ in range(n)]; s=sum(a)
    xs=[ri(R,1,s+3) for _ in range(q)]
    if i==4: xs=[1,s,s+1]
    return f'{n} {q}\n'+' '.join(map(str,a))+'\n'+' '.join(map(str,xs))
add(w=16, kt2=True, ma='DATMUC', ten='Đạt mục tiêu tiết kiệm',
 de='Bạn Minh ghi lại số tiền tiết kiệm được trong N ngày liên tiếp, ngày thứ i tiết kiệm được a_i nghìn đồng (a_i > 0). Có Q câu hỏi, mỗi câu hỏi là một mục tiêu x: hỏi ít nhất sau bao nhiêu ngày đầu tiên thì tổng số tiền tiết kiệm đạt từ x trở lên? Nếu cả N ngày vẫn chưa đạt thì in −1.',
 vao='Dòng 1: hai số nguyên N, Q (1 ≤ N, Q ≤ 10^5). Dòng 2: N số nguyên a_i (1 ≤ a_i ≤ 10^4). Dòng 3: Q số nguyên x (1 ≤ x ≤ 10^9).',
 ra='Q dòng, dòng thứ i là câu trả lời cho câu hỏi thứ i.',
 sol='import sys\nfrom bisect import bisect_left\ndata = sys.stdin.read().split()\nn, q = int(data[0]), int(data[1])\ns = []\nt = 0\nfor v in data[2:2 + n]:\n    t += int(v)\n    s.append(t)\nkq = []\nfor x in data[2 + n:2 + n + q]:\n    p = bisect_left(s, int(x))\n    kq.append(str(p + 1) if p < n else "-1")\nprint("\\n".join(kq))\n',
 alt='n,q=map(int,input().split()); a=list(map(int,input().split()))\nfor x in map(int,input().split()):\n    t=0; r=-1\n    for i in range(n):\n        t+=a[i]\n        if t>=x: r=i+1; break\n    print(r)\n',
 altmax=6, gen=g_dm)
