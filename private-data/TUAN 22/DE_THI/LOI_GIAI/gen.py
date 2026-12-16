# Sinh 20 test/bài Đề 22: test 1 = ví dụ; 1–10 Subtask 1 (đối chiếu trâu); 11–20 Subtask 2
import os, sys, random, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solutions import *
OUT = os.path.expanduser('~/w22/data'); W = 22
def write(p, i, inp, out):
    for root, c, ext in (('public', inp, 'INP'), ('private', out, 'OUT')):
        d = f'{OUT}/{root}/TUAN {W}/DE_THI/TestCases/TEST_{p}/Test{i:02d}'; os.makedirs(d, exist_ok=True)
        open(f'{d}/{p}.{ext}', 'w', newline='\n').write(c.rstrip('\n') + '\n')
def run(p, fast, slow, mk, seed):
    R = random.Random(seed)
    for i in range(1, 21):
        inp = mk(R, i); t = time.time(); a = fast(inp); tf = time.time() - t
        if i <= 10: assert a.split() == slow(inp).split(), (p, i)
        write(p, i, inp, a); print(p, i, len(inp), round(tf, 2), a.strip()[:24], flush=True)
    sub = {"_ghi_chu": "Cấu hình chấm chuẩn HSG. Subtask 1: test 1-10, Subtask 2: test 11-20.", "diemToiDa": 10,
           "gioiHanThoiGianGiay": 3, "subtasks": [{"ten": "Subtask 1", "tests": "1-10", "diem": 5.0}, {"ten": "Subtask 2", "tests": "11-20", "diem": 5.0}]}
    json.dump(sub, open(f'{OUT}/private/TUAN {W}/DE_THI/TestCases/TEST_{p}/subtasks.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
def hop_le(R, n):                         # sinh xâu ngoặc đúng độ dài n (chẵn)
    st = []; s = []
    for k in range(n):
        con = n - k
        if st and (len(st) == con or R.random() < 0.5): s.append({'(': ')', '[': ']', '{': '}'}[st.pop()])
        else: c = R.choice('([{'); st.append(c); s.append(c)
    return ''.join(s)
def mk_ng(R, i):
    if i == 1: return "{[()()]}\n"
    if i == 2: return "([)]\n"
    if i == 3: return "((\n"
    if i == 4: return ")(\n"
    n = R.randint(2, 500) * 2 if i <= 10 else (10**6 if i >= 16 else R.randint(10**5, 5 * 10**5) * 2)
    s = list(hop_le(R, n))
    if i % 3 == 0:                        # phá đúng một chỗ -> NO
        k = R.randrange(n); s[k] = R.choice([c for c in '()[]{}' if c != s[k]])
    if i in (13, 19): s = s[:-1] + ['(']   # mở thừa ở cuối
    if i in (14,): s = list('(' * (n // 2) + ')' * (n // 2))
    return ''.join(s) + "\n"
def mk_gn(R, i):
    if i == 1: return "6\n2 7 3 5 4 6\n"
    if i == 2: return "1\n5\n"
    if i == 3: return "5\n5 4 3 2 1\n"
    n = R.randint(5, 1000) if i <= 10 else (2 * 10**5 if i >= 15 else R.randint(5 * 10**4, 2 * 10**5))
    if i in (4, 11): a = list(range(n, 0, -1))           # giảm dần: trâu O(N^2)
    elif i in (5, 12): a = [7] * n                        # bằng nhau: bẫy dấu <
    elif i in (6, 13): a = [R.randint(1, 10) for _ in range(n)]
    elif i in (14, 18): a = sorted((R.randint(-10**9, 10**9 - 1) for _ in range(n - 1)), reverse=True) + [10**9]   # đáp án nằm ở cuối
    elif i in (15, 19): a = [R.randint(-10**9, 0) for _ in range(n // 2)] + sorted((R.randint(1, 10**9) for _ in range(n - n // 2)), reverse=True)   # nửa sau giảm dần
    elif i in (16, 17): a = [n - j + R.randint(0, 3) for j in range(n)]   # gần giảm dần
    else: a = [R.randint(-10**9, 10**9) for _ in range(n)]
    return f"{n}\n" + ' '.join(map(str, a)) + "\n"
def mk_tl(R, i):
    if i == 1: return "2 3\n"
    if i == 2: return "1 100000\n"                        # a = 1: công thức chia cho a-1 sai
    if i == 3: return "5 1\n"
    if i <= 10: return f"{R.randint(2, 10**9)} {R.randint(1, 10**5)}\n"
    if i == 11: return "1 1000000000000000000\n"
    return f"{R.choice([R.randint(2, 10), R.randint(2, 10**9)])} {R.randint(10**6, 10**18)}\n"
def mk_ct(R, i):
    if i == 1: return "4 10\n5 10\n4 40\n6 30\n3 50\n"
    if i == 2: return "1 5\n6 100\n"                      # không vừa
    if i == 3: return "3 6\n2 3\n2 3\n2 3\n"
    n = R.randint(4, 15) if i <= 10 else (100 if i >= 15 else R.randint(50, 100))
    Wc = R.randint(10, 1000) if i <= 10 else (10**4 if i >= 15 else R.randint(2000, 10**4))
    it = []
    for _ in range(n):
        w = R.randint(1, max(1, Wc // R.choice([2, 5, 10]))); v = R.randint(1, 10**6) if i % 2 else w * 10 + R.randint(-5, 5)
        it.append((w, max(1, v)))
    return f"{n} {Wc}\n" + '\n'.join(f"{w} {v}" for w, v in it) + "\n"
def mk_lu(R, i):
    if i == 1: return "3 4\n1 -2 3 4\n2 5 -1 2\n-3 1 6 1\n"
    if i == 2: return "1 1\n-7\n"
    if i == 3: return "1 5\n1 2 3 4 5\n"
    n, m = (R.randint(1, 10), R.randint(1, 10)) if i <= 10 else ((500, 500) if i >= 16 else (R.randint(100, 500), R.randint(100, 500)))
    V = R.choice([10, 10**6]); lo = -V if i % 2 else -V // 4
    return f"{n} {m}\n" + '\n'.join(' '.join(str(R.randint(lo, V)) for _ in range(m)) for _ in range(n)) + "\n"
import sys as _s
CH = _s.argv[1:] or ['NGOAC','GANNHAT','TONGLT','CAITUI','LUOI']
if 'NGOAC' in CH: run('NGOAC', ngoac_fast, ngoac_slow, mk_ng, 221)
if 'GANNHAT' in CH: run('GANNHAT', gannhat_fast, gannhat_slow, mk_gn, 222)
if 'TONGLT' in CH: run('TONGLT', tonglt_fast, tonglt_slow, mk_tl, 223)
if 'CAITUI' in CH: run('CAITUI', caitui_fast, caitui_slow, mk_ct, 224)
if 'LUOI' in CH: run('LUOI', luoi_fast, luoi_slow, mk_lu, 225)
