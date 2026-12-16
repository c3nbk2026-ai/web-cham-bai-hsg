# -*- coding: utf-8 -*-
# Sinh 20 test/bài: test 1 = ví dụ trong đề; 2–10 subtask 1 (đối chiếu lời giải trâu); 11–20 subtask 2
import os, sys, random, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solutions import *
OUT = os.path.expanduser('~/w1920/data')
def write(week, prob, i, inp, out):
    for root, c, ext in (('public', inp, 'INP'), ('private', out, 'OUT')):
        d = f'{OUT}/{root}/TUAN {week}/DE_THI/TestCases/TEST_{prob}/Test{i:02d}'
        os.makedirs(d, exist_ok=True)
        open(f'{d}/{prob}.{ext}', 'w', newline='\n').write(c.rstrip('\n') + '\n')
rep = []
def run(week, prob, fast, slow, mk):
    R = random.Random(hash(prob) % 10**6 + week)
    random.seed(week * 100 + len(prob))
    for i in range(1, 21):
        inp = mk(R, i)
        t0 = time.time(); a = fast(inp); tf = time.time() - t0
        if i <= 10:
            b = slow(inp); assert a.split() == b.split(), (prob, i, a[:80], b[:80])
        write(week, prob, i, inp, a); rep.append((prob, i, len(inp), round(tf, 3), a.split()[0] if a.split() else ''))
    sub = {"_ghi_chu": "Cấu hình chấm chuẩn HSG. Subtask 1: test 1-10, Subtask 2: test 11-20.", "diemToiDa": 10,
           "gioiHanThoiGianGiay": 3, "subtasks": [{"ten": "Subtask 1", "tests": "1-10", "diem": 5.0}, {"ten": "Subtask 2", "tests": "11-20", "diem": 5.0}]}
    d = f'{OUT}/private/TUAN {week}/DE_THI/TestCases/TEST_{prob}'
    json.dump(sub, open(f'{d}/subtasks.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

# ---------- DAYSAP ----------
def mk_daysap(R, i):
    if i == 1: return "8 2\n1 2 1 3 3 2 2 3\n"
    if i == 2: return "1 1\n7\n"
    if i == 3: return "6 5\n4 4 4 4 4 4\n"                       # K lớn hơn số loại
    if i == 4: return "5 1\n1 2 3 4 5\n"                          # mọi phần tử khác nhau
    small = i <= 10
    n = R.randint(300, 1000) if small else (200000 if i >= 17 else R.randint(50000, 200000))
    V = R.choice([3, 10, 50, n]) if small else R.choice([3, 4, 6, 8])
    pool = [R.randint(1, 10**9) for _ in range(V)]
    a = []
    while len(a) < n:                                             # tạo các khối dài để có đáp án thú vị
        x = R.choice(pool); a += [x] * R.randint(1, 5 if small else 3000)
    a = a[:n]
    k = R.randint(1, min(V, 8)) if small else (V - 1 if i not in (19, 20) else V)
    return f"{n} {k}\n{' '.join(map(str, a))}\n"
# ---------- CATVAI ----------
def mk_catvai(R, i):
    if i == 1: return "4 11\n802 743 457 539\n"
    if i == 2: return "3 100\n5 6 7\n"                           # tổng < K → 0
    if i == 3: return "1 1\n1\n"
    small = i <= 10
    n = R.randint(1, 100) if small else (100000 if i >= 16 else R.randint(10000, 100000))
    A = 1000 if small else 10**9
    a = [R.randint(1, A) for _ in range(n)]
    if i in (8, 15): a = [R.choice([A, A - 1]) for _ in range(n)]
    S = sum(a)
    if small: k = R.randint(max(1, S // 400), max(1, S // 3)) if i not in (9, 10) else R.choice([S, n])
    else: k = R.choice([1, R.randint(1, max(1, S // 50)), R.randint(1, max(1, S // 10**4))]) if i != 20 else 10**9
    k = min(max(k, 1), 10**9)
    return f"{n} {k}\n{' '.join(map(str, a))}\n"
# ---------- NHIETDO ----------
def mk_nhietdo(R, i):
    if i == 1: return "7\n100 80 60 70 60 75 85\n"
    if i == 2: return "1\n-5\n"
    small = i <= 10
    n = R.randint(5, 1000) if small else (100000 if i >= 15 else R.randint(20000, 100000))
    if i in (3, 11): t = list(range(n))                             # tăng dần (span lớn nhất)
    elif i in (4, 12): t = list(range(n, 0, -1))                    # giảm dần
    elif i in (5, 13): t = [7] * n                                  # bằng nhau (bẫy dấu <=)
    elif i in (6, 14): t = [R.randint(-50, 50) for _ in range(n)]   # nhiều giá trị trùng
    else: t = [R.randint(-10**9, 10**9) for _ in range(n)]
    if i in (15, 16, 17): t = [j // R.randint(1, 3) + R.randint(0, 5) for j in range(n)]   # gần tăng dần có nhiễu → vét cạn TLE
    if i in (18, 19): t = [(j % 40000) * 3 + R.randint(0, 2) for j in range(n)]          # răng cưa răng dài
    if i == 20: t = [(j % 1000) for j in range(n)]                  # răng cưa
    return f"{n}\n{' '.join(map(str, t))}\n"
# ---------- CANBANG ----------
def mk_canbang(R, i):
    if i == 1: return "ABBABA\n"
    if i == 2: return "A\n"
    if i == 3: return "AAAA\n"
    small = i <= 10
    n = R.randint(5, 1000) if small else (10**6 if i >= 16 else R.randint(10**5, 10**6))
    if i in (4, 11): s = 'AB' * (n // 2)
    elif i in (5, 12): s = 'A' * (n // 2) + 'B' * (n - n // 2)
    else:
        p = R.choice([0.5, 0.5, 0.3, 0.7]); s = ''.join('A' if R.random() < p else 'B' for _ in range(n))
    return s + "\n"
# ---------- SANKHAU ----------
def mk_sankhau(R, i):
    if i == 1: return "5\n1 4\n3 5\n4 7\n6 8\n7 9\n"
    if i == 2: return "1\n0 1\n"
    if i == 3: return "4\n1 10\n2 3\n4 5\n6 7\n"                  # bẫy: chọn theo giờ bắt đầu sai
    if i == 4: return "4\n1 3\n2 100\n3 5\n5 6\n"
    small = i <= 10
    n = R.randint(5, 15) if small else (100000 if i >= 16 else R.randint(10000, 100000))
    T = 50 if small else 10**9
    seg = []
    for _ in range(n):
        s = R.randint(0, T - 1); L = R.randint(1, max(1, T // (3 if small else R.choice([10, 1000, 10**6]))))
        seg.append((s, min(T, s + L)))
    if i == 20: seg = [(j, j + 1) for j in range(n)]               # nối tiếp sát nhau → chọn hết
    return f"{n}\n" + "\n".join(f"{s} {e}" for s, e in seg) + "\n"
# ---------- HAIDAU ----------
def mk_haidau(R, i):
    if i == 1: return "6\n5 1 3 9 2 4\n"
    if i == 2: return "1\n8\n"
    if i == 3: return "2\n3 10\n"
    if i == 4: return "5\n0 0 0 0 0\n"
    small = i <= 10
    n = R.randint(5, 20) if small else (10**5 if i >= 15 else R.randint(10**4, 10**5))
    A = 100 if small else 10**9
    if i in (5, 12): a = [R.choice([1, 2]) for _ in range(n)]
    elif i in (6, 13): a = [A if j % 3 == 0 else A // 2 + 1 for j in range(n)]   # bẫy: tham lam chẵn/lẻ sai
    else: a = [R.randint(0, A) for _ in range(n)]
    return f"{n}\n{' '.join(map(str, a))}\n"

run(19, 'DAYSAP', daysap_fast, daysap_slow, mk_daysap)
run(19, 'CATVAI', catvai_fast, catvai_slow, mk_catvai)
run(19, 'NHIETDO', nhietdo_fast, nhietdo_slow, mk_nhietdo)
run(20, 'CANBANG', canbang_fast, canbang_slow, mk_canbang)
run(20, 'SANKHAU', sankhau_fast, sankhau_slow, mk_sankhau)
run(20, 'HAIDAU', haidau_fast, haidau_slow, mk_haidau)
for r in rep: print(*r)
