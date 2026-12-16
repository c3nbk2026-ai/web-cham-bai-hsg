# PHANCONG - Quay lui + nhánh cận (cận dưới = tổng chi phí nhỏ nhất của các người còn lại)
import sys
sys.setrecursionlimit(10000)
with open('PHANCONG.INP') as f:
    d = list(map(int, f.read().split()))
n = d[0]
c = [d[1 + i * n: 1 + (i + 1) * n] for i in range(n)]
con_lai = [0] * (n + 1)          # con_lai[i] = tổng min hàng i..n-1
for i in range(n - 1, -1, -1):
    con_lai[i] = con_lai[i + 1] + min(c[i])
thu_tu = [sorted(range(n), key=lambda j: c[i][j]) for i in range(n)]  # thử việc rẻ trước
da_giao = [False] * n
best = sum(c[i][i] for i in range(n))   # một phương án ban đầu

def thu(i, tong):
    global best
    if tong + con_lai[i] >= best:       # cắt nhánh
        return
    if i == n:
        best = tong
        return
    for j in thu_tu[i]:
        if not da_giao[j]:
            da_giao[j] = True
            thu(i + 1, tong + c[i][j])
            da_giao[j] = False

thu(0, 0)
with open('PHANCONG.OUT', 'w') as f:
    f.write(str(best) + '\n')
