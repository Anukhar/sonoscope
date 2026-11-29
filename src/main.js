// Sonoscope : assemblage des modules. Chaque module reçoit ce dont il a besoin ; `update`
// redessine tout d'après l'état partagé `st`.
import './styles/index.css';
import { initActivities } from './activities/index.js';
import { initFriezes } from './friezes.js';
import { initGenerator } from './generator.js';
import { signalAt } from './lib/signal.js';
import { noise } from './noise-tables.js';
import { initPoints } from './points-ui.js';
import { initReadouts } from './readouts.js';
import { initSpot } from './spot.js';
import { drawScope } from './scope.js';
import { st } from './state.js';
import { initDownload } from './ui/download.js';
import { initHelp } from './ui/help.js';
import { initMenu } from './ui/menu.js';
import { initPanelTabs, initProjection, stackPanels } from './ui/layout.js';
import { initScopeControls } from './ui/scope-controls.js';
import { initShortcuts } from './ui/shortcuts.js';
import { initClicks } from './ui/clicks.js';
import { initSettings } from './ui/settings.js';
import { initTheme } from './ui/theme.js';
import { showVersion } from './ui/version.js';

const cv = document.getElementById('cv'),
	fig = document.getElementById('fig');

stackPanels();

const spot = initSpot({ st, draw });

const generator = initGenerator({ st, update, endSweep: () => activities.endSweep() });
const { setF, setA, setWave, start, stop, tbNow, vsNow } = generator;
const { setExam, renderTraces, resetScreen } = initScopeControls({
	st,
	update,
	draw,
	onExam: () => activities.panel.sync()
});
const sigAt = (t) => signalAt(st, t, noise);
initPoints({
	fig,
	st,
	tbNow,
	update,
	sigAt,
	onFull: (on) => activities.measure.ptFull(on),
	// points de mesure seulement dans l'activité « Calcul de fréquence »
	canPlace: () => !document.getElementById('p-act').hidden && activities.tabs.current() === 'freq'
});

const friezes = initFriezes({ st, redraw: draw });
const activities = initActivities({
	st,
	fig,
	audio: generator.audio,
	update,
	draw,
	setF,
	setA,
	setWave,
	setExam,
	start,
	stop,
	sigAt,
	tbNow,
	fitLabels: friezes.fitLabels
});
const readouts = initReadouts({ st, isCalibrated: generator.isCalibrated });

const redrawAll = () => {
	friezes.fitLabels();
	draw();
};
initTheme({ redraw: redrawAll });
showVersion();
initHelp();
initDownload();
initShortcuts({ st, setF, setA });
initSettings({ clicks: initClicks({ st }) });
initPanelTabs({ st, setExam, resetScreen, syncDbTop: activities.tabs.syncDbTop });
initProjection({
	redraw: () => {
		redrawAll();
		activities.measure.fitPlist();
	}
});

// Après la projection : Échap quitte d'abord la projection, puis ouvre le menu.
initMenu({ st, start, stop });

// L'écran de l'oscilloscope : audiogramme éventuel, puis trace et points de mesure.
function draw() {
	activities.audiogram.redraw();
	drawScope({ cv, fig, st, tb: tbNow(), vs: vsNow(), noise });
}

// Met à jour toute l'interface d'après l'état.
function update() {
	const L = generator.level();
	generator.render();
	readouts.render(L);
	friezes.update(L);
	activities.measure.render();
	renderTraces();
	spot.sync();
	draw();
}

new ResizeObserver(draw).observe(fig);
setF(440);
