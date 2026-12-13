// tools_builder, n4714 point 2: a scratch config for one measure by code (nothing drawn, no test of the tree touched).
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['out/work/play/n4714-plan/*.measure.ts'], environment: 'node', testTimeout: 300000 } });
