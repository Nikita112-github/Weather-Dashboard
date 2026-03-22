import React, { useState, useRef } from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ReferenceArea, ComposedChart, Area
} from 'recharts';

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-bright)',
      borderRadius: 10,
      padding: '10px 14px',
      fontFamily: 'var(--font-mono)',
      fontSize: 12,
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, display: 'flex', gap: 8 }}>
          <span>{p.name}:</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
            {typeof p.value === 'number' ? p.value.toFixed(1) : p.value} {p.unit || unit || ''}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function ChartCard({ title, data, lines, type = 'line', unit, height = 220, barKey }) {
  const [refAreaLeft, setRefAreaLeft] = useState('');
  const [refAreaRight, setRefAreaRight] = useState('');
  const [isZooming, setIsZooming] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [displayData, setDisplayData] = useState(data);
  const [origData] = useState(data);
  const chartRef = useRef(null);

  // Update display data when props data changes
  React.useEffect(() => {
    setDisplayData(data);
  }, [data]);

  const handleMouseDown = (e) => {
    if (e && e.activeLabel) {
      setRefAreaLeft(e.activeLabel);
      setIsZooming(true);
    }
  };

  const handleMouseMove = (e) => {
    if (isZooming && e && e.activeLabel) {
      setRefAreaRight(e.activeLabel);
    }
  };

  const handleMouseUp = () => {
    if (!isZooming || !refAreaLeft || !refAreaRight) {
      setIsZooming(false);
      return;
    }
    const idxL = displayData.findIndex(d => d.time === refAreaLeft);
    const idxR = displayData.findIndex(d => d.time === refAreaRight);
    if (idxL === idxR || idxL === -1 || idxR === -1) {
      setIsZooming(false);
      setRefAreaLeft('');
      setRefAreaRight('');
      return;
    }
    const [start, end] = idxL < idxR ? [idxL, idxR] : [idxR, idxL];
    setDisplayData(displayData.slice(start, end + 1));
    setZoomed(true);
    setIsZooming(false);
    setRefAreaLeft('');
    setRefAreaRight('');
  };

  const resetZoom = () => {
    setDisplayData(origData);
    setZoomed(false);
  };

  const colors = ['var(--accent-blue)', 'var(--accent-cyan)', 'var(--accent-purple)', 'var(--accent-amber)'];

  const commonProps = {
    data: displayData,
    margin: { top: 8, right: 16, left: -12, bottom: 0 },
    onMouseDown: handleMouseDown,
    onMouseMove: handleMouseMove,
    onMouseUp: handleMouseUp,
  };

  const axisStyle = {
    tick: { fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' },
    axisLine: { stroke: 'var(--border)' },
    tickLine: false,
  };

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '18px',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 600,
          fontSize: 13,
          color: 'var(--text-primary)',
          letterSpacing: '0.02em',
        }}>{title}</span>
        <div style={{ display: 'flex', gap: 8 }}>
          {zoomed && (
            <button onClick={resetZoom} style={{
              background: 'rgba(99,179,237,0.1)',
              border: '1px solid var(--border-bright)',
              borderRadius: 8,
              color: 'var(--accent-blue)',
              fontSize: 11,
              padding: '4px 10px',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
            }}>Reset Zoom</button>
          )}
          <span style={{ fontSize: 10, color: 'var(--text-muted)', alignSelf: 'center' }}>Drag to zoom</span>
        </div>
      </div>
      <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ minWidth: Math.max(displayData?.length * 30 || 400, 400) }}>
          <ResponsiveContainer width="100%" height={height}>
            {type === 'bar' ? (
              <BarChart {...commonProps}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" vertical={false} />
                <XAxis dataKey="time" {...axisStyle} />
                <YAxis {...axisStyle} />
                <Tooltip content={<CustomTooltip unit={unit} />} />
                {(lines || [barKey]).map((key, i) => (
                  <Bar key={key?.key || key} dataKey={key?.key || key} name={key?.name || key}
                    fill={colors[i]} radius={[3,3,0,0]} opacity={0.85} />
                ))}
                {isZooming && refAreaLeft && refAreaRight && (
                  <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3}
                    fill="rgba(99,179,237,0.1)" />
                )}
              </BarChart>
            ) : (
              <ComposedChart {...commonProps}>
                <defs>
                  {lines?.map((l, i) => (
                    <linearGradient key={l.key} id={`grad-${l.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={colors[i]} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={colors[i]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" vertical={false} />
                <XAxis dataKey="time" {...axisStyle} />
                <YAxis {...axisStyle} unit={unit} />
                <Tooltip content={<CustomTooltip unit={unit} />} />
                {lines?.length > 1 && <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} />}
                {lines?.map((l, i) => (
                  <React.Fragment key={l.key}>
                    <Area type="monotone" dataKey={l.key} name={l.name} fill={`url(#grad-${l.key})`}
                      stroke="none" />
                    <Line type="monotone" dataKey={l.key} name={l.name}
                      stroke={colors[i]} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
                  </React.Fragment>
                ))}
                {isZooming && refAreaLeft && refAreaRight && (
                  <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3}
                    fill="rgba(99,179,237,0.1)" />
                )}
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
