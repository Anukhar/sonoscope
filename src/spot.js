// Animation du spot : une image par rafraîchissement d'écran, avancée d'après le temps réel écoulé.
import { advancePhase, currentSweep } from './lib/spot.js';

// env = { st, draw } ; retourne { sync } : démarre ou arrête la boucle d'après st.spot.
export function initSpot({ st, draw }) {
	let raf = 0,
		last = 0;
	function frame(now) {
		if (!st.spot || st.swReal) {
			raf = 0;
			return;
		}
		st.spotPhase = advancePhase(st.spotPhase, Math.max(0, now - last) / 1000, currentSweep(st));
		last = now;
		draw();
		raf = requestAnimationFrame(frame);
	}
	function sync() {
		if (st.spot && !st.swReal && !raf) {
			last = performance.now();
			raf = requestAnimationFrame(frame);
		}
	}
	return { sync };
}
