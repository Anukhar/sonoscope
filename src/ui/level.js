// Niveau de la classe : Bac Pro ou CAP, mémorisé dans le navigateur.
// CAP : pas d'audiogramme (hors programme), oscilloscope en automatique, rappel ms -> s dans les corrections.
import { readText, writeText } from '../storage.js';

const $ = (id) => document.getElementById(id);

// env = { st, update, tabs } ; tabs = sous-onglets des activités.
export function initLevel({ st, update, tabs }) {
	let level = 'bacpro';
	function setLevel(v) {
		if (v !== 'bacpro' && v !== 'cap') {
			throw new RangeError(`setLevel : « bacpro » ou « cap » attendu (reçu « ${v} »)`);
		}
		level = v;
		document.body.classList.toggle('lvl-cap', v === 'cap');
		document
			.querySelectorAll('[data-lvl]')
			.forEach((b) => b.setAttribute('aria-checked', b.dataset.lvl === v));
		$('lvlTxt').textContent = v === 'cap' ? 'CAP' : 'Bac Pro';
		if (v === 'cap') {
			if (tabs.current() === 'aud') tabs.setAct('exp');
			st.tbAuto = st.vsAuto = true;
			$('tbAuto').checked = $('vsAuto').checked = true;
		}
		writeText('gs-lvl', v);
		update();
	}
	document.querySelectorAll('[data-lvl]').forEach((b) =>
		b.addEventListener('click', () => {
			setLevel(b.dataset.lvl);
			b.blur();
		})
	);
	if (readText('gs-lvl') === 'cap') setLevel('cap');
	return { get: () => level };
}
