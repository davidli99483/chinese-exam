import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: [
          '"Noto Serif TC"',
          '"Songti TC"',
          '"PMingLiU"',
          '"SimSun"',
          "serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
