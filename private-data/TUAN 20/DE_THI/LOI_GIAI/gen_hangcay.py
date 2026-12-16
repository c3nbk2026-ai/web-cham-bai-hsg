# -*- coding: utf-8 -*-
# Sinh test HANGCAY (Tuần 20, Câu 1) – thay cho CANBANG
import os, sys, random, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solutions import hangcay_fast, hangcay_slow
OUT = os.path.expanduser('~/w1920/data'); P = 'HANGCAY'; R = random.Random(20201)
def mk(i):
    if i == 1: return "AAABBABAAA\n"
    if i == 2: return "A\n"                        # không có đoạn cân bằng: 0 0
    if i == 3: return "BBBB\n"
    small = i <= 10
    n = R.randint(5, 1000) if small else (10**6 if i >= 16 else R.randint(10**5, 10**6))
    if i in (4, 11): s = 'AB' * (n // 2)
    elif i in (5, 12): s = 'A' * (n // 2) + 'B' * (n - n // 2)
    elif i in (6, 13): k = n // 3; s = 'A' * k + ''.join(R.choice('AB') for _ in range(n - 2 * k)) + 'A' * k   # đoạn tốt nằm giữa
    elif i in (7, 14, 17): s = ''.join('A' if R.random() < 0.6 else 'B' for _ in range(n))   # lệch: đáp án ngắn hơn n
    elif i == 20: s = 'A' * n                       # không có đoạn nào, n lớn
    else: s = ''.join(R.choice('AB') for _ in range(n))
    return s + "\n"
for i in range(1, 21):
    inp = mk(i); t = time.time(); a = hangcay_fast(inp); tf = time.time() - t
    if i <= 10: assert a.split() == hangcay_slow(inp).split(), i
    for root, c, ext in (('public', inp, 'INP'), ('private', a, 'OUT')):
        d = f'{OUT}/{root}/TUAN 20/DE_THI/TestCases/TEST_{P}/Test{i:02d}'; os.makedirs(d, exist_ok=True)
        open(f'{d}/{P}.{ext}', 'w', newline='\n').write(c.rstrip('\n') + '\n')
    print(i, len(inp), round(tf, 2), a.strip())
sub = {"_ghi_chu": "Cấu hình chấm chuẩn HSG. Subtask 1: test 1-10, Subtask 2: test 11-20.", "diemToiDa": 10,
       "gioiHanThoiGianGiay": 3, "subtasks": [{"ten": "Subtask 1", "tests": "1-10", "diem": 5.0}, {"ten": "Subtask 2", "tests": "11-20", "diem": 5.0}]}
json.dump(sub, open(f'{OUT}/private/TUAN 20/DE_THI/TestCases/TEST_{P}/subtasks.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
