// Version de l'application, lue dans package.json au build (seul ce champ est embarqué) : un fichier téléchargé
// indique ainsi de quelle version il vient, sans numéro à recopier à la main.
import { version } from '../../package.json';

export function showVersion() {
	for (const el of document.querySelectorAll('.appver')) el.textContent = version;
}
