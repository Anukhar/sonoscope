// Accès au DOM par id : lève une erreur explicite si l'élément n'existe pas.
export function $(id) {
	const el = document.getElementById(id);
	if (!el) throw new Error(`Élément #${id} introuvable dans la page`);
	return el;
}

// Remplit l'élément #id avec un fragment HTML par entrée de `items`.
export function renderList(id, items, toHtml) {
	// eslint-disable-next-line no-restricted-properties -- gabarit constant (aucune saisie)
	$(id).innerHTML = items.map(toHtml).join('');
}

// Groupe de boutons exclusifs (role="radio") : `isOn(bouton)` dit lequel est coché.
export function setChecked(selector, isOn) {
	document
		.querySelectorAll(selector)
		.forEach((b) => b.setAttribute('aria-checked', Boolean(isOn(b))));
}

// Deux boutons de sens de balayage : `dir` vaut 'up', 'down' ou null (aucun coché).
export function setDirection(upId, downId, dir) {
	$(upId).setAttribute('aria-checked', dir === 'up');
	$(downId).setAttribute('aria-checked', dir === 'down');
}
