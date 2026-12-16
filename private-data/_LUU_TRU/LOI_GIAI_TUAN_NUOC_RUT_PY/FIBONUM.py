# FIBONUM - Tạo sẵn tập số Fibonacci (chỉ ~90 số tới 10^19), tra cứu O(1)
import re
F = set()
a, b = 1, 2
while a <= 10**19:
    F.add(a); a, b = b, a + b
with open('FIBONUM.INP') as f:
    s = f.read()
kq = [x for x in map(int, re.findall(r'\d+', s)) if x in F]
with open('FIBONUM.OUT', 'w') as f:
    if kq:
        f.write(f"{len(kq)}\n{' '.join(map(str, kq))}\n{sum(kq)}\n")
    else:
        f.write("-1\n")
