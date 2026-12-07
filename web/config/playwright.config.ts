import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "../e2e",
  use: { baseURL: "http://localhost:3100" },
  webServer: {
    // A clean build: a catalogue cached by an earlier build would hide how the app behaves without the API.
    command: `node -e "require('fs').rmSync('.next',{recursive:true,force:true})" && npm run build && npx next start -p 3100`,
    url: "http://localhost:3100",
    cwd: "..",
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
