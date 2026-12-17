import type { Config } from "tailwindcss";

// Bảng màu NBK's VIP: mực tím (thay dải indigo mặc định) + son đỏ (con dấu, điểm khoanh)
// + 3 màu nhấn nhỏ cho 3 thẻ đối tượng. Đổi indigo ở đây là đổi tông toàn trang cùng lúc.
const muc = {
  50: "#F5F3FA", 100: "#EBE6F5", 200: "#D5CCEA", 300: "#B6A8D9", 400: "#8F7CC3",
  500: "#6C57AA", 600: "#523E91", 700: "#412F7A", 800: "#342762", 900: "#281E4B", 950: "#1A1332",
};

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Be Vietnam Pro'", "var(--font-be-vietnam-pro)", "system-ui", "sans-serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        indigo: muc,
        muc,
        son: { DEFAULT: "#C0272D", nhat: "#FBEAEA", dam: "#9A1C22" },
        // Màu nhấn của 3 thẻ: Cơ bản (lam), Nâng cao (hoàng thổ), Luyện đề (ngọc)
        coban: "#2F5DA8",
        nangcao: "#B7791F",
        luyende: "#0E7C66",
        giay: "#FAF9F7",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
