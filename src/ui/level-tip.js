// Bulle affichée sur l'écran de l'oscilloscope à l'appui d'un bouton de niveau : elle s'estompe après la durée
// choisie dans Menu › Paramètres, ou se ferme par sa croix ou par l'appui d'un autre bouton de référence.
import { prefs } from './settings.js';
import { $ } from '../dom.js';

const FADE_MS = 600;

export function createLevelTip({ onCalibrate }) {
	const box = $('lvlTip');
	let fadeTimer = 0,
		hideTimer = 0;

	function hide() {
		clearTimeout(fadeTimer);
		clearTimeout(hideTimer);
		box.classList.remove('fade');
		box.hidden = true;
	}
	// calibrate : affiche le bouton « Calibrer au sonomètre » (niveau hors de portée).
	function show(text, { calibrate = false } = {}) {
		hide();
		$('lvlTipTxt').textContent = text;
		$('lvlTipCal').hidden = !calibrate;
		box.hidden = false;
		const ms = prefs.tipSeconds * 1000;
		fadeTimer = setTimeout(() => box.classList.add('fade'), ms);
		hideTimer = setTimeout(hide, ms + FADE_MS);
	}
	$('lvlTipX').addEventListener('click', hide);
	$('lvlTipCal').addEventListener('click', () => {
		hide();
		onCalibrate();
	});
	return { show, hide };
}
