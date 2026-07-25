import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  // In Tailwind v4, theme customization lives in globals.css @theme block
  // tailwind.config.ts is only needed for content paths and plugins
}

export default config
