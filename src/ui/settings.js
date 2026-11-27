// Fenêtre ⚙ Réglages : effets sonores (interrupteur, volume, types de sons), durée de la bulle des niveaux,
// thème. Les choix sont mémorisés dans le navigateur ; `prefs` est lu en direct par les autres modules.
import { SETTINGS_DEFAULTS, parseSettings } from '../lib/settings.js';
import { readJSON, writeJSON } from '../storage.js';
import { $ } from '../dom.js';

const KEY = 'sonoscope.settings';

function load() {
	try {
		return parseSettings(readJSON(KEY));
	} catch (err) {
		console.warn('Réglages enregistrés invalides, valeurs par défaut rétablies :', err);
		writeJSON(KEY, SETTINGS_DEFAULTS);
		return { ...SETTINGS_DEFAULTS };
	}
}

export const prefs = load();

// clicks = { play(kind, { force }) } : bruits des commandes (clic d'essai au réglage du volume).
export function initSettings({ clicks }) {
	const save = () => writeJSON(KEY, prefs);

	function render() {
		$('sSnd').checked = prefs.sounds;
		$('sVol').value = String(prefs.volume);
		$('sVolTxt').textContent = `${prefs.volume} %`;
		$('sPush').checked = prefs.sndPush;
		$('sDetent').checked = prefs.sndDetent;
		$('sRadio').checked = prefs.sndRadio;
		$('sSndKinds').disabled = !prefs.sounds;
		$('sVol').disabled = !prefs.sounds;
		$('sTip').value = String(prefs.tipSeconds);
		$('sTipTxt').textContent = `${prefs.tipSeconds} s`;
	}
	const set = (key, value) => {
		Object.assign(prefs, parseSettings({ ...prefs, [key]: value }));
		save();
		render();
	};

	$('sSnd').addEventListener('change', (e) => set('sounds', e.target.checked));
	$('sVol').addEventListener('input', (e) => {
		set('volume', Number(e.target.value));
		clicks.play('push', { force: true });
	});
	$('sPush').addEventListener('change', (e) => set('sndPush', e.target.checked));
	$('sDetent').addEventListener('change', (e) => set('sndDetent', e.target.checked));
	$('sRadio').addEventListener('change', (e) => set('sndRadio', e.target.checked));
	$('sTip').addEventListener('input', (e) => set('tipSeconds', Number(e.target.value)));
	$('sTheme').addEventListener('click', () => $('thBtn').click());
	$('sReset').addEventListener('click', () => {
		Object.assign(prefs, SETTINGS_DEFAULTS);
		save();
		render();
	});

	function setOpen(open) {
		$('setDlg').hidden = !open;
		if (open) render();
		$(open ? 'setX' : 'setBtn').focus();
	}
	$('setBtn').addEventListener('click', () => setOpen(true));
	$('setX').addEventListener('click', () => setOpen(false));
	$('setDlg').addEventListener('click', (e) => {
		if (e.target === $('setDlg')) setOpen(false);
	});
	// Échap ferme la fenêtre ; `kbHandled` évite de quitter aussi la projection.
	document.addEventListener(
		'keydown',
		(e) => {
			if (e.key === 'Escape' && !$('setDlg').hidden) {
				setOpen(false);
				e.kbHandled = true;
			}
		},
		true
	);
	render();
}
