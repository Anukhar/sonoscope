// Frises : bandeau du spectre auditif, frise des sources et des animaux, échelle des niveaux,
// mini-jauge du niveau, cases mémorisées et détails en projection.
import { fmtDB, fmtF } from './lib/format.js';
import { isNoise } from './lib/acoustics.js';
import { dbx, px } from './lib/scales.js';
import {
	DB_ZONES,
	DOMAINS,
	MARKS,
	RANGES,
	SOURCES,
	bandsGradient,
	exposureMessage,
	litBars
} from './lib/friezes.js';
import { readJSON, writeJSON } from './storage.js';

const $ = (id) => document.getElementById(id);

const tick = ([f, c]) =>
	`<span style="left:${px(f)}%"${c ? ` class="${c}"` : ''}>${fmtF(f)}</span>`;

// Barres de la frise dans l'ordre d'affichage (sources puis animaux) : [nom, bas, haut].
const BARS = [...SOURCES, ...RANGES];

function bar([n, a, b], i, cls) {
	const l = px(a),
		w = px(b) - l;
	return `<div class="rw"><div class="br ${cls}" id="br${i}" data-c="${l + w / 2}" title="${n} : ${fmtF(a)} – ${fmtF(b)}" style="left:${l}%;width:${w}%"><span>${n}</span></div></div>`;
}

// Un libellé qui ne tient pas dans sa barre passe à côté, du côté où il y a de la place.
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

function buildSpectrum() {
	$('specZ').innerHTML = DOMAINS.map(
		([a, b, t, c]) => `<div style="flex:${px(b) - px(a)};background:${c}">${t}</div>`
	).join('');
	$('specT').innerHTML = [[20, 'lim'], [100], [1000], [10000, 'l'], [20000, 'lim r']]
		.map(tick)
		.join('');
}

function buildFrieze() {
	const nSrc = SOURCES.length;
	$('frise').innerHTML =
		`<div class="ticks">${[[1], [20, 'lim'], [100], [1000], [10000, 'l'], [20000, 'lim r'], [100000]].map(tick).join('')}</div>` +
		`<div class="rows"><div class="gsrc"><div class="cap">Sources de sons</div>` +
		SOURCES.map((r, i) => bar(r, i, 'src')).join('') +
		`</div><div class="gani"><div class="cap">Ce qu'entendent les animaux</div>` +
		RANGES.map((r, i) => bar(r, nSrc + i, '')).join('') +
		MARKS.map(
			([n, f, side]) =>
				`<div class="rw"><div class="mk" style="${side === 'start' ? 'left:' + px(f) : 'right:' + (100 - px(f))}%">${n}</div></div>`
		).join('') +
		`</div></div>` +
		`<div class="fc" id="fc"><b id="fcTxt"></b></div>`;
}

function buildDbScale() {
	$('dbbar').innerHTML = DB_ZONES.map(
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
	// La mini-jauge sous « Niveau sonore » reprend les mêmes couleurs et la même échelle.
	$('mgL').style.background = bandsGradient(DB_ZONES, dbx);
}

// `st` : état partagé ; `redraw` : redessine l'oscilloscope (sa taille change avec les frises).
export function initFriezes({ st, redraw }) {
	const refit = () =>
		requestAnimationFrame(() => {
			fitLabels();
			redraw();
		});

	buildSpectrum();
	buildFrieze();
	buildDbScale();
	new ResizeObserver(fitLabels).observe($('frise'));

	// Détails (sources et animaux) sur demande, en affichage normal comme en projection.
	$('fdetBtn').addEventListener('click', () => {
		const on = !document.body.classList.contains('fdet');
		document.body.classList.toggle('fdet', on);
		$('fdetBtn').setAttribute('aria-pressed', on);
		$('fdetBtn').textContent = on
			? 'Masquer les sources et les animaux'
			: 'Afficher les sources et les animaux';
		refit();
	});

	// Cases « Sources » et « Animaux » (Réglages), mémorisées dans le navigateur.
	const TOGGLES = { cSrc: 'hide-src', cAni: 'hide-ani' };
	const saved = readJSON('gs-frises');
	if (saved) {
		for (const k of Object.keys(TOGGLES)) if (k in saved) $(k).checked = saved[k];
	}
	function applyToggles() {
		const state = {};
		for (const [k, cls] of Object.entries(TOGGLES)) {
			$('frises').classList.toggle(cls, !$(k).checked);
			state[k] = $(k).checked;
		}
		writeJSON('gs-frises', state);
		refit();
	}
	for (const k of Object.keys(TOGGLES)) $(k).addEventListener('change', applyToggles);
	// Le bandeau du haut montre le spectre, ou l'échelle des niveaux dans « Bruit et santé ».
	$('dbTop').append(document.querySelector('.dbscale'), $('spec'));
	$('dbTop').hidden = false;
	$('bench').classList.add('dbt');
	applyToggles();

	return {
		fitLabels,
		// Met à jour repères et textes pour la fréquence st.f et le niveau L (dB(A), null, undefined).
		update(L) {
			const f = st.f,
				nz = isNoise(st.wave);
			// repère de la frise du bas
			const x = px(f);
			$('fc').style.left = x + '%';
			$('fc').classList.toggle('flip', x > 75);
			$('fcTxt').textContent = fmtF(f);
			$('fc').style.display = nz ? 'none' : '';
			litBars(BARS, f, { noise: nz, hidden: st.exam }).forEach((on, i) =>
				$('br' + i).classList.toggle('on', on)
			);
			// repère du bandeau du spectre
			$('specM').hidden = nz || st.exam;
			$('specM').style.left = x + '%';
			$('specV').textContent = fmtF(f);
			$('specM').classList.toggle('flipL', x > 88);
			$('specM').classList.toggle('flipR', x < 6);
			// repère de la mini-jauge du niveau
			const m = $('mgL').firstChild;
			m.hidden = typeof L !== 'number';
			if (!m.hidden) m.style.left = dbx(L) + '%';
			// repère de l'échelle des niveaux et phrase de durée équivalente
			const show = typeof L === 'number';
			$('dbc').style.display = show ? '' : 'none';
			if (show) {
				const xl = dbx(L);
				$('dbc').style.left = xl + '%';
				$('dbc').classList.toggle('flip', xl > 75);
				$('dbcTxt').textContent = fmtDB(L);
			}
			$('expTxt').textContent = exposureMessage(L);
		}
	};
}
