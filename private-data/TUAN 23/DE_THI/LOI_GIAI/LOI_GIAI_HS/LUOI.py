# LUOI - Quy hoạch động trên lưới: dp[i][j] = max(dp[i-1][j], dp[i][j-1]) + A[i][j]
with open('LUOI.INP') as f:
    d = list(map(int, f.read().split()))
n, m = d[0], d[1]
AM = -10**18                    # "âm vô cùng" cho ô ngoài lưới (ô có thể âm nên không dùng 0)
dp = [AM] * (m + 1)             # dùng 1 hàng: dp[j] trước khi cập nhật là ô phía trên
dp[1] = 0                       # để ô (1,1) nhận đúng A[1][1]
for i in range(n):
    row = d[2 + i * m: 2 + (i + 1) * m]
    for j in range(1, m + 1):
        dp[j] = max(dp[j], dp[j - 1]) + row[j - 1]   # từ trên xuống hoặc từ trái sang
with open('LUOI.OUT', 'w') as f:
    f.write(str(dp[m]) + '\n')
