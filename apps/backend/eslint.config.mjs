import js from "@eslint/js";
import tseslint from "typescript-eslint";
import { testQualityRules } from "../../.factory/eslint/test-quality.mjs";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // The backend had no linter before 2026-12-12. These rules already had violations in
    // existing code, so they warn until that code is cleaned up; every other recommended rule
    // is an error from the start. Move a rule back to "error" once its warnings reach zero.
    // no-control-regex: redaction/teamsParser.ts strips control characters on purpose.
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-empty-object-type": "warn",
      "no-control-regex": "warn",
      "no-irregular-whitespace": "warn",
      "no-useless-escape": "warn",
      "no-useless-assignment": "warn",
      "preserve-caught-error": "warn",
      "prefer-const": "warn",
    },
  },
  { files: ["src/**/__tests__/**/*.ts"], rules: testQualityRules },
  {
    // Grandfathered: this test's WebSocket client deliberately ignores frames that are not
    // JSON (`catch { return; }`). Existing tests are not edited without the owner's approval
    // (CHARTER.md section 3), so the file is exempt from that one rule instead.
    files: ["src/__tests__/integration/session.test.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
);
