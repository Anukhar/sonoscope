// Acoustique : pondération A, bruits colorés, niveau en dB(A), règle des 3 dB.

export const NOISES = ['white', 'pink', 'brown', 'blue', 'violet', 'grey'];
export const isNoise = (w) => NOISES.includes(w);
const NSLOPE = { white: 0, pink: -0.5, brown: -1, blue: 0.5, violet: 1 }; // amplitude ∝ f^pente

// Pondération A (IEC 61672), en dB.
export function AW(f) {
	const f2 = f * f;
	const ra =
		(12194 ** 2 * f2 * f2) /
		((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2));
	return 20 * Math.log10(ra) + 2.0;
}

// Générateur pseudo-aléatoire reproductible (mulberry32), valeurs dans [0, 1[.
export function rng32(seed) {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// FFT inverse sur place (n puissance de 2).
export function ifft(re, im) {
	const n = re.length;
	if (n < 1 || (n & (n - 1)) !== 0) {
		throw new Error(`ifft : la taille doit être une puissance de 2 (reçu ${n})`);
	}
	for (let i = 1, j = 0; i < n; i++) {
		let bit = n >> 1;
		for (; j & bit; bit >>= 1) j ^= bit;
		j ^= bit;
		if (i < j) {
			[re[i], re[j]] = [re[j], re[i]];
			[im[i], im[j]] = [im[j], im[i]];
		}
	}
	for (let len = 2; len <= n; len <<= 1) {
		const ang = (2 * Math.PI) / len,
			wr = Math.cos(ang),
			wi = Math.sin(ang);
		for (let i = 0; i < n; i += len) {
			let cr = 1,
				ci = 0;
			for (let k = 0; k < len / 2; k++) {
				const a = i + k,
					b = a + len / 2;
				const tr = re[b] * cr - im[b] * ci,
					ti = re[b] * ci + im[b] * cr;
				re[b] = re[a] - tr;
				im[b] = im[a] - ti;
				re[a] += tr;
				im[a] += ti;
				const nr = cr * wr - ci * wi;
				ci = cr * wi + ci * wr;
				cr = nr;
			}
		}
	}
}

// Bruit coloré construit dans le domaine fréquentiel (phases aléatoires, pente de la couleur,
// bande 20 Hz – 20 kHz), puis FFT inverse. Boucle sans clic, crête normalisée à 1.
// Retourne les échantillons et leur valeur efficace pondérée A (pour estimer les dB(A)).
export function genNoise(type, n, sr, rnd) {
	if (!isNoise(type)) throw new Error(`genNoise : type de bruit inconnu « ${type} »`);
	const re = new Float64Array(n),
		im = new Float64Array(n);
	let pwA = 0;
	for (let k = 1; k < n / 2; k++) {
		const f = (k * sr) / n;
		if (f < 20 || f > 20000) continue;
		const m = type === 'grey' ? 10 ** (-AW(f) / 20) : (f / 1000) ** NSLOPE[type];
		const ph = rnd() * 2 * Math.PI,
			wA = 10 ** (AW(f) / 20);
		re[k] = m * Math.cos(ph);
		im[k] = m * Math.sin(ph);
		re[n - k] = re[k];
		im[n - k] = -im[k];
		pwA += (m * wA) ** 2;
	}
	ifft(re, im);
	let peak = 0;
	for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(re[i]));
	const out = new Float32Array(n);
	for (let i = 0; i < n; i++) out[i] = re[i] / peak;
	return { data: out, rmsA: Math.sqrt(2 * pwA) / peak };
}

// Niveau en dB(A) : étalonnage + 20·log10(amplitude) + A(f).
// state = { wave, a (%), f (Hz) } ; cal = { sine: {L, ok}, <bruit>?: {L, ok} } ;
// noiseA = niveau A d'un bruit par rapport à un son de 1 kHz (dB).
// Retourne null (silence), undefined (ultrasons : pas de dB(A)) ou le niveau.
export function levelDBA({ wave, a, f }, cal, noiseA) {
	if (a <= 0) return null;
	if (isNoise(wave)) {
		const base = cal[wave]?.ok ? cal[wave].L : cal.sine.L + noiseA[wave];
		return base + 20 * Math.log10(a / 100);
	}
	return f > 20000 ? undefined : cal.sine.L + 20 * Math.log10(a / 100) + AW(f);
}

// Règle des 3 dB : durée d'exposition équivalente à 8 h à 80 dB(A), en heures.
export const exposureHours = (L) => 8 / 2 ** ((L - 80) / 3);
