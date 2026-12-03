import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@educational-arena/api",
              message:
                "web must not import api source; call the API over HTTP",
            },
          ],
          patterns: [
            {
              group: ["**/apps/api/**", "@educational-arena/api/**"],
              message:
                "web must not import api source; call the API over HTTP",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
