// Accordéon des activités : un seul volet ouvert à la fois, toujours un d'ouvert.
// Ouvrir un volet change aussi l'écran (audiogramme, échelle des niveaux, mode écoute).
import { $ } from './common.js';

// Corps de chaque activité, dans l'ordre d'affichage des en-têtes.
const BODIES = { freq: 'actFreq', sob: 'actSob', age: 'actAge', exp: 'actExp', aud: 'bsAud' };

// env = { fig, redrawScope, fitLabels, fitPlist, hasExposureQuestion, hasAudiogramQuestion }
export function initActivityTabs(env) {
	const { fig, redrawScope, fitLabels, fitPlist } = env;
	let current = 'freq';

	// Place l'en-tête du volet ouvert en haut de la liste : il dispose ainsi de toute la hauteur.
	function scrollToOpen() {
		const acc = $('actAcc'),
			item = document.querySelector('#actAcc .item.open');
		acc.scrollTop = item.offsetTop - acc.offsetTop;
	}

	function setAct(k) {
		if (!(k in BODIES)) {
			throw new RangeError(
				`setAct : activité attendue parmi ${Object.keys(BODIES)} (reçu « ${k} »)`
			);
		}
		current = k;
		for (const [key, body] of Object.entries(BODIES)) {
			const open = key === k,
				head = $('ah-' + key);
			head.setAttribute('aria-expanded', open);
			// Le volet ouvert ne se referme pas : il y en a toujours un (modèle d'accordéon à volet obligatoire).
			if (open) head.setAttribute('aria-disabled', 'true');
			else head.removeAttribute('aria-disabled');
			head.closest('.item').classList.toggle('open', open);
			$(body).hidden = !open;
		}
		if (k !== 'sob') fig.classList.remove('listen');
		$('dbq').hidden = k !== 'exp' || !env.hasExposureQuestion();
		fig.classList.toggle('aud', k === 'aud' && env.hasAudiogramQuestion());
		syncDbTop();
		scrollToOpen();
		requestAnimationFrame(fitPlist);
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
		const b = e.target.closest('.acct');
		if (b && b.dataset.a !== current) setAct(b.dataset.a);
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

	return { setAct, syncDbTop, current: () => current };
}
