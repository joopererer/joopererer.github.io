import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://joopererer.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  server: { host: '127.0.0.1' },
  devToolbar: { enabled: false },
});
