# HANGCAY - Tổng tiền tố (A: +1, B: -1) + lưu vị trí xuất hiện ĐẦU TIÊN của mỗi tổng
with open('HANGCAY.INP') as f:
    s = f.read().split()[0]
dau = {0: 0}            # dau[p] = vị trí nhỏ nhất có tổng tiền tố bằng p
p = 0; best = 0; bl = 0
for r, c in enumerate(s, 1):
    p += 1 if c == 'A' else -1
    if p in dau:
        if r - dau[p] > best:          # dùng > để giữ L nhỏ nhất
            best = r - dau[p]; bl = dau[p] + 1
    else:
        dau[p] = r
with open('HANGCAY.OUT', 'w') as f:
    f.write(f"{best} {bl}\n")
