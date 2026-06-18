import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0b0710",
        seloko: {
          purple: "#6d28d9",
          pink: "#db2777",
          gold: "#f5b301",
        },
      },
    },
  },
  plugins: [],
};

export default config;
