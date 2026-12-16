# -*- coding: utf-8 -*-
# Sinh tài liệu "hs-nc-huong-dan-tu-hoc-tuan-n" (Nâng cao lớp 11) – đọc/ghi tệp, chấm theo subtask
import os, sys, importlib.util
sys.path.insert(0, os.path.expanduser('~/w21'))
src = open(os.path.expanduser('~/w21/sotay2.py'), encoding='utf-8').read()
exec(src[:src.index('def so_tay')])
def load(f):
    sp = importlib.util.spec_from_file_location(f, os.path.expanduser(f'~/nc/{f}.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
C = {}; KT = {}; PB = []
for k in ('1', '2', '3'):
    if os.path.exists(os.path.expanduser(f'~/nc/nnd{k}.py')):
        m = load('nnd' + k); C.update(m.C); KT.update(getattr(m, 'KT', {}))
    if os.path.exists(os.path.expanduser(f'~/nc/q{k}.py')): PB += load('q' + k).P
BT = os.path.expanduser('~/nc/bt')
GD = lambda w: 1 if w <= 8 else 2 if w <= 16 else 3
TEN_GD = {1: 'Làm bài như thi thật', 2: 'Kỹ thuật Dạng 2', 3: 'Tiếp cận Dạng 3'}
def hop2(d, text, fill='F2F2F2', size=10.5):
    t = d.add_table(rows=1, cols=1); borders(t, 'BFBFBF'); widths(t, [17.4])
    cell(t.cell(0, 0), text, mono=True, size=size); shade(t.cell(0, 0)._tc, fill); para(d, '', after=0)
def dong(d, nhan, noi_dung, keep=False):
    p = para(d, '', keep=keep)
    if nhan: r = p.add_run(nhan + ' '); r.bold = True
    p.add_run(noi_dung); return p
def vidu(d, w, ma):
    inp = open(f'{BT}/{w}/TEST_{ma}/Test01/{ma}.INP', encoding='utf-8').read().rstrip('\n')
    out = open(f'{BT}/{w}/TEST_{ma}/Test01/{ma}.OUT', encoding='utf-8').read().rstrip('\n')
    t = d.add_table(rows=2, cols=2); borders(t); widths(t, [8.7, 8.7])
    for j, h in enumerate((f"{ma}.INP", f"{ma}.OUT")):
        cell(t.cell(0, j), h, bold=True, align='c', size=11.5); shade(t.cell(0, j)._tc, 'D9E2F3')
    cell(t.cell(1, 0), inp, mono=True, size=11); cell(t.cell(1, 1), out, mono=True, size=11)
    for r in t.rows: khong_tach(r)
    para(d, '', after=0)
def khung(ma):
    return (f"data = open('{ma}.INP').read().split()\n"
            "# 1) lấy các giá trị theo đúng thứ tự trong mục Dữ liệu vào\n"
            "# 2) xử lý – chọn cách làm đủ nhanh cho Subtask 2\n"
            f"with open('{ma}.OUT', 'w') as f:\n"
            "    print(kq, file=f)          # in đúng định dạng mục Kết quả")
def bai(d, k, b, w, goi_y=True):
    para(d, f"▌Bài {k}: {b['ten'].upper()} – {b['ma']}.PY", bold=True, size=13, before=8, after=2, color=XANH, keep=True, align='l')
    dong(d, "", b['de']); dong(d, "Dữ liệu vào (tệp " + b['ma'] + ".INP):", b['vao']); dong(d, "Kết quả (tệp " + b['ma'] + ".OUT):", b['ra'])
    dong(d, "Chấm điểm:", b['st'] + " Giới hạn thời gian: 3 giây/test.", keep=True)
    para(d, "Ví dụ:", bold=True, keep=True, after=1)
    vidu(d, w, b['ma'])
    if goi_y and C[w]['huong'].get(b['ma']):
        dong(d, "Định hướng:", C[w]['huong'][b['ma']])
def nop(d, w, ds):
    muc(d, "NỘP BÀI VÀ TỰ KIỂM TRA TRÊN WEB")
    gach(d, [("Bước 1:", f"chọn thẻ Nâng cao → Luyện code → thẻ Buổi {w} → Chấm code, rồi chọn bài ({', '.join('TEST_' + b['ma'] for b in ds)})."),
             ("Bước 2:", "dán code (đọc tệp .INP, ghi tệp .OUT) rồi chấm. Mỗi bài 10 test: test 1–5 là Subtask 1, test 6–10 là Subtask 2 với dữ liệu lớn nhất."),
             ("Bước 3:", "Subtask 2 bị QUÁ THỜI GIAN thì ước lượng lại số phép tính; SAI thì tự sinh test nhỏ và so với lời giải trâu (buổi 2)."),
             ("Bước 4:", "ghi lỗi vào vở; hôm sau tự gõ lại bài khó nhất không nhìn tài liệu.")], dau='▸')
def tai_lieu(w, c=None, kt_rieng=False):
    c = c or C[w]; d = base(); g = GD(w)
    # Buổi học: chỉ các bài thường; đề kiểm tra (kt) in thành tài liệu riêng; đề luyện: cả 3 bài
    ds = [p for p in PB if p['w'] == w and (bool(p.get('kt')) == kt_rieng or p.get('de_luyen'))]
    para(d, "BỘ TÀI LIỆU HỌC TẬP MÔN TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=11.5)
    para(d, "ĐỀ KIỂM TRA – NÂNG CAO (LỚP 11)" if kt_rieng else ("ĐỀ LUYỆN TỔNG HỢP – NÂNG CAO (LỚP 11)" if w >= 21 else "HƯỚNG DẪN TỰ HỌC – NÂNG CAO (LỚP 11)"), bold=True, align='c', size=17, before=6, after=0, color=XANH)
    para(d, f"Giai đoạn {g} ({TEN_GD[g]}) – " + (c['ten'] + f" (SAU BUỔI {w})" if kt_rieng else f"BUỔI {w}: {c['ten']}"), bold=True, align='c', size=13, after=2)
    para(d, "Đọc dữ liệu từ tệp TENBAI.INP, ghi kết quả ra tệp TENBAI.OUT – chấm theo subtask như thi thật", italic=True, align='c', size=11.5, after=6)
    hop(d, c['mo'], mono=False, fill='FFF2CC', size=12)
    if c.get('kt'):
        muc(d, "CÁCH LÀM BÀI"); gach(d, c['mt'])
        for td, nd, code in c['lt']:
            para(d, td, bold=True, color=XANH, keep=True, before=4, align='l'); para(d, nd)
        muc(d, f"ĐỀ BÀI ({c.get('phut', 120)} PHÚT)")
        for k, b in enumerate(ds, 1): bai(d, k, b, w, goi_y=False)
        muc(d, "LỖI HAY GẶP KHI THI"); gach(d, c['loi'])
        nop(d, w, ds); return d
    muc(d, "1. MỤC TIÊU BUỔI HỌC"); gach(d, c['mt'])
    muc(d, "2. KIẾN THỨC CẦN NHỚ")
    for k, (td, nd, code) in enumerate(c['lt'], 1):
        para(d, f"2.{k}. {td}", bold=True, color=XANH, keep=True, before=4, align='l')
        para(d, nd, keep=bool(code))
        if code: hop2(d, code)
    muc(d, "3. BÀI TẬP TỰ LUYỆN")
    para(d, "Mọi bài dùng chung khung đọc/ghi tệp dưới đây (thay TENBAI bằng tên bài):", keep=True, after=1)
    hop2(d, khung('TENBAI'))
    for k, b in enumerate(ds, 1): bai(d, k, b, w)
    muc(d, "4. LỖI HAY GẶP"); gach(d, c['loi'])
    nop(d, w, ds)
    return d
o = os.path.expanduser('~/nc/out'); os.makedirs(o, exist_ok=True)
ws = [int(x) for x in sys.argv[1:]] or sorted(C)
for w in ws:
    tai_lieu(w).save(f'{o}/hs-nc-huong-dan-tu-hoc-tuan-{w}.docx')
    if w in KT: tai_lieu(w, KT[w], kt_rieng=True).save(f'{o}/hs-nc-de-kiem-tra-gd{GD(w)}.docx')
print('ok', ws)
