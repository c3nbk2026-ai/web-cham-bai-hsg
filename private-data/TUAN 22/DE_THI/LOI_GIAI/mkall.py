# Sinh đề + đáp án docx cho Đề 22, 23 (nguồn ~/w22) và 24 (nguồn ~/w24)
import os, sys, importlib.util
src = open(os.path.expanduser('~/w22/make_docx.py'), encoding='utf-8').read()
src = src[:src.index('os.makedirs(f"{B}/out"')]
src = src.replace('from problems import W, HD', '').replace('            from problems import BIENTHE\n', '')
src = src.replace('Thời gian: 150 phút (không kể phát đề)', 'Thời gian: {TG[w]} phút (không kể phát đề)').replace('cell_text(t.cell(0, 1), "KỲ THI', 'cell_text(t.cell(0, 1), f"KỲ THI')
src = src.replace('"Lưu ý: Dữ liệu đọc từ tệp .INP, kết quả ghi ra tệp .OUT (tên tệp viết HOA). Tổng điểm toàn bài 20,0 điểm. Cả 5 câu đều là bài khuôn mẫu Dạng 3; thí sinh nên làm chắc Subtask 1 của mọi câu trước, sau đó tối ưu từng câu."',
                  '"Lưu ý: Dữ liệu đọc từ tệp .INP, kết quả ghi ra tệp .OUT (tên tệp viết HOA). Tổng điểm toàn bài 20,0 điểm. " + LUU_Y[w]')
assert '{TG[w]}' in src and 'LUU_Y[w]' in src
TG = {22: 135, 23: 90, 24: 135}
LUU_Y = {22: "Thí sinh nên làm chắc Subtask 1 của cả 3 câu trước, sau đó tối ưu từng câu.",
         23: "Thí sinh nên làm chắc Subtask 1 của cả 2 câu trước, sau đó tối ưu từng câu.",
         24: "Thí sinh nên làm chắc Câu 1, Câu 2 trước, sau đó làm Câu 3."}
def load(d):
    sp = importlib.util.spec_from_file_location('pp' + d[-2:], os.path.expanduser(f'~/{d}/problems.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
for w, d in ((22, 'w22'), (23, 'w22'), (24, 'w24')):
    m = load(d); W, HD, BIENTHE = m.W, m.HD, m.BIENTHE; B = os.path.expanduser(f'~/{d}')
    exec(src); B = os.path.expanduser(f'~/{d}')
    o = f'{B}/out{w}'; os.makedirs(o, exist_ok=True)
    de(w).save(f"{o}/de_thi_hsg_lam_dong_1_2_({w}).docx"); de(w, True).save(f"{o}/dap_an_de_luyen_tap_so_{w}.docx")
print('ok')
