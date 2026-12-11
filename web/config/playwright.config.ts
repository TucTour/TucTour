import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "../e2e",
  use: { baseURL: "http://localhost:3100" },
  webServer: [
    // Stands in for Supabase Auth and /admin of the API (e2e/admin.spec.ts).
    { command: "node e2e/auth-stub.mjs 3199", port: 3199, cwd: "..", reuseExistingServer: !process.env.CI },
    {
      // A clean build: a catalogue cached by an earlier build would hide how the app behaves without the API.
      command: `node -e "require('fs').rmSync('.next',{recursive:true,force:true})" && npm run build && npx next start -p 3100`,
      url: "http://localhost:3100",
      cwd: "..",
      env: {
        SUPABASE_URL: "http://localhost:3199",
        SUPABASE_ANON_KEY: "test",
        ...(process.env.E2E_API ? {} : { API_URL: "http://localhost:3199" }),
      },
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
    },
  ],
});
