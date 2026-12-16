# RLECOMP - Nén theo nhóm ký tự giống nhau liên tiếp + ký tự xuất hiện nhiều nhất
from collections import Counter
with open('RLECOMP.INP') as f:
    s = f.read().strip()
n = len(s)
out = []
i = 0
while i < n:
    j = i
    while j < n and s[j] == s[i]:
        j += 1
    out.append(f"{j - i}{s[i]}")            # ví dụ 'aaa' -> '3a'
    i = j                                    # nhảy sang nhóm kế tiếp: tổng O(N)
c = Counter(s)
best = min(c, key=lambda x: (-c[x], x))      # nhiều nhất, hòa thì ký tự nhỏ nhất
with open('RLECOMP.OUT', 'w') as f:
    f.write(''.join(out) + '\n' + f"{best} {c[best]}\n")
