# -*- coding: utf-8 -*-
# Sinh gợi ý 3 bậc (buổi 8, 16, 23, 24) và Sổ tay lộ trình Nâng cao lớp 11
import os, sys, importlib.util
sys.path.insert(0, os.path.expanduser('~/w21'))
src = open(os.path.expanduser('~/w21/sotay2.py'), encoding='utf-8').read()
exec(src[:src.index('def so_tay')])
def load(f):
    sp = importlib.util.spec_from_file_location(f, os.path.expanduser(f'~/nc/{f}.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
PB = load('q1').P + load('q2').P + load('q3').P
C = {}
for f in ('nnd1', 'nnd2', 'nnd3'): C.update(load(f).C)
G = load('gnc').G
O = os.path.expanduser('~/nc/out')
def hop2(d, text, fill='F2F2F2', size=10.5):
    t = d.add_table(rows=1, cols=1); borders(t, 'BFBFBF'); widths(t, [17.4])
    cell(t.cell(0, 0), text, mono=True, size=size); shade(t.cell(0, 0)._tc, fill); para(d, '', after=0)
def dau_trang(d, a, b, c):
    para(d, "BỘ TÀI LIỆU HỌC TẬP MÔN TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=11.5)
    para(d, a, bold=True, align='c', size=17, before=6, after=0, color=XANH)
    para(d, b, bold=True, align='c', size=12.5, after=2)
    para(d, c, italic=True, align='c', size=11.5, after=6)
def goi_y(w, tieu_de, ten_file, kt=False):
    d = base(); ds = [p for p in PB if p['w'] == w and (bool(p.get('kt')) == kt or p.get('de_luyen'))]
    dau_trang(d, "GỢI Ý TỰ GIẢI 3 BẬC – NÂNG CAO (LỚP 11)", tieu_de, "Chỉ mở sau khi đã làm xong đề hoặc tự nghĩ ít nhất 15 phút – đọc từng bậc rồi quay lại tự làm")
    hop(d, "Bậc 1 giúp hiểu đúng đề và nhận ra dạng bài. Bậc 2 cho ý tưởng thuật toán và lý do nó đủ nhanh cho Subtask 2. Bậc 3 là code chính (đọc/ghi tệp). Nếu phải mở bậc 3, hôm sau hãy tự gõ lại cả bài không nhìn gợi ý và nộp lại.", mono=False, fill='FFF2CC', size=12)
    for k, p in enumerate(ds, 1):
        b1, b2, b3 = G[p['ma']]
        muc(d, f"BÀI {k}: {p['ten'].upper()} ({p['ma']})")
        for nhan, nd, mau in (("Bậc 1 – Hiểu đề:", b1, 'E2EFDA'), ("Bậc 2 – Ý tưởng:", b2, 'DDEBF7')):
            t = d.add_table(rows=1, cols=1); borders(t, 'BFBFBF'); widths(t, [17.4]); khong_tach(t.rows[0])
            c = t.cell(0, 0); c.text = ''; pp = c.paragraphs[0]; r = pp.add_run(nhan + ' '); r.bold = True; pp.add_run(nd)
            for rr in pp.runs: rr.font.size = Pt(12)
            shade(c._tc, mau); para(d, '', after=0)
        para(d, "Bậc 3 – Phần code chính:", bold=True, keep=True, after=1)
        hop2(d, b3, fill='FCE4D6')
    d.save(f'{O}/{ten_file}.docx')
def so_tay():
    d = base()
    dau_trang(d, "SỔ TAY LỘ TRÌNH TỰ HỌC – NÂNG CAO", "LẬP TRÌNH PYTHON LỚP 11 – 24 BUỔI – 3 GIAI ĐOẠN", "Đọc trước khi bắt đầu buổi 1 – dùng kèm thẻ Nâng cao · Lớp 11 trên web")
    hop(d, "Mục tiêu: làm bài như thi thật (đọc/ghi tệp, chấm theo subtask), nắm các kỹ thuật Dạng 2 và tiếp cận Dạng 3 (quy hoạch động, BFS, chia để trị) của đề thi học sinh giỏi. Học xong gói này, em đủ nền tảng để vào phần Luyện đề của đội tuyển.", mono=False, fill='FFF2CC', size=12)
    muc(d, "1. BA GIAI ĐOẠN CỦA LỘ TRÌNH")
    bang(d, [["Giai đoạn", "Buổi", "Nội dung", "Mốc kiểm tra"],
             ["1. Làm bài như thi thật", "1 – 8", "Đọc/ghi tệp, độ phức tạp, cộng dồn, số học nâng cao, sắp xếp nhiều tiêu chí, xâu, mảng 2 chiều, đệ quy, tìm kiếm nhị phân", "Sau buổi 8: Đề kiểm tra Giai đoạn 1 (3 bài, 120 phút) – đạt từ 18/30"],
             ["2. Kỹ thuật Dạng 2", "9 – 16", "Hai con trỏ, chặt nhị phân theo đáp án, tham lam, ngăn xếp, deque, mảng hiệu, quay lui – nhánh cận, heap", "Sau buổi 16: Đề kiểm tra Giai đoạn 2 (3 bài, 120 phút) – đạt từ 18/30"],
             ["3. Tiếp cận Dạng 3", "17 – 24", "Quy hoạch động (dãy, cái túi, xâu, lưới), BFS trên lưới, chia để trị (buổi 17 – 20); 4 đề luyện tổng hợp (buổi 21 – 24)", "Mỗi đề luyện 135 phút – đạt từ 20/30"]],
         [3.4, 1.5, 7.5, 5.0])
    para(d, "Trên web: chọn thẻ Nâng cao · Lớp 11 → Luyện code để xem các buổi chia theo 3 giai đoạn; mỗi buổi có nút Đọc tài liệu và Chấm code. Buổi n tương ứng với TUAN n.", italic=True)
    muc(d, "2. KHUÔN BÀI LÀM BẮT BUỘC")
    hop2(d, "data = open('TENBAI.INP').read().split()   # đọc toàn bộ tệp một lần\n# ... lấy dữ liệu theo thứ tự, xử lý ...\nwith open('TENBAI.OUT', 'w') as f:\n    print(kq, file=f)                       # tên tệp viết HOA, đúng tên bài")
    gach(d, ["Không dùng input()/print() trực tiếp: web chỉ đọc kết quả trong tệp .OUT.",
             "Nhiều dòng kết quả: gom vào danh sách rồi ghi một lần bằng '\\n'.join(...).",
             "Mỗi bài có 10 test, giới hạn 3 giây/test: test 1–5 là Subtask 1 (dữ liệu nhỏ), test 6–10 là Subtask 2 (dữ liệu lớn)."], dau='▸')
    muc(d, "3. HỌC MỘT BUỔI NHƯ THẾ NÀO")
    gach(d, [("Bước 1 (30 phút):", "đọc mục Kiến thức cần nhớ, tự gõ lại code mẫu và chạy thử."),
             ("Bước 2 (90 phút):", "làm 3 bài. Viết lời giải đơn giản cho Subtask 1 trước, nộp lấy điểm, rồi mới tối ưu cho Subtask 2."),
             ("Bước 3:", "chưa đạt 10/10 thì đọc mục Định hướng và Lỗi hay gặp; tự sinh test nhỏ và so với lời giải trâu (buổi 2)."),
             ("Bước 4:", "ghi vở lỗi; đầu buổi sau đọc lại 5 phút.")], dau='▸')
    muc(d, "4. ƯỚC LƯỢNG THỜI GIAN CHẠY")
    bang(d, [["Giới hạn N", "Độ phức tạp chấp nhận được", "Kỹ thuật thường dùng"],
             ["N ≤ 10 – 20", "O(2^N), O(N!)", "Quay lui, vét cạn tập con, nhánh cận"],
             ["N ≤ 1000", "O(N²)", "QHĐ hai chiều, hai vòng lặp"],
             ["N ≤ 10^5 – 10^6", "O(N), O(N log N)", "Sắp xếp, hai con trỏ, ngăn xếp, deque, chặt nhị phân, cộng dồn"],
             ["N ≤ 10^12 – 10^18", "O(√N), O(log N)", "Công thức, bao hàm – loại trừ, lũy thừa nhanh, chia khối"]],
         [3.6, 5.6, 8.2])
    muc(d, "5. BẢNG THEO DÕI TIẾN ĐỘ")
    rows = [["Buổi", "Chủ đề", "Bài 1", "Bài 2", "Bài 3", "Ngày xong"]]
    for w in range(1, 25):
        rows.append([str(w), C[w]['ten'].capitalize(), "/10", "/10", "/10", ""])
        if w in (8, 16): rows.append(["KT", f"Đề kiểm tra Giai đoạn {w // 8} (3 bài)", "/10", "/10", "/10", ""])
    bang(d, rows, [1.3, 7.4, 1.6, 1.6, 1.6, 3.9], size=10.5)
    para(d, "Tài liệu tự học môn Tin học năm học 2026-2027 – Tổ Tin học, Trường THCS&THPT Nguyễn Bỉnh Khiêm.", italic=True, align='c', size=11, before=6)
    d.save(f'{O}/hs-nc-so-tay-lo-trinh-lop-11.docx')
so_tay()
goi_y(8, "ĐỀ KIỂM TRA GIAI ĐOẠN 1 (SAU BUỔI 8)", 'hs-nc-goi-y-tu-giai-de-kiem-tra-gd1', kt=True)
goi_y(16, "ĐỀ KIỂM TRA GIAI ĐOẠN 2 (SAU BUỔI 16)", 'hs-nc-goi-y-tu-giai-de-kiem-tra-gd2', kt=True)
for w in range(21, 25):
    goi_y(w, f"ĐỀ LUYỆN TỔNG HỢP SỐ {w - 20} (BUỔI {w})", f'hs-nc-goi-y-tu-giai-de-tuan-{w}')
print('ok')
