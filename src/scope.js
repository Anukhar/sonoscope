// Écran de l'oscilloscope : grille, trace, trace mémorisée, points de mesure.
import { TRACE_COLORS, TRACE_DASHES } from './lib/traces.js';
import { fmtU, nf } from './lib/format.js';
import { pointName } from './lib/points.js';
import { signalAt, wave } from './lib/signal.js';
import { isNoise } from './lib/acoustics.js';
import { currentSweep, screenLayers, trailFraction } from './lib/spot.js';

const GRID_X = 10; // divisions horizontales
const GRID_Y = 8; // divisions verticales
const MAX_PERIODS_PER_PIXEL = 1 / 3; // au-delà, la trace est illisible
const mod = (n, m) => ((n % m) + m) % m; // reste positif : la position horizontale donne des temps négatifs

// Dessine l'écran dans le contexte 2D `g` (coordonnées CSS, W × H pixels).
// p = { W, H, st, tb (ms/div), vs (V/div), colors: {grid, axis, refs, trace, cur}, noise }
export function renderScope(g, { W, H, st, tb, vs, colors, noise }) {
	if (!(W > 0 && H > 0))
		throw new RangeError(`renderScope : taille positive attendue (reçu ${W} × ${H})`);
	if (!(tb > 0 && vs > 0))
		throw new RangeError(`renderScope : réglages positifs attendus (tb ${tb}, vs ${vs})`);
	if (!Number.isFinite(st.posX) || !Number.isFinite(st.posY))
		throw new RangeError(`renderScope : positions finies attendues (reçu ${st.posX}, ${st.posY})`);
	const dx = W / GRID_X,
		dy = H / GRID_Y,
		y0 = H / 2,
		span = GRID_X * tb,
		shiftX = st.posX / GRID_X, // décalage horizontal, en fraction de l'écran
		yz = y0 - st.posY * dy; // ligne du 0 V de la courbe

	// grille et axes
	g.strokeStyle = colors.grid;
	g.lineWidth = 1;
	g.beginPath();
	for (let i = 1; i < GRID_X; i++) {
		g.moveTo(i * dx + 0.5, 0);
		g.lineTo(i * dx + 0.5, H);
	}
	for (let j = 1; j < GRID_Y; j++) {
		g.moveTo(0, j * dy + 0.5);
		g.lineTo(W, j * dy + 0.5);
	}
	g.stroke();
	g.strokeStyle = colors.axis;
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

	// traces
	const N = Math.ceil(W * 2);
	// Valeur du signal s à l'instant t (ms) ; null si la trace est illisible (trop de périodes à l'écran).
	function sampler(s) {
		const nz = isNoise(s.wave),
			arr = nz ? noise.tables[s.wave] : null;
		if (!nz && (span * s.f) / 1000 > W * MAX_PERIODS_PER_PIXEL) return null;
		return nz
			? (t) => arr[mod(Math.floor((t / 1000) * noise.sr), arr.length)]
			: (t) => wave(s.wave, (s.f * t) / 1000);
	}
	const ampOf = (s) => ((3 * s.a) / 100 / vs) * dy;
	function trace(s, color, dash, glow) {
		const v = sampler(s);
		if (!v) return false;
		const amp = ampOf(s);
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
			const y = yz - amp * v((i / N - shiftX) * span);
			if (i) g.lineTo((i / N) * W, y);
			else g.moveTo(0, y);
		}
		g.stroke();
		g.restore();
		return true;
	}
	// Spot : la trace récente s'estompe derrière un point lumineux qui avance avec la phase du balayage.
	// La traînée peut passer le bord droit et reprendre à gauche (écran entier en Auto).
	const BANDS = 24;
	function spotTrace(s, color) {
		const v = sampler(s);
		if (!v) return false;
		const amp = ampOf(s),
			x1 = st.spotPhase * W,
			len = trailFraction(currentSweep(st), st.swAuto) * W,
			n = Math.max(1, Math.ceil(len * 2)),
			wrap = (x) => ((x % W) + W) % W,
			yAt = (x) => yz - amp * v((wrap(x) / W - shiftX) * span);
		g.save();
		g.strokeStyle = color;
		g.lineWidth = 2.2;
		g.lineCap = 'butt'; // des bouts ronds se superposent entre bandes et marquent des points
		for (let b = 0; b < BANDS; b++) {
			const i0 = Math.floor((b * n) / BANDS),
				i1 = Math.floor(((b + 1) * n) / BANDS);
			if (i1 === i0) continue;
			g.globalAlpha = 0.15 + 0.85 * ((b + 1) / BANDS) ** 2;
			g.beginPath();
			let prev = null;
			for (let i = i0; i <= i1; i++) {
				const x = x1 - len + (len * i) / n,
					px = wrap(x);
				if (prev === null || px < prev) g.moveTo(px, yAt(x));
				else g.lineTo(px, yAt(x));
				prev = px;
			}
			g.stroke();
		}
		g.globalAlpha = 1;
		g.fillStyle = color;
		g.shadowColor = color;
		g.shadowBlur = 16;
		g.beginPath();
		g.arc(x1, yAt(x1), 5, 0, 2 * Math.PI);
		g.fill();
		g.restore();
		return true;
	}
	for (const r of st.refs) trace(r, colors.refs[r.color], TRACE_DASHES[r.slot], false);
	const layers = screenLayers(st);
	let readable = true;
	if (layers.full) {
		g.save();
		if (layers.dim) g.globalAlpha = 0.3;
		readable = trace(st, colors.trace, [], st.playing || st.spot);
		g.restore();
	}
	if (layers.spot) readable = spotTrace(st, colors.trace) && readable;
	if (!readable) {
		g.fillStyle = 'rgba(14,35,31,.85)';
		g.fillRect(0, y0 - 28, W, 56);
		g.fillStyle = '#fff';
		g.font = '600 15px Barlow, sans-serif';
		g.textAlign = 'center';
		g.fillText("Trop de périodes à l'écran : choisis une base de temps plus petite", W / 2, y0 + 5);
	}

	// points de mesure
	const cc = colors.cur;
	st.cur.forEach((t, i) => {
		const x = (t / span + shiftX) * W;
		if (x < 0 || x > W) return;
		const v = signalAt(st, t, noise);
		const y = yz - (v / vs) * dy;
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
		// Étiquette en notation française A(t ; u), les unités sont sur les axes.
		const txt = `${pointName(st, i)}(${nf(t, 2)} ; ${fmtU(v)})`;
		g.font = '600 15px Barlow, sans-serif';
		const tw = g.measureText(txt).width,
			right = x + 10 + tw + 12 > W;
		const bx = right ? x - 10 - tw - 12 : x + 10,
			by = Math.min(H - 28, Math.max(4, (y >= 0 && y <= H ? y : H / 2) - 32));
		g.fillStyle = 'rgba(9,24,21,.85)';
		g.strokeStyle = cc;
		g.lineWidth = 1;
		g.beginPath();
		if (g.roundRect) g.roundRect(bx, by, tw + 12, 24, 5);
		else g.rect(bx, by, tw + 12, 24);
		g.fill();
		g.stroke();
		g.fillStyle = cc;
		g.textAlign = 'left';
		g.textBaseline = 'middle';
		g.fillText(txt, bx + 6, by + 12);
		g.textBaseline = 'alphabetic';
	});

	// repère du 0 V de la courbe sur le bord gauche (comme sur un oscilloscope), seulement si elle est décalée
	if (st.posY !== 0 && yz >= 0 && yz <= H) {
		g.fillStyle = colors.trace;
		g.beginPath();
		g.moveTo(0, yz - 7);
		g.lineTo(11, yz);
		g.lineTo(0, yz + 7);
		g.fill();
	}

	// noms des axes, à la taille de l'écran (lisibles en projection)
	const axisPx = Math.round(Math.min(22, Math.max(14, W / 50)));
	g.font = `600 ${axisPx}px Barlow, sans-serif`;
	g.fillStyle = 'rgba(215,235,225,.75)';
	g.textAlign = 'right';
	g.fillText('t (ms)', W - 8, y0 + axisPx + 6);
	g.textAlign = 'left';
	g.fillText('u (V)', W / 2 + 8, axisPx + 4);
}

// Adapte le canvas à la taille de l'écran (netteté sur écrans HiDPI) puis dessine.
// Retourne false si l'écran n'a pas de taille (onglet masqué).
export function drawScope({ cv, fig, st, tb, vs, noise }) {
	const W = fig.clientWidth,
		H = fig.clientHeight,
		dpr = window.devicePixelRatio || 1;
	if (!W || !H) return false;
	cv.width = W * dpr;
	cv.height = H * dpr;
	const g = cv.getContext('2d');
	g.setTransform(dpr, 0, 0, dpr, 0, 0);
	g.clearRect(0, 0, W, H);
	const css = getComputedStyle(document.documentElement);
	const col = (n) => css.getPropertyValue(n).trim();
	const colors = {
		grid: col('--grid'),
		axis: col('--axis'),
		refs: TRACE_COLORS.map(col),
		trace: col('--trace'),
		cur: col('--cur')
	};
	renderScope(g, { W, H, st, tb, vs, colors, noise });
	return true;
}
