// Activité « Âge de l'oreille » : balayage de 8 à 20 kHz (croissant ou décroissant), l'élève
// clique quand il cesse d'entendre (ou commence à entendre). Repère indicatif, pas une mesure.
import { isNoise } from '../lib/acoustics.js';
import { sweepSummary } from '../lib/exercises.js';

const $ = (id) => document.getElementById(id);

const SWEEP_LOW = 8000;
const SWEEP_HIGH = 20000;
const SWEEP_SECONDS = 30;

// env = { st, audio, start, stop, setF, setExam } ; start et stop pilotent le son (et mettent l'écran à jour).
export function initAge({ st, audio, start, stop, setF, setExam, endSweep: endAny }) {
	// Dernière limite trouvée dans chaque sens (Hz).
	const res = { up: null, down: null };
	const showRes = (msg) => {
		$('swRes').innerHTML = sweepSummary(res, msg);
	};

	async function startSweep(dir) {
		endAny();
		if (st.exam) setExam(false);
		if (isNoise(st.wave)) {
			st.wave = 'sine';
			if (st.playing) stop();
		}
		if (!st.playing) await start();
		if (!audio.hasOscillator()) return;
		const from = dir === 'up' ? SWEEP_LOW : SWEEP_HIGH,
			to = dir === 'up' ? SWEEP_HIGH : SWEEP_LOW;
		st.wave = 'sine';
		const t0 = audio.rampFrequency(from, to, SWEEP_SECONDS);
		st.sweep = { owner: 'age', dir, from, to, t0, dur: SWEEP_SECONDS };
		$('swUp').setAttribute('aria-checked', dir === 'up');
		$('swDown').setAttribute('aria-checked', dir === 'down');
		$('swHit').disabled = false;
		$('swHit').textContent = dir === 'up' ? "Je n'entends plus" : "J'entends le son !";
		requestAnimationFrame(sweepLoop);
	}

	function sweepLoop() {
		const s = st.sweep;
		if (!s || audio.now() === null) return;
		const k = (audio.now() - s.t0) / s.dur;
		if (k >= 1) {
			endSweep(null);
			stop();
			showRes('Fin du balayage sans clic.');
			return;
		}
		setF(s.from * (s.to / s.from) ** k, 'sweep');
		requestAnimationFrame(sweepLoop);
	}

	// Termine le balayage ; f = fréquence trouvée (Hz), ou null s'il est interrompu sans résultat.
	function endSweep(f) {
		if (st.sweep && st.sweep.owner !== 'age') return;
		const s = st.sweep;
		st.sweep = null;
		$('swUp').setAttribute('aria-checked', false);
		$('swDown').setAttribute('aria-checked', false);
		$('swHit').disabled = true;
		$('swHit').textContent = "J'ai cliqué au bon moment";
		audio.holdFrequency();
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
