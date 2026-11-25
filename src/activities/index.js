// Les activités de l'onglet « Activités » et leurs boutons communs (■ arrêter, ↻ réinitialiser, œil).
import { initAge } from './age.js';
import { initAudiogram } from './audiogram.js';
import { initExposure } from './exposure.js';
import { initLimits } from './limits.js';
import { initMeasure } from './measure.js';
import { initSoundOrNoise } from './sound-or-noise.js';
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

	// L'œil ne sert que tant qu'une question attend sa réponse.
	const eyeSync = () => {
		sob.syncEye();
		exposure.syncEye();
		audiogram.syncEye();
	};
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
		hasLimitResult: lim.hasResult
	});

	// ■ arrête le son et la question en cours (le score est conservé) ; ↻ remet l'activité à zéro.
	const ACT = {
		freq: { stop: () => {}, reset: () => measure.reset() },
		age: { stop: () => {}, reset: () => age.reset() },
		lim: { stop: () => {}, reset: () => lim.reset() },
		sob,
		dur: exposure,
		aud: audiogram
	};
	document.querySelector('.panel').addEventListener('click', (e) => {
		const b = e.target.closest('.ic[data-c]');
		if (!b) return;
		const act = ACT[b.closest('.actctl').dataset.a];
		quietAll();
		act[b.dataset.c]();
		eyeSync();
	});

	return { measure, age, lim, audiogram, tabs, eyeSync, endSweep };
}
