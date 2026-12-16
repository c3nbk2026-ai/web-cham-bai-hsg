# VUONDAU - Tổng tiền tố 2 chiều: mỗi truy vấn hình chữ nhật O(1)
with open('VUONDAU.INP') as f:
    d = f.read().split()
m, n, q = int(d[0]), int(d[1]), int(d[2])
P = [[0] * (n + 1) for _ in range(m + 1)]
k = 3
for i in range(1, m + 1):
    hang, tren = P[i], P[i - 1]
    acc = 0                                   # tổng dòng i từ cột 1..j
    for j in range(1, n + 1):
        acc += int(d[k]); k += 1
        hang[j] = tren[j] + acc               # = A[i][j] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]
kq = []
for _ in range(q):
    a, b, c, e = int(d[k]), int(d[k + 1]), int(d[k + 2]), int(d[k + 3]); k += 4
    kq.append(P[c][e] - P[a - 1][e] - P[c][b - 1] + P[a - 1][b - 1])
with open('VUONDAU.OUT', 'w') as f:
    f.write('\n'.join(map(str, kq)) + '\n')
