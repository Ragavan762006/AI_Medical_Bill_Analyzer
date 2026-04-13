/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          bg: "#05070A",
          card: "#0F1117",
          primary: "#3E8BFF",
          secondary: "#00F5FF",
          accent: "#7000FF",
        }
      },
      backgroundImage: {
        'premium-gradient': 'linear-gradient(135deg, #3E8BFF 0%, #7000FF 100%)',
        'glass-gradient': 'linear-gradient(rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02))',
      }
    },
  },
  plugins: [],
}
