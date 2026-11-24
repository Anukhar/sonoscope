import './style.css';
import { nf, fmtF, fmtT, fmtDB, fmtDur } from './lib/format.js';
import {
	FMIN,
	FMAX,
	TBS,
	VSS,
	s2f,
	f2s,
	XLO,
	XHI,
	px,
	dbx,
	autoTimebase,
	autoSensitivity,
	rel
} from './lib/scales.js';
import { NOISES, isNoise, AW, rng32, genNoise, levelDBA, exposureHours } from './lib/acoustics.js';
import { wave } from './lib/signal.js';
import { ageGroup, judgeFrequency, AF, APROF, ANAME, EXP, EXPCH } from './lib/exercises.js';
{
	const wrap = (els) => {
		const d = document.createElement('div');
		d.className = 'stack';
		els[0].before(d);
		els.forEach((e) => d.append(e));
	};
	wrap(['p-gen', 'p-osc', 'p-act'].map((id) => document.getElementById(id)));
	wrap(['reg-osc', 'reg-niv', 'reg-fri'].map((id) => document.getElementById(id)));
	wrap(['actFreq', 'actSob', 'actExp', 'actAge'].map((id) => document.getElementById(id)));
	wrap(['bsDur', 'bsAud'].map((id) => document.getElementById(id)));
}
{
	const $ = (id) => document.getElementById(id);
	const PRESETS = [10, 20, 320, 440, 2000, 15000, 20000, 22000];

	const st = {
		f: 440,
		a: 50,
		wave: 'sine',
		tb: 0.5,
		tbAuto: true,
		vs: 1,
		vsAuto: true,
		exam: false,
		ref: null,
		cur: [],
		playing: false
	};
	let ctx = null,
		osc = null,
		gain = null;

	/* ---------- controls ---------- */
	$('vs').innerHTML = VSS.map((v) => `<option value="${v}">${nf(v, 1)} u.a. / div</option>`).join(
		''
	);
	$('tb').innerHTML = TBS.map((v) => `<option value="${v}">${fmtT(v)} / div</option>`).join('');
	const PG = [
		['Infrasons', PRESETS.filter((p) => p < 20)],
		['Audibles', PRESETS.filter((p) => p >= 20 && p <= 20000)],
		['Ultrasons', PRESETS.filter((p) => p > 20000)]
	];
	$('presets').innerHTML = PG.map(
		([t, list]) =>
			`<div class="pgr"><span>${t}</span><div class="row chips">${list
				.map(
					(p) =>
						`<button type="button" data-f="${p}"${t !== 'Audibles' ? ' class="out"' : ''}>${fmtF(p)}</button>`
				)
				.join('')}</div></div>`
	).join('');

	function setF(f, from) {
		f = Math.min(FMAX, Math.max(FMIN, Number(f) || FMIN));
		if (from !== 'sweep' && st.sweep) endSweep(null);
		st.f = f;
		if (from !== 'slider') $('fs').value = f2s(f);
		if (from !== 'num') $('fn').value = Math.round(f);
		if (osc && osc.frequency && from !== 'sweep') {
			osc.frequency.setTargetAtTime(Math.min(f, ctx.sampleRate / 2), ctx.currentTime, 0.01);
			gain.gain.setTargetAtTime(outGain(), ctx.currentTime, 0.02);
		}
		update();
	}
	/* ---------- coloured noises ---------- */
	// Each noise is built in the frequency domain: random phases, an amplitude that follows the
	// colour's slope, limited to the audible band (20 Hz – 20 kHz), then an inverse FFT.
	// The result loops without a click and is normalised to a peak of 1, like the tones.
	const DRAW_SR = 48000,
		NZ = {},
		NZA = {};
	NOISES.forEach((t, i) => {
		const g = genNoise(t, 65536, DRAW_SR, rng32(7 + i));
		NZ[t] = g.data;
		NZA[t] = 20 * Math.log10(g.rmsA / Math.SQRT1_2);
	});

	/* ---------- sound level in dB(A) ---------- */
	// A-weighting (IEC 61672). Level = calibration + 20·log10(amplitude) + A(f).
	// The speaker's own frequency response is ignored: values are estimates.
	// One calibration per kind of signal: tones (referred to 1 kHz), white noise, pink noise.
	// A noise not calibrated on its own is estimated from the tone calibration and its A-weighted spectrum.
	const CAL0 = () => ({ sine: { L: 70, ok: false } }); // dB(A) of a 1 kHz tone at 100 %
	let cal = CAL0();
	try {
		const c = JSON.parse(localStorage.getItem('gs-cal3'));
		if (c && c.sine) cal = c;
	} catch (e) {}
	const calKey = () => (isNoise(st.wave) ? st.wave : 'sine');
	// The A-weighting is defined only up to 20 kHz: no dB(A) value for ultrasounds.
	const dBA = () => levelDBA(st, cal, NZA);
	$('calBtn').addEventListener('click', () => {
		const m = Number($('calIn').value),
			k = calKey();
		if (!m || st.a <= 0) return;
		cal[k] = { L: m - 20 * Math.log10(st.a / 100) - (k === 'sine' ? AW(st.f) : 0), ok: true };
		try {
			localStorage.setItem('gs-cal3', JSON.stringify(cal));
		} catch (e) {}
		update();
	});
	$('calReset').addEventListener('click', () => {
		cal = CAL0();
		try {
			localStorage.removeItem('gs-cal3');
		} catch (e) {}
		update();
	});
	// A sound card cannot emit above half its sample rate (about 22-24 kHz): stay silent there.
	const tooHigh = () => !!ctx && st.f >= ctx.sampleRate / 2;
	const outGain = () => (!isNoise(st.wave) && tooHigh() ? 0 : (0.25 * st.a) / 100);
	function setA(a) {
		st.a = Number(a);
		if (gain && st.playing) gain.gain.setTargetAtTime(outGain(), ctx.currentTime, 0.02);
		update();
	}
	function tbNow() {
		return st.tbAuto ? autoTimebase(st.f) : st.tb;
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
	const KINDS = { pur: ['sine'], complexe: ['triangle', 'square', 'sawtooth'], bruit: NOISES };
	const VLAB = {
		triangle: 'Triangulaire',
		square: 'Carré',
		sawtooth: 'Dent de scie',
		white: 'Blanc',
		pink: 'Rose',
		brown: 'Brun',
		blue: 'Bleu',
		violet: 'Violet',
		grey: 'Gris'
	};
	const NDESC = {
		white: 'Même énergie à toutes les fréquences : un souffle aigu, comme une radio mal réglée.',
		pink: "Même énergie dans chaque octave : plus doux, proche d'une pluie ou d'une cascade.",
		brown:
			'Énergie surtout dans les graves : un grondement, comme des vagues ou un orage lointain.',
		blue: "Plus d'énergie dans les aigus que le bruit blanc : un sifflement.",
		violet: 'Énergie très concentrée dans les aigus : un chuintement très aigu.',
		grey: "Corrigé pour que l'oreille perçoive toutes les fréquences avec la même force (ici d'après la pondération A)."
	};
	const kindOf = (w) => Object.keys(KINDS).find((k) => KINDS[k].includes(w));
	const lastVar = { pur: 'sine', complexe: 'triangle', bruit: 'white' };
	function setWave(v) {
		const was = st.wave;
		st.wave = v;
		lastVar[kindOf(v)] = v;
		if (st.playing && (isNoise(was) || isNoise(v))) {
			stop();
			start();
		} else if (osc && osc.frequency) osc.type = v;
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
		if (b) setWave(lastVar[b.dataset.k]);
	});
	$('variant').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (b) setWave(b.dataset.w);
	});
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
	function vsNow() {
		return st.vsAuto ? autoSensitivity(st.a) : st.vs;
	}

	/* ---------- audio ---------- */
	async function start() {
		try {
			if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
			if (ctx.state === 'suspended') await ctx.resume();
			gain = ctx.createGain();
			if (isNoise(st.wave)) {
				const sr = ctx.sampleRate,
					n = 131072,
					buf = ctx.createBuffer(1, n, sr);
				buf.copyToChannel(genNoise(st.wave, n, sr, Math.random).data, 0);
				osc = ctx.createBufferSource();
				osc.buffer = buf;
				osc.loop = true;
			} else {
				osc = ctx.createOscillator();
				osc.type = st.wave;
				osc.frequency.value = Math.min(st.f, ctx.sampleRate / 2);
			}
			gain.gain.value = 0;
			osc.connect(gain).connect(ctx.destination);
			osc.start();
			gain.gain.setTargetAtTime(outGain(), ctx.currentTime, 0.02);
			st.playing = true;
		} catch (err) {
			st.playing = false;
			$('ledTxt').textContent = 'Son indisponible';
			return;
		}
		update();
	}
	function stop() {
		if (st.sweep) endSweep(null);
		if (osc) {
			const o = osc,
				t = ctx.currentTime;
			gain.gain.setTargetAtTime(0, t, 0.02);
			o.stop(t + 0.15);
			osc = null;
		}
		st.playing = false;
		update();
	}
	$('play').addEventListener('click', () => (st.playing ? stop() : start()));

	/* ---------- hearing-age sweep ---------- */
	// Wang et al. 2021, 162 adults with normal hearing, calibrated audiometer:
	// upper limit typical of each age group (group trend, not an individual age test).
	const res = { up: null, down: null };
	function meaning(m) {
		const g = ageGroup(m);
		return (
			(g
				? `Âge de l'oreille ≈ <b>${g}</b>${g === '21-30 ans' ? ' (ou plus jeune)' : ''}`
				: `Âge de l'oreille ≈ <b>plus de 60 ans</b>`) +
			` : c'est la limite typique de ce groupe d'âge dans une étude de 2021. Tendance moyenne, pas une mesure de ton âge : si tout le monde obtient le même résultat, c'est le haut-parleur qui coupe.`
		);
	}
	function showRes(msg) {
		const done = ['up', 'down'].filter((k) => res[k]);
		let html = done
			.map((k) => `${k === 'up' ? 'Croissant' : 'Décroissant'} : <b>${fmtF(res[k])}</b>`)
			.join(' · ');
		if (done.length) {
			const m = done.reduce((s, k) => s + res[k], 0) / done.length;
			html += `<br>Limite ${done.length === 2 ? 'moyenne ' : ''}≈ <b>${fmtF(m)}</b>.<br>${meaning(m)}`;
		}
		$('swRes').innerHTML =
			(msg ? msg + '<br>' : '') + (html || 'Fais les deux : la moyenne est plus fiable.');
	}
	async function startSweep(dir) {
		if (st.sweep) endSweep(null);
		if (st.exam) setExam(false);
		if (isNoise(st.wave)) {
			st.wave = 'sine';
			if (st.playing) stop();
		}
		if (!st.playing) await start();
		if (!osc || !osc.frequency) return;
		const from = dir === 'up' ? 8000 : 20000,
			to = dir === 'up' ? 20000 : 8000,
			now = ctx.currentTime;
		osc.type = st.wave = 'sine';
		osc.frequency.cancelScheduledValues(now);
		osc.frequency.setValueAtTime(from, now);
		osc.frequency.exponentialRampToValueAtTime(to, now + 30);
		st.sweep = { dir, from, to, t0: now, dur: 30 };
		$('swUp').setAttribute('aria-checked', dir === 'up');
		$('swDown').setAttribute('aria-checked', dir === 'down');
		$('swHit').disabled = false;
		$('swHit').textContent = dir === 'up' ? "Je n'entends plus" : "J'entends le son !";
		requestAnimationFrame(sweepLoop);
	}
	function sweepLoop() {
		const s = st.sweep;
		if (!s || !ctx) return;
		const k = (ctx.currentTime - s.t0) / s.dur;
		if (k >= 1) {
			endSweep(null);
			stop();
			showRes('Fin du balayage sans clic.');
			return;
		}
		setF(s.from * (s.to / s.from) ** k, 'sweep');
		requestAnimationFrame(sweepLoop);
	}
	function endSweep(f) {
		const s = st.sweep;
		st.sweep = null;
		$('swUp').setAttribute('aria-checked', false);
		$('swDown').setAttribute('aria-checked', false);
		$('swHit').disabled = true;
		$('swHit').textContent = "J'ai cliqué au bon moment";
		if (osc && osc.frequency) {
			osc.frequency.cancelScheduledValues(ctx.currentTime);
			osc.frequency.setValueAtTime(st.f, ctx.currentTime);
		}
		if (s && f) res[s.dir] = f;
	}
	$('swUp').addEventListener('click', () => startSweep('up'));
	$('swDown').addEventListener('click', () => startSweep('down'));
	$('swHit').addEventListener('click', () => {
		if (!st.sweep) return;
		const f = st.f;
		endSweep(f);
		stop();
		showRes('');
	});

	/* ---------- memory, cursors, exercise ---------- */
	$('mem').addEventListener('click', () => {
		st.ref = { f: st.f, a: st.a, wave: st.wave };
		draw();
	});
	$('clr').addEventListener('click', () => {
		st.ref = null;
		clearPts();
		pending = 0;
		update();
	});
	$('ptsClr').addEventListener('click', () => {
		clearPts();
		pending = 0;
		update();
	});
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
	// Secret frequency: the teacher types it while the values are hidden; the class only sees dots.
	function applySecret(id = 'fSec') {
		const v = Number(String($(id).value).replace(',', '.'));
		$(id).value = '';
		if (!(v > 0)) return;
		if (isNoise(st.wave)) setWave('sine');
		clearPts();
		pending = 0;
		setF(v);
	}
	$('fSecOk').addEventListener('click', () => applySecret('fSec'));
	['fSec', 'fSec2'].forEach((id) =>
		$(id).addEventListener('keydown', (e) => {
			if (e.key === 'Enter') {
				e.preventDefault();
				applySecret(id);
			}
			e.stopPropagation();
		})
	);
	// Typing a secret frequency in the activity also hides the values, if they were shown.
	$('fSec2').addEventListener('change', () => {
		if ($('fSec2').value) applySecret('fSec2');
	});
	$('fSec2').addEventListener('focus', () => {
		if (!st.exam) setExam(true);
	});
	$('mys').addEventListener('click', () => {
		const f = Math.round((100 * 10 ** (Math.random() * Math.log10(80))) / 10) * 10;
		setA(30 + Math.round(Math.random() * 60));
		clearPts();
		setF(f);
		setExam(true);
	});

	const cv = $('cv'),
		fig = $('fig');
	// Left button: drag a marker, or create one on empty screen and drag it. Right button: delete a marker.
	const tAt = (e) => {
		const r = fig.getBoundingClientRect();
		return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 10 * tbNow();
	};
	function nearest(e, tol) {
		const r = fig.getBoundingClientRect(),
			x = e.clientX - r.left,
			span = 10 * tbNow();
		let best = -1,
			bd = tol;
		st.cur.forEach((t, i) => {
			const d = Math.abs((t / span) * r.width - x);
			if (d <= bd) {
				bd = d;
				best = i;
			}
		});
		return best;
	}
	let dragI = -1;
	let lpT = 0,
		lpX = 0,
		lpY = 0;
	const lpCancel = () => {
		clearTimeout(lpT);
		lpT = 0;
	};
	fig.addEventListener('pointerdown', (e) => {
		if (e.button !== 0) return;
		dragI = nearest(e, e.pointerType === 'touch' ? 22 : 10);
		// Touch screens have no right click: a long press on a point opens its editor.
		if (e.pointerType !== 'mouse' && dragI >= 0) {
			const i = dragI,
				cx = e.clientX,
				cy = e.clientY;
			lpX = cx;
			lpY = cy;
			lpCancel();
			lpT = setTimeout(() => {
				lpT = 0;
				dragI = -1;
				openPop(i, cx, cy);
			}, 550);
		}
		if (dragI < 0) {
			if (!addPt(tAt(e))) {
				ptFull(true);
				return;
			}
			dragI = st.cur.length - 1;
			pending = 0;
		}
		fig.setPointerCapture(e.pointerId);
		update();
	});
	fig.addEventListener('pointermove', (e) => {
		if (lpT && Math.hypot(e.clientX - lpX, e.clientY - lpY) > 8) lpCancel();
		if (lpT) return;
		if (dragI >= 0) {
			st.cur[dragI] = tAt(e);
			update();
			return;
		}
		fig.style.cursor = nearest(e, 10) >= 0 ? 'ew-resize' : 'crosshair';
	});
	const endDrag = () => {
		dragI = -1;
		lpCancel();
	};
	fig.addEventListener('pointerup', endDrag);
	fig.addEventListener('pointercancel', endDrag);
	fig.addEventListener('contextmenu', (e) => {
		e.preventDefault();
		if (!$('ptPop').hidden) return;
		const i = nearest(e, 16);
		if (i >= 0) openPop(i, e.clientX, e.clientY);
		else closePop();
	});
	/* ---------- point editor (right click) ---------- */
	let popI = -1;
	function openPop(i, cx, cy) {
		popI = i;
		$('ppName').value = PN(i);
		$('ppT').value = msVal(st.cur[i]);
		ppU();
		const p = $('ptPop');
		p.hidden = false;
		const w = p.offsetWidth,
			h = p.offsetHeight;
		p.style.left = Math.min(cx + 8, innerWidth - w - 8) + 'px';
		p.style.top = Math.min(cy + 8, innerHeight - h - 8) + 'px';
		$('ppName').focus();
		$('ppName').select();
	}
	function closePop() {
		$('ptPop').hidden = true;
		popI = -1;
	}
	function ppU() {
		const t = Number($('ppT').value);
		const v = sigAt(isFinite(t) ? t : 0);
		$('ppU').textContent = (v < 0 ? '−' : '') + nf(Math.abs(v), 2);
	}
	function applyPop() {
		if (popI < 0) return;
		const n = $('ppName').value.trim().slice(0, 3),
			t = Number(String($('ppT').value).replace(',', '.'));
		if (n) st.nm[popI] = n;
		if ($('ppT').value !== '' && t >= 0) st.cur[popI] = t;
		closePop();
		update();
	}
	$('ppT').addEventListener('input', ppU);
	$('ppOk').addEventListener('click', applyPop);
	$('ppDel').addEventListener('click', () => {
		if (popI >= 0) {
			delPt(popI);
			closePop();
			update();
		}
	});
	$('ptPop').addEventListener('keydown', (e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			applyPop();
		}
		if (e.key === 'Escape') {
			e.stopPropagation();
			closePop();
		}
	});
	document.addEventListener('pointerdown', (e) => {
		if (!$('ptPop').hidden && !e.target.closest('#ptPop')) closePop();
	});
	if (matchMedia('(pointer: coarse)').matches)
		$('curTxt').innerHTML =
			'<span>Toucher : placer, déplacer</span><span>Appui long : modifier, supprimer</span>';

	/* ---------- signal ---------- */

	// Point names: free text (letters), kept in st.nm alongside st.cur. New points take the first free letter.
	st.nm = [];
	const PN = (i) => st.nm[i] || String.fromCharCode(65 + i);
	function nextName() {
		for (let c = 65; c < 91; c++) {
			const L = String.fromCharCode(c);
			if (!st.nm.includes(L)) return L;
		}
		return '?';
	}
	// 4 points are enough: 2 for one period, 2 more to measure several periods.
	const MAXPT = 4;
	function addPt(t) {
		if (st.cur.length >= MAXPT) return false;
		st.cur.push(t);
		st.nm.push(nextName());
		return true;
	}
	function delPt(i) {
		st.cur.splice(i, 1);
		st.nm.splice(i, 1);
	}
	function clearPts() {
		st.cur = [];
		st.nm = [];
	}
	function sigAt(t) {
		const v = isNoise(st.wave)
			? NZ[st.wave][Math.floor((t / 1000) * DRAW_SR) % NZ[st.wave].length]
			: wave(st.wave, (st.f * t) / 1000);
		return ((3 * st.a) / 100) * v;
	}
	function draw() {
		if (audP && $('fig').classList.contains('aud')) drawAud(audP);
		const W = fig.clientWidth,
			H = fig.clientHeight,
			dpr = window.devicePixelRatio || 1;
		if (!W || !H) return;
		cv.width = W * dpr;
		cv.height = H * dpr;
		const g = cv.getContext('2d');
		g.setTransform(dpr, 0, 0, dpr, 0, 0);
		g.clearRect(0, 0, W, H);
		const dx = W / 10,
			dy = H / 8,
			y0 = H / 2,
			tb = tbNow(),
			css = getComputedStyle(document.documentElement);
		const col = (n) => css.getPropertyValue(n).trim();

		// grid
		g.strokeStyle = col('--grid');
		g.lineWidth = 1;
		g.beginPath();
		for (let i = 1; i < 10; i++) {
			g.moveTo(i * dx + 0.5, 0);
			g.lineTo(i * dx + 0.5, H);
		}
		for (let j = 1; j < 8; j++) {
			g.moveTo(0, j * dy + 0.5);
			g.lineTo(W, j * dy + 0.5);
		}
		g.stroke();
		g.strokeStyle = col('--axis');
		g.beginPath();
		for (let k = 0; k <= 50; k++) {
			const x = (k * dx) / 5;
			g.moveTo(x, y0 - 4);
			g.lineTo(x, y0 + 4);
		}
		for (let k = 0; k <= 40; k++) {
			const y = (k * dy) / 5;
			g.moveTo(W / 2 - 4, y);
			g.lineTo(W / 2 + 4, y);
		}
		g.moveTo(0, y0 + 0.5);
		g.lineTo(W, y0 + 0.5);
		g.moveTo(W / 2 + 0.5, 0);
		g.lineTo(W / 2 + 0.5, H);
		g.stroke();

		const N = Math.ceil(W * 2),
			span = 10 * tb;
		function trace(s, color, dash, glow) {
			const nz = isNoise(s.wave),
				arr = nz ? NZ[s.wave] : null;
			const periods = (span * s.f) / 1000;
			if (!nz && periods > W / 3) return false;
			const amp = ((3 * s.a) / 100 / vsNow()) * dy;
			g.save();
			g.strokeStyle = color;
			g.lineWidth = 2.2;
			g.setLineDash(dash);
			if (glow) {
				g.shadowColor = color;
				g.shadowBlur = 10;
			}
			g.beginPath();
			for (let i = 0; i <= N; i++) {
				const t = (i / N) * span;
				const v = nz
					? arr[Math.floor((t / 1000) * DRAW_SR) % arr.length]
					: wave(s.wave, (s.f * t) / 1000);
				const y = y0 - amp * v;
				i ? g.lineTo((i / N) * W, y) : g.moveTo(0, y);
			}
			g.stroke();
			g.restore();
			return true;
		}
		if (st.ref) trace(st.ref, col('--ref'), [7, 6], false);
		const ok = trace(st, col('--trace'), [], st.playing);
		if (!ok) {
			g.fillStyle = 'rgba(14,35,31,.85)';
			g.fillRect(0, y0 - 28, W, 56);
			g.fillStyle = '#fff';
			g.font = '600 15px Barlow, sans-serif';
			g.textAlign = 'center';
			g.fillText(
				"Trop de périodes à l'écran : choisis une base de temps plus petite",
				W / 2,
				y0 + 5
			);
		}
		// cursors
		const cc = col('--cur');
		st.cur.forEach((t, i) => {
			const x = (t / span) * W;
			if (x < 0 || x > W) return;
			const y = y0 - (sigAt(t) / vsNow()) * dy;
			g.strokeStyle = cc;
			g.lineWidth = 1.5;
			g.setLineDash([4, 4]);
			g.beginPath();
			g.moveTo(x, 0);
			g.lineTo(x, H);
			g.stroke();
			g.setLineDash([]);
			if (y >= 0 && y <= H) {
				g.fillStyle = cc;
				g.beginPath();
				g.arc(x, y, 5, 0, 2 * Math.PI);
				g.fill();
				g.strokeStyle = '#0e231f';
				g.lineWidth = 1.5;
				g.stroke();
			}
			// Label in French notation: A(t ; u), units given on the axes
			const v = sigAt(t),
				txt = `${PN(i)}(${nf(t, 2)} ; ${(v < 0 ? '−' : '') + nf(Math.abs(v), 2)})`;
			g.font = '600 15px Barlow, sans-serif';
			const tw = g.measureText(txt).width,
				right = x + 10 + tw + 12 > W;
			const bx = right ? x - 10 - tw - 12 : x + 10,
				by = Math.min(H - 28, Math.max(4, (y >= 0 && y <= H ? y : H / 2) - 32));
			g.fillStyle = 'rgba(9,24,21,.85)';
			g.strokeStyle = cc;
			g.lineWidth = 1;
			g.beginPath();
			g.roundRect ? g.roundRect(bx, by, tw + 12, 24, 5) : g.rect(bx, by, tw + 12, 24);
			g.fill();
			g.stroke();
			g.fillStyle = cc;
			g.textAlign = 'left';
			g.textBaseline = 'middle';
			g.fillText(txt, bx + 6, by + 12);
			g.textBaseline = 'alphabetic';
		});
		// axis names
		g.font = '600 14px Barlow, sans-serif';
		g.fillStyle = 'rgba(215,235,225,.75)';
		g.textAlign = 'right';
		g.fillText('t (ms)', W - 8, y0 + 20);
		g.textAlign = 'left';
		g.fillText('u (u.a.)', W / 2 + 8, 18);
	}

	/* ---------- frequency frieze (log scale 0.1 Hz – 300 kHz) ---------- */
	const SOURCES = [
		['Tempête en mer', 0.1, 10],
		['Éruption volcanique', 0.5, 20],
		['Tonnerre', 0.5, 20],
		['Sifflet pour chien', 25000, 40000],
		['Capteur de recul', 40000, 48000],
		['Écholocation chauve-souris', 20000, 200000]
	];
	const RANGES = [
		['Éléphant', 16, 12000],
		['Chat', 45, 64000],
		['Chien', 67, 45000],
		['Souris', 2300, 92000],
		['Chauve-souris', 2000, 110000],
		['Dauphin', 20, 150000]
	];
	const MARKS = [
		['← Baleine : 7 Hz', 7, 'start'],
		['Papillon de nuit : 300 kHz →', 300000, 'end']
	];
	const ALL = [];
	// Spectrum band under the screen: the three domains, the limits of human hearing and the frequency played.
	{
		const z = [
			[XLO, 20, 'Infrasons', '#4a5558'],
			[20, 20000, 'Audibles (humain)', '#2f8f6f'],
			[20000, XHI, 'Ultrasons', '#4a5558']
		];
		$('specZ').innerHTML = z
			.map(([a, b, t, c]) => `<div style="flex:${px(b) - px(a)};background:${c}">${t}</div>`)
			.join('');
		$('specT').innerHTML = [[20, 'lim'], [100], [1000], [10000, 'l'], [20000, 'lim r']]
			.map(([f, c]) => `<span style="left:${px(f)}%"${c ? ` class="${c}"` : ''}>${fmtF(f)}</span>`)
			.join('');
	}
	function bar([n, a, b], cls) {
		const i = ALL.push([a, b]) - 1,
			l = px(a),
			w = px(b) - l;
		return `<div class="rw"><div class="br ${cls}" id="br${i}" data-c="${l + w / 2}" title="${n} : ${fmtF(a)} – ${fmtF(b)}" style="left:${l}%;width:${w}%"><span>${n}</span></div></div>`;
	}
	{
		$('frise').innerHTML =
			`<div class="ticks">${[[1], [20, 'lim'], [100], [1000], [10000, 'l'], [20000, 'lim r'], [100000]].map(([f, c]) => `<span style="left:${px(f)}%"${c ? ` class="${c}"` : ''}>${fmtF(f)}</span>`).join('')}</div>` +
			`<div class="rows"><div class="gsrc"><div class="cap">Sources de sons</div>` +
			SOURCES.map((r) => bar(r, 'src')).join('') +
			`</div><div class="gani"><div class="cap">Ce qu'entendent les animaux</div>` +
			RANGES.map((r) => bar(r, '')).join('') +
			MARKS.map(
				([n, f, side]) =>
					`<div class="rw"><div class="mk" style="${side === 'start' ? 'left:' + px(f) : 'right:' + (100 - px(f))}%">${n}</div></div>`
			).join('') +
			`</div></div>` +
			`<div class="fc" id="fc"><b id="fcTxt"></b></div>`;
	}
	// A label that does not fit inside its bar moves beside it, on the side with room.
	function fitLabels() {
		document.querySelectorAll('.br').forEach((b) => {
			b.classList.remove('out', 'r');
			const sp = b.firstElementChild;
			if (sp.scrollWidth + 12 > b.clientWidth) {
				b.classList.add('out');
				if (Number(b.dataset.c) < 50) b.classList.add('r');
			}
		});
	}
	const roF = new ResizeObserver(fitLabels);
	roF.observe($('frise'));
	function updateFrise() {
		const x = px(st.f);
		$('fc').style.left = x + '%';
		$('fc').classList.toggle('flip', x > 75);
		$('fcTxt').textContent = fmtF(st.f);
		const nz = isNoise(st.wave);
		$('fc').style.display = nz ? 'none' : '';
		ALL.forEach(([a, b], i) =>
			$('br' + i).classList.toggle('on', !nz && !st.exam && st.f >= a && st.f <= b)
		);
	}

	/* ---------- sound level scale (0 – 130 dB(A)) ---------- */
	{
		const Z = [
			[0, 80, 'Sous le seuil de nocivité (8 h par jour)', '#2f8f6f'],
			[80, 85, '', '#c9a227'],
			[85, 87, '', '#e07b2a'],
			[87, 120, 'Dangereux', '#c8423c'],
			[120, 130, 'Douleur', '#8e1f1f']
		];
		$('dbbar').innerHTML = Z.map(
			([a, b, t, c]) =>
				`<div style="flex:${b - a};background:${c}" title="${a} – ${b} dB(A)">${t}</div>`
		).join('');
		$('dbticks').innerHTML = [
			[0, '0'],
			[30, '30', 'mh'],
			[50, '50<i class="mh"> conversation</i>'],
			[80, '80'],
			[87, '87', 'mh'],
			[120, '120']
		]
			.map(([v, t, c]) => `<span style="left:${dbx(v)}%"${c ? ` class="${c}"` : ''}>${t}</span>`)
			.join('');
	}
	// Mini gauges: same colours and scales as the two friezes.
	function grad(zs, x) {
		return (
			'linear-gradient(90deg,' +
			zs.map(([a, b, , c]) => `${c} ${x(a)}%,${c} ${x(b)}%`).join(',') +
			')'
		);
	}
	$('mgL').style.background = grad(
		[
			[0, 80, '', '#2f8f6f'],
			[80, 85, '', '#c9a227'],
			[85, 87, '', '#e07b2a'],
			[87, 120, '', '#c8423c'],
			[120, 130, '', '#8e1f1f']
		],
		dbx
	);
	function updateDb(L) {
		const show = typeof L === 'number';
		$('dbc').style.display = show ? '' : 'none';
		if (show) {
			const x = dbx(L);
			$('dbc').style.left = x + '%';
			$('dbc').classList.toggle('flip', x > 75);
			$('dbcTxt').textContent = fmtDB(L);
		}
		$('expTxt').textContent =
			L === null
				? 'Silence'
				: L === undefined
					? 'Ultrason : pas de valeur en dB(A)'
					: L < 80
						? 'Sous 80 dB(A) : sous le seuil de nocivité sur 8 h'
						: 'Même dose que 8 h à 80 dB(A) en ' + fmtDur(exposureHours(L));
	}

	/* ---------- frieze details in projection ---------- */
	$('fdetBtn').addEventListener('click', () => {
		const on = !document.body.classList.contains('fdet');
		document.body.classList.toggle('fdet', on);
		$('fdetBtn').setAttribute('aria-pressed', on);
		$('fdetBtn').textContent = on
			? 'Masquer les sources et les animaux'
			: 'Afficher les sources et les animaux';
		requestAnimationFrame(() => {
			fitLabels();
			draw();
		});
	});

	/* ---------- frieze toggles (remembered in this browser) ---------- */
	const FT = { cSrc: 'hide-src', cAni: 'hide-ani' };
	try {
		const v = JSON.parse(localStorage.getItem('gs-frises'));
		if (v)
			Object.keys(FT).forEach((k) => {
				if (k in v) $(k).checked = v[k];
			});
	} catch (e) {}
	function applyFT() {
		const box = $('frises'),
			saved = {};
		Object.entries(FT).forEach(([k, c]) => {
			box.classList.toggle(c, !$(k).checked);
			saved[k] = $(k).checked;
		});
		try {
			localStorage.setItem('gs-frises', JSON.stringify(saved));
		} catch (e) {}
		requestAnimationFrame(() => {
			fitLabels();
			draw();
		});
	}
	Object.keys(FT).forEach((k) => $(k).addEventListener('change', applyFT));
	$('dbTop').append(document.querySelector('.dbscale'), $('spec'));
	$('dbTop').hidden = false;
	$('bench').classList.add('dbt');
	applyFT();

	/* ---------- frequency measurement activity ---------- */
	// One editable row per point: type t in ms, or click on the screen. An empty row waits for a value.
	let pending = 0;
	const msVal = (t) => String(Math.round(t * 1000) / 1000);
	function renderMeasure() {
		const rows = st.cur.length + pending,
			list = $('plist');
		list.hidden = $('ptsHead').hidden = !rows;
		const grew = rows > list.children.length;
		if (list.children.length !== rows) {
			list.innerHTML = Array.from(
				{ length: rows },
				(_, i) => `<div class="prow">
      <input type="text" class="pname" maxlength="3" data-n="${i}" aria-label="Nom du point">
      <label>t =<input type="number" step="any" min="0" data-i="${i}" aria-label="Temps du point ${PN(i)} en ms"> ms</label>
      <span class="amp" id="pa${i}"></span>
      <button type="button" class="del" data-i="${i}" aria-label="Supprimer le point ${PN(i)}">✕</button></div>`
			).join('');
		}
		list.querySelectorAll('.pname').forEach((inp) => {
			const i = Number(inp.dataset.n);
			if (document.activeElement !== inp) inp.value = i < st.cur.length ? PN(i) : '';
			inp.disabled = i >= st.cur.length;
		});
		list.querySelectorAll('input[data-i]').forEach((inp) => {
			const i = Number(inp.dataset.i),
				t = st.cur[i];
			if (document.activeElement !== inp) inp.value = t === undefined ? '' : msVal(t);
			{
				const v = sigAt(t ?? 0);
				$('pa' + i).innerHTML =
					t === undefined
						? ''
						: `<span class="ul">u =</span><span class="uv">${(v < 0 ? '−' : '') + nf(Math.abs(v), 2)}</span><span class="uu">u.a.</span>`;
			}
		});
		const full = st.cur.length + pending >= MAXPT;
		$('pAdd').disabled = full;
		if (!full) ptFull(false);
		fitPlist();
		if (grew) list.scrollTop = list.scrollHeight;
	}
	// Shown when the student tries to place a fifth point.
	let ptFullT = 0;
	function ptFull(on) {
		clearTimeout(ptFullT);
		$('ptMax').hidden = !on;
		if (on)
			ptFullT = setTimeout(() => {
				$('ptMax').hidden = true;
				fitPlist();
			}, 4000);
		fitPlist();
	}
	// Only the list of points scrolls: it gets the room left in the Activités tab, so neither the panel nor the screen grows.
	function fitPlist() {
		const list = $('plist'),
			pane = $('p-act'),
			cell = pane.parentElement,
			panel = document.querySelector('.panel');
		list.style.maxHeight = '0px';
		// The activities share one cell too: measure the content of Calcul de fréquence itself.
		let bottom = $('actFreq').getBoundingClientRect().top;
		for (const c of $('actFreq').children) {
			const r = c.getBoundingClientRect();
			if (r.height) bottom = Math.max(bottom, r.bottom);
		}
		// In projection the panel is as tall as the screen: the list may use all the room down to its bottom edge.
		const limit = document.body.classList.contains('proj')
			? panel.getBoundingClientRect().bottom - parseFloat(getComputedStyle(panel).paddingBottom)
			: cell.getBoundingClientRect().bottom;
		const free = limit - bottom;
		list.style.maxHeight = Math.max(46, Math.floor(free)) + 'px'; // at least one row stays visible
	}
	addEventListener('resize', () => fitPlist());
	// Feedback and correction texts change the height of the activity: refit the list after each click on Vérifier.
	$('mChk').addEventListener('click', () => requestAnimationFrame(fitPlist));
	$('plist').addEventListener('change', (e) => {
		const nm = e.target.closest('.pname');
		if (nm) {
			const i = Number(nm.dataset.n),
				v = nm.value.trim().slice(0, 3);
			if (v && i < st.cur.length) st.nm[i] = v;
			update();
			return;
		}
		const inp = e.target.closest('input[data-i]');
		if (!inp) return;
		const i = Number(inp.dataset.i),
			v = Number(inp.value);
		if (inp.value === '' || !(v >= 0)) return;
		if (i < st.cur.length) st.cur[i] = v;
		else {
			addPt(v);
			pending = 0;
		}
		update();
	});
	$('plist').addEventListener('click', (e) => {
		const b = e.target.closest('.del');
		if (!b) return;
		const i = Number(b.dataset.i);
		if (i < st.cur.length) delPt(i);
		else pending = 0;
		update();
	});
	$('pAdd').addEventListener('click', () => {
		if (!pending && st.cur.length < MAXPT) pending = 1;
		update();
		const last = $('plist').querySelector('.prow:last-child input');
		if (last) last.focus();
	});
	$('mChk').addEventListener('click', () => {
		const fb = $('mFb'),
			u = Number($('mF').value);
		fb.className = 'warn';
		if (isNoise(st.wave)) {
			fb.textContent = "Un bruit n'a pas de fréquence unique : choisis un son pour cette activité.";
			return;
		}
		if (!u) {
			fb.textContent = "Saisis d'abord ta fréquence en hertz.";
			return;
		}
		const { err, verdict } = judgeFrequency(u, st.f);
		if (verdict === 'ok') {
			fb.className = 'warn ok';
			fb.textContent = `Juste ! Ton résultat est à ${nf(err * 100, 1)} % de la fréquence réglée.`;
		} else if (verdict === 'near') {
			fb.className = 'warn ko';
			fb.textContent =
				'Presque : vérifie le placement des points sur les sommets, ou le nombre de périodes.';
		} else {
			fb.className = 'warn ko';
			fb.textContent =
				'Pas encore : vérifie la conversion de T en secondes, puis le calcul f = 1 ÷ T.';
		}
	});
	// More precise method: measure several periods visible on the screen, then divide.
	function nPer(T) {
		const n = Math.min(5, Math.floor((10 * tbNow()) / T));
		return n < 2
			? ''
			: ` Plus précis : mesure ${n} périodes d'un coup. Ici ${n} × T = ${fmtT(n * T)}, donc T = ${fmtT(n * T)} ÷ ${n} ≈ ${fmtT(T)}.`;
	}
	$('mSol').addEventListener('click', () => {
		const el = $('mSolTxt'),
			T = 1000 / st.f;
		el.hidden = false;
		el.textContent = isNoise(st.wave)
			? "Un bruit n'a pas de période."
			: `T = ${fmtT(T)} = ${nf(T / 1000, 6)} s ; f = 1 ÷ T = ${fmtF(st.f)}.` +
				(lvl === 'cap' ? ' Rappel : 1 ms = 0,001 s (on divise par 1 000).' : '') +
				nPer(T);
		fitPlist();
	});

	/* ---------- light / dark theme (remembered in this browser) ---------- */
	function setTheme(light) {
		document.documentElement.classList.toggle('light', light);
		$('thBtn').textContent = light ? '☾' : '☀';
		const t = light ? 'Passer en thème sombre' : 'Passer en thème clair';
		$('thBtn').title = t;
		$('thBtn').setAttribute('aria-label', t);
		$('thBtn').setAttribute('aria-pressed', light);
		try {
			localStorage.setItem('gs-theme', light ? 'light' : 'dark');
		} catch (e) {}
		requestAnimationFrame(() => {
			fitLabels();
			draw();
		});
	}
	$('thBtn').addEventListener('click', () =>
		setTheme(!document.documentElement.classList.contains('light'))
	);
	try {
		if (localStorage.getItem('gs-theme') === 'light') setTheme(true);
	} catch (e) {}

	/* ---------- custom dropdowns (the hidden <select> stays the source of value) ---------- */
	var DD = [];
	document.querySelectorAll('#p-osc select').forEach((sel) => {
		const wrap = document.createElement('div');
		wrap.className = 'dd';
		sel.before(wrap);
		wrap.append(sel);
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'ddb';
		btn.setAttribute('aria-haspopup', 'listbox');
		btn.setAttribute('aria-expanded', 'false');
		const lab = document.querySelector(`label[for="${sel.id}"]`);
		if (lab) btn.setAttribute('aria-label', lab.textContent);
		const list = document.createElement('ul');
		list.className = 'ddl';
		list.setAttribute('role', 'listbox');
		list.hidden = true;
		wrap.append(btn, list);
		let act = -1;
		const opts = () => [...sel.options];
		function render() {
			list.innerHTML = opts()
				.map(
					(o, i) =>
						`<li role="option" data-i="${i}" aria-selected="${o.value === sel.value}"${i === act ? ' class="act"' : ''}>${o.textContent}</li>`
				)
				.join('');
		}
		function sync() {
			btn.textContent = sel.options[sel.selectedIndex]?.textContent || '';
			btn.disabled = sel.disabled;
			if (sel.disabled) close();
		}
		function open() {
			DD.forEach((d) => d.close());
			act = sel.selectedIndex;
			render();
			list.hidden = false;
			wrap.classList.add('open');
			btn.setAttribute('aria-expanded', 'true');
			list.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
		}
		function close() {
			list.hidden = true;
			wrap.classList.remove('open');
			btn.setAttribute('aria-expanded', 'false');
		}
		function pick(i) {
			sel.selectedIndex = i;
			sel.dispatchEvent(new Event('change'));
			sync();
			close();
			btn.focus();
		}
		btn.addEventListener('click', () => (list.hidden ? open() : close()));
		list.addEventListener('click', (e) => {
			const li = e.target.closest('li');
			if (li) pick(Number(li.dataset.i));
		});
		btn.addEventListener('keydown', (e) => {
			if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
				e.preventDefault();
				e.stopPropagation();
				if (list.hidden) {
					open();
					return;
				}
				act = Math.max(0, Math.min(sel.options.length - 1, act + (e.key === 'ArrowDown' ? 1 : -1)));
				render();
				list.querySelector('.act')?.scrollIntoView({ block: 'nearest' });
			} else if ((e.key === 'Enter' || e.key === ' ') && !list.hidden) {
				e.preventDefault();
				e.stopPropagation();
				pick(act);
			} else if (e.key === 'Escape' && !list.hidden) {
				e.stopPropagation();
				close();
			}
		});
		DD.push({ sync, close, wrap });
	});
	document.addEventListener('click', (e) =>
		DD.forEach((d) => {
			if (!d.wrap.contains(e.target)) d.close();
		})
	);
	function ddSync() {
		if (DD) DD.forEach((d) => d.sync());
	}

	/* ---------- settings sub-tabs ---------- */
	$('regSeg').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		document
			.querySelectorAll('#regSeg button')
			.forEach((x) => x.setAttribute('aria-checked', x === b));
		['osc', 'niv', 'fri'].forEach((k) => ($('reg-' + k).hidden = k !== b.dataset.r));
	});

	/* ---------- activity sub-tabs ---------- */
	let bsK = 'dur';
	let curAct = 'freq';
	function setAct(k) {
		curAct = k;
		const sel = k === 'exp' && bsK === 'aud' ? 'aud' : k;
		document
			.querySelectorAll('#actSeg button')
			.forEach((b) => b.setAttribute('aria-checked', b.dataset.a === sel));
		$('actFreq').hidden = k !== 'freq';
		$('actAge').hidden = k !== 'age';
		$('actSob').hidden = k !== 'sob';
		$('actExp').hidden = k !== 'exp';
		if (k !== 'sob') $('fig').classList.remove('listen');
		$('dbq').hidden = k !== 'exp' || bsK !== 'dur' || expQ === null;
		$('fig').classList.toggle('aud', k === 'exp' && bsK === 'aud' && audQ !== null);
		syncDbTop();
	}
	// The sound-level scale is shown only for Bruit et santé, at the top, across the screen and the panel.
	// The top slot always shows a scale above the oscilloscope: the hearing spectrum, or the sound-level scale in Bruit et santé.
	function syncDbTop() {
		const on = !$('p-act').hidden && curAct === 'exp' && bsK === 'dur';
		if (on === !document.querySelector('#dbTop .dbscale').hidden) return;
		document.querySelector('#dbTop .dbscale').hidden = !on;
		$('spec').hidden = on;
		requestAnimationFrame(() => {
			draw();
			fitLabels();
			fitPlist();
		});
	}
	function setBs(k) {
		bsK = k;
		$('bsDur').hidden = k !== 'dur';
		$('bsAud').hidden = k !== 'aud';
		setAct('exp');
	}

	/* ---------- activity: audiogramme (fictitious profiles, never a measurement) ---------- */
	// Hearing thresholds in dB HL. AC = air conduction (125 Hz – 8 kHz), BC = bone conduction (250 Hz – 4 kHz).
	const audS = { ok: 0, n: 0 };
	let audQ = null;
	let audP = null;
	function drawAud(p) {
		audP = p;
		const fw = fig.clientWidth || 1000,
			fh = fig.clientHeight || 640;
		const H = Math.max(420, Math.round(fh)),
			W = Math.max(600, Math.round(fw)),
			L = 90,
			Rr = 40,
			T = 90,
			B = 70,
			pw = W - L - Rr,
			ph = H - T - B;
		const X = (i) => L + (i / (AF.length - 1)) * pw,
			Y = (db) => T + ((db + 10) / 130) * ph;
		let g = '';
		g += `<rect x="${L}" y="${Y(-10)}" width="${pw}" height="${Y(20) - Y(-10)}" fill="#d9efe0"/>`;
		for (let db = -10; db <= 120; db += 10) {
			g += `<line x1="${L}" x2="${L + pw}" y1="${Y(db)}" y2="${Y(db)}" stroke="#c8cdc9" stroke-width="${db === 0 ? 2 : 1}"/>`;
			g += `<text x="${L - 12}" y="${Y(db) + 7}" text-anchor="end" font-size="17" fill="#4a5256">${db}</text>`;
		}
		AF.forEach((f, i) => {
			g += `<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${T + ph}" stroke="#c8cdc9"/>`;
			g += `<text x="${X(i)}" y="${T - 14}" text-anchor="middle" font-size="17" fill="#4a5256">${f >= 1000 ? f / 1000 + ' k' : f}</text>`;
		});
		g += `<text x="${L + pw}" y="30" text-anchor="end" font-size="19" fill="#1c2023" font-weight="600">Fréquence (Hz)</text>`;
		g += `<text transform="translate(26 ${T + ph / 2}) rotate(-90)" text-anchor="middle" font-size="19" fill="#1c2023" font-weight="600">Seuil d'audition (dB HL)</text>`;
		const ac = p.ac.map((v, i) => [X(i), Y(v)]);
		g += `<polyline points="${ac.map((q) => q.join(',')).join(' ')}" fill="none" stroke="#c8423c" stroke-width="4"/>`;
		ac.forEach(([x, y]) => (g += `<circle cx="${x}" cy="${y}" r="9" fill="#c8423c"/>`));
		const bc = p.bc.map((v, i) => (v === null ? null : [X(i), Y(v)])).filter(Boolean);
		g += `<polyline points="${bc.map((q) => q.join(',')).join(' ')}" fill="none" stroke="#1f6fb8" stroke-width="3.5" stroke-dasharray="12 8"/>`;
		bc.forEach(([x, y]) => (g += `<circle cx="${x}" cy="${y}" r="8" fill="#1f6fb8"/>`));
		g += `<g font-size="17" fill="#1c2023"><line x1="${L + 6}" x2="${L + 40}" y1="${H - 29}" y2="${H - 29}" stroke="#c8423c" stroke-width="4"/><circle cx="${L + 23}" cy="${H - 29}" r="8" fill="#c8423c"/><text x="${L + 50}" y="${H - 23}">conduction aérienne (casque)</text>`;
		g += `<line x1="${L + 320}" x2="${L + 354}" y1="${H - 29}" y2="${H - 29}" stroke="#1f6fb8" stroke-width="3.5" stroke-dasharray="8 5"/><circle cx="${L + 337}" cy="${H - 29}" r="7" fill="#1f6fb8"/><text x="${L + 364}" y="${H - 23}">conduction osseuse (vibreur)</text>`;
		g += `</g><g font-size="17" fill="#1c2023"><rect x="${L}" y="16" width="26" height="16" fill="#d9efe0" stroke="#9fcfb0"/><text x="${L + 34}" y="30">audition normale (0 à 20 dB)</text></g>`;
		$('audg').innerHTML =
			`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" font-family="Barlow, sans-serif">${g}</svg>`;
	}
	$('audNew').addEventListener('click', () => {
		const keys = Object.keys(APROF);
		let k;
		do {
			k = pick(keys);
		} while (audQ && k === audQ && keys.length > 1);
		audQ = k;
		const j = (v) =>
			v === null ? null : Math.max(-5, v + Math.round((Math.random() * 2 - 1) * 1) * 5);
		const ac = APROF[k].ac.map(j);
		// bone conduction is never worse than air conduction
		const bc = APROF[k].bc.map((v, i) =>
			v === null
				? null
				: APROF[k].ans === 'trans'
					? Math.min(j(v), ac[i])
					: Math.max(-5, ac[i] - pick([0, 5]))
		);
		drawAud({ ac, bc });
		$('fig').classList.add('aud');
		document.querySelectorAll('#audAns button').forEach((b) => {
			b.disabled = false;
			b.classList.remove('qa-ok', 'qa-ko');
		});
		$('audFb').className = 'fb';
		$('audFb').textContent = '';
		eyeSync();
	});
	function audAnswer(b) {
		const ans = APROF[audQ].ans,
			good = b ? b.dataset.p === ans : null;
		if (b) {
			audS.n++;
			if (good) audS.ok++;
		}
		$('audScore').textContent = `${audS.ok} / ${audS.n}`;
		document.querySelectorAll('#audAns button').forEach((x) => {
			x.disabled = true;
			if (x.dataset.p === ans) x.classList.add('qa-ok');
		});
		if (b && !good) b.classList.add('qa-ko');
		$('audFb').className = 'fb ' + (good === null ? '' : good ? 'ok' : 'ko');
		$('audFb').textContent =
			(good === null ? 'Réponse : c' : good ? 'Juste ! C' : 'Non. C') +
			`'était ${ANAME[audQ]} : ${APROF[audQ].why}`;
		eyeSync();
	}
	$('audAns').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b || !audQ || b.disabled) return;
		audAnswer(b);
	});
	$('audEye').addEventListener('click', () => {
		if (audQ && !$('audEye').disabled) audAnswer(null);
	});

	/* ---------- activity: son ou bruit ? ---------- */
	const sobS = { ok: 0, n: 0, ans: null };
	const pick = (a) => a[Math.floor(Math.random() * a.length)];
	$('sobNew').addEventListener('click', async () => {
		const k = pick(['pur', 'complexe', 'bruit']);
		const w =
			k === 'pur'
				? 'sine'
				: k === 'complexe'
					? pick(['triangle', 'square', 'sawtooth'])
					: pick(NOISES);
		sobS.ans = k;
		setExam(true);
		$('fig').classList.add('listen');
		setF(Math.round((150 * 10 ** (Math.random() * Math.log10(20))) / 10) * 10);
		setWave(w);
		if (!st.playing) await start();
		document.querySelectorAll('#sobAns button').forEach((b) => {
			b.disabled = false;
			b.classList.remove('qa-ok', 'qa-ko');
		});
		$('sobFb').className = 'fb';
		$('sobFb').textContent = '';
		$('sobQ').textContent = 'Écoute : son pur, son complexe ou bruit (au sens physique) ?';
		eyeSync();
	});
	function sobAnswer(b) {
		const good = b ? b.dataset.k === sobS.ans : null;
		if (b) {
			sobS.n++;
			if (good) sobS.ok++;
		}
		$('sobScore').textContent = `${sobS.ok} / ${sobS.n}`;
		document.querySelectorAll('#sobAns button').forEach((x) => {
			x.disabled = true;
			if (x.dataset.k === sobS.ans) x.classList.add('qa-ok');
		});
		if (b && !good) b.classList.add('qa-ko');
		const what =
			sobS.ans === 'pur'
				? 'un son pur'
				: sobS.ans === 'complexe'
					? 'un son complexe (' + VLAB[st.wave].toLowerCase() + ')'
					: 'un bruit ' + VLAB[st.wave].toLowerCase();
		const why =
			sobS.ans === 'pur'
				? 'une seule fréquence, la courbe est une sinusoïde régulière.'
				: sobS.ans === 'complexe'
					? "la courbe se répète (elle a une période), mais ce n'est pas une sinusoïde."
					: 'de nombreuses fréquences mélangées, la courbe est irrégulière et ne se répète pas.';
		$('sobFb').className = 'fb ' + (good === null ? '' : good ? 'ok' : 'ko');
		const fq =
			sobS.ans === 'bruit' ? 'Fréquence : aucune fréquence unique.' : `Fréquence : ${fmtF(st.f)}.`;
		$('sobFb').innerHTML = '';
		$('sobFb').append(
			(good === null ? 'Réponse : c' : good ? 'Juste ! C' : 'Non. C') + `'était ${what} : ${why}`,
			document.createElement('br')
		);
		const fb = document.createElement('b');
		fb.className = 'sobf';
		fb.textContent = fq;
		$('sobFb').append(fb);
		// Physics calls "noise" a signal with no period; in PSE a noise is also any unwanted sound.
		const nt = document.createElement('span');
		nt.className = 'sobn';
		nt.textContent =
			"En PSE, on appelle aussi « bruit » tout son gênant ou désagréable, même s'il est périodique.";
		$('sobFb').append(document.createElement('br'), nt);
		sobS.ans = null;
		$('fig').classList.remove('listen');
		setExam(false);
		eyeSync();
	}
	$('sobAns').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b || !sobS.ans) return;
		sobAnswer(b);
	});
	$('sobEye').addEventListener('click', () => {
		if (sobS.ans) sobAnswer(null);
	});

	/* ---------- activity: durée d'exposition ---------- */
	// Equal-energy rule: 8 h at 80 dB(A); each +3 dB halves the duration.
	const expS = { ok: 0, n: 0 };
	let expQ = null;
	$('expAns').innerHTML = EXPCH.map(
		(d) => `<button type="button" data-d="${d}" disabled>${d}</button>`
	).join('');
	$('expNew').addEventListener('click', () => {
		let q;
		do {
			q = pick(EXP);
		} while (expQ && q[0] === expQ[0]);
		expQ = q;
		$('expL').textContent = q[0] + ' dB(A)';
		document.querySelectorAll('#expAns button').forEach((b) => {
			b.disabled = false;
			b.classList.remove('qa-ok', 'qa-ko');
		});
		$('expFb').className = 'fb';
		$('expFb').textContent = '';
		const x = dbx(q[0]);
		$('dbq').style.left = x + '%';
		$('dbq').classList.toggle('flip', x > 75);
		$('dbqTxt').textContent = q[0] + ' dB(A)';
		$('dbq').hidden = false;
		eyeSync();
	});
	function expAnswer(b) {
		const good = b ? b.dataset.d === expQ[1] : null;
		if (b) {
			expS.n++;
			if (good) expS.ok++;
		}
		$('expScore').textContent = `${expS.ok} / ${expS.n}`;
		document.querySelectorAll('#expAns button').forEach((x) => {
			x.disabled = true;
			if (x.dataset.d === expQ[1]) x.classList.add('qa-ok');
		});
		if (b && !good) b.classList.add('qa-ko');
		const steps = (expQ[0] - 80) / 3;
		$('expFb').className = 'fb ' + (good === null ? '' : good ? 'ok' : 'ko');
		$('expFb').textContent =
			(good === null ? 'Réponse : ' : good ? 'Juste ! ' : 'Non. ') +
			`${expQ[0]} dB(A), c'est 80 + ${steps} × 3 dB : on divise 8 h par 2, ${steps} fois → ${expQ[1]}.`;
		eyeSync();
	}
	$('expAns').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b || !expQ || b.disabled) return;
		expAnswer(b);
	});
	$('expEye').addEventListener('click', () => {
		if (expQ && !$('expEye').disabled) expAnswer(null);
	});
	// The eye is usable only while a question waits for an answer.
	function eyeSync() {
		$('sobEye').disabled = !sobS.ans;
		$('expEye').disabled = !document.querySelector('#expAns button:not(:disabled)');
		$('audEye').disabled = !document.querySelector('#audAns button:not(:disabled)');
	}
	$('actSeg').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		const a = b.dataset.a;
		if (a === 'aud') setBs('aud');
		else if (a === 'exp') setBs('dur');
		else setAct(a);
	});

	/* ---------- help ---------- */
	function setHelp(open) {
		$('help').hidden = !open;
		$('kbBtn').classList.toggle('on', open);
		if (open) {
			setKb(false);
			$('helpX').focus();
		} else $('kbBtn').focus();
	}
	$('helpBtn').addEventListener('click', () => setHelp(true));
	$('helpX').addEventListener('click', () => setHelp(false));
	$('help').addEventListener('click', (e) => {
		if (e.target === $('help')) setHelp(false);
	});
	document.addEventListener(
		'keydown',
		(e) => {
			if (e.key === 'Escape' && !$('help').hidden) {
				setHelp(false);
				e.kbHandled = true;
			}
		},
		true
	);

	/* ---------- activity stop / restart ---------- */
	function quietAll() {
		if (st.sweep) endSweep(null);
		if (st.playing) stop();
	}
	const ACT = {
		freq: {
			stop() {
				quietAll();
			},
			reset() {
				quietAll();
				clearPts();
				pending = 0;
				$('mF').value = ''; // values stay hidden: only the eye reveals them
				$('mFb').textContent = '';
				$('mFb').className = 'warn';
				$('mSolTxt').hidden = true;
				update();
			}
		},
		age: {
			stop() {
				quietAll();
			},
			reset() {
				quietAll();
				res.up = res.down = null;
				showRes('');
			}
		},
		sob: {
			stop() {
				quietAll();
				if (sobS.ans) {
					sobS.ans = null;
					$('fig').classList.remove('listen');
					setExam(false);
					document.querySelectorAll('#sobAns button').forEach((b) => (b.disabled = true));
					$('sobQ').innerHTML =
						'Clique sur le bouton <b>aléatoire</b> pour un nouveau signal mystère.';
				}
			},
			reset() {
				ACT.sob.stop();
				sobS.ok = sobS.n = 0;
				$('sobScore').textContent = '0 / 0';
				document.querySelectorAll('#sobAns button').forEach((b) => {
					b.disabled = true;
					b.classList.remove('qa-ok', 'qa-ko');
				});
				$('sobFb').className = 'fb';
				$('sobFb').textContent = '';
				$('sobQ').textContent = "Écoute le signal et observe l'oscilloscope.";
			}
		},
		dur: {
			stop() {
				quietAll();
				document.querySelectorAll('#expAns button').forEach((b) => (b.disabled = true));
			},
			reset() {
				quietAll();
				expS.ok = expS.n = 0;
				$('expScore').textContent = '0 / 0';
				expQ = null;
				$('expL').textContent = '—';
				document.querySelectorAll('#expAns button').forEach((b) => {
					b.disabled = true;
					b.classList.remove('qa-ok', 'qa-ko');
				});
				$('expFb').className = 'fb';
				$('expFb').textContent = '';
				$('dbq').hidden = true;
			}
		},
		aud: {
			stop() {
				quietAll();
				document.querySelectorAll('#audAns button').forEach((b) => (b.disabled = true));
			},
			reset() {
				quietAll();
				audS.ok = audS.n = 0;
				$('audScore').textContent = '0 / 0';
				audQ = null;
				audP = null;
				$('fig').classList.remove('aud');
				document.querySelectorAll('#audAns button').forEach((b) => {
					b.disabled = true;
					b.classList.remove('qa-ok', 'qa-ko');
				});
				$('audFb').className = 'fb';
				$('audFb').textContent = '';
				draw();
			}
		}
	};
	document.querySelector('.panel').addEventListener('click', (e) => {
		const b = e.target.closest('.ic[data-c]');
		if (!b) return;
		const k = b.closest('.actctl').dataset.a;
		ACT[k][b.dataset.c](); // ■ stop (score kept) · ↻ reset (score, question, points)
		eyeSync();
	});

	/* ---------- class level: Bac Pro or CAP (remembered in this browser) ---------- */
	// CAP: no audiogram (not in the CAP programme), oscilloscope set to Auto, unit conversion recalled in corrections.
	let lvl = 'bacpro';
	function setLvl(v) {
		lvl = v;
		document.body.classList.toggle('lvl-cap', v === 'cap');
		document
			.querySelectorAll('[data-lvl]')
			.forEach((b) => b.setAttribute('aria-checked', b.dataset.lvl === v));
		$('lvlTxt').textContent = v === 'cap' ? 'CAP' : 'Bac Pro';
		if (v === 'cap') {
			if (bsK === 'aud') setBs('dur');
			st.tbAuto = st.vsAuto = true;
			$('tbAuto').checked = $('vsAuto').checked = true;
		}
		try {
			localStorage.setItem('gs-lvl', v);
		} catch (e) {}
		update();
	}
	document.querySelectorAll('[data-lvl]').forEach((b) =>
		b.addEventListener('click', () => {
			setLvl(b.dataset.lvl);
			b.blur();
		})
	);
	try {
		const v = localStorage.getItem('gs-lvl');
		if (v === 'cap') setLvl('cap');
	} catch (e) {}

	/* ---------- keyboard shortcuts ---------- */
	function setKb(open) {
		$('kbPop').hidden = !open;
		$('kbBtn').setAttribute('aria-expanded', open);
	}
	$('kbBtn').addEventListener('click', (e) => {
		e.stopPropagation();
		setHelp(true);
	});
	document.addEventListener('click', (e) => {
		if (!e.target.closest('.kbwrap')) setKb(false);
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && !$('kbPop').hidden) {
			setKb(false);
			e.kbHandled = true;
		}
	});
	document.addEventListener('keydown', (e) => {
		const t = e.target;
		if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input, select, textarea')) return;
		if (e.key.startsWith('Arrow') && t.closest('[role=tab], .dd')) return;
		let done = true;
		if (e.key === ' ' && t.tagName !== 'BUTTON') $('play').click();
		else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !isNoise(st.wave))
			setF(st.f * (e.shiftKey ? 2 : 2 ** (1 / 12)) ** (e.key === 'ArrowRight' ? 1 : -1));
		else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
			const d = Math.max(
				-60,
				Math.min(0, rel(st.a) + (e.shiftKey ? 6 : 1) * (e.key === 'ArrowUp' ? 1 : -1))
			);
			setA(100 * 10 ** (d / 20));
		} else if (e.key === 'p' || e.key === 'P') $('projBtn').click();
		else done = false;
		if (done) e.preventDefault();
	});

	/* ---------- tabs and projection ---------- */
	const TABS = ['gen', 'osc', 'act'];
	function showTab(k) {
		// Entering Activités hides the values: the class must measure. Only the eye reveals them.
		if (k === 'act' && $('p-act').hidden && !st.exam && !st.sweep) setExam(true);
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
				const n = TABS[(i + d + 3) % 3];
				showTab(n);
				$('t-' + n).focus();
			}
		});
	});
	function setProj(on) {
		const hb = document.querySelector('.hbtns');
		if (on) document.querySelector('.etat').append(hb);
		else document.querySelector('.hright').prepend(hb);
		document.body.classList.toggle('proj', on);
		$('projBtn').textContent = on ? '✕ Quitter' : '⛶ Projection';
		$('projBtn').setAttribute('aria-pressed', on);
		if (on) {
			try {
				const p = document.documentElement.requestFullscreen?.();
				if (p) p.catch(() => {});
			} catch (e) {}
		} else if (document.fullscreenElement) {
			try {
				document.exitFullscreen().catch(() => {});
			} catch (e) {}
		}
		requestAnimationFrame(() => {
			draw();
			fitLabels();
			fitPlist();
		});
	}
	$('projBtn').addEventListener('click', () => setProj(!document.body.classList.contains('proj')));
	document.addEventListener('fullscreenchange', () => {
		if (!document.fullscreenElement && document.body.classList.contains('proj')) setProj(false);
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && !e.kbHandled && document.body.classList.contains('proj'))
			setProj(false);
	});

	/* ---------- readouts ---------- */
	/* ---------- loud warning: shown each time the level goes above 85 dB(A) while sound plays ---------- */
	let loudOn = false,
		loudT = 0;
	function loudWarn(L) {
		const hi = st.playing && typeof L === 'number' && L > 85;
		if (hi && !loudOn) {
			$('loud').hidden = false;
			clearTimeout(loudT);
			loudT = setTimeout(() => {
				$('loud').hidden = true;
			}, 5000);
		}
		if (!hi) {
			$('loud').hidden = true;
			clearTimeout(loudT);
		}
		loudOn = hi;
	}
	function update() {
		const f = st.f,
			T = 1000 / f,
			tb = tbNow();
		renderWave();
		const nz = isNoise(st.wave);
		$('fTxt').textContent = nz ? '—' : fmtF(f);
		$('nzNote').hidden = !nz;
		if (nz)
			$('nzDesc').textContent =
				'Bruit ' +
				VLAB[st.wave].toLowerCase() +
				' : ' +
				NDESC[st.wave][0].toLowerCase() +
				NDESC[st.wave].slice(1);
		$('fctl').hidden = nz;
		$('presGrp').hidden = nz;
		document
			.querySelectorAll('#presets button')
			.forEach((b) =>
				b.setAttribute('aria-pressed', !nz && Math.abs(Number(b.dataset.f) - f) < 0.5)
			);
		const L = dBA();
		$('as').value = rel(st.a);
		$('calSt').textContent = cal[calKey()]?.ok
			? 'Niveau calculé à partir de ta mesure au sonomètre (estimation).'
			: "Valeurs indicatives tant que tu n'as pas calibré ce " +
				(nz ? 'bruit' : 'son') +
				' avec un sonomètre.';
		$('tbTxt').textContent = fmtT(tb) + ' / div' + (st.tbAuto ? ' (auto)' : '');
		const vs = vsNow();
		$('vsTxt').textContent = nf(vs, 1) + ' u.a. / div' + (st.vsAuto ? ' (auto)' : '');
		$('tb').value = String(tb);
		$('tb').disabled = st.tbAuto;
		$('vs').value = String(vs);
		$('vs').disabled = st.vsAuto;
		$('playAct').textContent = st.playing ? '■ Arrêter' : '▶ Démarrer';
		$('led').classList.toggle('on', st.playing);
		$('nyq').hidden = f <= 22000;
		$('ledTxt').textContent = st.playing ? 'Son en cours' : 'Son arrêté';

		const hide = (id, txt) => {
			const el = $(id);
			el.textContent = st.exam ? '?' : txt;
			el.classList.toggle('hidden-val', st.exam);
		};
		const dom = f < 20 ? 'Infrason' : f > 20000 ? 'Ultrason' : 'Audible';
		hide('rT', nz ? '—' : fmtT(T));
		hide('rF', nz ? '—' : fmtF(f));
		$('specM').hidden = nz || st.exam;
		$('specM').style.left = px(f) + '%';
		$('specV').textContent = fmtF(f);
		$('specM').classList.toggle('flipL', px(f) > 88);
		$('specM').classList.toggle('flipR', px(f) < 6);
		{
			const m = $('mgL').firstChild;
			m.hidden = typeof L !== 'number';
			if (!m.hidden) m.style.left = dbx(L) + '%';
		}
		hide('rD', nz ? 'Bruit ' + VLAB[st.wave].toLowerCase() : dom);
		hide(
			'rH',
			nz
				? 'Aucune'
				: dom !== 'Audible'
					? 'Inaudible'
					: f < 200
						? 'Grave'
						: f <= 2000
							? 'Médium'
							: 'Aigu'
		);
		$('rL').textContent =
			(typeof L === 'number' && !cal[calKey()]?.ok ? '≈ ' : '') + fmtDB(L).replace('-', '−');
		$('rLlab').title = cal[calKey()]?.ok
			? 'Niveau calibré au sonomètre'
			: 'Niveau estimé (non calibré)';
		$('estNote').hidden = typeof L !== 'number' || !!cal[calKey()]?.ok;
		$('aTxt').textContent = (typeof L === 'number' && !cal[calKey()]?.ok ? '≈ ' : '') + fmtDB(L);
		loudWarn(L);
		updateDb(L);
		$('rL').classList.remove('hidden-val');
		renderMeasure();
		updateFrise();
		ddSync();
		draw();
	}

	const ro = new ResizeObserver(draw);
	ro.observe(fig);
	setF(440);
}
