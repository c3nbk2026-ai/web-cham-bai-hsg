/** @type {import('next').NextConfig} */

// Chỉ đưa vào máy chủ chấm bài những file thật sự cần (đáp án .OUT, subtasks.json, lời giải tối ưu .json).
// Trước 17/12/2026 dòng cũ './private-data/**/*' gói cả _LUU_TRU, docx, pdf, generator... (~180 MB)
// vào hàm của MỖI bản triển khai -> vượt 10 GB "Functions Storage" của gói Vercel miễn phí.
const DAP_AN = [
  './private-data/**/*.OUT',
  './private-data/**/*.out',
  './private-data/**/subtasks.json',
];

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    outputFileTracingIncludes: {
      '/api/grade': DAP_AN,
      '/api/login': ['./private-data/ma-pin.json'],
      '/api/solution': ['./private-data/**/LOI_GIAI_TOI_UU/*.json'],
      '/api/chat': ['./private-data/exam-texts.json'],
    },
    // Loại hẳn các thứ không bao giờ dùng khi chạy web khỏi MỌI hàm.
    outputFileTracingExcludes: {
      '*': [
        './private-data/_LUU_TRU/**',
        './private-data/_DIEU_CHINH_THEO_DE_TINH/**',
        './private-data/**/*.{docx,doc,pdf,xlsx,py,cpp,exe,zip,rar,txt,md,INP,inp}',
        './de-thi-cac-nam/**',
        './scripts/**',
        './.git/**',
      ],
    },
  },
};

export default nextConfig;
