// Mode d'emploi (fenêtre ⓘ), crédits (fenêtre ?) et aide-mémoire des raccourcis clavier.
import { $ } from '../dom.js';

export function initHelp() {
	function setKb(open) {
		$('kbPop').hidden = !open;
		$('kbBtn').setAttribute('aria-expanded', open);
	}
	function setHelp(open) {
		$('help').hidden = !open;
		$('kbBtn').classList.toggle('on', open);
		if (open) {
			setKb(false);
			$('helpX').focus();
		} else $('kbBtn').focus();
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
	$('kbBtn').addEventListener('click', (e) => {
		e.stopPropagation();
		setHelp(true);
	});
	document.addEventListener('click', (e) => {
		if (!e.target.closest('.kbwrap')) setKb(false);
	});
	// Échap ferme d'abord une fenêtre ou l'aide-mémoire ; `kbHandled` évite de quitter aussi la projection.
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
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && !$('kbPop').hidden) {
			setKb(false);
			e.kbHandled = true;
		}
	});
}
