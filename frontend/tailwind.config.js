/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        // Slate-blue brand palette – clean and professional
        brand: {
          50:  '#f0f4ff',
          100: '#dde8ff',
          200: '#c3d4ff',
          300: '#9db5ff',
          400: '#6e8ffa',
          500: '#4a6cf7',
          600: '#3451d1',
          700: '#2a3eb3',
          800: '#263591',
          900: '#252f76',
        },
        // Neutral greys for UI surfaces
        surface: {
          DEFAULT: '#ffffff',
          muted:   '#f8f9fb',
          subtle:  '#f1f3f7',
          border:  '#e4e8ef',
        },
        // Sidebar / dark nav
        nav: {
          bg:      '#111827',
          hover:   '#1f2937',
          active:  '#1d4ed8',
          text:    '#9ca3af',
          textActive: '#ffffff',
        },
        // Semantic
        success: { DEFAULT: '#16a34a', light: '#dcfce7', text: '#166534' },
        warning: { DEFAULT: '#d97706', light: '#fef3c7', text: '#92400e' },
        danger:  { DEFAULT: '#dc2626', light: '#fee2e2', text: '#991b1b' },
        info:    { DEFAULT: '#2563eb', light: '#dbeafe', text: '#1e40af' },
      },
      boxShadow: {
        card:    '0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .06)',
        'card-md': '0 4px 6px -1px rgb(0 0 0 / .07), 0 2px 4px -2px rgb(0 0 0 / .05)',
        'card-lg': '0 10px 15px -3px rgb(0 0 0 / .07), 0 4px 6px -4px rgb(0 0 0 / .05)',
        focus:   '0 0 0 3px rgb(74 108 247 / .25)',
      },
      animation: {
        'fade-in':   'fadeIn .3s ease-out both',
        'slide-up':  'slideUp .3s ease-out both',
        'scale-in':  'scaleIn .2s ease-out both',
        'spin-slow': 'spin 1.5s linear infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        scaleIn: { from: { opacity: 0, transform: 'scale(.95)' }, to: { opacity: 1, transform: 'none' } },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
