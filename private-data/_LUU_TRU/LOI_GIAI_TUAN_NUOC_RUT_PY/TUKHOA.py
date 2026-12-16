# TUKHOA - Tách từ (chữ cái/chữ số), không phân biệt hoa thường, đếm tần suất bằng Counter
import re
from collections import Counter
with open('TUKHOA.INP') as f:
    s = f.read()
tu = [w.lower() for w in re.findall(r'[A-Za-z0-9]+', s)]
c = Counter(tu)
with open('TUKHOA.OUT', 'w') as f:
    if not tu:
        f.write("0\n0\n-1\n")
    else:
        best = min(c, key=lambda w: (-c[w], w))   # nhiều nhất, hòa thì nhỏ nhất theo từ điển
        f.write(f"{len(tu)}\n{len(c)}\n{best} {c[best]}\n")
