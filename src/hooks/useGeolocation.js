import { useState, useEffect } from 'react';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      // Fallback to Nagpur, India
      setLocation({ lat: 21.1458, lon: 79.0882, city: 'Nagpur' });
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        let city = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
          );
          const data = await res.json();
          city = data.address?.city || data.address?.town || data.address?.village || city;
        } catch {}
        setLocation({ lat, lon, city });
        setLoading(false);
      },
      () => {
        // Fallback
        setLocation({ lat: 21.1458, lon: 79.0882, city: 'Nagpur' });
        setLoading(false);
      },
      { timeout: 5000, maximumAge: 300000 }
    );
  }, []);

  return { location, error, loading };
}
