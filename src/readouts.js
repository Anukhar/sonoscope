// Mesures au-dessus de l'écran (période, fréquence, domaine, hauteur, niveau) et alerte de volume.
import { isLoud, levelText, readoutTexts } from './lib/readouts.js';

const $ = (id) => document.getElementById(id);

const LOUD_TOAST_MS = 5000;

// env = { st, isCalibrated }
export function initReadouts({ st, isCalibrated }) {
	// Alerte à chaque passage au-dessus de 85 dB(A) pendant que le son joue.
	let loudOn = false,
		loudTimer = 0;
	function loudWarn(L) {
		const hi = isLoud(st.playing, L);
		if (hi && !loudOn) {
			$('loud').hidden = false;
			clearTimeout(loudTimer);
			loudTimer = setTimeout(() => {
				$('loud').hidden = true;
			}, LOUD_TOAST_MS);
		}
		if (!hi) {
			$('loud').hidden = true;
			clearTimeout(loudTimer);
		}
		loudOn = hi;
	}

	// Une mesure cachée (mode exercice) s'affiche « ? ».
	const show = (id, text) => {
		$(id).textContent = st.exam ? '?' : text;
		$(id).classList.toggle('hidden-val', st.exam);
	};

	return {
		render(L) {
			const t = readoutTexts(st.f, st.wave);
			show('rT', t.T);
			show('rF', t.F);
			show('rD', t.D);
			show('rH', t.H);
			const calibrated = isCalibrated();
			$('rL').textContent = levelText(L, calibrated).replace('-', '−');
			$('rLlab').title = calibrated ? 'Niveau calibré au sonomètre' : 'Niveau estimé (non calibré)';
			$('estNote').hidden = typeof L !== 'number' || calibrated;
			$('aTxt').textContent = levelText(L, calibrated);
			loudWarn(L);
			// Le niveau reste lisible même quand les autres valeurs sont cachées.
			$('rL').classList.remove('hidden-val');
		}
	};
}
