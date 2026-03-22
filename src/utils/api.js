// Open-Meteo API Integration

const BASE_URL = 'https://api.open-meteo.com/v1';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1';

export async function fetchCurrentAndHourly(lat, lon, date) {
  const dateStr = date instanceof Date
    ? date.toISOString().split('T')[0]
    : date;

  const [weatherRes, airRes] = await Promise.all([
    fetch(
      `${BASE_URL}/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,uv_index` +
      `&hourly=temperature_2m,relative_humidity_2m,precipitation,visibility,wind_speed_10m,precipitation_probability` +
      `&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max,precipitation_probability_max` +
      `&timezone=auto&start_date=${dateStr}&end_date=${dateStr}`
    ),
    fetch(
      `${AIR_QUALITY_URL}/air-quality?latitude=${lat}&longitude=${lon}` +
      `&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,european_aqi` +
      `&timezone=auto&start_date=${dateStr}&end_date=${dateStr}`
    )
  ]);

  const weather = await weatherRes.json();
  const air = await airRes.json();
  return { weather, air };
}

export async function fetchHistorical(lat, lon, startDate, endDate) {
  const start = startDate instanceof Date ? startDate.toISOString().split('T')[0] : startDate;
  const end = endDate instanceof Date ? endDate.toISOString().split('T')[0] : endDate;

  const [weatherRes, airRes] = await Promise.all([
    fetch(
      `${BASE_URL}/archive?latitude=${lat}&longitude=${lon}` +
      `&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,sunrise,sunset,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant` +
      `&timezone=auto&start_date=${start}&end_date=${end}`
    ),
    fetch(
      `${AIR_QUALITY_URL}/air-quality?latitude=${lat}&longitude=${lon}` +
      `&daily=pm10_mean,pm2_5_mean` +
      `&timezone=auto&start_date=${start}&end_date=${end}`
    )
  ]);

  const weather = await weatherRes.json();
  const air = await airRes.json();
  return { weather, air };
}

export function celsiusToFahrenheit(c) {
  return (c * 9/5) + 32;
}

export function formatHour(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.getHours().toString().padStart(2, '0') + ':00';
}

export function getAQILabel(aqi) {
  if (aqi === null || aqi === undefined) return { label: 'N/A', color: '#8baec8' };
  if (aqi <= 20) return { label: 'Good', color: '#68d391' };
  if (aqi <= 40) return { label: 'Fair', color: '#f6e05e' };
  if (aqi <= 60) return { label: 'Moderate', color: '#f6ad55' };
  if (aqi <= 80) return { label: 'Poor', color: '#fc8181' };
  if (aqi <= 100) return { label: 'Very Poor', color: '#b794f4' };
  return { label: 'Extremely Poor', color: '#e53e3e' };
}

export function getWindDirection(deg) {
  if (deg === null || deg === undefined) return 'N/A';
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export function formatSunTime(isoStr) {
  if (!isoStr) return '--:--';
  try {
    const d = new Date(isoStr);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
  } catch {
    return isoStr.split('T')[1]?.slice(0, 5) || '--:--';
  }
}
