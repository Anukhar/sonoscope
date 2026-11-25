// Activité « Limites du matériel » : balayage de 20 Hz à 20 kHz (croissant ou décroissant), deux clics
// (on commence à entendre, on n'entend plus), puis une problématique : oreille ou matériel ?
import { fmtF } from '../lib/format.js';
import { HEARING_HIGH, HEARING_LOW } from '../lib/hearing.js';
import { createSweep } from './sweep.js';
import {
	LIMIT_MATERIALS,
	LIMIT_PROBLEM,
	compareRuns,
	heardBand,
	limitDiagnosis
} from '../lib/exercises.js';
import { $ } from '../dom.js';

const SWEEP_SECONDS = 40;
const MAX_RUNS = 6;
const HIT = ["J'entends le son !", "Je n'entends plus"];

// env = { st, fig, audio, start, stop, setF, setExam, endSweep } ; endSweep() termine tout balayage en cours.
export function initLimits(env) {
	const { st, fig, stop } = env;
	let mat = 'hp';
	let marks = [];
	let runs = [];

	const sweep = createSweep(
		{ ...env, endAny: env.endSweep },
		{
			owner: 'lim',
			low: HEARING_LOW,
			high: HEARING_HIGH,
			seconds: SWEEP_SECONDS,
			onTimeout: () => finish('Fin du balayage.')
		}
	);
	const dirButtons = (dir) => {
		$('limUp').setAttribute('aria-checked', dir === 'up');
		$('limDown').setAttribute('aria-checked', dir === 'down');
	};

	const val = (v) => (v === null ? '–' : fmtF(v));

	// Le résultat remplace l'écran de l'oscilloscope : matériel, mesures, problématique, essais.
	function renderScreen() {
		const last = runs.at(-1);
		$('limg').innerHTML =
			`<div class="lm-mat">${LIMIT_MATERIALS[last.mat]}</div>` +
			`<div class="lm-band">Entendu de <b>${val(last.lo)}</b> à <b>${val(last.hi)}</b></div>` +
			limitDiagnosis(last)
				.map((t) => `<p>${t}</p>`)
				.join('') +
			`<p class="lm-q">${LIMIT_PROBLEM}</p><p>${compareRuns(runs)}</p>` +
			'<table class="limtab">' +
			runs
				.map(
					(r) =>
						`<tr><td>${LIMIT_MATERIALS[r.mat]}</td><td><b>${val(r.lo)}</b></td><td><b>${val(r.hi)}</b></td></tr>`
				)
				.join('') +
			'</table>';
	}

	function render(msg = '') {
		fig.classList.toggle('lim', runs.length > 0);
		if (runs.length) renderScreen();
		const hint = runs.length
			? 'Résultat à l’écran. Recommence avec un autre matériel pour comparer.'
			: 'Choisis le matériel, lance un balayage, clique.';
		$('limRes').textContent = (msg ? msg + ' ' : '') + hint;
	}

	async function startSweep(dir) {
		if (!(await sweep.begin(dir))) return;
		marks = [];
		dirButtons(dir);
		$('limHit').disabled = false;
		$('limHit').textContent = HIT[0];
	}

	// Termine le balayage en cours et enregistre l'essai s'il y a au moins un clic.
	function finish(msg = '') {
		if (!sweep.mine()) return;
		const { dir } = st.sweep;
		end();
		if (marks.length) {
			runs = [...runs, { mat, ...heardBand(dir, marks) }].slice(-MAX_RUNS);
			render(msg);
		} else {
			render(`${msg} Aucun clic : vérifie le volume et la sortie audio.`.trim());
		}
	}

	// Remet l'interface au repos (appelé aussi par les autres activités, sans effet sur leur balayage).
	function end() {
		if (sweep.foreign()) return;
		sweep.release();
		dirButtons(null);
		$('limHit').disabled = true;
		$('limHit').textContent = 'Clique au bon moment';
	}

	$('limMat').addEventListener('click', (e) => {
		const b = e.target.closest('button[data-m]');
		if (!b) return;
		mat = b.dataset.m;
		document
			.querySelectorAll('#limMat button')
			.forEach((x) => x.setAttribute('aria-checked', x === b));
	});
	$('limUp').addEventListener('click', () => startSweep('up'));
	$('limDown').addEventListener('click', () => startSweep('down'));
	$('limHit').addEventListener('click', () => {
		if (!sweep.mine()) return;
		marks.push(st.f);
		if (marks.length === 1) {
			$('limHit').textContent = HIT[1];
			return;
		}
		finish();
		stop();
	});
	render();

	return {
		endSweep: end,
		hasResult: () => runs.length > 0,
		// ↻ : efface les essais.
		reset() {
			marks = [];
			runs = [];
			render();
		}
	};
}
