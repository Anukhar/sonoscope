// Thème sombre ou clair, mémorisé dans le navigateur.
import { readText, writeText } from '../storage.js';

const $ = (id) => document.getElementById(id);

// env = { redraw } : redessine les frises et l'oscilloscope (leurs couleurs dépendent du thème).
export function initTheme({ redraw }) {
	function setTheme(light) {
		document.documentElement.classList.toggle('light', light);
		$('thBtn').textContent = light ? '☾' : '☀';
		const t = light ? 'Passer en thème sombre' : 'Passer en thème clair';
		$('thBtn').title = t;
		$('thBtn').setAttribute('aria-label', t);
		$('thBtn').setAttribute('aria-pressed', light);
		writeText('gs-theme', light ? 'light' : 'dark');
		requestAnimationFrame(redraw);
	}
	$('thBtn').addEventListener('click', () =>
		setTheme(!document.documentElement.classList.contains('light'))
	);
	if (readText('gs-theme') === 'light') setTheme(true);
}
