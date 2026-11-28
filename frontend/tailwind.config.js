/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cartflow: {
          green:       '#16a34a',
          'green-mid': '#22c55e',
          'green-lite':'#dcfce7',
          amber:       '#d97706',
          'amber-lite':'#fef3c7',
          red:         '#dc2626',
          'red-lite':  '#fee2e2',
        }
      },
      animation: {
        'pulse-mic':  'pulse-mic 1.4s ease-in-out infinite',
        'wave-bar':   'wave-bar 1s ease-in-out infinite',
        'fade-in':    'fade-in 0.3s ease-out',
        'slide-up':   'slide-up 0.35s ease-out',
      },
      keyframes: {
        'pulse-mic': {
          '0%, 100%': { transform: 'scale(1)',    boxShadow: '0 0 0 0 rgba(22,163,74,0.5)' },
          '50%':      { transform: 'scale(1.07)', boxShadow: '0 0 0 12px rgba(22,163,74,0)' },
        },
        'wave-bar': {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%':      { transform: 'scaleY(1)'   },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)'    },
        },
      },
      fontFamily: {
        sans: [
          '"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont',
          '"Segoe UI"', 'sans-serif'
        ],
      },
    },
  },
  plugins: [],
}
