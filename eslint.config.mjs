import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  globalIgnores([".next/**", "node_modules/**", "out/**", "coverage/**", "next-env.d.ts"]),
  {
    rules: {
      "react/no-unescaped-entities": "off",
    },
  },
]);
