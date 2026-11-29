// Générateur : fréquence, amplitude, forme d'onde, étalonnage au sonomètre, réglages de l'oscilloscope
// (base de temps, sensibilité) et démarrage du son.
import { createAudio } from './audio.js';
import { AW, isNoise, levelDBA } from './lib/acoustics.js';
import { fmtF, fmtT, nf } from './lib/format.js';
import { calibrationNote, noiseDescription } from './lib/readouts.js';
import {
	FMAX,
	FMIN,
	TBS,
	VSS,
	POS_X_MAX,
	POS_Y_MAX,
	currentSensitivity,
	currentTimebase,
	f2s,
	rel,
	s2f,
	roundSliderFrequency
} from './lib/scales.js';
import { SWEEPS, currentSweep } from './lib/spot.js';
import { KINDS, VLAB, kindOf } from './lib/waves.js';
import { NZA } from './noise-tables.js';
import { cal, clearCal, saveCal } from './state.js';
import { $, renderList } from './dom.js';
import { amplitudeForLevel, levelReachable, parseTyped } from './lib/typed.js';
import { makeEditable } from './ui/inline-edit.js';
import { createLevelTip } from './ui/level-tip.js';
import { LEVELS, levelInfo } from './lib/levels.js';

// Fréquences de référence, une par repère du cours : infrason, limite basse, grave, la du diapason,
// référence du dB(A), aigu (âge de l'oreille), limite haute, ultrason.
const PRESETS = [20, 320, 440, 4000, 15000, 20000];

// Cran d'un curseur : indice du calibre dans sa liste (erreur si la valeur n'en fait pas partie).
function stepOf(list, v, name) {
	const i = list.indexOf(v);
	if (i < 0) throw new RangeError(`${name} : valeur parmi ${list} attendue (reçu ${v})`);
	return i;
}

// env = { st, update, endSweep } ; endSweep() interrompt un balayage de l'âge en cours.
export function initGenerator({ st, update, endSweep }) {
	const audio = createAudio(st);
	const calKey = () => (isNoise(st.wave) ? st.wave : 'sine');
	const isCalibrated = () => Boolean(cal[calKey()]?.ok);

	// --- curseurs à crans des réglages (la position est l'indice du calibre) et fréquences de référence
	$('tb').max = TBS.length - 1;
	$('vs').max = VSS.length - 1;
	$('sw').max = SWEEPS.length; // dernier cran : vitesse réelle
	renderList('presets', PRESETS, (p) => `<button type="button" data-f="${p}">${fmtF(p)}</button>`);
	renderList(
		'lvlPresets',
		LEVELS,
		(l) => `<button type="button" data-l="${l}">${l ? l + ' dB' : 'Silence'}</button>`
	);

	// --- fréquence et amplitude
	// from : origine du changement ('slider', 'sweep') pour ne pas réécrire le curseur déplacé ; 'preset' : clic
	// sur un bouton de référence, seul cas où ce bouton s'affiche enfoncé.
	function setF(f, from) {
		const n = Number(f);
		if (!Number.isFinite(n))
			throw new RangeError(`setF : fréquence numérique attendue (reçu ${f})`);
		if (from !== 'sweep' && st.sweep) endSweep();
		st.f = Math.min(FMAX, Math.max(FMIN, n));
		st.preset = from === 'preset' ? st.f : null;
		if (from !== 'slider') $('fs').value = f2s(st.f);
		if (from !== 'sweep') audio.applyFrequency();
		update();
	}
	// preset : niveau (dB) du bouton de référence cliqué, seul cas où ce bouton s'affiche enfoncé.
	function setA(a, preset = null) {
		const n = Number(a);
		if (!Number.isFinite(n))
			throw new RangeError(`setA : amplitude numérique attendue (reçu ${a})`);
		st.a = n;
		st.lvlPreset = preset;
		audio.applyLevel();
		update();
	}
	$('fs').addEventListener('input', (e) =>
		setF(roundSliderFrequency(s2f(Number(e.target.value))), 'slider')
	);
	const tip = createLevelTip({ onCalibrate: () => $('calOpen').click() });
	$('presets').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		tip.hide();
		setF(b.dataset.f, 'preset');
	});
	// Niveau de référence : amplitude qui donne ce niveau en dB(A), et bulle explicative sur l'écran.
	// Hors de portée du haut-parleur (🔒), le niveau ne change pas et la bulle propose de calibrer.
	const levelAt100 = () => levelDBA({ ...st, a: 100 }, cal, NZA);
	const rangeText = (L100) =>
		typeof L100 === 'number'
			? `Hors de portée : ${Math.round(L100 - 60)} à ${Math.round(L100)} dB(A) avec la calibration actuelle.`
			: 'Pas de niveau en dB(A) au-delà de 20 kHz.';
	$('lvlPresets').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		const l = Number(b.dataset.l);
		if (l === 0) {
			tip.show(levelInfo(0));
			return setA(0, 0);
		}
		const L100 = levelAt100();
		if (typeof L100 !== 'number' || !levelReachable(l, L100)) {
			tip.show(`${levelInfo(l)}\n${rangeText(L100)}`, { calibrate: typeof L100 === 'number' });
			return;
		}
		tip.show(levelInfo(l));
		setA(amplitudeForLevel(l, L100), l);
	});
	$('as').addEventListener('input', (e) => setA(100 * 10 ** (Number(e.target.value) / 20)));

	// --- valeurs modifiables au clavier : fréquence (« 2k » = 2000 Hz) et niveau en dB(A)
	const fEdit = makeEditable($('fTxt'), {
		label: 'Fréquence en hertz',
		current: () => (isNoise(st.wave) ? null : String(Math.round(st.f))),
		commit: (text) => {
			const v = parseTyped(text, { kilo: true });
			if (v !== null && v > 0) setF(v);
		}
	});
	const aEdit = makeEditable($('aTxt'), {
		label: 'Niveau sonore en dB(A)',
		current: () => {
			const L = levelDBA(st, cal, NZA);
			return typeof L === 'number' ? String(Math.round(L)) : null;
		},
		commit: (text) => {
			const v = parseTyped(text),
				L100 = levelDBA({ ...st, a: 100 }, cal, NZA);
			if (v !== null && typeof L100 === 'number') setA(amplitudeForLevel(v, L100));
		}
	});

	// --- forme d'onde : liste déroulante groupée par famille (son pur, son complexe, bruit)
	const FAMILY = { pur: 'Son pur', complexe: 'Son complexe', bruit: 'Bruit' };
	// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
	$('wave').innerHTML = Object.entries(KINDS)
		.map(
			([k, waves]) =>
				`<optgroup label="${FAMILY[k]}">${waves
					.map(
						(w) =>
							`<option value="${w}">${FAMILY[k]} · ${w === 'sine' ? 'Sinusoïde' : VLAB[w]}</option>`
					)
					.join('')}</optgroup>`
		)
		.join('');
	function setWave(v) {
		kindOf(v); // erreur explicite pour un signal inconnu
		const was = st.wave;
		st.wave = v;
		if (st.playing && (isNoise(was) || isNoise(v))) {
			stop();
			start();
		} else audio.applyWave();
		update();
	}
	$('wave').addEventListener('change', (e) => setWave(e.target.value));

	// --- oscilloscope : base de temps et sensibilité, manuelles ou automatiques
	const tbNow = () => currentTimebase(st);
	const vsNow = () => currentSensitivity(st);
	$('tb').addEventListener('input', (e) => {
		st.tb = TBS[Number(e.target.value)];
		update();
	});
	$('vs').addEventListener('input', (e) => {
		st.vs = VSS[Number(e.target.value)];
		update();
	});
	// Positions : curseur en divisions ; un double-clic remet à 0.
	for (const [id, key, max] of [
		['posX', 'posX', POS_X_MAX],
		['posY', 'posY', POS_Y_MAX]
	]) {
		const input = $(id);
		const set = (v) => {
			if (!Number.isFinite(v) || Math.abs(v) > max)
				throw new RangeError(`${id} : valeur entre ${-max} et ${max} attendue (reçu ${v})`);
			st[key] = v;
			update();
		};
		input.addEventListener('input', (e) => set(Number(e.target.value)));
		input.addEventListener('dblclick', () => set(0));
	}
	$('tbAuto').addEventListener('change', (e) => {
		const v = tbNow();
		st.tbAuto = e.target.checked;
		if (!st.tbAuto) st.tb = v;
		update();
	});
	$('vsAuto').addEventListener('change', (e) => {
		const v = vsNow();
		st.vsAuto = e.target.checked;
		if (!st.vsAuto) st.vs = v;
		update();
	});

	// --- affichage, interrupteur à 3 positions : tracé seul, spot + tracé (le spot avance sur le tracé estompé), spot seul
	const DISP = [
		[true, false],
		[true, true],
		[false, true]
	];
	const dispOf = () => (st.trace && st.spot ? 1 : st.spot ? 2 : 0);
	document.querySelectorAll('input[name="disp"]').forEach((r) =>
		r.addEventListener('change', (e) => {
			const d = DISP[Number(e.target.value)];
			if (!d) throw new RangeError(`affichage : 0, 1 ou 2 attendu (reçu ${e.target.value})`);
			const wasSpot = st.spot;
			[st.trace, st.spot] = d;
			if (st.spot && !wasSpot) st.spotPhase = 0;
			update();
		})
	);
	// --- vitesse du balayage du spot, manuelle ou automatique
	$('sw').addEventListener('input', (e) => {
		const i = Number(e.target.value);
		st.swReal = i === SWEEPS.length;
		if (!st.swReal) st.sw = SWEEPS[i];
		update();
	});
	$('swAuto').addEventListener('change', (e) => {
		const v = currentSweep(st);
		st.swAuto = e.target.checked;
		if (!st.swAuto) st.sw = v;
		st.swReal = false;
		update();
	});

	// --- étalonnage au sonomètre (un par type de signal), dans une fenêtre
	function setCalDialog(open) {
		$('calDlg').hidden = !open;
		if (open) {
			// La dernière valeur saisie reste dans le champ : une nouvelle mesure la remplace.
			$('calIn').value = isCalibrated() ? String(cal[calKey()].m) : '';
			syncCalClear();
			$('calIn').focus();
			$('calIn').select();
		} else $('calOpen').focus();
	}
	$('calOpen').addEventListener('click', () => setCalDialog(true));
	$('calX').addEventListener('click', () => setCalDialog(false));
	$('calDlg').addEventListener('click', (e) => {
		if (e.target === $('calDlg')) setCalDialog(false);
	});
	$('calDlg').addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			e.kbHandled = true;
			setCalDialog(false);
		} else if (e.key === 'Enter' && e.target === $('calIn')) {
			// Sans preventDefault, l'Entrée rouvrirait la fenêtre sur le bouton qui reprend le focus.
			e.preventDefault();
			$('calBtn').click();
		}
	});
	$('calBtn').addEventListener('click', () => {
		const m = Number($('calIn').value),
			k = calKey();
		if (!m || st.a <= 0) return;
		cal[k] = {
			L: m - 20 * Math.log10(st.a / 100) - (k === 'sine' ? AW(st.f) : 0),
			m, // valeur lue au sonomètre, affichée sur le bouton
			ok: true
		};
		saveCal();
		setCalDialog(false);
		update();
	});
	const syncCalClear = () => ($('calInX').hidden = $('calIn').value === '');
	$('calIn').addEventListener('input', syncCalClear);
	$('calInX').addEventListener('click', () => {
		$('calIn').value = '';
		syncCalClear();
		$('calIn').focus();
	});
	$('calDel').addEventListener('click', () => {
		clearCal(calKey());
		update();
	});

	// --- son
	let audioFailed = false; // l'audio n'a pas démarré : le message reste affiché jusqu'au prochain essai
	async function start() {
		audioFailed = false;
		try {
			// Faux si un arrêt est arrivé pendant la reprise du contexte audio : le son reste coupé.
			if (!(await audio.start())) return;
			st.playing = true;
		} catch (err) {
			console.error('Son indisponible :', err);
			st.playing = false;
			audioFailed = true;
			update();
			return;
		}
		update();
	}
	function stop() {
		if (st.sweep) endSweep();
		audio.stop();
		st.playing = false;
		update();
	}
	$('play').addEventListener('click', () => (st.playing ? stop() : start()));

	// Boutons des niveaux de référence : enfoncé = bouton cliqué dont le niveau est toujours joué ; 🔒 = hors de
	// la course du curseur.
	function syncLevelPresets() {
		const L100 = levelAt100(),
			L = levelDBA(st, cal, NZA);
		document.querySelectorAll('#lvlPresets button').forEach((b) => {
			const l = Number(b.dataset.l);
			if (l === 0) {
				b.setAttribute('aria-pressed', String(st.lvlPreset === 0 && L === null));
				b.title = levelInfo(0);
				return;
			}
			const ok = typeof L100 === 'number' && levelReachable(l, L100);
			// sans calibration au sonomètre, le niveau n'est qu'une estimation (≈)
			b.textContent = ok ? `${isCalibrated() ? '' : '≈ '}${l} dB` : `🔒 ${l} dB`;
			b.classList.toggle('lock', !ok);
			b.setAttribute(
				'aria-pressed',
				String(st.lvlPreset === l && typeof L === 'number' && Math.round(L) === l)
			);
			b.title = ok ? levelInfo(l) : `${levelInfo(l)}\n${rangeText(L100)}`;
		});
	}

	return {
		audio,
		setF,
		setA,
		setWave,
		start,
		stop,
		tbNow,
		vsNow,
		isCalibrated,
		// Niveau en dB(A) : null (silence), undefined (ultrasons) ou nombre.
		level: () => levelDBA(st, cal, NZA),
		// Met à jour les commandes du générateur d'après l'état.
		render() {
			const f = st.f,
				nz = isNoise(st.wave);
			$('wave').value = st.wave;
			fEdit.sync();
			aEdit.sync();
			$('fTxt').textContent = nz ? '—' : fmtF(f);
			$('nzNote').hidden = !nz;
			if (nz) $('nzDesc').textContent = noiseDescription(st.wave);
			$('fctl').hidden = nz;
			$('presGrp').hidden = nz;
			document
				.querySelectorAll('#presets button')
				.forEach((b) =>
					b.setAttribute(
						'aria-pressed',
						!nz && st.preset !== null && Math.abs(Number(b.dataset.f) - st.preset) < 0.5
					)
				);
			$('as').value = rel(st.a);
			syncLevelPresets();
			$('calSt').textContent = calibrationNote(isCalibrated(), nz);
			// Valeur mesurée (en bleu) pour le type de signal joué, ou « – dB(A) » sans mesure.
			const measured = isCalibrated() ? cal[calKey()].m : null;
			$('calVal').textContent = measured === null ? '– dB(A)' : `${nf(measured, 1)} dB(A)`;
			$('calDel').hidden = measured === null;
			$('calOpen').textContent = measured === null ? 'Calibration' : 'Calibré';
			$('calOpen').classList.toggle('on', measured !== null);
			const tb = tbNow(),
				vs = vsNow();
			$('tbTxt').textContent = fmtT(tb) + ' / div';
			$('vsTxt').textContent = nf(vs, 1) + ' V / div';
			$('posXTxt').textContent = nf(st.posX, 1) + ' div';
			$('posYTxt').textContent = nf(st.posY, 1) + ' div';
			$('posX').value = String(st.posX);
			$('posY').value = String(st.posY);
			$('tb').value = String(stepOf(TBS, tb, 'base de temps'));
			$('tb').disabled = st.tbAuto;
			// Cases recochées d'après l'état : Firefox restaure les anciennes coches au rechargement.
			$('tbAuto').checked = st.tbAuto;
			$('vsAuto').checked = st.vsAuto;
			$('swAuto').checked = st.swAuto;
			$('vs').value = String(stepOf(VSS, vs, 'sensibilité'));
			$('vs').disabled = st.vsAuto;
			document.querySelector(`input[name="disp"][value="${dispOf()}"]`).checked = true;
			const real = st.spot && st.swReal && !st.swAuto;
			$('sw').value = String(
				real ? SWEEPS.length : stepOf(SWEEPS, currentSweep(st), 'vitesse du balayage')
			);
			$('swVal').textContent = real ? 'Réelle' : `${nf(currentSweep(st), 1)} s / écran`;
			$('sw').disabled = st.swAuto || !st.spot;
			$('swAuto').disabled = !st.spot;
			$('playAct').textContent = st.playing
				? '■ Arrêter le son'
				: audioFailed
					? '⚠ Son indisponible'
					: '▶ Démarrer le son';
			const playLabel = st.playing
				? 'Arrêter le son'
				: audioFailed
					? 'Son indisponible'
					: 'Démarrer le son';
			$('cmdPlay').setAttribute('aria-pressed', st.playing);
			$('cmdPlay').title = playLabel;
			$('cmdPlay').setAttribute('aria-label', playLabel);
			$('led').classList.toggle('on', st.playing);
			$('nyq').hidden = f <= 22000;
			$('ledTxt').textContent = st.playing
				? 'Son en cours'
				: audioFailed
					? 'Son indisponible'
					: 'Son arrêté';
		}
	};
}
