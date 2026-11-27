// Commandes de l'oscilloscope : mémoriser les tracés (légende), effacer les points, cacher ou révéler
// les valeurs.
import { clearPoints } from '../lib/points.js';
import { isNoise } from '../lib/acoustics.js';
import { MAX_TRACES, addTrace, removeTrace, traceLabel } from '../lib/traces.js';
import { $ } from '../dom.js';

// env = { st, update, draw } ; retourne { setExam, renderTraces, resetScreen }.
export function initScopeControls({ st, update, draw }) {
	// Un seul bouton : il mémorise tant qu'il reste une couleur, puis efface tous les tracés.
	$('mem').addEventListener('click', () => {
		st.refs = st.refs.length < MAX_TRACES ? addTrace(st.refs, st, Math.random()) : [];
		renderTraces();
		draw();
	});
	$('refLg').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		st.refs = 'all' in b.dataset ? [] : removeTrace(st.refs, Number(b.dataset.s));
		renderTraces();
		draw();
	});
	// La légende est posée sur l'écran : un clic dessus ne place pas de point de mesure.
	$('refLg').addEventListener('pointerdown', (e) => e.stopPropagation());

	// Légende : le son en cours (vert, trait plein) puis chaque tracé mémorisé (pointillés de sa couleur).
	function renderTraces() {
		const full = st.refs.length >= MAX_TRACES;
		// Un bruit est aléatoire : sa courbe ne se compare pas, on ne la mémorise pas.
		$('mem').hidden = isNoise(st.wave) && !full;
		$('mem').textContent = full
			? 'Effacer les tracés'
			: `Mémoriser Tracé (${st.refs.length} / ${MAX_TRACES})`;
		$('refLg').hidden = st.refs.length === 0;
		const item = (cls, label, extra = '') => {
			const li = document.createElement('li');
			li.className = cls;
			const sw = document.createElement('i');
			const txt = document.createElement('span');
			txt.textContent = label;
			li.append(sw, txt);
			// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
			if (extra) li.insertAdjacentHTML('beforeend', extra);
			return li;
		};
		const head = item(
			'hd',
			'Tracés',
			'<button type="button" data-all aria-label="Effacer tous les tracés" title="Effacer tous les tracés">✕</button>'
		);
		const now = item('now', traceLabel(st, st.exam) + ' (en cours)');
		const refs = st.refs.map((r) =>
			item(
				`c${r.color} s${r.slot}`,
				traceLabel(r, st.exam),
				`<button type="button" data-s="${r.slot}" aria-label="Effacer ce tracé" title="Effacer ce tracé">✕</button>`
			)
		);
		$('refLg').replaceChildren(head, now, ...refs);
	}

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
	// Écran vierge : ni tracé mémorisé ni point de mesure (en entrant dans les activités).
	function resetScreen() {
		st.refs = [];
		clearPoints(st);
		st.pending = 0;
		update();
	}
	return { setExam, renderTraces, resetScreen };
}
