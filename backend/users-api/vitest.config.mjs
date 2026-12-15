import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('./', import.meta.url)),
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    // Test-only values. config/env.js refuses to start without a JWT_SECRET.
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: '2TJcuyJIYzwhe4zejwb-5jotRz4CUJjL6YZBlg9fr7gm-YrSm-YawNpr7-61FS4S',
    },
  },
});
