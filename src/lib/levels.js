// Niveaux de référence en dB(A) (0 : silence) et texte de leur bulle : un exemple concret, et pour 80, 85 et
// 87 dB(A) la règle du Code du travail (art. R4431-2 et R4434-7, exposition moyenne sur 8 h).
export const LEVELS = [0, 30, 60, 80, 85, 87];

const INFO = {
	0: 'Silence : intensité nulle, la trace est plate.',
	30: '30 dB(A) : chuchotement, chambre calme la nuit.',
	60: '60 dB(A) : conversation normale.',
	80: '80 dB(A) : rue animée, aspirateur.\nCode du travail : valeur d’action inférieure ; l’employeur met des protections auditives à disposition.',
	85: '85 dB(A) : tondeuse à gazon.\nCode du travail : valeur d’action supérieure ; le port des protections auditives est obligatoire.',
	87: '87 dB(A) : perceuse, atelier bruyant.\nCode du travail : valeur limite d’exposition, à ne jamais dépasser, atténuation des protections comprise.'
};

export function levelInfo(level) {
	if (!(level in INFO))
		throw new RangeError(`levelInfo : niveau parmi ${LEVELS} attendu (reçu ${level})`);
	return INFO[level];
}
