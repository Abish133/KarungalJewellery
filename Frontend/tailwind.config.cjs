/** @type {import('tailwindcss').Config} */
const colors = require('tailwindcss/colors');

/*
 * Theme: clean monochrome (white panels, charcoal accents, crisp zinc borders)
 * following the Gold Finance app's look.
 *
 * The old palette names (primary, gold, luxury, blue, purple, gray ...) are kept
 * but now point at the new neutral scale, so every screen picks up the new look
 * without each class name being rewritten.
 *
 * Black is the accent everywhere (the old `gold` names now mean black).
 */
const ink = colors.zinc;

module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { ...ink, 600: '#18181b', 700: '#3f3f46', 800: '#18181b', 900: '#09090b' },
        blue: { ...ink, 500: '#27272a', 600: '#18181b', 700: '#3f3f46', 800: '#09090b' },
        indigo: { ...ink, 500: '#27272a', 600: '#18181b', 700: '#3f3f46' },
        purple: { ...ink, 500: '#3f3f46', 600: '#27272a', 700: '#3f3f46', 800: '#18181b', 900: '#09090b' },
        gray: ink,
        red: colors.rose,
        green: colors.emerald,
        yellow: colors.amber,
        gold: {
          lightest: '#fafafa',
          lighter: '#f4f4f5',
          light: '#71717a',
          DEFAULT: '#18181b',
          dark: '#09090b',
          darker: '#000000',
          darkest: '#000000',
        },
        bronze: { light: '#e4e4e7', DEFAULT: '#52525b', dark: '#27272a' },
        silver: { lightest: '#fafafa', light: '#f4f4f5', DEFAULT: '#d4d4d8', dark: '#a1a1aa' },
        luxury: {
          cream: '#f4f4f5',
          beige: '#f4f4f5',
          champagne: '#e4e4e7',
          charcoal: '#18181b',
          midnight: '#09090b',
          burgundy: '#9f1239',
          emerald: '#047857',
          navy: '#18181b',
        },

      },
      fontFamily: {
        sans: ['Inter', '"Segoe UI"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Inter', '"Segoe UI"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Inter', '"Segoe UI"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        heading: ['Inter', '"Segoe UI"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 1px 2px rgb(0 0 0 / 0.04), 0 1px 3px rgb(0 0 0 / 0.05)',
        card: '0 1px 2px rgb(0 0 0 / 0.04), 0 1px 3px rgb(0 0 0 / 0.05)',
        gold: '0 6px 18px -6px rgb(0 0 0 / 0.35)',
        soft: '0 1px 2px rgb(0 0 0 / 0.05)',
        drawer: '-24px 0 48px -12px rgb(0 0 0 / 0.25)',
      },
      backgroundImage: {
        'gradient-luxury': 'linear-gradient(135deg, #3f3f46, #18181b 55%, #000000)',
        'gradient-dark': 'linear-gradient(to bottom, #1F2937, #111827)',
      },
      borderWidth: { 0.5: '0.5px' },
      animation: { 'pulse-slow': 'pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite' },
      keyframes: { shimmer: { '100%': { transform: 'translateX(100%)' } } },
      transitionDuration: { 2000: '2000ms', 3000: '3000ms' },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    function ({ addUtilities }) {
      const delays = { 2000: '2s', 3000: '3s', 4000: '4s', 5000: '5s' };
      const out = {};
      Object.entries(delays).forEach(([k, v]) => { out[`.animation-delay-${k}`] = { 'animation-delay': v }; });
      addUtilities(out);
    },
  ],
};
