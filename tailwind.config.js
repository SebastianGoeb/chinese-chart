/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "index.html"],
  theme: {
    extend: {
      colors: {
        burgundy: "#93032e",
        buff: "#c69f89",
        "moss-green-0": "#fffded",
        "moss-green-light": "#a6a15e",
        "moss-green": "#84894a",
        "brunswick-green": "#034c3c",
      },
    },
    fontFamily: {
      // Nunito is self-hosted from npm (@fontsource-variable/nunito), so
      // rendering doesn't depend on a CDN or on the fonts installed on a machine.
      sans: ['"Nunito Variable"', "sans-serif"],
      nunito: ['"Nunito Variable"', "sans-serif"],
      // LXGW WenKai: open-source regular-script (kaiti) font, self-hosted from npm.
      kaiti: ['"LXGW WenKai"', "serif"],
    },
  },
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/typography")],
};
