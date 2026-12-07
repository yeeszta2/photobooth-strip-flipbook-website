import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { brand: "#6C4DF5", ink: "#1A1A2E", mute: "#5B5873", bg: "#F6F5FF", dark: "#15131F" } } },
  plugins: [],
};
export default config;
