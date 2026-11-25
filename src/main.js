import './style.css';
import { nf, fmtF, fmtT, fmtDB } from './lib/format.js';
import {
	FMIN,
	FMAX,
	TBS,
	VSS,
	s2f,
	f2s,
	autoTimebase,
	autoSensitivity,
	rel
} from './lib/scales.js';
import { isNoise, AW, levelDBA } from './lib/acoustics.js';
import { signalAt } from './lib/signal.js';
import { KINDS, VLAB, NDESC, kindOf } from './lib/waves.js';
import { clearPoints } from './lib/points.js';
import { NZA, noise } from './noise-tables.js';
import { drawScope } from './scope.js';
import { initFriezes } from './friezes.js';
import { initActivities } from './activities/index.js';
import { initPoints } from './points-ui.js';
import { st, cal, saveCal, resetCal } from './state.js';
import { createAudio } from './audio.js';
import { readText, writeText } from './storage.js';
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

	const audio = createAudio(st);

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
		if (from !== 'sweep' && st.sweep) activities.age.endSweep(null);
		st.f = f;
		if (from !== 'slider') $('fs').value = f2s(f);
		if (from !== 'num') $('fn').value = Math.round(f);
		if (from !== 'sweep') audio.applyFrequency();
		update();
	}
	/* ---------- sound level in dB(A) ---------- */
	// A-weighting (IEC 61672). Level = calibration + 20·log10(amplitude) + A(f).
	// The speaker's own frequency response is ignored: values are estimates.
	// One calibration per kind of signal: tones (referred to 1 kHz), white noise, pink noise.
	// A noise not calibrated on its own is estimated from the tone calibration and its A-weighted spectrum.
	const calKey = () => (isNoise(st.wave) ? st.wave : 'sine');
	// The A-weighting is defined only up to 20 kHz: no dB(A) value for ultrasounds.
	const dBA = () => levelDBA(st, cal, NZA);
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
	function setA(a) {
		st.a = Number(a);
		audio.applyLevel();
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
	const lastVar = { pur: 'sine', complexe: 'triangle', bruit: 'white' };
	function setWave(v) {
		const was = st.wave;
		st.wave = v;
		lastVar[kindOf(v)] = v;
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
		if (st.sweep) activities.age.endSweep(null);
		audio.stop();
		st.playing = false;
		update();
	}
	$('play').addEventListener('click', () => (st.playing ? stop() : start()));

	/* ---------- memory, cursors, exercise ---------- */
	$('mem').addEventListener('click', () => {
		st.ref = { f: st.f, a: st.a, wave: st.wave };
		draw();
	});
	$('clr').addEventListener('click', () => {
		st.ref = null;
		clearPoints(st);
		st.pending = 0;
		update();
	});
	$('ptsClr').addEventListener('click', () => {
		clearPoints(st);
		st.pending = 0;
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

	const cv = $('cv'),
		fig = $('fig');
	const sigAt = (t) => signalAt(st, t, noise);
	initPoints({ fig, st, tbNow, update, sigAt, onFull: (on) => activities.measure.ptFull(on) });

	function draw() {
		activities.audiogram.redraw();
		drawScope({ cv, fig, st, tb: tbNow(), vs: vsNow(), noise });
	}

	const friezes = initFriezes({ st, redraw: () => draw() });
	const fitLabels = friezes.fitLabels;

	const activities = initActivities({
		st,
		fig,
		audio,
		update,
		draw: () => draw(),
		setF,
		setA,
		setWave,
		setExam,
		start,
		stop,
		sigAt,
		tbNow,
		level: () => lvl,
		fitLabels
	});

	/* ---------- light / dark theme (remembered in this browser) ---------- */
	function setTheme(light) {
		document.documentElement.classList.toggle('light', light);
		$('thBtn').textContent = light ? '☾' : '☀';
		const t = light ? 'Passer en thème sombre' : 'Passer en thème clair';
		$('thBtn').title = t;
		$('thBtn').setAttribute('aria-label', t);
		$('thBtn').setAttribute('aria-pressed', light);
		writeText('gs-theme', light ? 'light' : 'dark');
		requestAnimationFrame(() => {
			fitLabels();
			draw();
		});
	}
	$('thBtn').addEventListener('click', () =>
		setTheme(!document.documentElement.classList.contains('light'))
	);
	if (readText('gs-theme') === 'light') setTheme(true);

	/* ---------- custom dropdowns (the hidden <select> stays the source of value) ---------- */
	const DD = [];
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
		DD.forEach((d) => d.sync());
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
			if (activities.tabs.bs() === 'aud') activities.tabs.setBs('dur');
			st.tbAuto = st.vsAuto = true;
			$('tbAuto').checked = $('vsAuto').checked = true;
		}
		writeText('gs-lvl', v);
		update();
	}
	document.querySelectorAll('[data-lvl]').forEach((b) =>
		b.addEventListener('click', () => {
			setLvl(b.dataset.lvl);
			b.blur();
		})
	);
	if (readText('gs-lvl') === 'cap') setLvl('cap');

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
		activities.tabs.syncDbTop();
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
	// Le plein écran peut être refusé par le navigateur : la projection fonctionne sans.
	async function setFullscreen(on) {
		try {
			if (on) await document.documentElement.requestFullscreen();
			else if (document.fullscreenElement) await document.exitFullscreen();
		} catch (err) {
			console.warn('Plein écran indisponible :', err);
		}
	}
	async function setProj(on) {
		const hb = document.querySelector('.hbtns');
		if (on) document.querySelector('.etat').append(hb);
		else document.querySelector('.hright').prepend(hb);
		document.body.classList.toggle('proj', on);
		$('projBtn').textContent = on ? '✕ Quitter' : '⛶ Projection';
		$('projBtn').setAttribute('aria-pressed', on);
		await setFullscreen(on);
		requestAnimationFrame(() => {
			draw();
			fitLabels();
			activities.measure.fitPlist();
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
		friezes.update(L);
		$('rL').classList.remove('hidden-val');
		activities.measure.render();
		ddSync();
		draw();
	}

	const ro = new ResizeObserver(draw);
	ro.observe(fig);
	setF(440);
}
