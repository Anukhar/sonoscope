// Mode d'emploi (fenêtre ⓘ) et aide-mémoire des raccourcis clavier.

const $ = (id) => document.getElementById(id);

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
	$('helpBtn').addEventListener('click', () => setHelp(true));
	$('helpX').addEventListener('click', () => setHelp(false));
	$('help').addEventListener('click', (e) => {
		if (e.target === $('help')) setHelp(false);
	});
	$('kbBtn').addEventListener('click', (e) => {
		e.stopPropagation();
		setHelp(true);
	});
	document.addEventListener('click', (e) => {
		if (!e.target.closest('.kbwrap')) setKb(false);
	});
	// Échap ferme d'abord l'aide ou l'aide-mémoire ; `kbHandled` évite de quitter aussi la projection.
	document.addEventListener(
		'keydown',
		(e) => {
			if (e.key === 'Escape' && !$('help').hidden) {
				setHelp(false);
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
