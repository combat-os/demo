/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Military dark-green primary palette
        mil: {
          50:  '#eef4ee',
          100: '#d0e4d0',
          200: '#a3c9a3',
          300: '#75ae75',
          400: '#4e944e',
          500: '#2f752f',
          600: '#235a23',
          700: '#1a431a',
          800: '#112d11',
          900: '#091709',
          950: '#040b04',
        },
        // Sand / khaki accent
        khaki: {
          50:  '#fdf9f0',
          100: '#f5ecda',
          200: '#e8d3b3',
          300: '#d4b87a',
          400: '#c4a055',
          500: '#a68040',
          600: '#7f5f30',
        },
        // Olive tone
        olive: {
          300: '#a0a060',
          400: '#8b8b40',
          500: '#6b6b20',
          600: '#4b4b10',
          700: '#3a3a0a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(0,0,0,0.08)',
        modal: '0 16px 48px rgba(0,0,0,0.22)',
      },
      transitionProperty: {
        sidebar: 'transform, width, opacity',
      },
    },
  },
  plugins: [],
};
