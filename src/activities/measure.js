// Activité « Calcul de fréquence » : liste des points de mesure, fréquence secrète, signal mystère,
// vérification de la réponse et solution.
import { fmtU } from '../lib/format.js';
import { isNoise } from '../lib/acoustics.js';
import { frequencyFeedback, solutionText } from '../lib/measure.js';
import { MAXPT, addPoint, clearPoints, deletePoint, msVal, pointName } from '../lib/points.js';
import { mysteryFrequency, mysteryLevel } from '../lib/random.js';
import { $ } from '../dom.js';

const MAX_NAME = 3;
const FULL_MESSAGE_MS = 4000;
const MIN_LIST_HEIGHT = 46; // au moins une ligne reste visible

// env = { st, update, setWave, setF, setA, setExam, sigAt, tbNow }
export function initMeasure({ st, update, setWave, setF, setA, setExam, sigAt, tbNow }) {
	// Une ligne modifiable par point : taper t en ms, ou cliquer sur l'écran. Une ligne vide attend une valeur.
	function render() {
		const rows = st.cur.length + st.pending,
			list = $('plist');
		list.hidden = $('ptsHead').hidden = !rows;
		$('curTxt').hidden = rows > 0; // le mode d'emploi s'efface dès le premier point
		const grew = rows > list.children.length;
		if (list.children.length !== rows) {
			// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
			list.innerHTML = Array.from(
				{ length: rows },
				(_, i) => `<div class="prow">
      <input type="text" class="pname" maxlength="${MAX_NAME}" data-n="${i}" aria-label="Nom du point">
      <label>t =<input type="number" step="any" min="0" data-i="${i}"> ms</label>
      <span class="amp" id="pa${i}"></span>
      <button type="button" class="del" data-i="${i}">✕</button></div>`
			).join('');
		}
		list.querySelectorAll('.pname').forEach((inp) => {
			const i = Number(inp.dataset.n);
			if (document.activeElement !== inp) inp.value = i < st.cur.length ? pointName(st, i) : '';
			inp.disabled = i >= st.cur.length;
		});
		// Les noms saisis par l'élève sont posés comme attributs, jamais interprétés comme du HTML.
		list.querySelectorAll('input[data-i]').forEach((inp) => {
			inp.setAttribute(
				'aria-label',
				`Temps du point ${pointName(st, Number(inp.dataset.i))} en ms`
			);
		});
		list.querySelectorAll('.del').forEach((btn) => {
			btn.setAttribute('aria-label', `Supprimer le point ${pointName(st, Number(btn.dataset.i))}`);
		});
		list.querySelectorAll('input[data-i]').forEach((inp) => {
			const i = Number(inp.dataset.i),
				t = st.cur[i];
			if (document.activeElement !== inp) inp.value = t === undefined ? '' : msVal(t);
			// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
			$('pa' + i).innerHTML =
				t === undefined
					? ''
					: `<span class="ul">u =</span><span class="uv">${fmtU(sigAt(t))}</span><span class="uu">u.a.</span>`;
		});
		const full = st.cur.length + st.pending >= MAXPT;
		$('pAdd').disabled = full;
		if (!full) ptFull(false);
		fitPlist();
		if (grew) list.scrollTop = list.scrollHeight;
	}

	// Message affiché quand l'élève tente de placer un 5ᵉ point.
	let ptFullTimer = 0;
	function ptFull(on) {
		clearTimeout(ptFullTimer);
		$('ptMax').hidden = !on;
		if (on) {
			ptFullTimer = setTimeout(() => {
				$('ptMax').hidden = true;
				fitPlist();
			}, FULL_MESSAGE_MS);
		}
		fitPlist();
	}

	// Seule la liste des points défile : elle prend la place restante de l'onglet Activités,
	// pour que ni le panneau ni l'écran ne grandissent.
	function fitPlist() {
		const list = $('plist'),
			cell = $('p-act').parentElement,
			panel = document.querySelector('.panel');
		list.style.maxHeight = '0px';
		// Les activités partagent une même cellule : on mesure le contenu de Calcul de fréquence.
		let bottom = $('actFreq').getBoundingClientRect().top;
		for (const c of $('actFreq').children) {
			const r = c.getBoundingClientRect();
			if (r.height) bottom = Math.max(bottom, r.bottom);
		}
		// En projection, le panneau est aussi haut que l'écran : la liste peut aller jusqu'en bas.
		const limit = document.body.classList.contains('proj')
			? panel.getBoundingClientRect().bottom - parseFloat(getComputedStyle(panel).paddingBottom)
			: cell.getBoundingClientRect().bottom;
		list.style.maxHeight = Math.max(MIN_LIST_HEIGHT, Math.floor(limit - bottom)) + 'px';
	}
	addEventListener('resize', fitPlist);
	// Les textes de correction changent la hauteur de l'activité : on ajuste la liste après chaque clic.
	$('mChk').addEventListener('click', () => requestAnimationFrame(fitPlist));

	$('plist').addEventListener('change', (e) => {
		const nm = e.target.closest('.pname');
		if (nm) {
			const i = Number(nm.dataset.n),
				v = nm.value.trim().slice(0, MAX_NAME);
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
			addPoint(st, v);
			st.pending = 0;
		}
		update();
	});
	$('plist').addEventListener('click', (e) => {
		const b = e.target.closest('.del');
		if (!b) return;
		const i = Number(b.dataset.i);
		if (i < st.cur.length) deletePoint(st, i);
		else st.pending = 0;
		update();
	});
	$('pAdd').addEventListener('click', () => {
		if (!st.pending && st.cur.length < MAXPT) st.pending = 1;
		update();
		const last = $('plist').querySelector('.prow:last-child input');
		if (last) last.focus();
	});

	$('mChk').addEventListener('click', () => {
		const { kind, text } = frequencyFeedback(Number($('mF').value), st.f, {
			noise: isNoise(st.wave)
		});
		$('mFb').className = kind === 'warn' ? 'warn' : `warn ${kind}`;
		$('mFb').textContent = text;
	});
	$('mSol').addEventListener('click', () => {
		$('mSolTxt').hidden = false;
		$('mSolTxt').textContent = solutionText(st.f, tbNow(), {
			noise: isNoise(st.wave)
		});
		fitPlist();
	});

	// Fréquence secrète : l'enseignant la tape pendant que les valeurs sont cachées ; la classe ne voit que des points.
	function applySecret(id) {
		const v = Number(String($(id).value).replace(',', '.'));
		$(id).value = '';
		if (!(v > 0)) return;
		if (isNoise(st.wave)) setWave('sine');
		clearPoints(st);
		st.pending = 0;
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
	// Saisir une fréquence secrète dans l'activité cache aussi les valeurs, si elles étaient visibles.
	$('fSec2').addEventListener('change', () => {
		if ($('fSec2').value) applySecret('fSec2');
	});
	$('fSec2').addEventListener('focus', () => {
		if (!st.exam) setExam(true);
	});
	// Signal mystère : fréquence et amplitude tirées au hasard, valeurs cachées.
	$('mys').addEventListener('click', () => {
		setA(mysteryLevel());
		clearPoints(st);
		setF(mysteryFrequency());
		setExam(true);
	});

	return {
		render,
		ptFull,
		fitPlist,
		// ↻ : efface points, réponse et solution (les valeurs restent cachées : seul l'œil les révèle).
		reset() {
			clearPoints(st);
			st.pending = 0;
			$('mF').value = '';
			$('mFb').textContent = '';
			$('mFb').className = 'warn';
			$('mSolTxt').hidden = true;
			update();
		}
	};
}
