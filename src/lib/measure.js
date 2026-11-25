// Textes de l'activité « Calcul de fréquence » : correction de la réponse et solution.
import { judgeFrequency } from './exercises.js';
import { fmtF, fmtT, nf } from './format.js';

// Retour pour la réponse de l'élève (en Hz) : { kind: 'warn' | 'ok' | 'ko', text }.
// `answer` est la valeur saisie (NaN ou 0 si le champ est vide).
export function frequencyFeedback(answer, f, { noise }) {
	if (noise) {
		return {
			kind: 'warn',
			text: "Un bruit n'a pas de fréquence unique : choisis un son pour cette activité."
		};
	}
	if (!(answer > 0)) return { kind: 'warn', text: "Saisis d'abord ta fréquence en hertz." };
	const { err, verdict } = judgeFrequency(answer, f);
	if (verdict === 'ok') {
		return {
			kind: 'ok',
			text: `Juste ! Ton résultat est à ${nf(err * 100, 1)} % de la fréquence réglée.`
		};
	}
	if (verdict === 'near') {
		return {
			kind: 'ko',
			text: 'Presque : vérifie le placement des points sur les sommets, ou le nombre de périodes.'
		};
	}
	return {
		kind: 'ko',
		text: 'Pas encore : vérifie la conversion de T en secondes, puis le calcul f = 1 ÷ T.'
	};
}

// Méthode plus précise : mesurer plusieurs périodes visibles à l'écran (tb en ms/div), puis diviser.
// Texte vide si l'écran en montre moins de 2.
export function periodsHint(T, tb) {
	const n = Math.min(5, Math.floor((10 * tb) / T));
	return n < 2
		? ''
		: ` Plus précis : mesure ${n} périodes d'un coup. Ici ${n} × T = ${fmtT(n * T)}, donc T = ${fmtT(n * T)} ÷ ${n} ≈ ${fmtT(T)}.`;
}

// Solution : T = 1 / f. En CAP, rappel de la conversion ms -> s.
export function solutionText(f, tb, { noise, cap }) {
	if (noise) return "Un bruit n'a pas de période.";
	if (!(f > 0)) throw new RangeError(`solutionText : fréquence positive attendue (reçu ${f})`);
	const T = 1000 / f;
	return (
		`T = ${fmtT(T)} = ${nf(T / 1000, 6)} s ; f = 1 ÷ T = ${fmtF(f)}.` +
		(cap ? ' Rappel : 1 ms = 0,001 s (on divise par 1 000).' : '') +
		periodsHint(T, tb)
	);
}
