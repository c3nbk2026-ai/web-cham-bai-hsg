# CATVAI - Chặt nhị phân trên đáp án + Counter. Độ phức tạp O(D * log(maxA)), D = số giá trị khác nhau
from collections import Counter
with open('CATVAI.INP') as f:
    data = list(map(int, f.read().split()))
n = data[0]
k = data[1]
freq = Counter(data[2:2 + n])
lo = 0                       # độ dài 0 luôn "đạt" (dùng để ghi 0 khi không cắt được)
hi = max(freq)
while lo < hi:
    mid = (lo + hi + 1) // 2
    pieces = sum((x // mid) * c for x, c in freq.items())   # hàm C, nhanh
    if pieces >= k:
        lo = mid             # cắt được -> thử dài hơn
    else:
        hi = mid - 1
with open('CATVAI.OUT', 'w') as f:
    f.write(f"{lo}\n")
