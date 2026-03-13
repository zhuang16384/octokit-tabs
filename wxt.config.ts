import { defineConfig } from 'wxt';
import preact from '@preact/preset-vite';

export default defineConfig({
    manifest: {
        permissions: [
            'tabs',
            'activeTab',
            'scripting',
            'storage',
            'unlimitedStorage',
            'downloads',
        ],
    },
    modules: [],
    vite: () => ({
        plugins: [preact()],
        resolve: {
            alias: {
                '@': '.',
                react: 'preact/compat',
                'react-dom': 'preact/compat',
            },
        },
    }),
});
