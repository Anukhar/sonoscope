// Balayage de fréquence commun aux activités « Âge de l'oreille » et « Limites du matériel » :
// rampe logarithmique entre deux fréquences, pilotée par l'horloge audio, propriétaire de `st.sweep`.
import { isNoise } from '../lib/acoustics.js';

// env = { st, audio, start, stop, setF, setExam, endAny } ; endAny() termine tout balayage en cours.
// cfg = { owner, low, high, seconds, onTimeout } ; onTimeout() est appelé si le balayage va au bout.
export function createSweep(env, cfg) {
	const { st, audio, start, stop, setF, setExam, endAny } = env;
	const { owner, low, high, seconds, onTimeout } = cfg;
	for (const [name, v] of Object.entries({ low, high, seconds })) {
		if (!(v > 0)) throw new RangeError(`createSweep : ${name} positif attendu (reçu ${v})`);
	}

	const mine = () => st.sweep?.owner === owner;

	function loop() {
		const s = st.sweep;
		if (!mine() || audio.now() === null) return;
		const k = (audio.now() - s.t0) / s.dur;
		if (k >= 1) {
			onTimeout();
			stop();
			return;
		}
		setF(s.from * (s.to / s.from) ** k, 'sweep');
		requestAnimationFrame(loop);
	}

	return {
		mine,
		// Un balayage d'une autre activité est en cours : ne pas y toucher.
		foreign: () => Boolean(st.sweep) && !mine(),
		// Lance le balayage dans le sens « up » (grave → aigu) ou « down ». Faux si l'audio est indisponible.
		async begin(dir) {
			if (dir !== 'up' && dir !== 'down') {
				throw new RangeError(`begin : « up » ou « down » attendu (reçu « ${dir} »)`);
			}
			endAny();
			if (st.exam) setExam(false);
			if (isNoise(st.wave)) {
				st.wave = 'sine';
				if (st.playing) stop();
			}
			if (!st.playing) await start();
			if (!audio.hasOscillator()) return false;
			const from = dir === 'up' ? low : high,
				to = dir === 'up' ? high : low;
			st.wave = 'sine';
			const t0 = audio.rampFrequency(from, to, seconds);
			st.sweep = { owner, dir, from, to, t0, dur: seconds };
			requestAnimationFrame(loop);
			return true;
		},
		// Libère le balayage (figé à la fréquence courante) et renvoie celui qui était en cours, ou null.
		release() {
			const s = st.sweep;
			st.sweep = null;
			audio.holdFrequency();
			return s;
		}
	};
}
