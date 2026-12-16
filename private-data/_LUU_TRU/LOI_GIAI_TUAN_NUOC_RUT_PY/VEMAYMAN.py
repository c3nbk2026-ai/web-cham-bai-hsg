# VEMAYMAN - Sàng Eratosthenes một lần + mảng đếm cộng dồn, mỗi đợt trả lời O(1)
with open('VEMAYMAN.INP') as f:
    d = list(map(int, f.read().split()))
q = d[0]
qs = [(d[1 + 2 * i], d[2 + 2 * i]) for i in range(q)]
M = max(r for l, r in qs)
sv = bytearray([1]) * (M + 1)
sv[0] = 0
if M >= 1: sv[1] = 0
i = 2
while i * i <= M:
    if sv[i]:
        sv[i * i::i] = bytearray(len(range(i * i, M + 1, i)))   # gạch bội của i rất nhanh
    i += 1
dem = [0] * (M + 1)
c = 0
for x in range(M + 1):
    c += sv[x]; dem[x] = c                # dem[x] = số nguyên tố <= x
with open('VEMAYMAN.OUT', 'w') as f:
    f.write('\n'.join(str(dem[r] - dem[l - 1]) for l, r in qs) + '\n')
