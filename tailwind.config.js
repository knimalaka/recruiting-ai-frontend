export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        rm: {
          black:    '#32241A',   // deep espresso brown (nav, headers)
          purple:   '#AE7C58',   // caramel — primary accent
          teal:     '#D9A35C',   // aged gold — secondary accent
          tealDk:   '#B98742',
          pink:     '#A8402F',   // burgundy brick — errors/danger
          white:    '#FFFFFF',
          bg:       '#F7F3EC',   // warm cream
          surface:  '#FFFDF9',
          surface2: '#F2ECE1',
          border:   '#E5DCCC',
          borderMd: '#C9BBA4',
          text:     '#2E2117',
          muted:    '#6B5B4B',
          hint:     '#A0907C',
          purpleLt: '#F4EAE0',   // light caramel tint
          tealLt:   '#F8EFDD',   // light gold tint
          pinkLt:   '#F7E5E0',   // light burgundy tint
        },
      },
      fontFamily: {
        heading:   ['"Cormorant Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
        sans:      ['Jost', 'Inter', 'system-ui', 'sans-serif'],
        mono:      ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        condensed: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      borderRadius: {
        rm:      '6px',
        'rm-lg': '12px',
        'rm-xl': '20px',
      },
      boxShadow: {
        rm:      '0 1px 3px rgba(50,36,26,0.05), 0 4px 20px rgba(50,36,26,0.08)',
        'rm-lg': '0 4px 8px rgba(50,36,26,0.06), 0 16px 48px rgba(50,36,26,0.12)',
        teal:    '0 0 28px rgba(217,163,92,0.40)',
        purple:  '0 0 28px rgba(174,124,88,0.35)',
        pink:    '0 0 24px rgba(168,64,47,0.30)',
      },
    },
  },
  plugins: [],
};
