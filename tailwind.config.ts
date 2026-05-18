import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FFF8EB",
        ink: "#14213D",
        saffron: "#E9A227",
        lotus: "#7B2CBF",
        sage: "#43766C"
      },
      boxShadow: {
        glow: "0 24px 80px rgba(20,33,61,0.14)"
      }
    }
  },
  plugins: []
};

export default config;
