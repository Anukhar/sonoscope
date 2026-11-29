// Interaction avec les points de mesure : clic, glisser, appui long (tablette), clic droit,
// fenêtre de modification (nom, temps, suppression).
import { fmtU } from './lib/format.js';
import { addPoint, deletePoint, msVal, nearestPoint, pointName, timeAtX } from './lib/points.js';
import { $ } from './dom.js';

const LONG_PRESS_MS = 550;
const LONG_PRESS_TOLERANCE = 8; // px de déplacement qui annulent l'appui long
const NAME_MAX = 3;

// env = { fig, st, tbNow, update, sigAt, onFull, canPlace }
//   sigAt(t) : amplitude du signal à t ms ; onFull(true) : message « 4 points au plus » ;
//   canPlace() : vrai seulement dans l'activité « Calcul de fréquence » (pas de point dans l'onglet Instrument).
export function initPoints({ fig, st, tbNow, update, sigAt, onFull, canPlace }) {
	const span = () => 10 * tbNow();
	const shift = (r) => (st.posX / 10) * r.width; // décalage horizontal de la courbe, en pixels
	const tAt = (e) => {
		const r = fig.getBoundingClientRect();
		return timeAtX(e.clientX - r.left - shift(r), r.width, span());
	};
	const nearest = (e, tol) => {
		const r = fig.getBoundingClientRect();
		return nearestPoint(st.cur, e.clientX - r.left - shift(r), r.width, span(), tol);
	};

	let dragI = -1,
		longT = 0,
		longX = 0,
		longY = 0;
	const cancelLong = () => {
		clearTimeout(longT);
		longT = 0;
	};

	// Bouton gauche : déplacer un point, ou en créer un sur l'écran vide puis le déplacer.
	fig.addEventListener('pointerdown', (e) => {
		if (e.button !== 0 || !canPlace()) return;
		dragI = nearest(e, e.pointerType === 'touch' ? 22 : 10);
		// Pas de clic droit sur tablette : un appui long ouvre la fenêtre de modification.
		if (e.pointerType !== 'mouse' && dragI >= 0) {
			const i = dragI,
				cx = e.clientX,
				cy = e.clientY;
			longX = cx;
			longY = cy;
			cancelLong();
			longT = setTimeout(() => {
				longT = 0;
				dragI = -1;
				openPop(i, cx, cy);
			}, LONG_PRESS_MS);
		}
		if (dragI < 0) {
			if (!addPoint(st, tAt(e))) {
				onFull(true);
				return;
			}
			dragI = st.cur.length - 1;
			st.pending = 0;
		}
		fig.setPointerCapture(e.pointerId);
		update();
	});
	fig.addEventListener('pointermove', (e) => {
		if (longT && Math.hypot(e.clientX - longX, e.clientY - longY) > LONG_PRESS_TOLERANCE) {
			cancelLong();
		}
		if (longT) return;
		if (!canPlace()) {
			fig.style.cursor = '';
			return;
		}
		if (dragI >= 0) {
			st.cur[dragI] = tAt(e);
			update();
			return;
		}
		fig.style.cursor = nearest(e, 10) >= 0 ? 'ew-resize' : 'crosshair';
	});
	const endDrag = () => {
		dragI = -1;
		cancelLong();
	};
	fig.addEventListener('pointerup', endDrag);
	fig.addEventListener('pointercancel', endDrag);
	fig.addEventListener('contextmenu', (e) => {
		if (!canPlace()) return;
		e.preventDefault();
		if (!$('ptPop').hidden) return;
		const i = nearest(e, 16);
		if (i >= 0) openPop(i, e.clientX, e.clientY);
		else closePop();
	});

	// Fenêtre de modification d'un point.
	let popI = -1;
	function openPop(i, cx, cy) {
		popI = i;
		$('ppName').value = pointName(st, i);
		$('ppT').value = msVal(st.cur[i]);
		showAmplitude();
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
	function showAmplitude() {
		const t = Number($('ppT').value);
		$('ppU').textContent = fmtU(sigAt(Number.isFinite(t) ? t : 0));
	}
	function applyPop() {
		if (popI < 0) return;
		const n = $('ppName').value.trim().slice(0, NAME_MAX),
			t = Number(String($('ppT').value).replace(',', '.'));
		if (n) st.nm[popI] = n;
		if ($('ppT').value !== '' && t >= 0) st.cur[popI] = t;
		closePop();
		update();
	}
	$('ppT').addEventListener('input', showAmplitude);
	$('ppOk').addEventListener('click', applyPop);
	$('ppDel').addEventListener('click', () => {
		if (popI >= 0) {
			deletePoint(st, popI);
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
	if (matchMedia('(pointer: coarse)').matches) {
		// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
		$('curTxt').innerHTML =
			"<span>Toucher l'écran : placer, déplacer un point</span><span>Appui long sur un point : modifier, supprimer</span>";
	}
}
