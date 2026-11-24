import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Le build produit un seul fichier dist/index.html (CSS et JS en ligne).
export default defineConfig({
	plugins: [viteSingleFile()],
	test: {
		environment: 'node',
		include: ['tests/**/*.test.js']
	}
});
