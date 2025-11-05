import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'sage-green': {
          DEFAULT: '#9CAF88',
          light: '#B8C9A4',
        },
        'blush-pink': '#E8B4B8',
        'muted-gold': '#D4AF6A',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;

