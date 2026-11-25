// Accès au DOM par id : lève une erreur explicite si l'élément n'existe pas.
export function $(id) {
	const el = document.getElementById(id);
	if (!el) throw new Error(`Élément #${id} introuvable dans la page`);
	return el;
}
