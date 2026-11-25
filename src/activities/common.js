// Éléments communs aux quiz : boutons de réponse, retour, score.

export const $ = (id) => document.getElementById(id);

// Active ou désactive les boutons de réponse et efface leurs marques juste / faux.
export function setAnswers(selector, enabled) {
	document.querySelectorAll(selector).forEach((b) => {
		b.disabled = !enabled;
		b.classList.remove('qa-ok', 'qa-ko');
	});
}

// Après une réponse : bloque les boutons, marque la bonne réponse, et la réponse choisie si fausse.
// isCorrect(bouton) dit si un bouton est la bonne réponse ; chosen = bouton cliqué (null avec l'œil).
export function revealAnswers(selector, isCorrect, chosen) {
	document.querySelectorAll(selector).forEach((b) => {
		b.disabled = true;
		if (isCorrect(b)) b.classList.add('qa-ok');
	});
	if (chosen && !isCorrect(chosen)) chosen.classList.add('qa-ko');
}

// Zone de retour : good = true (juste), false (faux), null (neutre).
export function setFeedback(id, good, text = '') {
	$(id).className = 'fb ' + (good === null ? '' : good ? 'ok' : 'ko');
	$(id).textContent = text;
}

export const showScore = (id, score) => {
	$(id).textContent = `${score.ok} / ${score.n}`;
};
