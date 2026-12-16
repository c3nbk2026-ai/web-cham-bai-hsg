# NEGADIV - Bóc tách số nguyên CÓ DẤU, lọc chia hết cho 3 nhưng không chia hết cho 9, bỏ trùng, sắp tăng
import re
with open('NEGADIV.INP') as f:
    s = f.read()
ds = [int(x) for x in re.findall(r'-?\d+', s)]          # '-?' lấy cả dấu trừ đứng ngay trước chữ số
kq = sorted(set(x for x in ds if x % 3 == 0 and x % 9 != 0))   # set: bỏ trùng; sorted: tăng dần
with open('NEGADIV.OUT', 'w') as f:
    if kq:
        f.write(f"{len(kq)}\n{' '.join(map(str, kq))}\n{sum(kq)}\n")
    else:
        f.write("-1\n")
