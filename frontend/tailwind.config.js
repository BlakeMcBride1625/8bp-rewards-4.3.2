module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          base: '#0A0A0A',
          primary: '#111111',
          secondary: '#1A1A1A',
          elevated: '#222222',
          hover: '#2A2A2A',
        },
        border: {
          DEFAULT: '#303030',
          separator: '#3A3A3A',
          inactive: '#444444',
        },
        content: {
          primary: '#FFFFFF',
          secondary: '#CFCFCF',
          tertiary: '#9A9A9A',
          inverse: '#0A0A0A',
        },
        glow: {
          white: 'rgba(255,255,255,0.15)',
        },
        status: {
          success: '#22c55e',
          error: '#ef4444',
          warning: '#f59e0b',
          info: '#9A9A9A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-sm': '0 0 4px rgba(255,255,255,0.04)',
        'glow-md': '0 0 6px rgba(255,255,255,0.06)',
        'glow-lg': '0 0 8px rgba(255,255,255,0.08)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out infinite 2s',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 3s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
