// Mise en page : panneaux empilés, onglets du panneau, sous-onglets des réglages, mode projection.

const $ = (id) => document.getElementById(id);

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
	wrap(['p-gen', 'p-osc', 'p-act']);
	wrap(['reg-osc', 'reg-niv']);
}

// Onglets Générateur, Réglages, Activités et sous-onglets des réglages.
// env = { st, setExam, syncDbTop }
export function initPanelTabs({ st, setExam, syncDbTop }) {
	const TABS = ['gen', 'osc', 'act'];
	function showTab(k) {
		// Entrer dans Activités cache les valeurs : la classe doit mesurer. Seul l'œil les révèle.
		// Les valeurs ne sont cachées que dans Activités : on les montre en sortant.
		const inAct = !$('p-act').hidden;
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

	$('regSeg').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		document
			.querySelectorAll('#regSeg button')
			.forEach((x) => x.setAttribute('aria-checked', x === b));
		['osc', 'niv'].forEach((k) => ($('reg-' + k).hidden = k !== b.dataset.r));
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
