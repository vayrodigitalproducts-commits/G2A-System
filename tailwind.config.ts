import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        g2a: {
          bg: "#18181B",
          surface: "#27272A",
          card: "#2D2D30",
          border: "#3F3F46",
          red: "#B9141A",
          redHover: "#CF171F",
          text: "#FFFFFF",
          muted: "#A1A1AA",
        },
      },
    },
  },
  plugins: [],
};
export default config;
