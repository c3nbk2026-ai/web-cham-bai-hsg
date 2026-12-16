# SANKHAU - Tham lam: sắp xếp theo giờ kết thúc. Độ phức tạp O(N log N)
with open('SANKHAU.INP') as f:
    data = list(map(int, f.read().split()))
n = data[0]
seg = []
for i in range(n):
    s = data[1 + 2 * i]
    e = data[2 + 2 * i]
    seg.append((e, s))       # đặt giờ kết thúc lên trước để sort
seg.sort()
cnt = 0
last = -1                    # giờ kết thúc của tiết mục vừa chọn
for e, s in seg:
    if s >= last:            # bắt đầu không sớm hơn lúc tiết mục trước kết thúc
        cnt += 1
        last = e
with open('SANKHAU.OUT', 'w') as f:
    f.write(f"{cnt}\n")
