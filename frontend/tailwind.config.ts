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
        background: "#261c47",
        card: "rgba(255, 255, 255, 0.05)",
        "card-hover": "rgba(255, 255, 255, 0.08)",
        border: "rgba(255, 255, 255, 0.1)",
        primary: "#e83e8c",
        secondary: "#6f42c1",
        accent: "#00d2ff",
      },
      backgroundImage: {
        'dashboard': 'linear-gradient(to right, #2a0845, #6441A5)',
        'card-gradient': 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
      }
    },
  },
  plugins: [],
};
export default config;
