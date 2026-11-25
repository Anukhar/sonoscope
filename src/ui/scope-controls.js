// Commandes de l'oscilloscope : mémoriser la trace, effacer les points, cacher ou révéler les valeurs.
import { clearPoints } from '../lib/points.js';

const $ = (id) => document.getElementById(id);

// env = { st, update, draw } ; retourne { setExam }.
export function initScopeControls({ st, update, draw }) {
	$('mem').addEventListener('click', () => {
		st.ref = { f: st.f, a: st.a, wave: st.wave };
		draw();
	});
	$('clr').addEventListener('click', () => {
		st.ref = null;
		clearPoints(st);
		st.pending = 0;
		update();
	});
	$('ptsClr').addEventListener('click', () => {
		clearPoints(st);
		st.pending = 0;
		update();
	});

	// Mode exercice : les valeurs sont cachées (« ? »), seul l'œil les révèle.
	function setExam(on) {
		st.exam = on;
		$('bench').classList.toggle('exam', on);
		$('ro').classList.toggle('exam', on);
		const lab = on ? 'Révéler les valeurs' : 'Cacher les valeurs';
		$('exBtn').setAttribute('aria-pressed', on);
		$('exBtn').title = lab;
		$('exBtn').setAttribute('aria-label', lab);
		update();
	}
	$('exBtn').addEventListener('click', () => setExam(!st.exam));
	return { setExam };
}
