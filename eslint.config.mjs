import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // React Compiler-era rules (eslint-plugin-react-hooks v6). The existing components predate
  // them and work today; they stay visible as warnings until each effect/ref is refactored.
  // Tracked debt: turn back into "error" once src/ is clean.
  {
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/use-memo": "warn",
      "react-hooks/refs": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Third-party assistant tooling, not project source.
    ".cursor/**",
    ".agents/**",
    ".agent/**",
    ".impeccable/**",
  ]),
]);

export default eslintConfig;
