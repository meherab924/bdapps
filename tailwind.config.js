/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{ts,tsx}"],
	darkMode: "class",
	theme: {
		extend: {
			colors: {
				background: "hsl(var(--background) / <alpha-value>)",
				foreground: "hsl(var(--foreground) / <alpha-value>)",
				panel: "hsl(var(--panel) / <alpha-value>)",
				border: "hsl(var(--border) / <alpha-value>)",
				primary: {
					DEFAULT: "hsl(var(--primary) / <alpha-value>)",
					foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
				},
				"muted-foreground": "hsl(var(--muted-foreground) / <alpha-value>)",
				"crimson-soft": "hsl(var(--crimson-soft) / <alpha-value>)",
			},
			fontFamily: {
				display: ["var(--font-display)", "sans-serif"],
				sans: ["var(--font-sans)", "sans-serif"],
			},
			borderRadius: {
				xl: "0.85rem",
				"2xl": "1.1rem",
				"3xl": "1.5rem",
			},
		},
	},
	plugins: [],
};
