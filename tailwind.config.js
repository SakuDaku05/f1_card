/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/pages/**/*.{js,ts,jsx,tsx}', './src/components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Short viewports (laptops): lets the hero tighten up so the username box stays above the fold.
      screens: { short: { raw: '(max-height: 820px)' }, shorter: { raw: '(max-height: 700px)' }, narrow: { raw: '(max-width: 359px)' } },
      colors: {
        f1: {
          red: '#E10600',
          carbon: '#08080c',
          panel: '#12121a',
        },
      },
      fontFamily: {
        sans: ['Barlow', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Barlow Condensed"', 'Barlow', 'Arial Narrow', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
