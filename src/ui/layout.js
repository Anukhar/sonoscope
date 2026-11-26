// Mise en page : panneaux empilés, onglets du panneau, mode projection.
import { $ } from '../dom.js';

// Empile les panneaux d'un même groupe dans une cellule : la hauteur est celle du plus grand,
// elle ne change pas d'un onglet à l'autre.
export function stackPanels() {
	const wrap = (ids) => {
		const els = ids.map((id) => $(id));
		const d = document.createElement('div');
		d.className = 'stack';
		els[0].before(d);
		els.forEach((e) => d.append(e));
	};
	wrap(['p-gen', 'p-act']);
}

// Onglets Instrument et Activités.
// env = { st, setExam, resetScreen, syncDbTop } ; resetScreen() vide l'écran (tracés, points).
export function initPanelTabs({ st, setExam, resetScreen, syncDbTop }) {
	const TABS = ['gen', 'act'];
	function showTab(k) {
		// Entrer dans Activités cache les valeurs : la classe doit mesurer. Seul l'œil les révèle.
		// Les valeurs ne sont cachées que dans Activités : on les montre en sortant.
		const inAct = !$('p-act').hidden;
		// Entrer dans Activités repart d'un écran vierge.
		if (k === 'act' && !inAct) resetScreen();
		if (k === 'act' && !inAct && !st.exam && !st.sweep) setExam(true);
		else if (k !== 'act' && inAct && st.exam) setExam(false);
		TABS.forEach((t) => {
			$('t-' + t).setAttribute('aria-selected', t === k);
			$('p-' + t).hidden = t !== k;
		});
		syncDbTop();
	}
	TABS.forEach((t, i) => {
		$('t-' + t).addEventListener('click', () => showTab(t));
		$('t-' + t).addEventListener('keydown', (e) => {
			const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
			if (d) {
				const n = TABS[(i + d + TABS.length) % TABS.length];
				showTab(n);
				$('t-' + n).focus();
			}
		});
	});
}

// Mode projection : plein écran, mesures en gros caractères.
// env = { redraw } : redessine l'oscilloscope, les frises et la liste des points (la taille change).
export function initProjection({ redraw }) {
	// Le plein écran peut être refusé par le navigateur : la projection fonctionne sans.
	async function setFullscreen(on) {
		try {
			if (on) await document.documentElement.requestFullscreen();
			else if (document.fullscreenElement) await document.exitFullscreen();
		} catch (err) {
			console.warn('Plein écran indisponible :', err);
		}
	}
	const isProj = () => document.body.classList.contains('proj');
	async function setProj(on) {
		const hb = document.querySelector('.hbtns');
		if (on) document.querySelector('.etat').append(hb);
		else document.querySelector('.hright').prepend(hb);
		document.body.classList.toggle('proj', on);
		$('projBtn').textContent = on ? '✕ Quitter' : '⛶ Projection';
		$('projBtn').setAttribute('aria-pressed', on);
		await setFullscreen(on);
		requestAnimationFrame(redraw);
	}
	$('projBtn').addEventListener('click', () => setProj(!isProj()));
	document.addEventListener('fullscreenchange', () => {
		if (!document.fullscreenElement && isProj()) setProj(false);
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && !e.kbHandled && isProj()) setProj(false);
	});
}
