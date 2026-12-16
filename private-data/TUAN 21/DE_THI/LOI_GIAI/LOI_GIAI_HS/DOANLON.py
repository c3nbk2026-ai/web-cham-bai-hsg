# DOANLON - Tổng tiền tố + hàng đợi hai đầu giữ chỉ số có P nhỏ nhất trong cửa sổ K
from collections import deque
with open('DOANLON.INP') as f:
    d = list(map(int, f.read().split()))
n, k = d[0], d[1]
a = d[2:2 + n]
P = [0] * (n + 1)
for i in range(n):
    P[i + 1] = P[i] + a[i]
dq = deque([0])                  # chỉ số l, P[l] tăng dần
best = -10**30
for r in range(1, n + 1):
    while dq[0] < r - k:         # đoạn (l, r] dài quá K thì bỏ l
        dq.popleft()
    best = max(best, P[r] - P[dq[0]])
    while dq and P[dq[-1]] >= P[r]:
        dq.pop()
    dq.append(r)
with open('DOANLON.OUT', 'w') as f:
    f.write(str(best) + '\n')
