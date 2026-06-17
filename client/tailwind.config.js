/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        espresso: { 50:'#faf6f1',100:'#f2e8d9',200:'#e3ccb0',300:'#ceaa80',400:'#b8844e',500:'#a06830',600:'#8a5427',700:'#6e4020',800:'#5a341c',900:'#4a2c19' },
        cream:    { 50:'#fdfbf7',100:'#f8f2e6',200:'#f0e2c8',300:'#e4ccaa' },
        bark: '#2c1a0e',
        foam: '#faf6f0',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:    ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}