# NHIETDO - Ngăn xếp đơn điệu lưu CHỈ SỐ. Độ phức tạp O(N)
with open('NHIETDO.INP') as f:
    data = list(map(int, f.read().split()))
n = data[0]
t = data[1:1 + n]
st = []                      # chỉ số các ngày, nhiệt độ giảm ngặt từ đáy lên đỉnh
res = []
for i in range(n):
    while st and t[st[-1]] <= t[i]:   # bỏ các ngày không nóng hơn hôm nay
        st.pop()
    if st:
        res.append(i - st[-1])        # ngày gần nhất nóng hơn nằm ở đỉnh ngăn xếp
    else:
        res.append(i + 1)
    st.append(i)
with open('NHIETDO.OUT', 'w') as f:
    f.write(' '.join(map(str, res)) + '\n')
    f.write(str(max(res)) + '\n')
