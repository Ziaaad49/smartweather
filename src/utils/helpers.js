export function formatTemperature(value) {
	if (value === null || value === undefined || Number.isNaN(value)) return '—';
	return `${Math.round(Number(value))}°C`;
}

export function formatSpeed(value) {
	if (value === null || value === undefined || Number.isNaN(value)) return '—';
	return `${Math.round(Number(value))} km/h`;
}

export function formatPrecipitation(value) {
	if (value === null || value === undefined || Number.isNaN(value)) return '0 mm';
	return `${Number(value).toFixed(1)} mm`;
}

export function formatWindDirection(degrees) {
	if (degrees === null || degrees === undefined || Number.isNaN(degrees)) return '—';
	const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
	const index = Math.round(degrees / 22.5) % 16;
	return `${Math.round(degrees)}° ${directions[index]}`;
}

export function getUVIndexLabel(uvIndex) {
	if (uvIndex === null || uvIndex === undefined || Number.isNaN(uvIndex)) return '—';
	const value = Number(uvIndex);
	if (value < 3) return 'Faible';
	if (value < 6) return 'Modéré';
	if (value < 8) return 'Élevé';
	if (value < 11) return 'Très élevé';
	return 'Extrême';
}

export function getWeatherInfoFromCode(code) {
	// Based on common Open-Meteo weather codes; keep minimal mapping for UI
	const map = {
		0: { label: 'Ciel dégagé', emoji: '☀️' },
		1: { label: 'Principalement ensoleillé', emoji: '🌤️' },
		2: { label: 'Partiellement nuageux', emoji: '⛅' },
		3: { label: 'Couvert', emoji: '☁️' },
		45: { label: 'Brouillard', emoji: '🌫️' },
		48: { label: 'Brouillard givrant', emoji: '🌫️' },
		51: { label: 'Bruine légère', emoji: '🌦️' },
		53: { label: 'Bruine modérée', emoji: '🌦️' },
		55: { label: 'Bruine dense', emoji: '🌧️' },
		61: { label: 'Pluie faible', emoji: '🌧️' },
		63: { label: 'Pluie modérée', emoji: '🌧️' },
		65: { label: 'Pluie forte', emoji: '⛈️' },
		71: { label: 'Neige faible', emoji: '🌨️' },
		73: { label: 'Neige modérée', emoji: '🌨️' },
		75: { label: 'Forte neige', emoji: '❄️' },
		80: { label: 'Averses faibles', emoji: '🌦️' },
		81: { label: 'Averses modérées', emoji: '🌧️' },
		82: { label: 'Averses violentes', emoji: '⛈️' },
		95: { label: 'Orage', emoji: '⛈️' },
		96: { label: 'Orage (grêle)', emoji: '🌩️' },
		99: { label: 'Orage (grêle violente)', emoji: '🌩️' },
	};

	const entry = map[Number(code)];
	return entry || { label: 'Météo inconnue', emoji: '❓' };
}

export default null;
