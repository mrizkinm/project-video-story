/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', "monospace"],
        display: ['"Chakra Petch"', "sans-serif"],
        sans: ['"Space Grotesk"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
