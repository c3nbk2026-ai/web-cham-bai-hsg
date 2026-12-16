# NGOAC - Ngăn xếp: gặp ngoặc mở thì đẩy vào, gặp ngoặc đóng thì so với đỉnh
with open('NGOAC.INP') as f:
    s = f.read().strip()
cap = {')': '(', ']': '[', '}': '{'}     # ngoặc đóng -> ngoặc mở tương ứng
st = []
ok = True
for c in s:
    if c in '([{':
        st.append(c)
    elif not st or st.pop() != cap[c]:  # ngăn xếp rỗng hoặc sai loại ngoặc
        ok = False
        break
if st:                                  # còn ngoặc mở chưa được đóng
    ok = False
with open('NGOAC.OUT', 'w') as f:
    f.write('YES\n' if ok else 'NO\n')
