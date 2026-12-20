import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    // Build output, the coverage report, and the CommonJS-style Tailwind config.
    ignores: ["coverage", "dist", "dev-dist", "tailwind.config.js"],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          varsIgnorePattern: "^_", // Ignore variables starting with underscore
          argsIgnorePattern: "^_", // Ignore function arguments starting with underscore
        },
      ],
    },
  },
);
