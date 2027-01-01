import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    "node_modules/**",
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Standalone CommonJS maintenance script, run by hand and not part of the
    // app source or the build. package.json declares no "type": "module", so
    // require() is correct there; next/typescript's no-require-imports rule is
    // written for the TS app code and does not apply to it.
    "compress.js",
    // Same reasoning: builds public/cv.pdf from planning/resume.md, run by hand.
    "scripts/build-cv.cjs",
  ]),
  {
    // TypeScript doesn't read these files, so a name that nobody declared would only be noticed while painting.
    files: ["scripts/paint/**"],
    languageOptions: {
      globals: Object.fromEntries(["Buffer", "FileReader", "URL", "WebSocket", "console", "document", "process", "setTimeout"].map((name) => [name, "readonly"])),
    },
    rules: { "no-undef": "error" },
  },
]);
