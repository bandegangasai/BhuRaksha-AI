/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bhu: {
          earth: '#9C4221',       // Terracotta Earth
          saffron: '#FF6F00',     // Indian Saffron / Deep Amber
          gold: '#FFB300',        // Radiant Sun Gold
          forest: '#137333',      // Emerald Highway Green
          navy: '#0A1128',        // Deep Space Navy
          slate: '#0F172A',       // Cyber Slate
          card: '#1E293B',        // Dark Card Surface
          cyan: '#00E5FF',        // AI Laser Scan Cyan
          danger: '#DC2626',      // Critical Hazard Red
          warning: '#F59E0B',     // Alert Orange
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'Noto Sans Telugu', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'scan-line': 'scan 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(0%)' },
          '50%': { transform: 'translateY(100%)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.9', transform: 'scale(1.05)' },
        }
      }
    },
  },
  plugins: [],
}
