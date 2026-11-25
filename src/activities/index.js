// Les activités de l'onglet « Activités » et leurs boutons communs (■ arrêter, ↻ réinitialiser, œil).
import { initAge } from './age.js';
import { initAudiogram } from './audiogram.js';
import { initExposure } from './exposure.js';
import { initMeasure } from './measure.js';
import { initSoundOrNoise } from './sound-or-noise.js';
import { initActivityTabs } from './tabs.js';

// env = { st, fig, audio, update, draw, setF, setA, setWave, setExam, start, stop, sigAt, tbNow,
//         level, fitLabels }
export function initActivities(env) {
	const { st, fig, stop } = env;

	// L'œil ne sert que tant qu'une question attend sa réponse.
	const eyeSync = () => {
		sob.syncEye();
		exposure.syncEye();
		audiogram.syncEye();
	};
	const quietAll = () => {
		if (st.sweep) age.endSweep(null);
		if (st.playing) stop();
	};

	const measure = initMeasure(env);
	const age = initAge(env);
	const audiogram = initAudiogram({ fig, eyeSync, redrawScope: env.draw });
	const sob = initSoundOrNoise({ ...env, eyeSync });
	const exposure = initExposure({ eyeSync });
	const tabs = initActivityTabs({
		fig,
		redrawScope: env.draw,
		fitLabels: env.fitLabels,
		fitPlist: measure.fitPlist,
		hasExposureQuestion: exposure.hasQuestion,
		hasAudiogramQuestion: audiogram.hasQuestion
	});

	// ■ arrête le son et la question en cours (le score est conservé) ; ↻ remet l'activité à zéro.
	const ACT = {
		freq: { stop: () => {}, reset: () => measure.reset() },
		age: { stop: () => {}, reset: () => age.reset() },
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

	return { measure, age, audiogram, tabs, eyeSync };
}
