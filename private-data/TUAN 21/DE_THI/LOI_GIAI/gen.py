# -*- coding: utf-8 -*-
# Sinh 20 test/bài Tuần 21: test 1 = ví dụ; 2–10 subtask 1 (đối chiếu lời giải trâu); 11–20 subtask 2
import os, sys, random, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solutions import *
OUT = os.path.expanduser('~/w21/data'); W = 21
def write(prob, i, inp, out):
    for root, c, ext in (('public', inp, 'INP'), ('private', out, 'OUT')):
        d = f'{OUT}/{root}/TUAN {W}/DE_THI/TestCases/TEST_{prob}/Test{i:02d}'
        os.makedirs(d, exist_ok=True)
        open(f'{d}/{prob}.{ext}', 'w', newline='\n').write(c.rstrip('\n') + '\n')
def run(prob, fast, slow, mk):
    R = random.Random(2100 + len(prob) * 7)
    for i in range(1, 21):
        inp = mk(R, i); t0 = time.time(); a = fast(inp); tf = time.time() - t0
        if i <= 10:
            b = slow(inp); assert a.split() == b.split(), (prob, i, a[:80], b[:80])
        write(prob, i, inp, a); print(prob, i, len(inp), round(tf, 3), a.split()[0][:20])
    sub = {"_ghi_chu": "Cấu hình chấm chuẩn HSG. Subtask 1: test 1-10, Subtask 2: test 11-20.", "diemToiDa": 10,
           "gioiHanThoiGianGiay": 3, "subtasks": [{"ten": "Subtask 1", "tests": "1-10", "diem": 5.0}, {"ten": "Subtask 2", "tests": "11-20", "diem": 5.0}]}
    json.dump(sub, open(f'{OUT}/private/TUAN {W}/DE_THI/TestCases/TEST_{prob}/subtasks.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

def mk_ng(R, i):
    if i == 1: return "3 4 100\n"            # 1+3+9+27 = 40
    if i == 2: return "1 7 5\n"              # a = 1: S = n mod m
    if i == 3: return "10 6 1000\n"          # 111111 mod 1000 = 111
    if i == 4: return "5 1 2\n"              # n = 1
    if i <= 10:
        n = R.randint(10**5, 10**6) if i > 5 else R.randint(1, 1000)
    else:
        n = R.randint(10**17, 10**18) if i > 12 else R.randint(10**9, 10**12)
    m = [10**9, 999999937, 2**29, 10**9 - 1, 720720000, R.randint(2, 10**9)][i % 6]
    kind = i % 4
    if kind == 0: a = m + 1 if m < 10**9 else 10**9 - 3      # a ≡ 1 (mod m) hoặc a lớn
    elif kind == 1: a = R.randrange(3, 10**9, 2)               # a lẻ: a-1 chẵn, không nghịch đảo được khi m chẵn
    else: a = R.randint(2, 10**9)
    if i in (9, 19): a = 1                   # a = 1: công thức (a^n-1)/(a-1) không dùng được
    if i in (10, 20): m = 2                  # m nhỏ
    return f"{a} {n} {m}\n"

def mk_dl(R, i):
    if i == 1: return "8 3\n2 -1 3 -10 4 4 -1 5\n"
    if i == 2: return "1 1\n-5\n"
    if i == 3: return "5 5\n-3 -1 -4 -1 -5\n"                   # toàn âm
    if i == 4: return "6 6\n1 2 3 4 5 6\n"                       # toàn dương, K = N
    if i <= 10:
        n = R.randint(300, 1000); k = R.choice([1, R.randint(2, 10), R.randint(n // 3, n)])
    else:
        n = 200000 if i >= 15 else R.randint(10**5, 2 * 10**5); k = R.choice([R.randint(n // 4, n // 2), R.randint(n // 2, n), R.randint(1000, 5000)])
    V = R.choice([10, 1000, 10**9])
    a = [R.randint(-V, V) for _ in range(n)]
    if i % 3 == 0:                                               # dãy dương dài vượt K: Kadane thường sai
        s = R.randint(0, n // 4); L = min(n - s, k + R.randint(1, max(1, k)))
        for t in range(s, s + L): a[t] = R.randint(V // 2, V)
    if i % 3 == 1 and i > 4: a = [R.randint(-V, V // 3) for _ in range(n)]  # thiên âm
    return f"{n} {k}\n" + " ".join(map(str, a)) + "\n"

def mk_pc(R, i):
    if i == 1: return "4\n9 2 7 8\n6 4 3 7\n5 8 1 8\n7 6 9 4\n"
    if i == 2: return "1\n42\n"
    if i == 3: return "2\n5 5\n5 5\n"
    n = R.randint(3, 8) if i <= 10 else (12 if i >= 15 else R.randint(10, 11))
    lo, hi = R.choice([(1, 1000), (1, 20), (1, 10**6), (500, 1000), (0, 100)])
    c = [[R.randint(lo, hi) for _ in range(n)] for _ in range(n)]
    return f"{n}\n" + "\n".join(" ".join(map(str, r)) for r in c) + "\n"

run('NHANGIONG', nhangiong_fast, nhangiong_slow, mk_ng)
run('DOANLON', doanlon_fast, doanlon_slow, mk_dl)
run('PHANCONG', phancong_fast, phancong_slow, mk_pc)
