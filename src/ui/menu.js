// Menu (☰ ou Échap) : fenêtre par-dessus l'application qui regroupe réglages, aide, crédits, thème et
// téléchargement. Le son est coupé tant qu'elle est ouverte, puis repris s'il jouait. Réglages, mode d'emploi et crédits
// s'ouvrent par-dessus le menu, qui reste ouvert dessous : en les fermant, on revient au menu.
import { $ } from '../dom.js';

// env = { st, start, stop } : état partagé et commandes du son du générateur.
export function initMenu({ st, start, stop }) {
	let resume = false;
	const isOpen = () => !$('menuDlg').hidden;

	function setMenu(open) {
		if (open === isOpen()) return;
		$('menuDlg').hidden = !open;
		$('menuBtn').setAttribute('aria-expanded', open);
		if (open) {
			// Un balayage (âge de l'oreille) n'est pas relancé à la reprise : il se termine avec l'arrêt.
			resume = st.playing && !st.sweep;
			stop(); // aussi un démarrage encore en attente du contexte audio
			$('menuResume').focus();
		} else {
			if (resume) start();
			resume = false;
			$('menuBtn').focus();
		}
	}

	$('menuBtn').addEventListener('click', () => setMenu(true));
	$('menuX').addEventListener('click', () => setMenu(false));
	$('menuResume').addEventListener('click', () => setMenu(false));
	// ↑ ↓ passent d'une entrée à l'autre (en boucle), Début et Fin vont aux extrémités ; Entrée valide.
	const items = () => [...$('menuDlg').querySelectorAll('.menuitem')];
	$('menuDlg').addEventListener('keydown', (e) => {
		const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
		if (!keys.includes(e.key)) return;
		const list = items(),
			at = list.indexOf(document.activeElement),
			next =
				e.key === 'Home'
					? 0
					: e.key === 'End'
						? list.length - 1
						: (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
		list[next].focus();
		e.preventDefault();
	});
	// Échap en dernier recours : aucune fenêtre, saisie, liste ou projection à fermer (`kbHandled`).
	document.addEventListener('keydown', (e) => {
		if (e.key !== 'Escape' || e.kbHandled) return;
		setMenu(!isOpen());
		e.kbHandled = true;
	});
}
