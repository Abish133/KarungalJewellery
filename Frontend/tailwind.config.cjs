/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        gold: {
          lightest: '#FFF6D9',
          lighter: '#FFE7A0',
          light: '#F5D77F',
          DEFAULT: '#D4AF37', 
          dark: '#BF9B30',
          darker: '#A88A29',
          darkest: '#8C7224',
        },
        bronze: {
          light: '#E6C9A8',
          DEFAULT: '#CD7F32',
          dark: '#A05A2C',
        },
        silver: {
          lightest: '#F5F5F5',
          light: '#E6E8E6',
          DEFAULT: '#C0C0C0',
          dark: '#A9A9A9',
        },
        luxury: {
          cream: '#FDF5E6',
          beige: '#F5F5DC',
          champagne: '#F7E7CE',
          charcoal: '#36454F',
          midnight: '#191970',
          burgundy: '#800020',
          emerald: '#046307',
          navy: '#000080',
        },
        gray: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
          950: '#030712',
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
        display: ['Cormorant Garamond', 'serif'],
        heading: ['Cinzel', 'serif'],
      },
      boxShadow: {
        'luxury': '0 4px 20px rgba(212, 175, 55, 0.15)',
        'card': '0 10px 30px -5px rgba(0, 0, 0, 0.1)',
        'gold': '0 8px 20px rgba(212, 175, 55, 0.25)',
      },
      backgroundImage: {
        'gradient-luxury': 'linear-gradient(to right, #BF9B30, #DFBD69, #D4AF37)',
        'gradient-dark': 'linear-gradient(to bottom, #1F2937, #111827)',
      },
      borderWidth: {
        '0.5': '0.5px',
      },
      animation: {
        'pulse-slow': 'pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        }
      },
      transitionDuration: {
        '2000': '2000ms',
        '3000': '3000ms',
      },
    },
  },
  // Explicitly enable all core plugins
  corePlugins: {
    preflight: true,
    backgroundColor: true,
    textColor: true,
    borderColor: true,
  },
  plugins: [
    require('@tailwindcss/forms'),
    function({ addUtilities, theme }) {
      const animationDelays = {
        '2000': '2s',
        '3000': '3s',
        '4000': '4s',
        '5000': '5s',
      };
      
      const newUtilities = {};
      Object.entries(animationDelays).forEach(([key, value]) => {
        newUtilities[`.animation-delay-${key}`] = {
          'animation-delay': value,
        };
      });
      
      addUtilities(newUtilities);
    }
  ],
} 