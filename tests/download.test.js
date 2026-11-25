import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchAppHtml } from '../src/ui/download.js';

afterEach(() => vi.unstubAllGlobals());

describe('fetchAppHtml', () => {
	it('renvoie le texte du fichier servi', async () => {
		vi.stubGlobal('fetch', async () => ({ ok: true, text: async () => '<html></html>' }));
		expect(await fetchAppHtml('http://x/')).toBe('<html></html>');
	});
	it('refuse la version de développement, qui dépend de scripts externes', async () => {
		vi.stubGlobal('fetch', async () => ({
			ok: true,
			text: async () => '<script type="module" src="/src/main.js"></script>'
		}));
		await expect(fetchAppHtml('http://x/')).rejects.toThrow('non autonome');
	});
	it('lève une erreur explicite si le serveur refuse', async () => {
		vi.stubGlobal('fetch', async () => ({ ok: false, status: 404 }));
		await expect(fetchAppHtml('http://x/')).rejects.toThrow('404');
	});
});
