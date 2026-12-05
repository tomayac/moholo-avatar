/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset URLs so the build works from the GitHub Pages project path.
  base: './',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
});
