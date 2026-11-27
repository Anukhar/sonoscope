// Activité « Son ou bruit ? » : écouter un signal mystère (écran masqué) et reconnaître sa famille.
import { NOISES } from '../lib/acoustics.js';
import { soundOrNoiseFeedback } from '../lib/exercises.js';
import { pick, quizFrequency } from '../lib/random.js';
import { VLAB } from '../lib/waves.js';
import { $ } from '../dom.js';
import { revealAnswers, setAnswers, setFeedback, showScore } from './common.js';

const ANSWERS = '#sobAns button';
const KINDS = ['pur', 'complexe', 'bruit'];
const COMPLEX = ['triangle', 'square', 'sawtooth'];

// env = { st, fig, setExam, setF, setWave, start, eyeSync }
export function initSoundOrNoise({ st, fig, setExam, setF, setWave, start, eyeSync }) {
	const score = { ok: 0, n: 0 };
	let answer = null; // famille du signal en cours ('pur', 'complexe', 'bruit') ou null

	$('sobNew').addEventListener('click', async () => {
		const kind = pick(KINDS);
		const wave = kind === 'pur' ? 'sine' : kind === 'complexe' ? pick(COMPLEX) : pick(NOISES);
		answer = kind;
		setExam(true);
		fig.classList.add('listen');
		setF(quizFrequency());
		setWave(wave);
		if (!st.playing) await start();
		setAnswers(ANSWERS, true);
		setFeedback('sobFb', null);
		$('sobQ').textContent = 'Écoute : son pur, son complexe ou bruit (au sens physique) ?';
		eyeSync();
	});

	function reply(chosen) {
		const good = chosen ? chosen.dataset.k === answer : null;
		if (chosen) {
			score.n++;
			if (good) score.ok++;
		}
		showScore('sobScore', score);
		revealAnswers(ANSWERS, (b) => b.dataset.k === answer, chosen);
		// Le nom du signal ne sert qu'aux sons complexes et aux bruits ; un son pur est toujours le sinus.
		const waveName = answer === 'pur' ? '' : VLAB[st.wave].toLowerCase();
		const fb = soundOrNoiseFeedback(answer, waveName, st.f, good);
		setFeedback('sobFb', good);
		const freq = document.createElement('b');
		freq.className = 'sobf';
		freq.textContent = fb.freq;
		const note = document.createElement('span');
		note.className = 'sobn';
		note.textContent = fb.note;
		$('sobFb').append(
			fb.text,
			document.createElement('br'),
			freq,
			document.createElement('br'),
			note
		);
		answer = null;
		fig.classList.remove('listen');
		setExam(false);
		eyeSync();
	}
	$('sobAns').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b || !answer) return;
		reply(b);
	});
	$('sobEye').addEventListener('click', () => {
		if (answer) reply(null);
	});

	// ■ : abandonne la question en cours (le score est conservé).
	function stop() {
		if (!answer) return;
		answer = null;
		fig.classList.remove('listen');
		setExam(false);
		document.querySelectorAll(ANSWERS).forEach((b) => (b.disabled = true));
		// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
		$('sobQ').innerHTML = 'Clique sur le bouton <b>aléatoire</b> pour un nouveau signal mystère.';
	}

	return {
		syncEye() {
			$('sobEye').disabled = !answer;
		},
		stop,
		reset() {
			stop();
			score.ok = score.n = 0;
			showScore('sobScore', score);
			setAnswers(ANSWERS, false);
			setFeedback('sobFb', null);
			$('sobQ').textContent = "Écoute le signal et observe l'oscilloscope.";
		}
	};
}
