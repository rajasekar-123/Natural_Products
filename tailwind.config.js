/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(--${v}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { primary: c('primary'), deep: c('deep'), accent: c('accent'), bg: c('bg'), surface: c('surface'), ink: c('ink'), muted: c('muted'), line: c('line'), onprimary: c('onprimary') },
      fontFamily: { head: 'var(--f-head)', body: 'var(--f-body)' },
      borderRadius: { theme: 'var(--r)', 'theme-lg': 'var(--r-lg)' },
    },
  },
  plugins: [],
}
