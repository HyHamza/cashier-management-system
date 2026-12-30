import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#071e36',
          900: '#0c2948',
          800: '#102b49',
          700: '#163b64',
        },
        brand: {
          50: '#e4f0ff',
          100: '#dbeafe',
          200: '#b5d5f4',
          500: '#1976d2',
          600: '#1769bb',
          700: '#105ba8',
          800: '#0b407c',
        },
        ice: {
          50: '#f4f8fc',
          100: '#e6f0fb',
          200: '#e2effd',
          line: '#dbe7f3',
        },
        ink: '#102b49',
        muted: '#526b83',
        accent: '#f6b93b',
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(18, 56, 92, 0.06)',
        lift: '0 10px 26px rgba(18, 56, 92, 0.12)',
        cta: '0 8px 20px rgba(16, 91, 168, 0.24)',
        hero: '0 20px 44px rgba(18, 56, 92, 0.22)',
      },
    },
  },
  plugins: [],
} satisfies Config;
