# CANBANG - Tổng tiền tố (A = +1, B = -1) + đếm tần suất. Độ phức tạp O(|S|)
with open('CANBANG.INP') as f:
    s = f.read().split()[0]
cnt = {0: 1}                 # cnt[p] = số tiền tố có hiệu (số A - số B) bằng p
p = 0
ans = 0
for ch in s:
    if ch == 'A':
        p += 1
    else:
        p -= 1
    c = cnt.get(p, 0)
    ans += c                 # mỗi tiền tố trước có cùng hiệu tạo 1 xâu con cân bằng
    cnt[p] = c + 1
with open('CANBANG.OUT', 'w') as f:
    f.write(f"{ans}\n")
