// Les activités de l'onglet « Activités » et leurs boutons communs (panneau de commande).
import { initAge } from './age.js';
import { initAudiogram } from './audiogram.js';
import { initExposure } from './exposure.js';
import { initLimits } from './limits.js';
import { initMeasure } from './measure.js';
import { initSoundOrNoise } from './sound-or-noise.js';
import { initCommandPanel } from './panel.js';
import { initActivityTabs } from './tabs.js';

// env = { st, fig, audio, update, draw, setF, setA, setWave, setExam, start, stop, sigAt, tbNow,
//         fitLabels }
export function initActivities(env) {
	const { st, fig, stop } = env;

	// Un seul balayage à la fois (âge de l'oreille ou limites du matériel) : chacun ignore celui de l'autre.
	const endSweep = () => {
		age.endSweep(null);
		lim.endSweep();
	};

	// L'œil ne sert que tant qu'une question attend sa réponse : le panneau relit l'état des activités.
	const eyeSync = () => panel.sync();
	const quietAll = () => {
		if (st.sweep) endSweep();
		if (st.playing) stop();
	};

	const measure = initMeasure(env);
	const sweepEnv = { ...env, endSweep };
	const age = initAge(sweepEnv);
	const lim = initLimits(sweepEnv);
	const audiogram = initAudiogram({ fig, eyeSync, redrawScope: env.draw });
	const sob = initSoundOrNoise({ ...env, eyeSync });
	const exposure = initExposure({ eyeSync });
	const tabs = initActivityTabs({
		fig,
		redrawScope: env.draw,
		fitLabels: env.fitLabels,
		fitPlist: measure.fitPlist,
		hasExposureQuestion: exposure.hasQuestion,
		hasAudiogramQuestion: audiogram.hasQuestion,
		hasLimitResult: lim.hasResult,
		onChange: () => panel.sync()
	});

	// Actions de chaque activité pour le panneau de commande ; finish arrête la question en cours (le score
	// est conservé), reset remet l'activité à zéro.
	const panel = initCommandPanel({
		st,
		open: () => tabs.open(),
		quietAll,
		acts: {
			freq: {
				next: measure.mystery,
				newTitle: 'Son mystère : tire un son au hasard et cache les valeurs',
				eye: () => env.setExam(!st.exam),
				eyeToggle: true,
				reset: measure.reset
			},
			sob: {
				next: sob.next,
				newTitle: 'Nouveau signal mystère',
				eye: sob.eye,
				canEye: sob.canEye,
				finish: sob.stop,
				reset: sob.reset
			},
			lim: { finish: () => {}, reset: lim.reset },
			age: { finish: () => {}, reset: age.reset },
			exp: {
				next: exposure.next,
				newTitle: 'Nouveau niveau sonore',
				eye: exposure.eye,
				canEye: exposure.canEye,
				reset: exposure.reset
			},
			aud: {
				next: audiogram.next,
				newTitle: 'Nouvel audiogramme',
				eye: audiogram.eye,
				canEye: audiogram.canEye,
				reset: audiogram.reset
			}
		}
	});

	return { measure, age, lim, audiogram, tabs, panel, eyeSync, endSweep };
}
