// Accordéon des activités : un volet ouvert à la fois ; il masque les autres pour avoir toute la place,
// et une croix le referme (sans réinitialiser l'activité) en réaffichant la liste.
// Ouvrir un volet change aussi l'écran (audiogramme, échelle des niveaux, mode écoute).
import { $ } from '../dom.js';

// Corps de chaque activité, dans l'ordre d'affichage des en-têtes.
const BODIES = {
	freq: 'actFreq',
	sob: 'actSob',
	lim: 'actLim',
	age: 'actAge',
	exp: 'actExp',
	aud: 'bsAud'
};

// env = { fig, redrawScope, fitLabels, fitPlist, hasExposureQuestion, hasAudiogramQuestion, hasLimitResult,
//         onChange } ; onChange() est appelé quand un volet s'ouvre ou se referme.
export function initActivityTabs(env) {
	const { fig, redrawScope, fitLabels, fitPlist } = env;
	let current = 'freq'; // activité courante : elle reste celle de l'écran même quand son volet est refermé
	let expanded = false; // au départ : toute la liste, aucun volet ouvert

	// Affiche le volet de l'activité courante seul (expanded) ou la liste des en-têtes, tous refermés.
	function render() {
		$('actAcc').classList.toggle('solo', expanded);
		for (const [key, body] of Object.entries(BODIES)) {
			const open = expanded && key === current,
				head = $('ah-' + key);
			head.setAttribute('aria-expanded', open);
			head.closest('.item').classList.toggle('open', open);
			$(body).hidden = !open;
		}
		$('actAcc').scrollTop = 0;
	}

	function setAct(k) {
		if (!(k in BODIES)) {
			throw new RangeError(
				`setAct : activité attendue parmi ${Object.keys(BODIES)} (reçu « ${k} »)`
			);
		}
		current = k;
		expanded = true;
		render();
		if (k !== 'sob') fig.classList.remove('listen');
		$('dbq').hidden = k !== 'exp' || !env.hasExposureQuestion();
		fig.classList.toggle('aud', k === 'aud' && env.hasAudiogramQuestion());
		fig.classList.toggle('lim', k === 'lim' && env.hasLimitResult());
		syncDbTop();
		requestAnimationFrame(fitPlist);
		env.onChange();
	}

	// Le bandeau du haut montre toujours une échelle au-dessus de l'oscilloscope : le spectre auditif,
	// ou l'échelle des niveaux sonores dans « Bruit et santé » (sans que l'écran bouge).
	function syncDbTop() {
		const on = !$('p-act').hidden && current === 'exp';
		const scale = document.querySelector('#dbTop .dbscale');
		if (on === !scale.hidden) return;
		scale.hidden = !on;
		$('spec').hidden = on;
		requestAnimationFrame(() => {
			redrawScope();
			fitLabels();
			fitPlist();
		});
	}

	$('actAcc').addEventListener('click', (e) => {
		const x = e.target.closest('.accx');
		if (x) {
			expanded = false;
			render();
			requestAnimationFrame(fitPlist);
			env.onChange();
			$('ah-' + x.dataset.a).focus();
			return;
		}
		const b = e.target.closest('.acct');
		if (b && !(expanded && b.dataset.a === current)) setAct(b.dataset.a);
	});

	// Flèches ↑ ↓, Début et Fin : passent d'un en-tête à l'autre (ceux qui sont visibles).
	$('actAcc').addEventListener('keydown', (e) => {
		const b = e.target.closest('.acct');
		if (!b || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
		const heads = [...document.querySelectorAll('#actAcc .acct')].filter((h) => h.offsetParent);
		const i = heads.indexOf(b);
		const n =
			e.key === 'Home'
				? 0
				: e.key === 'End'
					? heads.length - 1
					: (i + (e.key === 'ArrowDown' ? 1 : -1) + heads.length) % heads.length;
		e.preventDefault();
		e.stopPropagation();
		heads[n].focus();
	});

	render();
	return {
		setAct,
		syncDbTop,
		current: () => current,
		isExpanded: () => expanded,
		open: () => (expanded ? current : null)
	};
}
