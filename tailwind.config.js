/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        drip: 'drip 0.3s ease-in infinite',
        'ripple-subtle': 'ripple-subtle 0.5s ease-out',
        'ripple-strong': 'ripple-strong 0.8s ease-out',
        float: 'float 2s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease-out',
        'equivalence-glow': 'equivalence-glow 1.5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 1.5s ease-in-out infinite',
      },
      keyframes: {
        drip: {
          '0%': { transform: 'translateY(-100%)', opacity: '1' },
          '100%': { transform: 'translateY(100%)', opacity: '0.3' },
        },
        'ripple-subtle': {
          '0%': { transform: 'scaleX(0)', opacity: '1' },
          '100%': { transform: 'scaleX(1)', opacity: '0' },
        },
        'ripple-strong': {
          '0%': { transform: 'scaleX(0) scaleY(1)', opacity: '1' },
          '50%': { transform: 'scaleX(1) scaleY(1.5)', opacity: '0.7' },
          '100%': { transform: 'scaleX(1.2) scaleY(1)', opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) translateX(0)' },
          '25%': { transform: 'translateY(-8px) translateX(2px)' },
          '75%': { transform: 'translateY(8px) translateX(-2px)' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'scale(0.5)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'equivalence-glow': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.02)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

