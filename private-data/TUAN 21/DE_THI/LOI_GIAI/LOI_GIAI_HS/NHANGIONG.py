# NHANGIONG - Chia để trị: S(n) = 1 + a + ... + a^(n-1) (mod m)
# S(2k) = S(k) * (1 + a^k);  S(k+1) = S(k) + a^k
import sys
sys.setrecursionlimit(10000)

def tinh(n):                     # trả về cặp (S(n), a^n) theo mod m
    if n == 0:
        return 0, 1 % m
    if n % 2 == 0:
        s, p = tinh(n // 2)
        return s * (1 + p) % m, p * p % m
    s, p = tinh(n - 1)
    return (s + p) % m, p * a % m

with open('NHANGIONG.INP') as f:
    a, n, m = map(int, f.read().split())
a %= m
with open('NHANGIONG.OUT', 'w') as f:
    f.write(str(tinh(n)[0]) + '\n')
