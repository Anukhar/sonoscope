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
import { initDropdowns } from './ui/dropdowns.js';
import { initHelp } from './ui/help.js';
import { initPanelTabs, initProjection, stackPanels } from './ui/layout.js';
import { initLevel } from './ui/level.js';
import { initScopeControls } from './ui/scope-controls.js';
import { initShortcuts } from './ui/shortcuts.js';
import { initTheme } from './ui/theme.js';

const cv = document.getElementById('cv'),
	fig = document.getElementById('fig');

stackPanels();

const spot = initSpot({ st, draw });

const generator = initGenerator({ st, update, endSweep: () => activities.age.endSweep(null) });
const { setF, setA, setWave, start, stop, tbNow, vsNow } = generator;
const { setExam } = initScopeControls({ st, update, draw });
const sigAt = (t) => signalAt(st, t, noise);
initPoints({ fig, st, tbNow, update, sigAt, onFull: (on) => activities.measure.ptFull(on) });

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
	level: () => levelSetting.get(),
	fitLabels: friezes.fitLabels
});
const readouts = initReadouts({ st, isCalibrated: generator.isCalibrated });
const dropdowns = initDropdowns();

const redrawAll = () => {
	friezes.fitLabels();
	draw();
};
initTheme({ redraw: redrawAll });
initHelp();
const levelSetting = initLevel({ st, update, tabs: activities.tabs });
initShortcuts({ st, setF, setA });
initPanelTabs({ st, setExam, syncDbTop: activities.tabs.syncDbTop });
initProjection({
	redraw: () => {
		redrawAll();
		activities.measure.fitPlist();
	}
});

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
	dropdowns.sync();
	spot.sync();
	draw();
}

new ResizeObserver(draw).observe(fig);
setF(440);
