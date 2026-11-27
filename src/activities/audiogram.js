// Activité « Audiogramme » (Bac Pro) : lire un audiogramme fictif et reconnaître le profil.
import { APROF, audiogramFeedback } from '../lib/exercises.js';
import { audiogramSize, audiogramSvg, randomAudiogram } from '../lib/audiogram.js';
import { pickDifferent } from '../lib/random.js';
import { $ } from '../dom.js';
import { revealAnswers, setAnswers, setFeedback, showScore } from './common.js';

const ANSWERS = '#audAns button';

// env = { fig, eyeSync, redrawScope } ; redrawScope redessine l'écran de l'oscilloscope.
export function initAudiogram({ fig, eyeSync, redrawScope }) {
	const score = { ok: 0, n: 0 };
	let question = null; // clé du profil en cours
	let shown = null; // { ac, bc } affiché

	function draw(p) {
		shown = p;
		const { W, H } = audiogramSize(fig.clientWidth, fig.clientHeight);
		// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
		$('audg').innerHTML = audiogramSvg(p, W, H);
	}

	$('audNew').addEventListener('click', () => {
		question = pickDifferent(Object.keys(APROF), question);
		draw(randomAudiogram(question));
		fig.classList.add('aud');
		setAnswers(ANSWERS, true);
		setFeedback('audFb', null);
		eyeSync();
	});

	function answer(chosen) {
		const ans = APROF[question].ans,
			good = chosen ? chosen.dataset.p === ans : null;
		if (chosen) {
			score.n++;
			if (good) score.ok++;
		}
		showScore('audScore', score);
		revealAnswers(ANSWERS, (b) => b.dataset.p === ans, chosen);
		setFeedback('audFb', good, audiogramFeedback(question, good));
		eyeSync();
	}
	$('audAns').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b || !question || b.disabled) return;
		answer(b);
	});
	$('audEye').addEventListener('click', () => {
		if (question && !$('audEye').disabled) answer(null);
	});

	return {
		hasQuestion: () => question !== null,
		// Redessine l'audiogramme affiché (l'écran a changé de taille).
		redraw() {
			if (shown && fig.classList.contains('aud')) draw(shown);
		},
		syncEye() {
			$('audEye').disabled = !document.querySelector('#audAns button:not(:disabled)');
		},
		stop() {
			document.querySelectorAll(ANSWERS).forEach((b) => (b.disabled = true));
		},
		reset() {
			score.ok = score.n = 0;
			showScore('audScore', score);
			question = null;
			shown = null;
			fig.classList.remove('aud');
			setAnswers(ANSWERS, false);
			setFeedback('audFb', null);
			redrawScope();
		}
	};
}
