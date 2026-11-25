// Activité « Âge de l'oreille » : balayage de 8 à 20 kHz (croissant ou décroissant), l'élève
// clique quand il cesse d'entendre (ou commence à entendre). Repère indicatif, pas une mesure.
import { sweepSummary } from '../lib/exercises.js';
import { HEARING_HIGH } from '../lib/hearing.js';
import { createSweep } from './sweep.js';
import { $ } from '../dom.js';

const SWEEP_LOW = 8000;
const SWEEP_SECONDS = 30;

// env = { st, audio, start, stop, setF, setExam, endSweep } ; start et stop pilotent le son (et mettent l'écran à jour).
export function initAge(env) {
	const { st, stop } = env;
	// Dernière limite trouvée dans chaque sens (Hz).
	const res = { up: null, down: null };
	const showRes = (msg) => {
		$('swRes').innerHTML = sweepSummary(res, msg);
	};
	const sweep = createSweep(
		{ ...env, endAny: env.endSweep },
		{
			owner: 'age',
			low: SWEEP_LOW,
			high: HEARING_HIGH,
			seconds: SWEEP_SECONDS,
			onTimeout() {
				endSweep(null);
				showRes('Fin du balayage sans clic.');
			}
		}
	);

	async function startSweep(dir) {
		if (!(await sweep.begin(dir))) return;
		$('swUp').setAttribute('aria-checked', dir === 'up');
		$('swDown').setAttribute('aria-checked', dir === 'down');
		$('swHit').disabled = false;
		$('swHit').textContent = dir === 'up' ? "Je n'entends plus" : "J'entends le son !";
	}

	// Termine le balayage ; f = fréquence trouvée (Hz), ou null s'il est interrompu sans résultat.
	function endSweep(f) {
		if (sweep.foreign()) return;
		const s = sweep.release();
		$('swUp').setAttribute('aria-checked', false);
		$('swDown').setAttribute('aria-checked', false);
		$('swHit').disabled = true;
		$('swHit').textContent = "J'ai cliqué au bon moment";
		if (s && f) res[s.dir] = f;
	}

	$('swUp').addEventListener('click', () => startSweep('up'));
	$('swDown').addEventListener('click', () => startSweep('down'));
	$('swHit').addEventListener('click', () => {
		if (!st.sweep) return;
		const f = st.f;
		endSweep(f);
		stop();
		showRes('');
	});

	return {
		endSweep,
		// ↻ : oublie les deux résultats.
		reset() {
			res.up = res.down = null;
			showRes('');
		}
	};
}
