// Mode d'emploi et crédits : fenêtres ouvertes depuis le menu, qui reste ouvert dessous.
import { $ } from '../dom.js';

export function initHelp() {
	function setHelp(open) {
		$('help').hidden = !open;
		$(open ? 'helpX' : 'helpBtn').focus();
	}
	function setCredits(open) {
		$('credits').hidden = !open;
		$(open ? 'crX' : 'crBtn').focus();
	}
	$('helpBtn').addEventListener('click', () => setHelp(true));
	$('helpX').addEventListener('click', () => setHelp(false));
	$('help').addEventListener('click', (e) => {
		if (e.target === $('help')) setHelp(false);
	});
	$('crBtn').addEventListener('click', () => setCredits(true));
	$('crX').addEventListener('click', () => setCredits(false));
	$('credits').addEventListener('click', (e) => {
		if (e.target === $('credits')) setCredits(false);
	});
	// Échap ferme d'abord une fenêtre ; `kbHandled` évite de quitter aussi la projection ou d'ouvrir le menu.
	document.addEventListener(
		'keydown',
		(e) => {
			if (e.key !== 'Escape') return;
			if (!$('help').hidden) {
				setHelp(false);
				e.kbHandled = true;
			} else if (!$('credits').hidden) {
				setCredits(false);
				e.kbHandled = true;
			}
		},
		true
	);
}
