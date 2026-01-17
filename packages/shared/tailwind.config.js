/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: [
        './src/**/*.{js,ts,jsx,tsx}',
        '../../packages/shared/src/**/*.{js,ts,jsx,tsx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                inter: ['Inter', 'sans-serif'],
                roboto: ['Roboto', 'sans-serif'],
                outfit: ['Outfit', 'sans-serif'],
                handwritten: ['Caveat', 'cursive'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                // Light theme
                light: {
                    primary: '#6366F1',
                    secondary: '#8B5CF6',
                    accent: '#EC4899',
                    background: '#F8FAFC',
                    surface: '#FFFFFF',
                    text: '#1E293B',
                    'text-muted': '#64748B',
                    border: '#E2E8F0',
                },
                // Dark theme
                dark: {
                    primary: '#818CF8',
                    secondary: '#A78BFA',
                    accent: '#F472B6',
                    background: '#0F172A',
                    surface: '#1E293B',
                    text: '#F1F5F9',
                    'text-muted': '#94A3B8',
                    border: '#334155',
                },
            },
            boxShadow: {
                'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.1)',
                'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
                'neon': '0 0 20px rgba(99, 102, 241, 0.5)',
                'neon-pink': '0 0 20px rgba(236, 72, 153, 0.5)',
                'note': '0 4px 20px -2px rgba(0, 0, 0, 0.1), 0 2px 8px -2px rgba(0, 0, 0, 0.05)',
                'note-hover': '0 8px 30px -4px rgba(0, 0, 0, 0.15), 0 4px 12px -2px rgba(0, 0, 0, 0.08)',
            },
            backdropBlur: {
                'glass': '16px',
            },
            borderRadius: {
                'xl': '12px',
                '2xl': '16px',
                '3xl': '24px',
            },
            animation: {
                'fade-in': 'fadeIn 0.2s ease-out',
                'slide-in-right': 'slideInRight 0.3s ease-out',
                'slide-in-up': 'slideInUp 0.2s ease-out',
                'scale-in': 'scaleIn 0.2s ease-out',
                'bounce-subtle': 'bounceSubtle 0.5s ease-out',
                'wiggle': 'wiggle 0.3s ease-in-out',
                'glow': 'glow 2s infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideInRight: {
                    '0%': { transform: 'translateX(-100%)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                slideInUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.95)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                bounceSubtle: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-4px)' },
                },
                wiggle: {
                    '0%, 100%': { transform: 'rotate(0deg)' },
                    '25%': { transform: 'rotate(-2deg)' },
                    '75%': { transform: 'rotate(2deg)' },
                },
                glow: {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)' },
                    '50%': { boxShadow: '0 0 30px rgba(99, 102, 241, 0.8)' },
                },
            },
            transitionTimingFunction: {
                'bounce-in': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
            },
        },
    },
    plugins: [
        // Plugin for glassmorphism utilities
        function ({ addUtilities }) {
            const newUtilities = {
                '.glass': {
                    background: 'rgba(255, 255, 255, 0.7)',
                    backdropFilter: 'blur(16px)',
                    '-webkit-backdrop-filter': 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                },
                '.glass-dark': {
                    background: 'rgba(30, 41, 59, 0.8)',
                    backdropFilter: 'blur(16px)',
                    '-webkit-backdrop-filter': 'blur(16px)',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                },
                '.text-gradient': {
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    '-webkit-background-clip': 'text',
                    '-webkit-text-fill-color': 'transparent',
                    'background-clip': 'text',
                },
                '.scrollbar-thin': {
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(0, 0, 0, 0.2) transparent',
                },
                '.scrollbar-thin::-webkit-scrollbar': {
                    width: '6px',
                    height: '6px',
                },
                '.scrollbar-thin::-webkit-scrollbar-track': {
                    background: 'transparent',
                },
                '.scrollbar-thin::-webkit-scrollbar-thumb': {
                    background: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '3px',
                },
                '.scrollbar-thin::-webkit-scrollbar-thumb:hover': {
                    background: 'rgba(0, 0, 0, 0.3)',
                },
            };
            addUtilities(newUtilities);
        },
    ],
};
