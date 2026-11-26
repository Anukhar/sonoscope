// Valeur affichée modifiable : un clic (ou Entrée) la remplace par un champ ; Entrée ou sortie du
// champ valide, Échap annule. Le rendu de l'application réécrit ensuite l'affichage.
// current() : texte de départ du champ, ou null si la valeur n'est pas modifiable maintenant.
// Retourne { sync } : à appeler au rendu pour montrer ou masquer le crayon ✎.
export function makeEditable(el, { label, current, commit }) {
	el.classList.add('editable');
	el.tabIndex = 0;
	el.setAttribute('role', 'button');
	el.title = 'Cliquer pour taper une valeur';
	el.setAttribute('aria-description', `${label} : cliquer pour taper une valeur`);

	function open() {
		const start = current();
		if (start === null || el.hidden) return;
		const input = document.createElement('input');
		input.type = 'text';
		input.inputMode = 'decimal';
		input.className = 'valedit';
		input.value = start;
		input.setAttribute('aria-label', label);
		input.size = Math.max(4, start.length + 1);
		let done = false;
		const close = (apply, refocus) => {
			if (done) return;
			done = true;
			const text = input.value;
			input.remove();
			el.hidden = false;
			if (apply) commit(text);
			if (refocus) el.focus();
		};
		input.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') close(true, true);
			else if (e.key === 'Escape') {
				e.kbHandled = true;
				close(false, true);
			}
		});
		input.addEventListener('blur', () => close(true, false));
		el.hidden = true;
		el.after(input);
		input.focus();
		input.select();
	}
	el.addEventListener('click', open);
	const sync = () => {
		const locked = current() === null;
		el.classList.toggle('locked', locked);
		el.tabIndex = locked ? -1 : 0;
	};
	el.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			open();
		}
	});
	return { sync };
}
