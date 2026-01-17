/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './popup.html',
        './src/**/*.{js,ts,jsx,tsx}',
        '../shared/src/**/*.{js,ts,jsx,tsx}',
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
                primary: '#6366F1',
                secondary: '#8B5CF6',
                accent: '#EC4899',
            },
            animation: {
                'fade-in': 'fadeIn 0.2s ease-out',
                'scale-in': 'scaleIn 0.2s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                scaleIn: {
                    '0%': { opacity: '0', transform: 'scale(0.95)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
            },
        },
    },
    plugins: [],
};
