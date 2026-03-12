import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#169bc9",
          "primary-hover": "#0d7da6",
          "primary-light": "rgba(22, 155, 201, 0.1)",
          green: "#65ba3b",
          dark: "#0d1a2c",
          "dark-secondary": "#0f2136",
          text: "#0f2136",
          "text-secondary": "#3a4f66",
          light: "#e0f4fc",
          cyan: "#01b0ed",
          white: "#FFFFFF",
        },
      },
      fontFamily: {
        heading: ["Montserrat", "sans-serif"],
        body: ['"Roboto Condensed"', "sans-serif"],
        sans: [
          '"Roboto Condensed"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: "none",
            color: "#0f2136",
            a: {
              color: "#169bc9",
              "&:hover": {
                color: "#0d7da6",
              },
            },
            h1: {
              color: "#0d1a2c",
              fontFamily: "Montserrat, sans-serif",
            },
            h2: {
              color: "#0d1a2c",
              fontFamily: "Montserrat, sans-serif",
            },
            h3: {
              color: "#0d1a2c",
              fontFamily: "Montserrat, sans-serif",
            },
            strong: {
              color: "#0d1a2c",
            },
            blockquote: {
              borderLeftColor: "#169bc9",
            },
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
