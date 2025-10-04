import { useState, useEffect, useCallback } from 'react';

// Hook to fetch comercial stats: reservations, excursions, acomodaciones
export default function useCommercialStats() {
  const [stats, setStats] = useState({
    misReservas: 0,
    excursionesActivas: 0,
    acomodacionesDisponibles: 0,
    comerciales: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = (typeof window !== 'undefined' && sessionStorage.getItem('token')) || null;
      const baseHeaders = token ? { Authorization: `Bearer ${token}` } : {};

      const [resReservas, resExcursiones, resAcomodaciones] = await Promise.all([
        fetch('http://localhost:4000/api/reservation/reservations-get', { headers: baseHeaders }),
        fetch('http://localhost:4000/api/excursions/excursion-rerserve', { headers: baseHeaders }),
        fetch('http://localhost:4000/api/accomodations/get-all', { headers: baseHeaders }),
      ]);

      const reservasJson = await resReservas.json().catch(() => ({}));
      const excursionesJson = await resExcursiones.json().catch(() => ({}));
      const acomodacionesJson = await resAcomodaciones.json().catch(() => ({}));

      setStats({
        misReservas: Array.isArray(reservasJson?.data)
          ? reservasJson.data.length
          : Array.isArray(reservasJson)
          ? reservasJson.length
          : 0,
        excursionesActivas: Array.isArray(excursionesJson?.data)
          ? excursionesJson.data.length
          : Array.isArray(excursionesJson?.excursiones)
          ? excursionesJson.excursiones.length
          : Array.isArray(excursionesJson)
          ? excursionesJson.length
          : 0,
        acomodacionesDisponibles: Array.isArray(acomodacionesJson?.data)
          ? acomodacionesJson.data.length
          : Array.isArray(acomodacionesJson?.acomodaciones)
          ? acomodacionesJson.acomodaciones.length
          : Array.isArray(acomodacionesJson)
          ? acomodacionesJson.length
          : 0,
        comerciales: 1,
      });
    } catch (err) {
      setError(err);
      console.error('Error cargando estadísticas:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refresh: fetchStats };
}
