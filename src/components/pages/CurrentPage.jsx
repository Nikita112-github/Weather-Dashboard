import React, { useState, useEffect, useCallback } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import StatCard from '../ui/StatCard';
import ChartCard from '../charts/ChartCard';
import Loader from '../ui/Loader';
import { fetchCurrentAndHourly, celsiusToFahrenheit, formatHour, getAQILabel, formatSunTime } from '../../utils/api';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 28 }}>
    <h2 style={{
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--text-muted)',
      marginBottom: 14,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{ height: 1, width: 24, background: 'var(--border-bright)' }} />
      {title}
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </h2>
    {children}
  </div>
);

const Grid = ({ cols = 4, children }) => (
  <div style={{
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(${cols === 2 ? 180 : 150}px, 1fr))`,
    gap: 12,
  }}>{children}</div>
);

export default function CurrentPage({ location }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tempUnit, setTempUnit] = useState('C');

  const loadData = useCallback(async () => {
    if (!location) return;
    setLoading(true);
    try {
      const result = await fetchCurrentAndHourly(location.lat, location.lon, selectedDate);
      setData(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [location, selectedDate]);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) return <Loader />;
  if (!data) return null;

  const { weather, air } = data;
  const w = weather;
  const a = air;
  const daily = w.daily;
  const hourly = w.hourly;
  const current = w.current;
  const airHourly = a.hourly;

  const convert = (val) => tempUnit === 'F' ? celsiusToFahrenheit(val).toFixed(1) : val?.toFixed(1);
  const tempUnitStr = `°${tempUnit}`;

  // Build hourly chart data
  const hours = (hourly?.time || []).map((t, i) => ({
    time: formatHour(t),
    temp: tempUnit === 'F' ? celsiusToFahrenheit(hourly.temperature_2m[i]) : hourly.temperature_2m[i],
    humidity: hourly.relative_humidity_2m?.[i],
    precipitation: hourly.precipitation?.[i],
    visibility: hourly.visibility?.[i] != null ? (hourly.visibility[i] / 1000).toFixed(2) : null,
    wind: hourly.wind_speed_10m?.[i],
    pm10: airHourly?.pm10?.[i],
    pm25: airHourly?.pm2_5?.[i],
  }));

  const aqiVal = airHourly?.european_aqi?.find(v => v != null);
  const aqi = getAQILabel(aqiVal);

  // Get current air quality values (first non-null)
  const getFirst = (arr) => arr?.find(v => v != null);

  const today = daily || {};

  return (
    <div style={{ padding: '24px 20px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Date picker header */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 16,
        alignItems: 'center', marginBottom: 28,
        justifyContent: 'space-between',
      }}>
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800, fontSize: 28,
            letterSpacing: '-0.02em',
            background: 'linear-gradient(90deg, var(--text-primary), var(--accent-blue))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12, marginTop: 4 }}>
            📍 {location?.city}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Temp toggle */}
          <div style={{
            display: 'flex', background: 'var(--bg-secondary)',
            borderRadius: 10, padding: 3, gap: 2,
          }}>
            {['C', 'F'].map(u => (
              <button key={u} onClick={() => setTempUnit(u)} style={{
                padding: '6px 14px', borderRadius: 8, border: 'none',
                cursor: 'pointer', fontFamily: 'var(--font-display)',
                fontWeight: 600, fontSize: 13,
                background: tempUnit === u ? 'var(--accent-blue)' : 'transparent',
                color: tempUnit === u ? 'var(--bg-primary)' : 'var(--text-secondary)',
                transition: 'var(--transition)',
              }}>°{u}</button>
            ))}
          </div>
          {/* Date picker */}
          <div style={{ position: 'relative' }}>
            <DatePicker
              selected={selectedDate}
              onChange={date => setSelectedDate(date)}
              maxDate={new Date()}
              dateFormat="dd MMM yyyy"
              customInput={
                <button style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-bright)',
                  borderRadius: 10, padding: '8px 16px',
                  color: 'var(--text-primary)', cursor: 'pointer',
                  fontFamily: 'var(--font-mono)', fontSize: 13,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  📅 Select Date
                </button>
              }
            />
          </div>
        </div>
      </div>

      {/* Current conditions */}
      <Section title="Current Conditions">
        <Grid cols={4}>
          <StatCard icon="🌡️" label="Temperature" value={convert(current?.temperature_2m)} unit={tempUnitStr} color="var(--accent-rose)" />
          <StatCard icon="📈" label="Max Temp" value={convert(today.temperature_2m_max?.[0])} unit={tempUnitStr} color="var(--accent-amber)" />
          <StatCard icon="📉" label="Min Temp" value={convert(today.temperature_2m_min?.[0])} unit={tempUnitStr} color="var(--accent-blue)" />
          <StatCard icon="💧" label="Humidity" value={current?.relative_humidity_2m?.toFixed(0)} unit="%" color="var(--accent-cyan)" />
          <StatCard icon="🌧️" label="Precipitation" value={today.precipitation_sum?.[0]?.toFixed(1)} unit="mm" color="var(--accent-blue)" />
          <StatCard icon="☀️" label="UV Index" value={today.uv_index_max?.[0]?.toFixed(1)} color="var(--accent-amber)" />
          <StatCard icon="🌬️" label="Wind Speed" value={today.wind_speed_10m_max?.[0]?.toFixed(1)} unit="km/h" color="var(--accent-green)" />
          <StatCard icon="🌂" label="Precip. Prob." value={today.precipitation_probability_max?.[0]} unit="%" color="var(--accent-purple)" />
        </Grid>
      </Section>

      {/* Sun cycle */}
      <Section title="Sun Cycle">
        <Grid cols={2}>
          <StatCard icon="🌅" label="Sunrise" value={formatSunTime(today.sunrise?.[0])} color="var(--accent-amber)" />
          <StatCard icon="🌇" label="Sunset" value={formatSunTime(today.sunset?.[0])} color="var(--accent-rose)" />
        </Grid>
      </Section>

      {/* Air Quality */}
      <Section title="Air Quality">
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '16px 20px',
          marginBottom: 12,
          display: 'flex', alignItems: 'center', gap: 16,
          flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 52, height: 52,
              background: aqi.color + '22',
              border: `2px solid ${aqi.color}`,
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18,
              color: aqi.color,
            }}>{aqiVal ?? '--'}</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: aqi.color }}>
                {aqi.label}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>European AQI</div>
            </div>
          </div>
        </div>
        <Grid cols={4}>
          <StatCard icon="🔵" label="PM10" value={getFirst(airHourly?.pm10)?.toFixed(1)} unit="μg/m³" color="var(--accent-blue)" />
          <StatCard icon="🟣" label="PM2.5" value={getFirst(airHourly?.pm2_5)?.toFixed(1)} unit="μg/m³" color="var(--accent-purple)" />
          <StatCard icon="⚪" label="CO" value={getFirst(airHourly?.carbon_monoxide)?.toFixed(0)} unit="μg/m³" color="var(--text-muted)" />
          <StatCard icon="🟡" label="NO₂" value={getFirst(airHourly?.nitrogen_dioxide)?.toFixed(1)} unit="μg/m³" color="var(--accent-amber)" />
          <StatCard icon="🟠" label="SO₂" value={getFirst(airHourly?.sulphur_dioxide)?.toFixed(1)} unit="μg/m³" color="var(--accent-rose)" />
        </Grid>
        <div style={{ marginTop: 10, color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>
          * CO₂ not available from Open-Meteo API (requires specialized sensor network data)
        </div>
      </Section>

      {/* Hourly Charts */}
      <Section title="Hourly Forecast">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <ChartCard
            title={`Temperature (${tempUnitStr})`}
            data={hours.filter(h => h.temp != null)}
            lines={[{ key: 'temp', name: `Temp ${tempUnitStr}` }]}
            unit={tempUnitStr}
          />
          <ChartCard
            title="Relative Humidity"
            data={hours.filter(h => h.humidity != null)}
            lines={[{ key: 'humidity', name: 'Humidity' }]}
            unit="%"
          />
          <ChartCard
            title="Precipitation"
            data={hours.filter(h => h.precipitation != null)}
            lines={[{ key: 'precipitation', name: 'Precipitation' }]}
            type="bar"
            unit="mm"
          />
          <ChartCard
            title="Visibility"
            data={hours.filter(h => h.visibility != null)}
            lines={[{ key: 'visibility', name: 'Visibility' }]}
            unit="km"
          />
          <ChartCard
            title="Wind Speed (10m)"
            data={hours.filter(h => h.wind != null)}
            lines={[{ key: 'wind', name: 'Wind Speed' }]}
            unit="km/h"
          />
          <ChartCard
            title="PM10 & PM2.5 (μg/m³)"
            data={hours.filter(h => h.pm10 != null || h.pm25 != null)}
            lines={[{ key: 'pm10', name: 'PM10' }, { key: 'pm25', name: 'PM2.5' }]}
            unit="μg/m³"
          />
        </div>
      </Section>
    </div>
  );
}
