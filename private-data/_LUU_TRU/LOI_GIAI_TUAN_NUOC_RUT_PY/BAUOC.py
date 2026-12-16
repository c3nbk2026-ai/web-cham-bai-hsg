# BAUOC - Số có đúng 3 ước <=> x = p*p với p nguyên tố (p <= 10^6: sàng sẵn)
import math
with open('BAUOC.INP') as f:
    d = list(map(int, f.read().split()))
n = d[0]
a = d[1:1 + n]
M = 10**6
sv = bytearray([1]) * (M + 1); sv[0] = sv[1] = 0
for i in range(2, 1001):
    if sv[i]:
        sv[i * i::i] = bytearray(len(range(i * i, M + 1, i)))
dem = tong = 0
for x in a:
    r = math.isqrt(x)                        # căn nguyên, không sai số như sqrt
    if r * r == x and r <= M and sv[r]:
        dem += 1; tong += x
with open('BAUOC.OUT', 'w') as f:
    f.write(f"{dem}\n{tong}\n")
