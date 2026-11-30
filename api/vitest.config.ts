import os from 'node:os';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    exclude: ['dist/**', 'node_modules/**'],
    env: {
      UPLOAD_DIR: path.join(os.tmpdir(), 'khutinhdien-test-uploads'),
      PUBLIC_URL: 'http://localhost:4000',
    },
  },
});
