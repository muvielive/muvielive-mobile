/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx",
        "./src/**/**/**/**/*.{js,jsx,ts,tsx}",
        "./components/**/*.{js,jsx,ts,tsx}"
        ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#DD171E",
        secondary: "#2A945B",
        tertiary: "#FF323E",
        accent: "#053154",
        gray: "#1C1C1E",
        success: "#198754",
        warning: "#ffc107",
        danger: "#dc3545",
        info: "#0dcaf0",

        background: "#000000",
        text: "rgb(var(--color-text) / <alpha-value>)",
      },
      fontFamily: {
        'futura': ['FuturaXBlkBT'],
        'sf-pro': ['SF-Pro-Display-Regular'],
        'monsura-black': ['Montserrat-Black'],
      },
    },
  },
  plugins: [],
}

