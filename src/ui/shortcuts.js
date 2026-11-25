// Raccourcis clavier : Espace (son), ← → (fréquence), ↑ ↓ (intensité), P (projection).
import { isNoise } from '../lib/acoustics.js';
import { rel } from '../lib/scales.js';
import { nextFrequency, nextLevel } from '../lib/shortcuts.js';

const $ = (id) => document.getElementById(id);

// env = { st, setF, setA }
export function initShortcuts({ st, setF, setA }) {
	document.addEventListener('keydown', (e) => {
		const t = e.target;
		if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input, select, textarea')) return;
		if (e.key.startsWith('Arrow') && t.closest('[role=tab], .dd')) return;
		let handled = true;
		if (e.key === ' ' && t.tagName !== 'BUTTON') $('play').click();
		else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !isNoise(st.wave))
			setF(nextFrequency(st.f, e.key, e.shiftKey));
		else if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
			setA(nextLevel(rel(st.a), e.key, e.shiftKey));
		else if (e.key === 'p' || e.key === 'P') $('projBtn').click();
		else handled = false;
		if (handled) e.preventDefault();
	});
}
