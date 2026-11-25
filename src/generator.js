// Générateur : fréquence, intensité, forme d'onde, étalonnage au sonomètre, réglages de l'oscilloscope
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
	currentSensitivity,
	currentTimebase,
	f2s,
	rel,
	s2f
} from './lib/scales.js';
import { SWEEPS, currentSweep, realSweep, slowdown } from './lib/spot.js';
import { KINDS, VLAB, kindOf } from './lib/waves.js';
import { NZA } from './noise-tables.js';
import { cal, resetCal, saveCal } from './state.js';
import { $ } from './dom.js';
import { HEARING_HIGH, HEARING_LOW } from './lib/hearing.js';

const PRESETS = [10, 20, 320, 440, 2000, 15000, 20000, 22000];
const PRESET_GROUPS = [
	['Infrasons', PRESETS.filter((p) => p < HEARING_LOW)],
	['Audibles', PRESETS.filter((p) => p >= HEARING_LOW && p <= HEARING_HIGH)],
	['Ultrasons', PRESETS.filter((p) => p > HEARING_HIGH)]
];

// env = { st, update, endSweep } ; endSweep() interrompt un balayage de l'âge en cours.
export function initGenerator({ st, update, endSweep }) {
	const audio = createAudio(st);
	const calKey = () => (isNoise(st.wave) ? st.wave : 'sine');
	const isCalibrated = () => Boolean(cal[calKey()]?.ok);

	// --- listes de réglages et fréquences de référence
	$('vs').innerHTML = VSS.map((v) => `<option value="${v}">${nf(v, 1)} u.a. / div</option>`).join(
		''
	);
	$('sw').innerHTML =
		SWEEPS.map((v) => `<option value="${v}">${nf(v, 1)} s / écran</option>`).join('') +
		'<option value="real">Réel (10 × base de temps)</option>';
	$('tb').innerHTML = TBS.map((v) => `<option value="${v}">${fmtT(v)} / div</option>`).join('');
	$('presets').innerHTML = PRESET_GROUPS.map(
		([t, list]) =>
			`<div class="pgr"><span>${t}</span><div class="row chips">${list
				.map(
					(p) =>
						`<button type="button" data-f="${p}"${t !== 'Audibles' ? ' class="out"' : ''}>${fmtF(p)}</button>`
				)
				.join('')}</div></div>`
	).join('');

	// --- fréquence et intensité
	// from : origine du changement ('slider', 'num', 'sweep') pour ne pas réécrire le champ modifié.
	function setF(f, from) {
		const n = Number(f);
		if (!Number.isFinite(n))
			throw new RangeError(`setF : fréquence numérique attendue (reçu ${f})`);
		if (from !== 'sweep' && st.sweep) endSweep();
		st.f = Math.min(FMAX, Math.max(FMIN, n));
		if (from !== 'slider') $('fs').value = f2s(st.f);
		if (from !== 'num') $('fn').value = Math.round(st.f);
		if (from !== 'sweep') audio.applyFrequency();
		update();
	}
	function setA(a) {
		const n = Number(a);
		if (!Number.isFinite(n))
			throw new RangeError(`setA : intensité numérique attendue (reçu ${a})`);
		st.a = n;
		audio.applyLevel();
		update();
	}
	$('fs').addEventListener('input', (e) => setF(s2f(Number(e.target.value)), 'slider'));
	$('fn').addEventListener('change', (e) => {
		const v = Number(String(e.target.value).replace(',', '.'));
		if (e.target.value === '' || !(v > 0)) $('fn').value = Math.round(st.f);
		else setF(v, 'num');
	});
	$('fn').addEventListener('keydown', (e) => {
		if (e.key === 'Enter') e.target.blur();
	});
	$('presets').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (b) setF(b.dataset.f);
	});
	$('as').addEventListener('input', (e) => setA(100 * 10 ** (Number(e.target.value) / 20)));

	// --- forme d'onde : famille (pur, complexe, bruit) puis variante
	const lastVariant = { pur: 'sine', complexe: 'triangle', bruit: 'white' };
	function setWave(v) {
		const was = st.wave;
		st.wave = v;
		lastVariant[kindOf(v)] = v;
		if (st.playing && (isNoise(was) || isNoise(v))) {
			stop();
			start();
		} else audio.applyWave();
		update();
	}
	function renderWave() {
		const k = kindOf(st.wave);
		document
			.querySelectorAll('#kind button')
			.forEach((b) => b.setAttribute('aria-checked', b.dataset.k === k));
		$('variant').hidden = k === 'pur';
		$('variant').innerHTML =
			k === 'pur'
				? ''
				: KINDS[k]
						.map(
							(w) =>
								`<button type="button" role="radio" data-w="${w}" aria-checked="${w === st.wave}">${VLAB[w]}</button>`
						)
						.join('');
	}
	$('kind').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (b) setWave(lastVariant[b.dataset.k]);
	});
	$('variant').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (b) setWave(b.dataset.w);
	});

	// --- oscilloscope : base de temps et sensibilité, manuelles ou automatiques
	const tbNow = () => currentTimebase(st);
	const vsNow = () => currentSensitivity(st);
	$('tb').addEventListener('change', (e) => {
		st.tb = Number(e.target.value);
		update();
	});
	$('vs').addEventListener('change', (e) => {
		st.vs = Number(e.target.value);
		update();
	});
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

	// --- spot : balayage animé, de vitesse manuelle ou automatique
	$('spot').addEventListener('change', (e) => {
		st.spot = e.target.checked;
		st.spotPhase = 0;
		update();
	});
	$('sw').addEventListener('change', (e) => {
		st.swReal = e.target.value === 'real';
		if (!st.swReal) st.sw = Number(e.target.value);
		update();
	});
	$('swAuto').addEventListener('change', (e) => {
		const v = currentSweep(st);
		st.swAuto = e.target.checked;
		if (!st.swAuto) st.sw = v;
		st.swReal = false;
		update();
	});

	// --- étalonnage au sonomètre (un par type de signal)
	$('calBtn').addEventListener('click', () => {
		const m = Number($('calIn').value),
			k = calKey();
		if (!m || st.a <= 0) return;
		cal[k] = { L: m - 20 * Math.log10(st.a / 100) - (k === 'sine' ? AW(st.f) : 0), ok: true };
		saveCal();
		update();
	});
	$('calReset').addEventListener('click', () => {
		resetCal();
		update();
	});

	// --- son
	async function start() {
		try {
			await audio.start();
			st.playing = true;
		} catch (err) {
			console.error('Son indisponible :', err);
			st.playing = false;
			$('ledTxt').textContent = 'Son indisponible';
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
			renderWave();
			$('fTxt').textContent = nz ? '—' : fmtF(f);
			$('nzNote').hidden = !nz;
			if (nz) $('nzDesc').textContent = noiseDescription(st.wave);
			$('fctl').hidden = nz;
			$('presGrp').hidden = nz;
			document
				.querySelectorAll('#presets button')
				.forEach((b) =>
					b.setAttribute('aria-pressed', !nz && Math.abs(Number(b.dataset.f) - f) < 0.5)
				);
			$('as').value = rel(st.a);
			$('calSt').textContent = calibrationNote(isCalibrated(), nz);
			const tb = tbNow(),
				vs = vsNow();
			$('tbTxt').textContent = fmtT(tb) + ' / div' + (st.tbAuto ? ' (auto)' : '');
			$('vsTxt').textContent = nf(vs, 1) + ' u.a. / div' + (st.vsAuto ? ' (auto)' : '');
			$('tb').value = String(tb);
			$('tb').disabled = st.tbAuto;
			$('vs').value = String(vs);
			$('vs').disabled = st.vsAuto;
			$('spot').checked = st.spot;
			const real = st.spot && st.swReal && !st.swAuto,
				sweep = real ? realSweep(tb) : currentSweep(st),
				ratio = slowdown(sweep, tb);
			$('sw').value = real ? 'real' : String(currentSweep(st));
			$('swTxt').textContent = !st.spot
				? ''
				: real || Math.abs(ratio - 1) < 0.005
					? 'Vitesse réelle'
					: ratio > 1
						? `Ralenti × ${nf(ratio, ratio < 10 ? 1 : 0)}`
						: `Accéléré × ${nf(1 / ratio, 1 / ratio < 10 ? 1 : 0)}`;
			$('sw').disabled = st.swAuto || !st.spot;
			$('swAuto').disabled = !st.spot;
			$('playAct').textContent = st.playing ? '■ Arrêter' : '▶ Démarrer';
			$('led').classList.toggle('on', st.playing);
			$('nyq').hidden = f <= 22000;
			$('ledTxt').textContent = st.playing ? 'Son en cours' : 'Son arrêté';
		}
	};
}
