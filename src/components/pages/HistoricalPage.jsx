import React, { useState, useCallback } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { subYears, format } from 'date-fns';
import ChartCard from '../charts/ChartCard';
import Loader from '../ui/Loader';
import { fetchHistorical, formatSunTime, getWindDirection } from '../../utils/api';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 28 }}>
    <h2 style={{
      fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
      letterSpacing: '0.1em', textTransform: 'uppercase',
      color: 'var(--text-muted)', marginBottom: 14,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{ height: 1, width: 24, background: 'var(--border-bright)' }} />
      {title}
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </h2>
    {children}
  </div>
);

export default function HistoricalPage({ location }) {
  const today = new Date();
  const [startDate, setStartDate] = useState(subYears(today, 1));
  const [endDate, setEndDate] = useState(today);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetched, setFetched] = useState(false);

  const loadData = useCallback(async () => {
    if (!location || !startDate || !endDate) return;
    const diffMs = endDate - startDate;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    if (diffDays > 730) {
      setError('Date range cannot exceed 2 years.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await fetchHistorical(
        location.lat, location.lon,
        format(startDate, 'yyyy-MM-dd'),
        format(endDate, 'yyyy-MM-dd')
      );
      setData(result);
      setFetched(true);
    } catch (e) {
      setError('Failed to fetch historical data.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [location, startDate, endDate]);

  const buildChartData = () => {
    if (!data) return {};
    const { weather, air } = data;
    const d = weather.daily;
    const a = air.daily;
    const dates = d?.time || [];

    const base = dates.map((t, i) => ({
      time: t?.slice(5), // MM-DD
      fullDate: t,
      tempMax: d.temperature_2m_max?.[i],
      tempMin: d.temperature_2m_min?.[i],
      tempMean: d.temperature_2m_mean?.[i],
      sunrise: d.sunrise?.[i] ? new Date('1970-01-01T' + (d.sunrise[i].split('T')[1] || '06:00')).getHours() + (new Date('1970-01-01T' + (d.sunrise[i].split('T')[1] || '06:00')).getMinutes() / 60) : null,
      sunset: d.sunset?.[i] ? new Date('1970-01-01T' + (d.sunset[i].split('T')[1] || '18:00')).getHours() + (new Date('1970-01-01T' + (d.sunset[i].split('T')[1] || '18:00')).getMinutes() / 60) : null,
      precip: d.precipitation_sum?.[i],
      windMax: d.wind_speed_10m_max?.[i],
      windDir: d.wind_direction_10m_dominant?.[i],
      pm10: a?.pm10_mean?.[i],
      pm25: a?.pm2_5_mean?.[i],
    }));

    return base;
  };

  const chartData = fetched ? buildChartData() : [];

  return (
    <div style={{ padding: '24px 20px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28,
          letterSpacing: '-0.02em',
          background: 'linear-gradient(90deg, var(--text-primary), var(--accent-cyan))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: 6,
        }}>Historical Analysis</h1>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
          Long-term weather trends · Max 2-year range · 📍 {location?.city}
        </p>
      </div>

      {/* Date Range Selector */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '20px 24px',
        marginBottom: 28,
        display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end',
      }}>
        <div>
          <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Start Date
          </label>
          <DatePicker
            selected={startDate}
            onChange={d => setStartDate(d)}
            selectsStart startDate={startDate} endDate={endDate}
            maxDate={subYears(today, 0)}
            minDate={subYears(today, 2)}
            dateFormat="dd MMM yyyy"
            customInput={
              <button style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)',
                borderRadius: 10, padding: '8px 16px',
                color: 'var(--text-primary)', cursor: 'pointer',
                fontFamily: 'var(--font-mono)', fontSize: 13, minWidth: 140,
              }}>{startDate ? format(startDate, 'dd MMM yyyy') : 'Select'}</button>
            }
          />
        </div>
        <div>
          <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            End Date
          </label>
          <DatePicker
            selected={endDate}
            onChange={d => setEndDate(d)}
            selectsEnd startDate={startDate} endDate={endDate}
            minDate={startDate}
            maxDate={today}
            dateFormat="dd MMM yyyy"
            customInput={
              <button style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)',
                borderRadius: 10, padding: '8px 16px',
                color: 'var(--text-primary)', cursor: 'pointer',
                fontFamily: 'var(--font-mono)', fontSize: 13, minWidth: 140,
              }}>{endDate ? format(endDate, 'dd MMM yyyy') : 'Select'}</button>
            }
          />
        </div>
        <button onClick={loadData} style={{
          background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))',
          border: 'none', borderRadius: 10,
          padding: '10px 24px', cursor: 'pointer',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14,
          color: 'var(--bg-primary)', letterSpacing: '0.02em',
          transition: 'var(--transition)',
          boxShadow: '0 4px 16px rgba(99,179,237,0.3)',
        }}>
          Analyze →
        </button>
        {error && <div style={{ color: 'var(--accent-rose)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{error}</div>}
        {fetched && !loading && (
          <div style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
            {chartData.length} days of data loaded
          </div>
        )}
      </div>

      {loading && <Loader message="Fetching historical data..." />}

      {!loading && fetched && chartData.length > 0 && (
        <>
          <Section title="Temperature Trends (°C)">
            <ChartCard
              title="Daily Temperature — Mean, Max & Min"
              data={chartData}
              lines={[
                { key: 'tempMax', name: 'Max' },
                { key: 'tempMean', name: 'Mean' },
                { key: 'tempMin', name: 'Min' },
              ]}
              unit="°C"
              height={260}
            />
          </Section>

          <Section title="Sun Cycle (IST hours)">
            <ChartCard
              title="Sunrise & Sunset (decimal hours, IST)"
              data={chartData}
              lines={[
                { key: 'sunrise', name: 'Sunrise' },
                { key: 'sunset', name: 'Sunset' },
              ]}
              unit="h"
              height={220}
            />
          </Section>

          <Section title="Precipitation">
            <ChartCard
              title="Daily Precipitation Total"
              data={chartData}
              lines={[{ key: 'precip', name: 'Precipitation' }]}
              type="bar"
              unit="mm"
              height={220}
            />
          </Section>

          <Section title="Wind">
            <ChartCard
              title="Max Wind Speed"
              data={chartData}
              lines={[{ key: 'windMax', name: 'Max Wind' }]}
              unit="km/h"
              height={200}
            />
          </Section>

          <Section title="Air Quality Trends">
            <ChartCard
              title="PM10 & PM2.5 Daily Mean"
              data={chartData}
              lines={[
                { key: 'pm10', name: 'PM10' },
                { key: 'pm25', name: 'PM2.5' },
              ]}
              unit="μg/m³"
              height={220}
            />
          </Section>
        </>
      )}

      {!loading && !fetched && (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
          <div style={{ fontSize: 14 }}>Select a date range and click Analyze to load historical data</div>
        </div>
      )}
    </div>
  );
}
