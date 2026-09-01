import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      screens: {
        xs: "375px",
      },
      colors: {
        // Fixed paint colours: these do not flip with the theme.
        enamel: { DEFAULT: "#0B5240", deep: "#073B2E", bright: "#12745A" },
        marigold: { DEFAULT: "#FFB619", deep: "#F09C00", pale: "#FFE3A3" },
        rani: { DEFAULT: "#D9265F", pale: "#FBDCE6" },
        sky: { DEFAULT: "#CFE6EE", deep: "#9CCBDB" },
        ink: "#0C241D",
        limewash: "#F3F6F4",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          hover: "hsl(var(--primary-hover))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        "3xl": "28px",
        "2xl": "20px",
        xl: "14px",
        lg: "12px",
        md: "10px",
        sm: "8px",
      },
      minHeight: {
        touch: "44px",
      },
      minWidth: {
        touch: "44px",
      },
      fontFamily: {
        sans: ["var(--font-anek)", "var(--font-anek-deva)", "var(--font-anek-gujr)", "var(--font-anek-taml)", "var(--font-anek-telu)", "var(--font-anek-beng)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        float: "0 24px 60px -20px rgb(7 59 46 / 0.35), 0 4px 12px -4px rgb(7 59 46 / 0.18)",
      },
      transitionTimingFunction: {
        settle: "cubic-bezier(0.2, 0.9, 0.25, 1)",
      },
    },
  },
  plugins: [animate],
};

export default config;
