// Bruits des commandes, comme sur un vrai appareil : « clac » des boutons de référence, cran des sélecteurs,
// clic des boutons radio, des cases et des listes. Sons synthétisés (bruit filtré très court).
// Réglés dans la fenêtre ⚙ (interrupteur, volume, types de sons) ; coupés pendant une écoute (écran masqué,
// balayage de l'âge de l'oreille) pour ne pas fausser le test.
import { prefs } from './settings.js';
import { $ } from '../dom.js';

const SLIDE_MS = 45, // au plus un cran sonore toutes les 45 ms sur les curseurs continus
	REF_VOLUME = 40; // volume (%) auquel les gains ci-dessous s'appliquent tels quels

// kind -> [fréquence centrale du filtre (Hz), durée (s), gain, délai d'un second clic (s) ou 0, réglage]
const SOUNDS = {
	push: [2600, 0.006, 0.22, 0.07, 'sndPush'],
	detent: [4200, 0.003, 0.12, 0, 'sndDetent'],
	radio: [1700, 0.005, 0.18, 0, 'sndRadio']
};

export function initClicks({ st }) {
	let ctx = null,
		noise = null,
		lastSlide = 0;

	const listening = () => Boolean(st.sweep) || $('fig').classList.contains('listen');

	function burst(t, f, dur, gain) {
		const src = ctx.createBufferSource(),
			bp = ctx.createBiquadFilter(),
			g = ctx.createGain();
		src.buffer = noise;
		bp.type = 'bandpass';
		bp.frequency.value = f;
		bp.Q.value = 1.5;
		g.gain.setValueAtTime(gain, t);
		g.gain.exponentialRampToValueAtTime(0.001, t + dur);
		src.connect(bp).connect(g).connect(ctx.destination);
		src.start(t);
		src.stop(t + dur + 0.01);
	}

	// force : joue même si ce type de son est décoché (clic d'essai du volume).
	function play(kind, { force = false } = {}) {
		if (!(kind in SOUNDS))
			throw new RangeError(`clic : ${Object.keys(SOUNDS)} attendu (reçu ${kind})`);
		const [f, dur, gain, second, pref] = SOUNDS[kind];
		if (
			!prefs.sounds ||
			prefs.volume === 0 ||
			listening() ||
			(!force && !$('menuDlg').hidden) ||
			(!force && !prefs[pref])
		)
			return;
		if (!ctx) {
			ctx = new (window.AudioContext || window.webkitAudioContext)();
			noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.02), ctx.sampleRate);
			const d = noise.getChannelData(0);
			for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		}
		const k = prefs.volume / REF_VOLUME,
			t = ctx.currentTime;
		burst(t, f, dur, gain * k);
		if (second) burst(t + second, f * 1.3, dur, gain * k * 0.6);
	}

	// Les commandes de la fenêtre Paramètres ont leur propre clic d'essai.
	const inSettings = (el) => Boolean(el.closest('#setDlg'));

	// Boutons de référence (fréquences, niveaux).
	document.addEventListener('click', (e) => {
		if (e.target.closest('#presets button, #lvlPresets button')) play('push');
	});
	// Sélecteurs : un cran par pas pour les réglages à crans, limité dans le temps pour les curseurs continus.
	document.addEventListener('input', (e) => {
		const el = e.target;
		if (!(el instanceof HTMLInputElement) || el.type !== 'range' || inSettings(el)) return;
		const now = performance.now();
		if (el.id === 'fs' || el.id === 'as') {
			if (now - lastSlide < SLIDE_MS) return;
			lastSlide = now;
		}
		play('detent');
	});
	// Boutons radio, cases à cocher et listes déroulantes (type de signal).
	document.addEventListener('change', (e) => {
		const el = e.target;
		if (inSettings(el)) return;
		if (
			el instanceof HTMLSelectElement ||
			(el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox'))
		)
			play('radio');
	});
	return { play };
}
