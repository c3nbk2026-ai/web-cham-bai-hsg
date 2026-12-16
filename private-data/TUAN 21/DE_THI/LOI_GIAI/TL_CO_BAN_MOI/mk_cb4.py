# -*- coding: utf-8 -*-
# Sinh: Sổ tay lộ trình tự học lớp Cơ bản + gợi ý 3 bậc cho đề giữa chặng và 4 đề luyện Dạng 1
import os, sys, importlib.util
sys.path.insert(0, os.path.expanduser('~/w21'))
src = open(os.path.expanduser('~/w21/sotay2.py'), encoding='utf-8').read()
exec(src[:src.index('def so_tay')])
def load(f):
    sp = importlib.util.spec_from_file_location(f, os.path.expanduser(f'~/cb2/{f}.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
PB = sum((load(f).P for f in ('p1', 'p2', 'p3', 'p4', 'p5', 'p6')), [])
G = dict(load('g3').G, **load('g4').G)
C = {}
for f in ('cnd1', 'cnd2', 'cnd3', 'cnd4'): C.update(load(f).C)
O = os.path.expanduser('~/cb2/out')
def hop2(d, text, fill='F2F2F2', size=10.5):
    t = d.add_table(rows=1, cols=1); borders(t, 'BFBFBF'); widths(t, [17.4])
    cell(t.cell(0, 0), text, mono=True, size=size); shade(t.cell(0, 0)._tc, fill); para(d, '', after=0)
def dau_trang(d, a, b, c):
    para(d, "BỘ TÀI LIỆU HỌC TẬP MÔN TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=11.5)
    para(d, a, bold=True, align='c', size=17, before=6, after=0, color=XANH)
    para(d, b, bold=True, align='c', size=12.5, after=2)
    para(d, c, italic=True, align='c', size=11.5, after=6)

def goi_y(ten_file, tieu_de, ds):
    d = base()
    dau_trang(d, "GỢI Ý TỰ GIẢI 3 BẬC – LỚP CƠ BẢN", tieu_de, "Chỉ mở khi đã tự nghĩ ít nhất 15 phút – mở từng bậc, đọc xong một bậc thì quay lại tự làm")
    hop(d, "Bậc 1 giúp hiểu đúng đề và nhận ra dạng bài. Bậc 2 cho ý tưởng thuật toán và lý do nó đủ nhanh. Bậc 3 là phần code chính. Nếu phải mở bậc 3, hôm sau hãy tự gõ lại cả bài không nhìn gợi ý và nộp lại.", mono=False, fill='FFF2CC', size=12)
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
    dau_trang(d, "SỔ TAY LỘ TRÌNH TỰ HỌC – LỚP CƠ BẢN", "LẬP TRÌNH PYTHON LỚP 10 – 24 BUỔI – 3 GIAI ĐOẠN", "Đọc trước khi bắt đầu buổi 1 – dùng kèm trang Tự học và Chấm Code (chế độ Cơ Bản)")
    hop(d, "Mục tiêu: nắm vững lập trình cơ bản theo SGK Tin học 10 và giải được các bài số học kiểu câu 1 đề thi học sinh giỏi. Em tự học theo tài liệu từng buổi, nộp bài trên web để được chấm ngay, và dùng gợi ý khi bị bí.", mono=False, fill='FFF2CC', size=12)
    muc(d, "1. BA GIAI ĐOẠN CỦA LỘ TRÌNH")
    bang(d, [["Giai đoạn", "Buổi", "Nội dung", "Mốc kiểm tra"],
             ["1. Nền tảng lập trình", "1 – 8", "Vào/ra, rẽ nhánh, for, while và chữ số, ước – nguyên tố, ƯCLN, danh sách, xâu (SGK bài 17 – 29)", "Buổi 8: Đề kiểm tra Giai đoạn 1 (4 bài, 90 phút) – đạt từ 5 điểm"],
             ["2. Số học và thuật toán cơ bản", "9 – 16", "Hàm và gỡ lỗi, sắp xếp – tham lam, sàng, phân tích thừa số, lũy thừa lấy dư, dict/set, cộng dồn, nhị phân – hai con trỏ", "Buổi 16: Đề kiểm tra Giai đoạn 2 (4 bài, 90 phút) – đạt từ 5 điểm"],
             ["3. Chuyên đề và luyện đề Dạng 1", "17 – 24", "Chính phương – Fibonacci – bao hàm loại trừ, đề tổng hợp Dạng 1 (buổi 18), hệ cơ số và số lớn dạng xâu, ngày tháng; 4 đề luyện Dạng 1 không gợi ý (buổi 21 – 24)", "Mỗi đề luyện đạt từ 7/10"]],
         [3.4, 1.5, 7.5, 5.0])
    para(d, "Trên trang Tự học, tài liệu của mỗi buổi ghi rõ giai đoạn; trên trang Chấm Code, danh sách tuần được chia theo 3 giai đoạn. Buổi n tương ứng với TUAN n.", italic=True)
    muc(d, "2. HỌC MỘT BUỔI NHƯ THẾ NÀO (KHOẢNG 2 – 3 GIỜ)")
    gach(d, [("Bước 1 – Đọc mục tiêu và kiến thức (30 phút):", "tự gõ lại từng đoạn code mẫu vào máy và chạy thử, đừng chỉ đọc."),
             ("Bước 2 – Làm bài (60 – 90 phút):", "đọc kỹ đề, làm ví dụ bằng tay, rồi viết code từ khung gợi ý. Làm bài 1 xong mới sang bài 2."),
             ("Bước 3 – Nộp trên web:", "Chấm Code → chế độ Cơ Bản → TUAN n → Loại bài 'Tự học' → chọn bài → dán code → Chạy Code."),
             ("Bước 4 – Sửa đến 10/10:", "xem mục 4 để biết cách xử lý từng loại kết quả."),
             ("Bước 5 – Ghi vở lỗi:", "lỗi gì, vì sao sai, lần sau tránh thế nào. Đầu buổi sau đọc lại vở lỗi 5 phút.")], dau='▸')
    muc(d, "3. KHI BỊ BÍ – THỨ TỰ TÌM TRỢ GIÚP")
    gach(d, ["Tự nghĩ ít nhất 15 phút: làm ví dụ bằng tay, thử với dữ liệu nhỏ hơn.",
             "Đọc lại mục Kiến thức cần nhớ và Lỗi hay gặp của buổi đó; ở các đề không có gợi ý, mở file Gợi ý tự giải 3 bậc (tab Gợi ý trên trang Tự học), mở từng bậc một.",
             "Hỏi Trợ giảng AI ngay trên tài liệu: hỏi gợi ý hoặc nhờ giải thích lỗi, không xin code đáp án.",
             "Vẫn chưa được: ghi câu hỏi vào vở, hỏi bạn trong nhóm hoặc thầy cô vào buổi gặp."], dau='▸')
    muc(d, "4. ĐỌC KẾT QUẢ CHẤM")
    bang(d, [["Kết quả", "Ý nghĩa", "Cách xử lý"],
             ["ĐÚNG", "Kết quả khớp đáp án", "Làm tiếp test khác"],
             ["SAI", "Chạy xong nhưng kết quả khác", "So với kết quả mẫu web hiện ra; thử lại trường hợp đặc biệt (0, 1, số bằng nhau, không có kết quả)"],
             ["LỖI CHẠY CODE", "Chương trình dừng giữa chừng", "Đọc dòng báo lỗi: thường do nhập sai số lượng, chia cho 0, chỉ số vượt quá danh sách"],
             ["QUÁ THỜI GIAN", "Đúng hướng nhưng quá chậm", "Ước lượng số phép tính (mục 5), tìm cách nhanh hơn: duyệt đến căn, sàng, công thức, cộng dồn"]],
         [3.3, 5.0, 9.1])
    muc(d, "5. ƯỚC LƯỢNG THỜI GIAN CHẠY")
    para(d, "Python trên web chạy khoảng vài triệu phép tính mỗi giây. Trước khi viết code, nhìn giới hạn lớn nhất trong đề để chọn cách làm:")
    bang(d, [["Giới hạn lớn nhất", "Cách làm phù hợp", "Ví dụ đã học"],
             ["N ≤ 10^3", "Duyệt mọi cặp (2 vòng lặp lồng nhau)", "Chênh lệch nhỏ nhất – cách thử"],
             ["N ≤ 10^5 – 10^6", "Một vòng lặp, sắp xếp, sàng, cộng dồn, dict", "Sàng, tổng đoạn, đếm cặp bằng dict"],
             ["N ≤ 10^12", "Duyệt đến căn bậc hai của N", "Kiểm tra nguyên tố, đếm ước, phân tích thừa số"],
             ["N ≤ 10^18", "Công thức hoặc số bước rất ít", "Đếm bội, isqrt, pow(a, b, m), bao hàm – loại trừ"]],
         [3.6, 7.0, 6.8])
    muc(d, "6. MẪU NHẬP DỮ LIỆU HAY DÙNG")
    hop2(d, 'n = int(input())                          # một số\na, b = map(int, input().split())          # nhiều số trên một dòng\na = list(map(int, input().split()))       # dãy số trên một dòng\ns = input()                               # cả dòng xâu (giữ dấu cách)\nimport sys\ndata = sys.stdin.read().split()           # đọc tất cả một lần khi dữ liệu rất nhiều dòng')
    muc(d, "7. LỊCH GỢI Ý VÀ CÁCH TỰ ĐÁNH GIÁ")
    gach(d, [("Nhịp học:", "1 – 2 buổi mỗi tuần; mỗi giai đoạn 8 buổi, khoảng 6 – 8 tuần."),
             ("Buổi 8 và buổi 16:", "làm Đề kiểm tra Giai đoạn 1 (TUAN 8) và Đề kiểm tra Giai đoạn 2 (TUAN 16), mỗi đề 4 bài, 90 phút. Dưới 5 điểm: học lại buổi yếu nhất rồi làm lại trước khi sang giai đoạn sau."),
             ("Buổi 18:", "đề tổng hợp Dạng 1 – đánh dấu những chủ đề còn sai để ôn lại trước các đề luyện."),
             ("Buổi 21 – 24:", "làm như thi thật 90 phút, không xem tài liệu; chấm xong mới mở gợi ý 3 bậc. Đạt từ 7/10 cả 4 đề là sẵn sàng học tiếp phần Nâng cao (đọc/ghi tệp) ở lớp 11.")], dau='▸')
    muc(d, "8. BẢNG THEO DÕI TIẾN ĐỘ")
    rows = [["Buổi", "Chủ đề", "Bài 1", "Bài 2", "Bài 3", "Ngày xong"]]
    for w in range(1, 25):
        ten = C[w]['ten'].capitalize() if w in C else f"Đề luyện Dạng 1 số {w - 20}"
        rows.append([str(w), ten, "/10", "/10", "/10", ""])
        if w in (8, 16): rows.append(["KT", f"Đề kiểm tra Giai đoạn {w // 8} (4 bài)", "", "", "", "Điểm:      /10"])
    bang(d, rows, [1.3, 7.4, 1.6, 1.6, 1.6, 3.9], size=10.5)
    para(d, "Tài liệu tự học môn Tin học năm học 2026-2027 – Tổ Tin học, Trường THCS&THPT Nguyễn Bỉnh Khiêm.", italic=True, align='c', size=11, before=6)
    d.save(f'{O}/hs-hs-so-tay-lo-trinh-co-ban.docx')

so_tay()
goi_y('hs-hs-goi-y-tu-giai-de-kiem-tra-gd1', "ĐỀ KIỂM TRA GIAI ĐOẠN 1 (BUỔI 8)", [p for p in PB if p.get('kt')])
goi_y('hs-hs-goi-y-tu-giai-de-kiem-tra-gd2', "ĐỀ KIỂM TRA GIAI ĐOẠN 2 (BUỔI 16)", [p for p in PB if p.get('kt2')])
for w in range(21, 25):
    goi_y(f'hs-hs-goi-y-tu-giai-de-tuan-{w}', f"BUỔI {w}: ĐỀ LUYỆN DẠNG 1 – SỐ {w - 20}", [p for p in PB if p['w'] == w and p.get('de1')])
print('ok')
