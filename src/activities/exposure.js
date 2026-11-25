// Activité « Durée d'exposition » (Bruit et santé) : règle des 3 dB à partir de 8 h à 80 dB(A).
import { EXP, EXPCH, exposureFeedback } from '../lib/exercises.js';
import { pickDifferent } from '../lib/random.js';
import { dbx } from '../lib/scales.js';
import { $ } from '../dom.js';
import { revealAnswers, setAnswers, setFeedback, showScore } from './common.js';

const ANSWERS = '#expAns button';

// env = { eyeSync }
export function initExposure({ eyeSync }) {
	const score = { ok: 0, n: 0 };
	let question = null; // [niveau en dB(A), durée attendue]

	$('expAns').innerHTML = EXPCH.map(
		(d) => `<button type="button" data-d="${d}" disabled>${d}</button>`
	).join('');

	$('expNew').addEventListener('click', () => {
		question = pickDifferent(EXP, question, Math.random, (a, b) => a[0] === b[0]);
		const [level] = question;
		$('expL').textContent = level + ' dB(A)';
		setAnswers(ANSWERS, true);
		setFeedback('expFb', null);
		const x = dbx(level);
		$('dbq').style.left = x + '%';
		$('dbq').classList.toggle('flip', x > 75);
		$('dbqTxt').textContent = level + ' dB(A)';
		$('dbq').hidden = false;
		eyeSync();
	});

	function answer(chosen) {
		const good = chosen ? chosen.dataset.d === question[1] : null;
		if (chosen) {
			score.n++;
			if (good) score.ok++;
		}
		showScore('expScore', score);
		revealAnswers(ANSWERS, (b) => b.dataset.d === question[1], chosen);
		setFeedback('expFb', good, exposureFeedback(question, good));
		eyeSync();
	}
	$('expAns').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b || !question || b.disabled) return;
		answer(b);
	});
	$('expEye').addEventListener('click', () => {
		if (question && !$('expEye').disabled) answer(null);
	});

	return {
		hasQuestion: () => question !== null,
		syncEye() {
			$('expEye').disabled = !document.querySelector('#expAns button:not(:disabled)');
		},
		stop() {
			document.querySelectorAll(ANSWERS).forEach((b) => (b.disabled = true));
		},
		reset() {
			score.ok = score.n = 0;
			showScore('expScore', score);
			question = null;
			$('expL').textContent = '—';
			setAnswers(ANSWERS, false);
			setFeedback('expFb', null);
			$('dbq').hidden = true;
		}
	};
}
