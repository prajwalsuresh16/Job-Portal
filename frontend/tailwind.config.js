/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#6366f1',
                    hover: '#4f46e5',
                },
                secondary: {
                    DEFAULT: '#ec4899',
                },
                dark: {
                    DEFAULT: '#0f172a',
                    card: 'rgba(30, 41, 59, 0.7)',
                },
                glass: {
                    border: 'rgba(255, 255, 255, 0.1)',
                }
            },
            backdropBlur: {
                glass: '12px',
            }
        },
    },
    plugins: [],
}
