import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  // GitHub Pages serves the site at https://<username>.github.io/webxr-gallery/
  base: '/webxr-gallery/',
  // HTTPS + network access so you can open the dev server on your phone/headset
  // (WebXR only works on https:// pages or localhost)
  plugins: [basicSsl()],
  server: { host: true },
});
