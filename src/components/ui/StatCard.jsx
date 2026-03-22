import React from 'react';

export default function StatCard({ icon, label, value, unit, sub, color = 'var(--accent-blue)', size = 'normal' }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: size === 'large' ? '20px 24px' : '16px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      transition: 'var(--transition)',
      position: 'relative',
      overflow: 'hidden',
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-bright)'}
    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: color, opacity: 0.7,
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: size === 'large' ? 22 : 18 }}>{icon}</span>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
        }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: size === 'large' ? 32 : 24,
          fontWeight: 700,
          color: 'var(--text-primary)',
          lineHeight: 1,
        }}>{value ?? '--'}</span>
        {unit && (
          <span style={{ color: 'var(--text-muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
            {unit}
          </span>
        )}
      </div>
      {sub && <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{sub}</div>}
    </div>
  );
}
