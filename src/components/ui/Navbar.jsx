import React from 'react';

export default function Navbar({ page, setPage, city }) {
  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      height: 60,
      background: 'rgba(6,13,31,0.8)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      flexWrap: 'wrap',
      gap: 8,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32,
          background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16,
        }}>🌐</div>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: 20,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
        }}>Atmos</span>
      </div>

      {/* Nav tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--bg-secondary)', borderRadius: 10, padding: 4 }}>
        {[
          { id: 'current', label: '⛅ Today', },
          { id: 'historical', label: '📊 Historical' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setPage(tab.id)} style={{
            padding: '6px 16px',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: 13,
            transition: 'var(--transition)',
            background: page === tab.id ? 'var(--accent-blue)' : 'transparent',
            color: page === tab.id ? 'var(--bg-primary)' : 'var(--text-secondary)',
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Location */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        color: 'var(--text-muted)', fontSize: 12,
        fontFamily: 'var(--font-mono)',
      }}>
        <span>📍</span>
        <span>{city || 'Detecting...'}</span>
      </div>
    </nav>
  );
}
