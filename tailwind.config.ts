import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        delta: {
          50:  '#f0f4ff',
          100: '#dde7ff',
          200: '#c3d2ff',
          300: '#9ab3ff',
          400: '#6e8aff',
          500: '#4a63fb',
          600: '#2f42ef',
          700: '#2430d4',
          800: '#2229ab',
          900: '#222887',
          950: '#151852',
        },
        instagram: {
          purple: '#833ab4',
          pink:   '#fd1d1d',
          orange: '#fcb045',
        },
      },
    },
  },
  plugins: [],
};

export default config;
