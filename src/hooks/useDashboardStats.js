import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export default function useDashboardStats() {
  const [stats, setStats] = useState({
    reservasActivas: 0,
    reservasHoy: 0,
    excursionesActivas: 0,
    comerciales: 0,
  });
  const [loading, setLoading] = useState(true); // Iniciar en true
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = (typeof window !== 'undefined' && sessionStorage.getItem('token')) || null;
      
      if (!token) {
        throw new Error('No se encontró token de autenticación');
      }

      const headers = { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      
      const res = await axios.get('http://localhost:4000/api/dashboard/stats-metry', { headers });
      
      // Validar que la respuesta tenga la estructura esperada
      if (res.data && typeof res.data === 'object') {
        setStats(prev => ({
          ...prev,
          ...res.data
        }));
      } else {
        throw new Error('Estructura de datos inválida en la respuesta');
      }
      
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Error desconocido';
      setError(new Error(errorMessage));
      console.error('❌ Error cargando dashboard:', err);
      
      // Mantener los valores por defecto en caso de error
      setStats({
        reservasActivas: 0,
        reservasHoy: 0,
        excursionesActivas: 0,
        comerciales: 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refresh: fetchStats };
}
