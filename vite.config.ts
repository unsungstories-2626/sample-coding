import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          video: path.resolve(__dirname, 'video.html'),
          about: path.resolve(__dirname, 'about.html'),
          contact: path.resolve(__dirname, 'contact.html'),
          privacy: path.resolve(__dirname, 'privacy.html'),
          terms: path.resolve(__dirname, 'terms.html'),
          '404': path.resolve(__dirname, '404.html'),
          admin_login: path.resolve(__dirname, 'admin/login.html'),
          admin_dashboard: path.resolve(__dirname, 'admin/dashboard.html'),
          admin_add_video: path.resolve(__dirname, 'admin/add-video.html'),
          admin_edit_video: path.resolve(__dirname, 'admin/edit-video.html'),
          admin_settings: path.resolve(__dirname, 'admin/settings.html'),
        }
      }
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
