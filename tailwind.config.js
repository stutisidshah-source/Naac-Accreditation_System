/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(214.3 31.8% 91.4%)",
        background: "hsl(210 40% 98%)",
        surface: "hsl(0 0% 100%)",
        subtle: "hsl(210 40% 96.1%)",
        primary: {
          DEFAULT: "#2563eb",
          hover: "#1d4ed8",
          light: "#eff6ff",
          border: "#bfdbfe"
        },
        success: {
          DEFAULT: "#059669",
          light: "#ecfdf5",
          border: "#a7f3d0"
        },
        warning: {
          DEFAULT: "#d97706",
          light: "#fffbeb",
          border: "#fde68a"
        },
        danger: {
          DEFAULT: "#dc2626",
          light: "#fef2f2",
          border: "#fecaca"
        }
      },
      borderRadius: {
        lg: "12px",
        md: "8px",
        sm: "6px"
      }
    },
  },
  plugins: [],
}
