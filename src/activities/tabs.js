// Sous-onglets des activités : Calcul de fréquence, Âge de l'oreille, Son ou bruit ?,
// Bruit et santé (durée d'exposition) et Audiogramme (affiché dans « Bruit et santé »).
import { $ } from './common.js';

// env = { fig, redrawScope, fitLabels, fitPlist, hasExposureQuestion, hasAudiogramQuestion }
export function initActivityTabs(env) {
	const { fig, redrawScope, fitLabels, fitPlist } = env;
	let bs = 'dur'; // sous-onglet de « Bruit et santé » : 'dur' ou 'aud'
	let current = 'freq';

	function setAct(k) {
		current = k;
		const selected = k === 'exp' && bs === 'aud' ? 'aud' : k;
		document
			.querySelectorAll('#actSeg button')
			.forEach((b) => b.setAttribute('aria-checked', b.dataset.a === selected));
		$('actFreq').hidden = k !== 'freq';
		$('actAge').hidden = k !== 'age';
		$('actSob').hidden = k !== 'sob';
		$('actExp').hidden = k !== 'exp';
		if (k !== 'sob') fig.classList.remove('listen');
		$('dbq').hidden = k !== 'exp' || bs !== 'dur' || !env.hasExposureQuestion();
		fig.classList.toggle('aud', k === 'exp' && bs === 'aud' && env.hasAudiogramQuestion());
		syncDbTop();
	}

	// Le bandeau du haut montre toujours une échelle au-dessus de l'oscilloscope : le spectre auditif,
	// ou l'échelle des niveaux sonores dans « Bruit et santé » (sans que l'écran bouge).
	function syncDbTop() {
		const on = !$('p-act').hidden && current === 'exp' && bs === 'dur';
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

	function setBs(k) {
		bs = k;
		$('bsDur').hidden = k !== 'dur';
		$('bsAud').hidden = k !== 'aud';
		setAct('exp');
	}

	$('actSeg').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		const a = b.dataset.a;
		if (a === 'aud') setBs('aud');
		else if (a === 'exp') setBs('dur');
		else setAct(a);
	});

	return { setAct, setBs, syncDbTop, bs: () => bs };
}
