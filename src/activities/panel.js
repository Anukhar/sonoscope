// Panneau de commande commun aux activités : ▶ son, 🔀 nouveau tirage, œil, 🏁 terminer, ↻ réinitialiser.
// Chaque activité déclare les actions qu'elle accepte ; les autres boutons sont grisés (jamais cachés),
// pour que le panneau ne change pas de taille.
import { $ } from '../dom.js';

const NEW_TITLE = 'Nouveau tirage';
const EYE_TITLE = 'Révéler la réponse';
const FINISH_TITLE = 'Terminer la série (le score est conservé)';
const RESET_TITLE = "Réinitialiser l'activité";

// env = { st, open, acts, quietAll }
// open() : clé du volet ouvert ou null ; quietAll() coupe le balayage et le son en cours.
// acts[clé] = { next?, newTitle?, eye?, canEye?, eyeToggle?, finish?, reset } (eyeToggle : l'œil bascule le
// mode exercice, et reste actif).
export function initCommandPanel({ st, open, acts, quietAll }) {
	const btn = (id) => $(id);

	function setBtn(id, enabled, title) {
		const b = btn(id);
		b.disabled = !enabled;
		b.title = title;
		b.setAttribute('aria-label', title);
	}

	function current() {
		const key = open();
		if (key === null) return null;
		if (!(key in acts)) {
			throw new RangeError(
				`panneau de commande : activité attendue parmi ${Object.keys(acts)} (reçu « ${key} »)`
			);
		}
		return acts[key];
	}

	function sync() {
		const a = current();
		setBtn('cmdNew', !!a?.next, a?.newTitle ?? NEW_TITLE);
		const toggle = !!a?.eyeToggle;
		const hide = toggle && st.exam;
		setBtn(
			'cmdEye',
			!!a?.eye && (toggle || a.canEye()),
			toggle ? (hide ? 'Révéler les valeurs' : 'Cacher les valeurs') : EYE_TITLE
		);
		btn('cmdEye').setAttribute('aria-pressed', hide);
		setBtn('cmdFinish', !!a?.finish, FINISH_TITLE);
		setBtn('cmdReset', !!a, RESET_TITLE);
	}

	$('cmdNew').addEventListener('click', async () => {
		await current().next();
		sync();
	});
	$('cmdEye').addEventListener('click', () => {
		current().eye();
		sync();
	});
	$('cmdFinish').addEventListener('click', () => {
		quietAll();
		current().finish();
		sync();
	});
	$('cmdReset').addEventListener('click', () => {
		quietAll();
		current().reset();
		sync();
	});
	// Même état et même action que le bouton ▶ de l'en-tête (et la touche Espace).
	$('cmdPlay').addEventListener('click', () => $('play').click());

	return { sync };
}
