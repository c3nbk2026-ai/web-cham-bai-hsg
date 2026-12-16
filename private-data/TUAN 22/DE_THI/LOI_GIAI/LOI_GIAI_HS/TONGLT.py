# TONGLT - Chia để trị: tính đồng thời (S(n), a^n) với S(n) = a + a^2 + ... + a^n
MOD = 10**9 + 7
with open('TONGLT.INP') as f:
    a, n = map(int, f.read().split())
a %= MOD
def tinh(n):
    if n == 0:
        return 0, 1                      # S(0) = 0, a^0 = 1
    s, p = tinh(n // 2)                  # S(k), a^k với k = n // 2
    s = s * (1 + p) % MOD                # S(2k) = S(k) * (1 + a^k)
    p = p * p % MOD                      # a^(2k)
    if n % 2 == 1:                       # n lẻ: thêm số hạng a^n
        p = p * a % MOD
        s = (s + p) % MOD
    return s, p
with open('TONGLT.OUT', 'w') as f:
    f.write(str(tinh(n)[0]) + '\n')
