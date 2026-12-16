# Sinh 20 test/bài Đề 24: test 1 = ví dụ; 1–10 Subtask 1 (đối chiếu trâu); 11–20 Subtask 2
import os, sys, random, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solutions import *
OUT = os.path.expanduser('~/w24/data'); W = 24
def write(p, i, inp, out):
    for root, c, ext in (('public', inp, 'INP'), ('private', out, 'OUT')):
        d = f'{OUT}/{root}/TUAN {W}/DE_THI/TestCases/TEST_{p}/Test{i:02d}'; os.makedirs(d, exist_ok=True)
        open(f'{d}/{p}.{ext}', 'w', newline='\n').write(c.rstrip('\n') + '\n')
def run(p, fast, slow, mk, seed, chk=10):
    R = random.Random(seed)
    for i in range(1, 21):
        inp = mk(R, i); t = time.time(); a = fast(inp); tf = time.time() - t
        if i <= chk: assert a.split() == slow(inp).split(), (p, i)
        write(p, i, inp, a); print(p, i, len(inp), round(tf, 2), a.strip()[:24], flush=True)
    sub = {"_ghi_chu": "Cấu hình chấm chuẩn HSG. Subtask 1: test 1-10, Subtask 2: test 11-20.", "diemToiDa": 10,
           "gioiHanThoiGianGiay": 3, "subtasks": [{"ten": "Subtask 1", "tests": "1-10", "diem": 5.0}, {"ten": "Subtask 2", "tests": "11-20", "diem": 5.0}]}
    json.dump(sub, open(f'{OUT}/private/TUAN {W}/DE_THI/TestCases/TEST_{p}/subtasks.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
def mk_ch(R, i):
    if i == 1: return "6 3\n1 2 3 4 5 6\n"
    if i == 2: return "5 1\n7 7 7 7 7\n"                  # K = 1: mọi cặp
    if i == 3: return "6 4\n2 6 10 0 4 8\n"               # dư 0 và dư K/2
    n = R.randint(5, 2000) if i <= 10 else (2 * 10**5 if i >= 14 else R.randint(5 * 10**4, 2 * 10**5))
    k = R.choice([2, 10, 1000, R.randint(2, 10**9)]) if i not in (4, 11) else 10**9
    if i in (5, 12): a = [k * R.randint(0, 10) for _ in range(n)]        # toàn dư 0 -> đáp án ~ N^2/2
    elif i in (6, 13): k = 2 * R.randint(1, 1000); a = [k // 2 + k * R.randint(0, 1000) for _ in range(n)]
    else: a = [R.randint(0, 10**9) for _ in range(n)]
    return f"{n} {k}\n" + ' '.join(map(str, a)) + "\n"
def mk_tn(R, i):
    if i == 1: return "3 4\n1 2 3 4\n5 0 1 2\n3 6 2 1\n"
    if i == 2: return "2 2\n0 0\n0 0\n"
    if i == 3: return "1 5\n3 1 4 1 5\n"
    if i == 4: return "4 1\n2\n7\n1\n8\n"
    if i <= 10: n, m = R.randint(2, 100), R.randint(2, 100)
    else:
        n = R.choice([1, 2, 10, 100, 1000, 3000, 10**5]) if i < 16 else R.choice([1000, 500, 2000])
        m = max(1, min(10**6 // n, 10**6)); 
        if i >= 16: m = 10**6 // n
    V = R.choice([1, 9, 10**6])
    return f"{n} {m}\n" + '\n'.join(' '.join(str(R.randint(0, V)) for _ in range(m)) for _ in range(n)) + "\n"
def mk_tq(R, i):
    if i == 1: return "4\n0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0\n"
    if i == 2: return "1\n0\n"
    if i == 3: return "2\n0 5\n7 0\n"
    n = R.randint(4, 8) if i <= 10 else (12 if i >= 15 else R.randint(9, 11))
    V = R.choice([10, 1000, 10**6]); C = [[0 if a == b else R.randint(1, V) for b in range(n)] for a in range(n)]
    if i % 3 == 0:                                       # đối xứng
        for a in range(n):
            for b in range(a): C[a][b] = C[b][a]
    return f"{n}\n" + '\n'.join(' '.join(map(str, r)) for r in C) + "\n"
CH = sys.argv[1:] or ['CHIAHET', 'TUOINUOC', 'THAMQUAN']
if 'CHIAHET' in CH: run('CHIAHET', chiahet_fast, chiahet_slow, mk_ch, 241)
if 'TUOINUOC' in CH: run('TUOINUOC', tuoinuoc_fast, tuoinuoc_slow, mk_tn, 242)
if 'THAMQUAN' in CH: run('THAMQUAN', thamquan_fast, thamquan_slow, mk_tq, 243)
