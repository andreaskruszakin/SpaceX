import { defineConfig } from 'vitest/config';

/** The unit tests read dist/, so run `pnpm build` first. The tests in a browser are in tests/e2e and run with `pnpm e2e`. */
export default defineConfig({ test: { include: ['tests/*.test.ts'] } });
