import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    // Build output and the coverage report.
    ignores: ["coverage", "dist", "dev-dist"],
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
