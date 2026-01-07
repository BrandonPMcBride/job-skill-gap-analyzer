/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        'brand': {
          DEFAULT: '#1993bb',
          'hover': '#147a9a',
        },
      },
    },
  },
  plugins: [],
}
