import type { Config } from "tailwindcss";

// Bảng màu thương hiệu NBK's VIP ánh xạ trực tiếp từ tokens.css
const muc = {
  50: "var(--color-accent-soft)",
  100: "var(--color-accent-soft)",
  200: "var(--color-rule)",
  300: "var(--color-rule-2)",
  400: "var(--color-focus)",
  500: "var(--color-focus)",
  600: "var(--color-accent)",
  700: "var(--color-accent)",
  800: "var(--color-accent-hover)",
  900: "var(--color-ink)",
  950: "var(--color-exam-bg)",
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
        sans: ["var(--font-body)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        card: "var(--radius-card)",
        control: "var(--radius-control)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        modal: "var(--shadow-modal)",
      },
      colors: {
        background: "var(--color-paper)",
        foreground: "var(--color-ink)",
        paper: {
          DEFAULT: "var(--color-paper)",
          2: "var(--color-paper-2)",
          3: "var(--color-paper-3)",
        },
        ink: {
          DEFAULT: "var(--color-ink)",
          2: "var(--color-ink-2)",
          muted: "var(--color-muted)",
        },
        rule: {
          DEFAULT: "var(--color-rule)",
          2: "var(--color-rule-2)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
          soft: "var(--color-accent-soft)",
          ink: "var(--color-accent-ink)",
        },
        focus: "var(--color-focus)",
        danger: {
          DEFAULT: "var(--color-error)",
          soft: "var(--color-error-soft)",
          dark: "var(--color-error-dark)",
        },
        ok: {
          DEFAULT: "var(--color-success)",
          soft: "var(--color-success-soft)",
        },
        warn: {
          DEFAULT: "var(--color-warn)",
          soft: "var(--color-warn-soft)",
        },
        exam: {
          bg: "var(--color-exam-bg)",
          surface: "var(--color-exam-surface)",
          surface2: "var(--color-exam-surface-2)",
          rule: "var(--color-exam-rule)",
          ink: "var(--color-exam-ink)",
          muted: "var(--color-exam-muted)",
          danger: "var(--color-exam-danger)",
        },
        // Giữ tương thích tên token cũ của dự án
        indigo: muc,
        muc,
        son: {
          DEFAULT: "var(--color-error)",
          nhat: "var(--color-error-soft)",
          dam: "var(--color-error-dark)",
        },
        coban: {
          DEFAULT: "var(--color-coban)",
          soft: "var(--color-coban-soft)",
        },
        nangcao: {
          DEFAULT: "var(--color-nangcao)",
          soft: "var(--color-nangcao-soft)",
        },
        luyende: {
          DEFAULT: "var(--color-luyende)",
          soft: "var(--color-luyende-soft)",
        },
        giay: "var(--color-paper)",
        gd1: {
          DEFAULT: "var(--color-luyende)",
          nhat: "var(--color-luyende-soft)",
          dam: "var(--color-luyende)",
        },
        gd2: {
          DEFAULT: "var(--color-coban)",
          nhat: "var(--color-coban-soft)",
          dam: "var(--color-coban)",
        },
        gd3: {
          DEFAULT: "var(--color-gd3)",
          nhat: "var(--color-gd3-soft)",
          dam: "var(--color-gd3)",
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
