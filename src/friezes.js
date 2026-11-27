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
	SOURCE_GROUPS,
	groupRows,
	exposureMessage,
	litBars
} from './lib/friezes.js';
import { readJSON, writeJSON } from './storage.js';
import { parseToggles } from './lib/stored.js';
import { $, renderList } from './dom.js';

const tick = ([f, c]) =>
	`<span style="left:${px(f)}%"${c ? ` class="${c}"` : ''}>${fmtF(f)}</span>`;

// Barres de la frise dans l'ordre d'affichage (sources puis animaux) : [nom, bas, haut].
const BARS = [...SOURCES, ...RANGES];
const nSrc = SOURCES.length;

function bar([n, a, b], i, cls) {
	const l = px(a),
		w = px(b) - l;
	return `<div class="br ${cls}" id="br${i}" data-c="${l + w / 2}" data-a="${l}" data-b="${l + w}" data-lo="${a}" data-hi="${b}" title="${n} : ${fmtF(a)} – ${fmtF(b)}" style="left:${l}%;width:${w}%"><span>${n}</span></div>`;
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
	renderList(
		'specZ',
		DOMAINS,
		([a, b, t, c]) => `<div style="flex:${px(b) - px(a)};background:${c}">${t}</div>`
	);
	// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
	$('specT').innerHTML = [[20, 'lim'], [100], [1000], [10000, 'l'], [20000, 'lim r']]
		.map(tick)
		.join('');
}

// Une rangée par exemple : l'infrason à gauche, l'ultrason à droite, de la même catégorie.
function buildFrieze() {
	let n = 0;
	const groups = SOURCE_GROUPS.map((g) => {
		const rows = groupRows(g)
			.map((r) => `<div class="rw">${r.map((x) => bar(x, n++, 'src')).join('')}</div>`)
			.join('');
		return `<div class="g${g.id}"><div class="cap">${g.title}</div>${rows}</div>`;
	}).join('');
	// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
	$('frise').innerHTML =
		`<div class="fin"><div class="rows">${groups}<div class="gaud"><div class="cap">Ce qu'entendent les animaux</div>` +
		RANGES.map((r, i) => `<div class="rw">${bar(r, nSrc + i, '')}</div>`).join('') +
		MARKS.map(
			([m, f, side]) =>
				`<div class="rw"><div class="mk" style="${side === 'start' ? 'left:' + px(f) : 'right:' + (100 - px(f))}%">${m}</div></div>`
		).join('') +
		`</div></div></div>`;
}

function buildDbScale() {
	// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
	$('dbbar').innerHTML = DB_ZONES.map(
		([a, b, t, c]) =>
			`<div style="flex:${b - a};background:${c}" title="${a} – ${b} dB(A)">${t}</div>`
	).join('');
	// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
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

	// Cases « Sources de sons » et « Animaux » : elles déplient la frise sous le spectre (accordéon),
	// la croix la replie. État mémorisé dans le navigateur ; replié par défaut.
	const TOGGLES = {
		cNat: 'hide-nat',
		cTec: 'hide-tec',
		cFau: 'hide-fau',
		cAni: 'hide-aud'
	};
	const saved = readJSON('gs-frise');
	if (saved !== null) {
		try {
			for (const [k, v] of Object.entries(parseToggles(saved, Object.keys(TOGGLES))))
				$(k).checked = v;
		} catch (err) {
			console.warn('État des frises enregistré invalide, ignoré :', err);
		}
	}
	function applyToggles() {
		const state = {};
		for (const [k, cls] of Object.entries(TOGGLES)) {
			$('frise').classList.toggle(cls, !$(k).checked);
			state[k] = $(k).checked;
		}
		const open = Object.keys(TOGGLES).some((k) => $(k).checked);
		$('frise').classList.toggle('open', open);
		$('friseX').hidden = !open;
		writeJSON('gs-frise', state);
		refit();
	}
	for (const k of Object.keys(TOGGLES)) $(k).addEventListener('change', applyToggles);
	$('friseX').addEventListener('click', () => {
		for (const k of Object.keys(TOGGLES)) $(k).checked = false;
		applyToggles();
	});
	// Menus déroulants des frises (sources sonores, seuils ⓘ) : fermés par un clic ailleurs ou par Échap.
	const openMenus = () => document.querySelectorAll('details.srcmenu[open]');
	document.addEventListener('click', (e) => {
		for (const d of openMenus()) if (!d.contains(e.target)) d.open = false;
	});
	document.addEventListener('keydown', (e) => {
		if (e.key !== 'Escape') return;
		for (const d of openMenus()) {
			d.open = false;
			d.querySelector('summary').focus();
			e.kbHandled = true;
		}
	});
	$('frise').addEventListener('transitionend', refit);
	// Survoler une source ou un animal trace ses bornes en pointillé, du spectre humain jusqu'au milieu de la barre ;
	// chaque valeur est écrite à côté de la barre, au niveau de son milieu. Le nom d'une barre qui le porte
	// à l'extérieur est alors repris dans l'étiquette du même côté.
	let hovered = null;
	const showBounds = (bar) => {
		if (hovered) hovered.classList.remove('hov');
		hovered = bar;
		const lines = [$('specB1'), $('specB2')];
		lines.forEach((l) => (l.hidden = !bar));
		if (!bar) return;
		bar.classList.add('hov');
		const top = $('dbTop'),
			t = top.getBoundingClientRect(),
			w = $('specZ').getBoundingClientRect(),
			r = bar.getBoundingClientRect();
		const nameSide = bar.classList.contains('out') ? (bar.classList.contains('r') ? 1 : 0) : null;
		lines.forEach((l, i) => {
			l.style.top = w.top - t.top - top.clientTop + 'px';
			l.style.height = r.top + r.height / 2 - w.top + 'px';
			l.style.left = (i ? r.right : r.left) - t.left - top.clientLeft + 'px';
			l.querySelector('b').textContent = fmtF(Number(bar.dataset[i ? 'hi' : 'lo']));
			const nm = l.querySelector('.nm');
			nm.textContent = nameSide === i ? bar.firstElementChild.textContent : '';
		});
	};
	$('frise').addEventListener('mouseover', (e) => showBounds(e.target.closest('.br')));
	$('frise').addEventListener('mouseleave', () => showBounds(null));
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
			const x = px(f);
			litBars(BARS, f, { noise: nz, hidden: st.exam || st.hideTF }).forEach((on, i) =>
				$('br' + i).classList.toggle('on', on)
			);
			// repère du bandeau du spectre
			$('specM').hidden = nz || st.exam || st.hideTF;
			$('specM').style.left = x + '%';
			$('specV').textContent = fmtF(f);
			$('specM').classList.toggle('flipL', x > 88);
			$('specM').classList.toggle('flipR', x < 6);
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
