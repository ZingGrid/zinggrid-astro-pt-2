import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:4321' },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:4321',
    reuseExistingServer: true,
    // Astro 7 backgrounds `astro dev` when it detects an AI agent, which makes
    // Playwright think the server exited. Hide the agent flag so it stays in the foreground.
    // (Playwright merges this over process.env, so blank the flags instead of deleting them.)
    env: Object.fromEntries(
      Object.keys(process.env)
        .filter((k) => k === 'AI_AGENT' || k.startsWith('CLAUDE'))
        .map((k) => [k, ''])
    ),
  },
});
