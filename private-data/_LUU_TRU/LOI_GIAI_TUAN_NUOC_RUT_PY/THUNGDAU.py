# THUNGDAU - Đếm đoạn có tổng chia hết cho K: hai tiền tố cùng số dư => đoạn giữa chia hết
from collections import Counter
with open('THUNGDAU.INP') as f:
    d = list(map(int, f.read().split()))
n, k = d[0], d[1]
cnt = Counter({0: 1})            # tiền tố rỗng có số dư 0
s = ans = 0
for x in d[2:2 + n]:
    s = (s + x) % k
    ans += cnt[s]                # ghép với mọi tiền tố trước có cùng số dư
    cnt[s] += 1
with open('THUNGDAU.OUT', 'w') as f:
    f.write(f"{ans}\n")
