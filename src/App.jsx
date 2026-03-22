import React, { useState } from 'react';
import './styles/global.css';
import Navbar from './components/ui/Navbar';
import CurrentPage from './components/pages/CurrentPage';
import HistoricalPage from './components/pages/HistoricalPage';
import Loader from './components/ui/Loader';
import { useGeolocation } from './hooks/useGeolocation';

export default function App() {
  const [page, setPage] = useState('current');
  const { location, loading } = useGeolocation();

  if (loading) return <Loader message="Detecting your location..." />;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar page={page} setPage={setPage} city={location?.city} />
      {page === 'current'
        ? <CurrentPage location={location} />
        : <HistoricalPage location={location} />
      }
    </div>
  );
}
