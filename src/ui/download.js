// Bouton « Télécharger » : enregistre l'application (un seul fichier HTML) pour l'utiliser hors ligne.
const $ = (id) => document.getElementById(id);

export const DOWNLOAD_NAME = 'sonoscope.html';

// Récupère le fichier servi, tel qu'il est publié (et non le DOM modifié par l'application).
export async function fetchAppHtml(url) {
	const res = await fetch(url);
	if (!res.ok)
		throw new Error(`Téléchargement impossible : le serveur répond ${res.status} (attendu 200)`);
	const html = await res.text();
	// Un fichier autonome n'appelle aucun script externe : sinon c'est la version de développement.
	if (/<script[^>]*\ssrc=/i.test(html)) {
		throw new Error(
			'Fichier non autonome (version de développement) : lance « npm run build » puis ouvre dist/index.html'
		);
	}
	return html;
}

export function initDownload() {
	$('dlBtn').addEventListener('click', async () => {
		try {
			const html = await fetchAppHtml(location.href.split('#')[0]);
			const a = document.createElement('a');
			a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
			a.download = DOWNLOAD_NAME;
			a.click();
			URL.revokeObjectURL(a.href);
		} catch (e) {
			alert(`${e.message}\nOuvrez l'application depuis son adresse web pour la télécharger.`);
		}
	});
}
