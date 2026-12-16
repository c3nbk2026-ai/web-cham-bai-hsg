# THAMQUAN - KM 6: quay lui sinh hành trình + nhánh cận c_min (cạnh nhỏ nhất)
import sys
sys.setrecursionlimit(10000)
with open('THAMQUAN.INP') as f:
    d = list(map(int, f.read().split()))
n = d[0]
c = [d[1 + i*n: 1 + (i + 1)*n] for i in range(n)]
if n == 1:
    best = 0
else:
    c_min = min(c[i][j] for i in range(n) for j in range(n) if i != j)
    best = 10**18
    da_tham = [False] * n
    da_tham[0] = True
    def thu(u, dem, tong):
        global best
        if dem == n:                              # đã thăm đủ n điểm: quay về điểm 1
            if tong + c[u][0] < best:
                best = tong + c[u][0]
            return
        for v in sorted(range(n), key=lambda v: c[u][v]):   # thử cạnh rẻ trước
            if not da_tham[v]:
                t = tong + c[u][v]
                if t + (n - dem) * c_min >= best:   # cận: còn (n - dem) cạnh, mỗi cạnh >= c_min
                    continue
                da_tham[v] = True
                thu(v, dem + 1, t)
                da_tham[v] = False
    thu(0, 1, 0)
with open('THAMQUAN.OUT', 'w') as f:
    f.write(str(best) + '\n')
