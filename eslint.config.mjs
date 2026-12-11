import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The markup is the original's: plain <a>/<img>, handled by the runtime's router (src/runtime/core/router.ts).
      "@next/next/no-html-link-for-pages": "off",
      "@next/next/no-img-element": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The original site, read-only reference.
    "reference/**",
    // Ported from the original bundle; kept close to the source rather than to the lint rules.
    "src/runtime/**",
  ]),
]);

export default eslintConfig;
