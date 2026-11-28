// Moteur audio (Web Audio) : un oscillateur ou un bruit en boucle, réglé par `st`.
// Aucun accès au DOM : l'interface appelle ces fonctions et se redessine ensuite.
import { genNoise, isNoise } from './lib/acoustics.js';

const NOISE_SAMPLES = 131072;
const SMOOTH = 0.02; // constante de temps du gain (s), évite les clics
const MAX_GAIN = 0.25; // marge de sécurité : 100 % ne sature pas les haut-parleurs

const RESUME_TIMEOUT_MS = 2000;

// Firefox sans sortie audio (casque débranché, poste sans carte son) : `resume()` ne se termine jamais.
async function resumeWithin(ctx, ms) {
	let timer;
	const timeout = new Promise((_, reject) => {
		timer = setTimeout(
			() =>
				reject(
					new Error(`Le contexte audio ne démarre pas après ${ms} ms (aucune sortie audio ?)`)
				),
			ms
		);
	});
	try {
		await Promise.race([ctx.resume(), timeout]);
	} finally {
		clearTimeout(timer);
	}
}

export function createAudio(st) {
	let ctx = null,
		osc = null,
		gain = null;

	// Une carte son n'émet pas au-delà de la moitié de sa fréquence d'échantillonnage.
	const tooHigh = () => ctx !== null && st.f >= ctx.sampleRate / 2;
	const outGain = () => (!isNoise(st.wave) && tooHigh() ? 0 : (MAX_GAIN * st.a) / 100);
	// Un bruit est une source en boucle, sans fréquence ni forme d'onde réglables.
	const hasOscillator = () => osc !== null && Boolean(osc.frequency);

	let stops = 0; // nombre d'arrêts demandés : un démarrage en attente ignore la suite s'il a changé

	// Coupe la source en cours avec un fondu court.
	function stopSource() {
		stops++;
		if (!osc) return;
		const o = osc,
			g = gain,
			t = ctx.currentTime;
		g.gain.setTargetAtTime(0, t, SMOOTH);
		o.stop(t + 0.15);
		osc = null;
	}

	return {
		// Démarre le son (lève une erreur si l'audio est indisponible) ; retourne faux si un arrêt est
		// demandé pendant la reprise du contexte. Une source déjà en cours est coupée d'abord :
		// il n'y a jamais deux sons superposés.
		async start() {
			const asked = stops;
			if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
			if (ctx.state === 'suspended') await resumeWithin(ctx, RESUME_TIMEOUT_MS);
			if (stops !== asked) return false;
			stopSource();
			gain = ctx.createGain();
			if (isNoise(st.wave)) {
				const sr = ctx.sampleRate,
					buf = ctx.createBuffer(1, NOISE_SAMPLES, sr);
				buf.copyToChannel(genNoise(st.wave, NOISE_SAMPLES, sr, Math.random).data, 0);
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
			gain.gain.setTargetAtTime(outGain(), ctx.currentTime, SMOOTH);
			return true;
		},
		// Coupe le son avec un fondu court.
		stop: stopSource,
		hasOscillator,
		now: () => (ctx ? ctx.currentTime : null),
		// Applique st.f (et le gain, car il dépend de la fréquence) au son en cours.
		applyFrequency() {
			if (!hasOscillator()) return;
			osc.frequency.setTargetAtTime(Math.min(st.f, ctx.sampleRate / 2), ctx.currentTime, 0.01);
			gain.gain.setTargetAtTime(outGain(), ctx.currentTime, SMOOTH);
		},
		applyLevel() {
			if (gain && st.playing) gain.gain.setTargetAtTime(outGain(), ctx.currentTime, SMOOTH);
		},
		applyWave() {
			if (hasOscillator()) osc.type = st.wave;
		},
		// Balayage exponentiel de `from` à `to` Hz en `dur` s ; retourne l'instant de départ.
		rampFrequency(from, to, dur) {
			if (!hasOscillator()) throw new Error('rampFrequency : aucun oscillateur en cours');
			const now = ctx.currentTime;
			osc.type = 'sine';
			osc.frequency.cancelScheduledValues(now);
			osc.frequency.setValueAtTime(from, now);
			osc.frequency.exponentialRampToValueAtTime(to, now + dur);
			return now;
		},
		// Fige l'oscillateur sur st.f (fin de balayage).
		holdFrequency() {
			if (!hasOscillator()) return;
			osc.frequency.cancelScheduledValues(ctx.currentTime);
			osc.frequency.setValueAtTime(st.f, ctx.currentTime);
		}
	};
}
