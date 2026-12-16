# LUONGMUA - Mảng cộng dồn: tổng đoạn [L, R] = p[R] - p[L-1], mỗi câu hỏi O(1)
with open('LUONGMUA.INP') as f:
    d = f.read().split()
n, q = int(d[0]), int(d[1])
p = [0] * (n + 1)
for i in range(1, n + 1):
    p[i] = p[i - 1] + int(d[1 + i])
kq = []
k = 2 + n
for _ in range(q):
    l, r = int(d[k]), int(d[k + 1]); k += 2
    kq.append(p[r] - p[l - 1])
with open('LUONGMUA.OUT', 'w') as f:
    f.write('\n'.join(map(str, kq)) + '\n')
